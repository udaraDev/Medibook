// Functionality 3: session/schedule management (admin) + utilisation report.
const { Op, fn, col } = require('sequelize');
const { sequelize, Session, Appointment, User } = require('../models');
const { ApiError } = require('../middleware/errors');
const notificationService = require('./notificationService');

async function listDoctors(specialty) {
  const where = { role: 'doctor', active: true };
  if (specialty) where.specialty = { [Op.like]: `%${specialty}%` };
  return User.findAll({
    where,
    attributes: ['id', 'name', 'specialty', 'consultationFee'],
    order: [['name', 'ASC']],
  });
}

async function sessionsForDoctor(doctorId) {
  const sessions = await Session.findAll({
    where: { doctorId, status: 'open', date: { [Op.gte]: today() } },
    order: [['date', 'ASC'], ['startTime', 'ASC']],
  });
  return withAvailability(sessions);
}

async function listAllUpcoming() {
  const sessions = await Session.findAll({
    where: { date: { [Op.gte]: today() } },
    include: [{ model: User, as: 'doctor', attributes: ['id', 'name', 'specialty'] }],
    order: [['date', 'ASC'], ['startTime', 'ASC']],
  });
  return withAvailability(sessions);
}

async function createSession(doctorId, { date, startTime, endTime, capacity }) {
  validateSchedule({ date, startTime, endTime, capacity });
  return sequelize.transaction(async (transaction) => {
    const doctor = await User.findOne({
      where: { id: doctorId, role: 'doctor', active: true }, transaction,
      ...(sequelize.getDialect() === 'mysql' ? { lock: transaction.LOCK.UPDATE } : {}),
    });
    if (!doctor) throw new ApiError(404, 'Doctor not found.');
    await ensureNoOverlap(doctorId, date, startTime, endTime, null, transaction);
    return Session.create({ doctorId, date, startTime, endTime, capacity }, { transaction });
  });
}

async function updateSession(sessionId, changes) {
  return sequelize.transaction(async (transaction) => {
    const session = await Session.findByPk(sessionId, {
      transaction,
      ...(sequelize.getDialect() === 'mysql' ? { lock: transaction.LOCK.UPDATE } : {}),
    });
    if (!session) throw new ApiError(404, 'Session not found.');
    if (session.status !== 'open') throw new ApiError(409, 'Cancelled sessions cannot be edited.');
    const next = {
      date: changes.date ?? session.date,
      startTime: changes.startTime ?? session.startTime,
      endTime: changes.endTime ?? session.endTime,
      capacity: changes.capacity ?? session.capacity,
    };
    validateSchedule(next);
    const bookings = await Appointment.findAll({
      where: { sessionId, status: { [Op.in]: ['booked', 'completed'] } }, transaction,
    });
    const scheduleChanged = next.date !== session.date || next.startTime !== session.startTime || next.endTime !== session.endTime;
    if (scheduleChanged && bookings.length) {
      throw new ApiError(409, 'Cancel existing appointments before changing the session date or time.');
    }
    if (bookings.some((booking) => booking.slotNumber > next.capacity)) {
      throw new ApiError(409, 'Capacity cannot be smaller than an assigned slot number.');
    }
    await ensureNoOverlap(session.doctorId, next.date, next.startTime, next.endTime, sessionId, transaction);
    return session.update(next, { transaction });
  });
}

async function ensureNoOverlap(doctorId, date, startTime, endTime, excludeId, transaction) {
  const where = { doctorId, date, status: 'open', startTime: { [Op.lt]: endTime }, endTime: { [Op.gt]: startTime } };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  const clash = await Session.findOne({ where, transaction });
  if (clash) throw new ApiError(409, 'The doctor has an overlapping session.');
}

