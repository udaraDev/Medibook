// Shared test bootstrap: in-memory SQLite, test JWT secret.
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_EXPIRES_IN = '1h';
process.env.SMTP_HOST = ''; // emails go to the console JSON transport

const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const models = require('../src/models');

async function resetDb() {
  await models.sequelize.sync({ force: true });
}

async function createUser(overrides = {}) {
  return models.User.create({
    name: 'Test User',
    email: `user${Math.random().toString(36).slice(2)}@test.com`,
    passwordHash: bcrypt.hashSync('Password@1', 4),
    role: 'patient',
    ...overrides,
  });
}

async function loginAs(user) {
  // Sign in through the real endpoint so the token shape matches production.
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: 'Password@1' });
  if (res.status !== 200) throw new Error(`login failed for ${user.email}: ${res.status}`);
  return res.body.token;
}

module.exports = { app, models, request, resetDb, createUser, loginAs };
