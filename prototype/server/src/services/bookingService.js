// Functionality 1: appointment booking with the double-booking guarantee.
// The availability check and the insert happen inside ONE transaction, and the
// database's UNIQUE (sessionId, slotNumber) constraint is the final arbiter
// under concurrency (report sections 3.3 / 6.6).
const { Op } = require('sequelize');
const { sequelize, Session, Appointment, User } = require('../models');
const { ApiError } = require('../middleware/errors');
const notificationService = require('./notificationService');
const { sessionStart } = require('./scheduleService');

const MAX_RETRIES = 3;

// SQLite exposes a single connection, so concurrent transactions must be
// queued app-side; MySQL (the compose deployment) runs them truly in
// parallel and relies on row locks + the unique constraint instead.
let writeQueue = Promise.resolve();
function withWriteLock(task) {
  if (sequelize.getDialect() !== 'sqlite') return task();
  const result = writeQueue.then(() => task());
  writeQueue = result.then(() => undefined, () => undefined);
  return result;
}

async function book(sessionId, patientId) {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const appointment = await withWriteLock(() => sequelize.transaction(async (t) => {
        const session = await Session.findByPk(sessionId, {
          include: [{ model: User, as: 'doctor', attributes: ['id', 'name', 'specialty'] }],
          transaction: t,
          ...(sequelize.getDialect() === 'mysql' ? { lock: t.LOCK.UPDATE } : {}),
        });
        if (!session || session.status !== 'open') {
          throw new ApiError(404, 'Session not found or no longer open.');
        }
        if (sessionStart(session) <= new Date()) {
          throw new ApiError(409, 'This session has already started.');
        }

        const taken = await Appointment.findAll({
          where: { sessionId, slotNumber: { [Op.ne]: null } },
          attributes: ['slotNumber', 'patientId', 'status'],
          transaction: t,
        });

        if (taken.some((a) => a.patientId === patientId && a.status === 'booked')) {
          throw new ApiError(409, 'You already have a booking in this session.');
        }

        const used = new Set(taken.map((a) => a.slotNumber));
        let slotNumber = null;
        for (let s = 1; s <= session.capacity; s++) {
          if (!used.has(s)) { slotNumber = s; break; }
        }
        if (!slotNumber) throw new ApiError(409, 'This session is fully booked.');

        const created = await Appointment.create(
          { sessionId, patientId, slotNumber, status: 'booked' },
          { transaction: t }
        );
        created.setDataValue('session', session);
        return created;
      }));

      await notificationService.notify(
        patientId,
        'booking_confirmed',
        `Your appointment No. ${appointment.slotNumber} with ${appointment.getDataValue('session').doctor.name} ` +
          `on ${appointment.getDataValue('session').date} at ${appointment.getDataValue('session').startTime} is confirmed.`
      ).catch((err) => console.error('[notification:create-failed]', err));
      return appointment;
    } catch (err) {
      // Lost a race for the chosen slot: retry to pick the next free one.
      if (err.name === 'SequelizeUniqueConstraintError' && attempt < MAX_RETRIES) continue;
      throw err;
    }
  }
  throw new ApiError(409, 'Could not secure a slot. Please try again.');
}

async function cancel(appointmentId, patientId) {
  const { appointment, releasedSlot, session } = await withWriteLock(() => sequelize.transaction(async (transaction) => {
    const existing = await Appointment.findByPk(appointmentId, { transaction });
    if (!existing) throw new ApiError(404, 'Appointment not found.');
    if (existing.patientId !== patientId) throw new ApiError(403, 'You can only cancel your own appointments.');

    // Lock the session before the appointment, matching booking's lock order.
    const session = await Session.findByPk(existing.sessionId, {
      include: [{ model: User, as: 'doctor', attributes: ['name'] }], transaction,
      ...(sequelize.getDialect() === 'mysql' ? { lock: transaction.LOCK.UPDATE } : {}),
    });
    const appointment = await Appointment.findByPk(appointmentId, {
      transaction,
      ...(sequelize.getDialect() === 'mysql' ? { lock: transaction.LOCK.UPDATE } : {}),
    });
    if (appointment.status !== 'booked' || session.status !== 'open') {
      throw new ApiError(400, `This appointment is already ${appointment.status}.`);
    }
    const cutoffHours = Number(process.env.CANCELLATION_CUTOFF_HOURS ?? 2);
    if (sessionStart(session).getTime() - Date.now() < cutoffHours * 60 * 60 * 1000) {
      throw new ApiError(409, `Appointments must be cancelled at least ${cutoffHours} hours before the session.`);
    }
    // NULL releases the unique slot while retaining the appointment history.
    const releasedSlot = appointment.slotNumber;
    await appointment.update({ status: 'cancelled', slotNumber: null }, { transaction });
    return { appointment, releasedSlot, session };
  }));

  await notificationService.notify(
    patientId,
    'booking_cancelled',
    `Your appointment No. ${releasedSlot} with ${session.doctor.name} on ${session.date} was cancelled.`
  ).catch((err) => console.error('[notification:create-failed]', err));
  return appointment;
}

async function listForPatient(patientId) {
  return Appointment.findAll({
    where: { patientId },
    include: [{ model: Session, as: 'session', include: [{ model: User, as: 'doctor', attributes: ['name', 'specialty'] }] }],
    order: [['createdAt', 'DESC']],
  });
}

async function queueForSession(sessionId, doctorId) {
  const session = await Session.findByPk(sessionId);
  if (!session) throw new ApiError(404, 'Session not found.');
  if (session.doctorId !== doctorId) {
    throw new ApiError(403, 'You can only view queues for your own sessions.');
  }
  return Appointment.findAll({
    where: { sessionId, status: { [Op.in]: ['booked', 'completed'] } },
    include: [{ model: User, as: 'patient', attributes: ['id', 'name', 'phone', 'dateOfBirth'] }],
    order: [['slotNumber', 'ASC']],
  });
}

module.exports = { book, cancel, listForPatient, queueForSession };
