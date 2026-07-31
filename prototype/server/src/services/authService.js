const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { ApiError } = require('../middleware/errors');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

async function registerUser({ name, email, password, phone, dateOfBirth, role }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');
  const user = await User.create({
    name,
    email,
    phone,
    dateOfBirth,
    role: role || 'patient',
    passwordHash: await bcrypt.hash(password, 10),
  });
  return { token: signToken(user), user: publicUser(user) };
}

async function login({ email, password }) {
  const user = await User.findOne({ where: { email } });
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) {
    // One message for both cases: do not reveal which part was wrong.
    throw new ApiError(401, 'Invalid email or password.');
  }
  return { token: signToken(user), user: publicUser(user) };
}

async function createStaff({ name, email, password, phone, role, specialty, registrationNo, consultationFee }) {
  if (!['doctor', 'admin'].includes(role)) throw new ApiError(400, 'Role must be doctor or admin.');
  const existing = await User.findOne({ where: { email } });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');
  const user = await User.create({
    name,
    email,
    phone,
    role,
    specialty,
    registrationNo,
    consultationFee,
    passwordHash: await bcrypt.hash(password, 10),
  });
  return publicUser(user);
}

async function deactivateUser(id) {
  const user = await User.findByPk(id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be deactivated here.');
  await user.update({ active: false });
  return publicUser(user);
}

async function listStaff() {
  const staff = await User.findAll({
    where: { role: ['doctor', 'admin'] },
    order: [['createdAt', 'DESC']]
  });
  return staff.map(publicUser);
}

function publicUser(user) {
  const { id, name, email, phone, role, specialty, consultationFee, active } = user;
  return { id, name, email, phone, role, specialty, consultationFee, active };
}

module.exports = { registerUser, login, createStaff, deactivateUser, listStaff, publicUser };
