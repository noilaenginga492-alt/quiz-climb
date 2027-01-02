require('dotenv').config();
const { Sequelize } = require('sequelize');
const env = process.env.NODE_ENV || 'development';
const config = require('../config/config')[env];

async function wipe() {
  const sequelize = config.url
    ? new Sequelize(config.url, config)
    : new Sequelize(config.database, config.username, config.password, config);

  try {
    await sequelize.authenticate();
    const dialect = sequelize.getDialect();

    if (dialect === 'postgres') {
      await sequelize.query('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;');
    } else if (dialect === 'mysql') {
      await sequelize.query('SET FOREIGN_KEY_CHECKS = 0;');
      const [tables] = await sequelize.query('SHOW TABLES;');
      for (const row of tables) {
        const table = Object.values(row)[0];
        await sequelize.query('DROP TABLE IF EXISTS ' + table + ';');
      }
      await sequelize.query('SET FOREIGN_KEY_CHECKS = 1;');
    } else {
      await sequelize.drop();
    }
    console.log('Database wiped successfully.');
  } finally {
    await sequelize.close();
  }
}

wipe().catch((err) => {
  console.error(err);
  process.exit(1);
});
