// Domain model (mirrors the Assessment 1 class diagram, flattened: the
// User/Patient/Doctor/Admin hierarchy is one table with a role column).
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define(
  'User',
  {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING },
    role: {
      type: DataTypes.ENUM('patient', 'doctor', 'admin'),
      allowNull: false,
      defaultValue: 'patient',
    },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    // doctor-only fields
    specialty: { type: DataTypes.STRING },
    registrationNo: { type: DataTypes.STRING },
    consultationFee: { type: DataTypes.DECIMAL(10, 2) },
    // patient-only field
    dateOfBirth: { type: DataTypes.DATEONLY },
  },
  { tableName: 'users' }
);

const Session = sequelize.define(
  'Session',
  {
    date: { type: DataTypes.DATEONLY, allowNull: false },
    startTime: { type: DataTypes.STRING, allowNull: false }, // "18:00"
    endTime: { type: DataTypes.STRING, allowNull: false },
    capacity: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM('open', 'cancelled'),
      allowNull: false,
      defaultValue: 'open',
    },
  },
  { tableName: 'sessions', indexes: [{ fields: ['doctorId', 'date'] }] }
);

const Appointment = sequelize.define(
  'Appointment',
  {
    // slotNumber is set to NULL when an appointment is cancelled, releasing
    // the slot while keeping the row for history. The UNIQUE constraint below
    // is the system's double-booking guarantee (report sections 4.4 / 6.6).
    slotNumber: { type: DataTypes.INTEGER },
    status: {
      type: DataTypes.ENUM('booked', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'booked',
    },
  },
  {
    tableName: 'appointments',
    indexes: [
      { unique: true, fields: ['sessionId', 'slotNumber'] },
      { fields: ['patientId'] },
    ],
  }
);

const Prescription = sequelize.define(
  'Prescription',
  {
    diagnosis: { type: DataTypes.STRING, allowNull: false },
    medications: { type: DataTypes.TEXT, allowNull: false },
    notes: { type: DataTypes.TEXT },
    issuedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { tableName: 'prescriptions' }
);

const Notification = sequelize.define(
  'Notification',
  {
    type: { type: DataTypes.STRING, allowNull: false }, // booking_confirmed, booking_cancelled, session_cancelled
    channel: { type: DataTypes.ENUM('email', 'inapp'), allowNull: false, defaultValue: 'inapp' },
    status: {
      type: DataTypes.ENUM('pending', 'sent', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    message: { type: DataTypes.TEXT, allowNull: false },
    sentAt: { type: DataTypes.DATE },
  },
  { tableName: 'notifications' }
);

const AuditLog = sequelize.define(
  'AuditLog',
  {
    action: { type: DataTypes.STRING, allowNull: false }, // records_viewed, prescription_issued
    detail: { type: DataTypes.STRING },
  },
  { tableName: 'audit_logs', updatedAt: false }
);

// associations
User.hasMany(Session, { foreignKey: { name: 'doctorId', allowNull: false }, as: 'sessions' });
Session.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

Session.hasMany(Appointment, { foreignKey: { name: 'sessionId', allowNull: false } });
Appointment.belongsTo(Session, { foreignKey: 'sessionId', as: 'session' });

User.hasMany(Appointment, { foreignKey: { name: 'patientId', allowNull: false }, as: 'appointments' });
Appointment.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

Appointment.hasOne(Prescription, { foreignKey: { name: 'appointmentId', allowNull: false, unique: true } });
Prescription.belongsTo(Appointment, { foreignKey: 'appointmentId', as: 'appointment' });
Prescription.belongsTo(User, { foreignKey: { name: 'doctorId', allowNull: false }, as: 'doctor' });

User.hasMany(Notification, { foreignKey: { name: 'userId', allowNull: false } });
Notification.belongsTo(User, { foreignKey: 'userId' });

AuditLog.belongsTo(User, { foreignKey: { name: 'actorId', allowNull: false }, as: 'actor' });
AuditLog.belongsTo(User, { foreignKey: 'targetPatientId', as: 'targetPatient' });

module.exports = {
  sequelize,
  User,
  Session,
  Appointment,
  Prescription,
  Notification,
  AuditLog,
};
