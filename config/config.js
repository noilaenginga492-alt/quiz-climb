require('dotenv').config();

const baseConfig = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  dialect: 'mysql',
  logging: false,
};

const sslConfig =
  process.env.DB_SSL === 'true'
    ? {
        dialectOptions: {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        },
      }
    : {};

module.exports = {
  development: { ...baseConfig, ...sslConfig },
  test: { ...baseConfig, ...sslConfig },
  production: { ...baseConfig, ...sslConfig },
};
