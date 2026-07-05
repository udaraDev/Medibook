const app = require('./app');
const { sequelize } = require('./models');

const PORT = Number(process.env.PORT || 5000);

async function main() {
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
