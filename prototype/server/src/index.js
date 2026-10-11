const app = require('./app');
const { sequelize } = require('./models');

const PORT = Number(process.env.PORT || 5000);

async function main() {
  if (process.env.NODE_ENV === 'production' &&
      (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('replace-'))) {
    throw new Error('JWT_SECRET must be a unique secret of at least 32 characters in production.');
  }
  const cutoffHours = Number(process.env.CANCELLATION_CUTOFF_HOURS ?? 2);
  if (!Number.isFinite(cutoffHours) || cutoffHours < 0) {
    throw new Error('CANCELLATION_CUTOFF_HOURS must be a non-negative number.');
  }
  const clinicOffset = Number(process.env.CLINIC_UTC_OFFSET_MINUTES ?? 330);
  if (!Number.isInteger(clinicOffset) || clinicOffset < -720 || clinicOffset > 840) {
    throw new Error('CLINIC_UTC_OFFSET_MINUTES must be between -720 and 840.');
  }
  // Retry loop: in Docker Compose the API may start before MySQL accepts
  // connections, even with a healthcheck.
  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      await sequelize.authenticate();
      break;
    } catch (err) {
      if (attempt === 10) throw err;
      console.log(`Database not ready (attempt ${attempt}), retrying in 3s...`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  await sequelize.sync();
  app.listen(PORT, () => console.log(`MediBook API listening on :${PORT}`));
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
