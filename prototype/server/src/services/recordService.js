// Functionality 2: medical records & prescriptions with RBAC + audit trail.
// Privacy rule (NFR5): a patient reads only their own records; doctors read
// records of patients of the clinic; admins never read clinical data.
const { sequelize, Appointment, Prescription, Session, User, AuditLog } = require('../models');
const { ApiError } = require('../middleware/errors');

async function historyForPatient(targetPatientId, actor) {
  if (actor.role === 'patient' && actor.id !== targetPatientId) {
    throw new ApiError(403, 'You can only view your own medical records.');
  }
  if (actor.role === 'admin') {
    throw new ApiError(403, 'Administrative accounts cannot view clinical records.');
  }
  const patient = await User.findOne({ where: { id: targetPatientId, role: 'patient' } });
  if (!patient) throw new ApiError(404, 'Patient not found.');

  await AuditLog.create({
    actorId: actor.id,
    targetPatientId,
    action: 'records_viewed',
    detail: `role=${actor.role}`,
  });

  const appointments = await Appointment.findAll({
    where: { patientId: targetPatientId },
    include: [
      { model: Session, as: 'session', include: [{ model: User, as: 'doctor', attributes: ['name', 'specialty'] }] },
      { model: Prescription },
    ],
    order: [['createdAt', 'DESC']],
  });

  return {
    patient: { id: patient.id, name: patient.name, dateOfBirth: patient.dateOfBirth },
    visits: appointments,
  };
}

async function issuePrescription(appointmentId, doctorId, { diagnosis, medications, notes }) {
  return sequelize.transaction(async (transaction) => {
    const appointment = await Appointment.findByPk(appointmentId, {
      include: [{ model: Session, as: 'session' }], transaction,
      ...(sequelize.getDialect() === 'mysql' ? { lock: transaction.LOCK.UPDATE } : {}),
    });
    if (!appointment) throw new ApiError(404, 'Appointment not found.');
    if (appointment.session.doctorId !== doctorId) {
      throw new ApiError(403, 'You can only issue prescriptions for your own sessions.');
    }
    if (appointment.status === 'cancelled') {
      throw new ApiError(400, 'Cannot issue a prescription for a cancelled appointment.');
    }
    const existing = await Prescription.findOne({ where: { appointmentId }, transaction });
    if (existing) throw new ApiError(409, 'A prescription was already issued for this appointment.');

    const prescription = await Prescription.create({
      appointmentId, doctorId, diagnosis, medications, notes,
    }, { transaction });
    await appointment.update({ status: 'completed' }, { transaction });
    await AuditLog.create({
      actorId: doctorId,
      targetPatientId: appointment.patientId,
      action: 'prescription_issued',
      detail: `appointment=${appointmentId}`,
    }, { transaction });
    return prescription;
  });
}

module.exports = { historyForPatient, issuePrescription };
