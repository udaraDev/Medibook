// Demo data: an admin, two doctors, two patients, and a week of sessions.
const bcrypt = require('bcryptjs');
const { sequelize, User, Session } = require('./models');

async function seed() {
  await sequelize.sync({ force: true });

  const hash = (pw) => bcrypt.hashSync(pw, 10);

  const [admin, silva, perera, kamal, nimali] = await User.bulkCreate([
    { name: 'Clinic Admin', email: 'admin@medibook.lk', passwordHash: hash('Admin@123'), role: 'admin', phone: '0771000000' },
    { name: 'Dr. Anura Silva', email: 'dr.silva@medibook.lk', passwordHash: hash('Doctor@123'), role: 'doctor', specialty: 'Cardiology', registrationNo: 'SLMC-10231', consultationFee: 2500, phone: '0771000001' },
    { name: 'Dr. Ishara Perera', email: 'dr.perera@medibook.lk', passwordHash: hash('Doctor@123'), role: 'doctor', specialty: 'Dermatology', registrationNo: 'SLMC-11894', consultationFee: 2000, phone: '0771000002' },
    { name: 'Kamal Jayasuriya', email: 'kamal@example.com', passwordHash: hash('Patient@123'), role: 'patient', dateOfBirth: '1990-04-12', phone: '0772000001' },
    { name: 'Nimali Fernando', email: 'nimali@example.com', passwordHash: hash('Patient@123'), role: 'patient', dateOfBirth: '1985-11-02', phone: '0772000002' },
  ]);

  const sessions = [];
  for (let d = 1; d <= 7; d++) {
    const date = new Date();
    date.setDate(date.getDate() + d);
    const iso = date.toISOString().slice(0, 10);
    sessions.push(
      { doctorId: silva.id, date: iso, startTime: '18:00', endTime: '20:00', capacity: 5 },
      { doctorId: perera.id, date: iso, startTime: '09:00', endTime: '11:00', capacity: 4 }
    );
  }
  await Session.bulkCreate(sessions);

  console.log('Seeded. Accounts:');
  console.log('  admin:   admin@medibook.lk / Admin@123');
  console.log('  doctor:  dr.silva@medibook.lk / Doctor@123  (Cardiology)');
  console.log('  doctor:  dr.perera@medibook.lk / Doctor@123 (Dermatology)');
  console.log('  patient: kamal@example.com / Patient@123');
  console.log('  patient: nimali@example.com / Patient@123');
  console.log(`  sessions: ${sessions.length} over the next 7 days`);
  await sequelize.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