function validateSchedule({ date, startTime, endTime, capacity }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)) {
    throw new ApiError(400, 'Provide a valid date and HH:MM times.');
  }
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new ApiError(400, 'Provide a valid calendar date.');
  }
  if (endTime <= startTime) throw new ApiError(400, 'End time must be after start time.');
  if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1 || Number(capacity) > 200) {
    throw new ApiError(400, 'Capacity must be between 1 and 200.');
  }
  if (sessionStart({ date, startTime }) <= new Date()) throw new ApiError(400, 'Session must start in the future.');
}

function sessionStart({ date, startTime }) {
  const offset = Number(process.env.CLINIC_UTC_OFFSET_MINUTES ?? 330);
  if (!Number.isInteger(offset) || offset < -720 || offset > 840) throw new Error('Invalid CLINIC_UTC_OFFSET_MINUTES');
  return new Date(Date.parse(`${date}T${startTime}:00Z`) - offset * 60 * 1000);
}

async function cancelSession(sessionId) {
  const { session, bookings } = await sequelize.transaction(async (transaction) => {
    const session = await Session.findByPk(sessionId, {
      include: [{ model: User, as: 'doctor', attributes: ['name'] }], transaction,
      ...(sequelize.getDialect() === 'mysql' ? { lock: transaction.LOCK.UPDATE } : {}),
    });
    if (!session) throw new ApiError(404, 'Session not found.');
    if (session.status === 'cancelled') throw new ApiError(400, 'Session is already cancelled.');
    const bookings = await Appointment.findAll({ where: { sessionId, status: 'booked' }, transaction });
    await session.update({ status: 'cancelled' }, { transaction });
    await Appointment.update({ status: 'cancelled', slotNumber: null }, {
      where: { sessionId, status: 'booked' }, transaction,
    });
    return { session, bookings };
  });
  for (const b of bookings) {
    await notificationService.notify(
      b.patientId,
      'session_cancelled',
      `Your appointment with ${session.doctor.name} on ${session.date} at ${session.startTime} was cancelled by the clinic. We apologise for the inconvenience.`
    ).catch((err) => console.error('[notification:create-failed]', err));
  }
  return { session, cancelledBookings: bookings.length };
}

async function report() {
  const [byStatus, sessions] = await Promise.all([
    Appointment.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
      raw: true,
    }),
    Session.findAll({
      where: { status: 'open' },
      include: [{ model: User, as: 'doctor', attributes: ['name', 'specialty'] }],
      order: [['date', 'ASC'], ['startTime', 'ASC']],
    }),
  ]);
  const utilisation = (await withAvailability(sessions)).map((s) => ({
    id: s.id,
    doctor: s.doctor ? s.doctor.name : undefined,
    date: s.date,
    startTime: s.startTime,
    capacity: s.capacity,
    booked: s.capacity - s.availableSlots,
    utilisation: Math.round(((s.capacity - s.availableSlots) / s.capacity) * 100),
  }));
  return {
    appointments: Object.fromEntries(byStatus.map((r) => [r.status, Number(r.count)])),
    sessions: utilisation,
  };
}

async function withAvailability(sessions) {
  const ids = sessions.map((s) => s.id);
  if (!ids.length) return [];
  const counts = await Appointment.findAll({
    attributes: ['sessionId', [fn('COUNT', col('id')), 'booked']],
    where: { sessionId: { [Op.in]: ids }, slotNumber: { [Op.ne]: null } },
    group: ['sessionId'],
    raw: true,
  });
  const bookedBy = Object.fromEntries(counts.map((c) => [c.sessionId, Number(c.booked)]));
  return sessions.map((s) => {
    const plain = s.get({ plain: true });
    plain.availableSlots = s.capacity - (bookedBy[s.id] || 0);
    return plain;
  });
}

function today() {
  const offset = Number(process.env.CLINIC_UTC_OFFSET_MINUTES ?? 330);
  return new Date(Date.now() + offset * 60 * 1000).toISOString().slice(0, 10);
}

module.exports = { listDoctors, sessionsForDoctor, listAllUpcoming, createSession, updateSession, cancelSession, report, sessionStart };
