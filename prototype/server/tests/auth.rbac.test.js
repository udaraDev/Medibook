// The security choke point (report section 6.3): authentication, role checks,
// and record-ownership rules.
const { app, models, request, resetDb, createUser, loginAs } = require('./helpers');

describe('authentication and RBAC', () => {
  let patientA, patientB, doctor, admin;
  let tokenA, tokenDoctor, tokenAdmin;

  beforeEach(async () => {
    await resetDb();
    patientA = await createUser({ name: 'Patient A' });
    patientB = await createUser({ name: 'Patient B' });
    doctor = await createUser({ role: 'doctor', specialty: 'Dermatology' });
    admin = await createUser({ role: 'admin' });
    [tokenA, tokenDoctor, tokenAdmin] = await Promise.all([
      loginAs(patientA),
      loginAs(doctor),
      loginAs(admin),
    ]);
  });

  test('request without a token -> 401', async () => {
    const res = await request(app).get('/api/appointments/mine');
    expect(res.status).toBe(401);
  });

  test('request with a tampered token -> 401', async () => {
    const res = await request(app)
      .get('/api/appointments/mine')
      .set('Authorization', `Bearer ${tokenA}x`);
    expect(res.status).toBe(401);
  });

  test('login with wrong password -> 401 with a non-revealing message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: patientA.email, password: 'WrongPassword@1' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password.');
  });

  test('patient calling an admin endpoint -> 403', async () => {
    const res = await request(app)
      .get('/api/admin/report')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(403);
  });

  test('patient reading another patient\'s records -> 403', async () => {
    const res = await request(app)
      .get(`/api/records/patients/${patientB.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/own medical records/i);
  });

  test('admin cannot read clinical records (NFR5)', async () => {
    const res = await request(app)
      .get(`/api/records/patients/${patientA.id}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(403);
  });

  test('doctor reading a patient\'s records -> 200 and writes an audit log', async () => {
    const res = await request(app)
      .get(`/api/records/patients/${patientA.id}`)
      .set('Authorization', `Bearer ${tokenDoctor}`);
    expect(res.status).toBe(200);
    expect(res.body.patient.id).toBe(patientA.id);

    const audits = await models.AuditLog.findAll({
      where: { actorId: doctor.id, targetPatientId: patientA.id, action: 'records_viewed' },
    });
    expect(audits).toHaveLength(1);
  });

  test('doctor cannot issue a prescription for another doctor\'s appointment -> 403', async () => {
    const otherDoctor = await createUser({ role: 'doctor' });
    const session = await models.Session.create({
      doctorId: otherDoctor.id,
      date: '2099-01-01',
      startTime: '09:00',
      endTime: '11:00',
      capacity: 2,
    });
    const appt = await models.Appointment.create({
      sessionId: session.id,
      patientId: patientA.id,
      slotNumber: 1,
    });
    const res = await request(app)
      .post(`/api/appointments/${appt.id}/prescription`)
      .set('Authorization', `Bearer ${tokenDoctor}`)
      .send({ diagnosis: 'Test', medications: 'Test 10mg' });
    expect(res.status).toBe(403);
  });

  test('registration rejects weak input -> 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/valid email/i);
  });

  test('public registration cannot create an administrator or doctor', async () => {
    for (const role of ['admin', 'doctor']) {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Untrusted User', email: `${role}@example.com`, password: 'Password@1', role,
      });
      expect(res.status).toBe(400);
      expect(await models.User.findOne({ where: { email: `${role}@example.com` } })).toBeNull();
    }
    const patient = await request(app).post('/api/auth/register').send({
      name: 'New Patient', email: 'patient@example.com', password: 'Password@1',
    });
    expect(patient.status).toBe(201);
    expect(patient.body.user.role).toBe('patient');
  });

  test('deactivated account cannot use a previously issued token', async () => {
    await patientA.update({ active: false });
    const res = await request(app).get('/api/appointments/mine').set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(401);
  });
});
