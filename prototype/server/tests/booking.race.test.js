// The reliability guarantee (report section 6.6): under concurrent booking
// attempts, exactly `capacity` bookings succeed and no slot is issued twice.
const { app, models, request, resetDb, createUser, loginAs } = require('./helpers');

describe('booking under concurrency', () => {
  let session;
  let tokens;

  beforeEach(async () => {
    await resetDb();
    const doctor = await createUser({ role: 'doctor', specialty: 'Cardiology' });
    session = await models.Session.create({
      doctorId: doctor.id,
      date: '2099-01-01',
      startTime: '18:00',
      endTime: '20:00',
      capacity: 3,
    });
    const patients = await Promise.all(
      Array.from({ length: 10 }, (_, i) => createUser({ name: `Patient ${i}` }))
    );
    tokens = await Promise.all(patients.map(loginAs));
  });

  test('10 parallel bookings for a capacity-3 session -> exactly 3 succeed', async () => {
    const results = await Promise.all(
      tokens.map((token) =>
        request(app)
          .post('/api/appointments')
          .set('Authorization', `Bearer ${token}`)
          .send({ sessionId: session.id })
      )
    );

    const succeeded = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);
    expect(succeeded).toHaveLength(3);
    expect(rejected).toHaveLength(7);

    // No two confirmed appointments share a slot.
    const slots = succeeded.map((r) => r.body.slotNumber).sort();
    expect(slots).toEqual([1, 2, 3]);

    const inDb = await models.Appointment.count({ where: { status: 'booked' } });
    expect(inDb).toBe(3);
  });

  test('same patient cannot book the same session twice', async () => {
    const first = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokens[0]}`)
      .send({ sessionId: session.id });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokens[0]}`)
      .send({ sessionId: session.id });
    expect(second.status).toBe(409);
    expect(second.body.error).toMatch(/already have a booking/i);
  });

  test('cancelling releases the slot for the next patient', async () => {
    // Fill the session.
    const bookings = [];
    for (let i = 0; i < 3; i++) {
      const r = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${tokens[i]}`)
        .send({ sessionId: session.id });
      bookings.push(r.body);
    }
    // Full: patient 4 is rejected.
    const full = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokens[3]}`)
      .send({ sessionId: session.id });
    expect(full.status).toBe(409);

    // Patient 1 cancels; patient 4 can now book (gets the released slot 1).
    const cancel = await request(app)
      .delete(`/api/appointments/${bookings[0].id}`)
      .set('Authorization', `Bearer ${tokens[0]}`);
    expect(cancel.status).toBe(200);

    const retry = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokens[3]}`)
      .send({ sessionId: session.id });
    expect(retry.status).toBe(201);
    expect(retry.body.slotNumber).toBe(1);
  });
});
