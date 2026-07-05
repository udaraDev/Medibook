// Functionality 3: session/schedule management (admin) + utilisation report.
const { Op, fn, col } = require('sequelize');
const { Session, Appointment, User } = require('../models');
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
  const doctor = await User.findOne({ where: { id: doctorId, role: 'doctor', active: true } });
  if (!doctor) throw new ApiError(404, 'Doctor not found.');
  if (date < today()) throw new ApiError(400, 'Session date cannot be in the past.');
  const clash = await Session.findOne({
    where: { doctorId, date, startTime, status: 'open' },
  });
  if (clash) throw new ApiError(409, 'The doctor already has a session at that date and time.');
  return Session.create({ doctorId, date, startTime, endTime, capacity });
}

async function cancelSession(sessionId) {
  const session = await Session.findByPk(sessionId, {
    include: [{ model: User, as: 'doctor', attributes: ['name'] }],
  });
  if (!session) throw new ApiError(404, 'Session not found.');
  if (session.status === 'cancelled') throw new ApiError(400, 'Session is already cancelled.');
  await session.update({ status: 'cancelled' });

  // Cancel every booking and notify affected patients (async).
  const bookings = await Appointment.findAll({ where: { sessionId, status: 'booked' } });
  for (const b of bookings) {
    await b.update({ status: 'cancelled', slotNumber: null });
    notificationService.notify(
      b.patientId,
      'session_cancelled',
      `Your appointment with ${session.doctor.name} on ${session.date} at ${session.startTime} was cancelled by the clinic. We apologise for the inconvenience.`
    );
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
  return new Date().toISOString().slice(0, 10);
}

module.exports = { listDoctors, sessionsForDoctor, listAllUpcoming, createSession, cancelSession, report };
