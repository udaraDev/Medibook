const { app, models, request, resetDb, createUser, loginAs } = require('./helpers');

describe('session scheduling rules', () => {
  let adminToken, patientToken, doctor;

  beforeEach(async () => {
    await resetDb();
    const admin = await createUser({ role: 'admin' });
    const patient = await createUser();
    doctor = await createUser({ role: 'doctor' });
    [adminToken, patientToken] = await Promise.all([loginAs(admin), loginAs(patient)]);
  });

  const session = (doctorId, overrides = {}) => ({
    doctorId, date: '2099-01-01', startTime: '09:00', endTime: '11:00', capacity: 3, ...overrides,
  });

  test('rejects invalid and overlapping sessions; edits an empty session', async () => {
    const invalid = await request(app).post('/api/admin/sessions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(session(doctor.id, { endTime: '08:00' }));
    expect(invalid.status).toBe(400);

    const impossibleDate = await request(app).post('/api/admin/sessions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(session(doctor.id, { date: '2099-02-30' }));
    expect(impossibleDate.status).toBe(400);

    const created = await request(app).post('/api/admin/sessions')
      .set('Authorization', `Bearer ${adminToken}`).send(session(doctor.id));
    expect(created.status).toBe(201);

    const overlap = await request(app).post('/api/admin/sessions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(session(doctor.id, { startTime: '10:00', endTime: '12:00' }));
    expect(overlap.status).toBe(409);

    const edited = await request(app).patch(`/api/admin/sessions/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ startTime: '12:00', endTime: '13:00', capacity: 5 });
    expect(edited.status).toBe(200);
    expect(edited.body.startTime).toBe('12:00');
  });

  test('bookings block time changes and capacity below assigned slots', async () => {
    const created = await models.Session.create(session(doctor.id));
    const booking = await request(app).post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`).send({ sessionId: created.id });
    expect(booking.status).toBe(201);

    const moved = await request(app).patch(`/api/admin/sessions/${created.id}`)
      .set('Authorization', `Bearer ${adminToken}`).send({ startTime: '12:00', endTime: '13:00' });
    expect(moved.status).toBe(409);

    const smaller = await request(app).patch(`/api/admin/sessions/${created.id}`)
      .set('Authorization', `Bearer ${adminToken}`).send({ capacity: 0 });
    expect(smaller.status).toBe(400);
  });

  test('patient cancellation respects configured cut-off', async () => {
    const start = new Date(Date.now() + 60 * 60 * 1000 + 330 * 60 * 1000);
    const date = start.toISOString().slice(0, 10);
    const startTime = start.toISOString().slice(11, 16);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const created = await models.Session.create(session(doctor.id, {
      date, startTime, endTime: end.toISOString().slice(11, 16),
    }));
    const booking = await request(app).post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`).send({ sessionId: created.id });
    expect(booking.status).toBe(201);
    const cancelled = await request(app).delete(`/api/appointments/${booking.body.id}`)
      .set('Authorization', `Bearer ${patientToken}`);
    expect(cancelled.status).toBe(409);
  });
});
