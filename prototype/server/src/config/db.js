// Data storage layer entry point. The dialect is chosen by environment so the
// same codebase runs on SQLite for development/tests and MySQL 8 in the
// Docker Compose deployment (see Assessment 1 report, section 5).
const { Sequelize } = require('sequelize');
require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'sqlite';

let sequelize;
if (dialect === 'mysql') {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'medibook',
    process.env.DB_USER || 'medibook',
    process.env.DB_PASSWORD || 'medibook',
    {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      dialect: 'mysql',
      logging: false,
      pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    }
  );
} else {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || './medibook.sqlite',
    logging: false,
    // SQLite handles one writer at a time: a single pooled connection makes
    // concurrent Sequelize transactions queue instead of colliding (and keeps
    // ':memory:' databases alive across requests in tests). MySQL above uses
    // a real pool + row locks instead.
    pool: { max: 1, min: 1, idle: 3600000 },
  });
}

module.exports = sequelize;
