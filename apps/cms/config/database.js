const path = require('path');

module.exports = ({ env }) => {
  const production = env('NODE_ENV') === 'production';
  const host = env('DATABASE_HOST');

  if (!host) {
    if (production) {
      throw new Error(
        'DATABASE_HOST is required in production: SQLite on the container disk loses all content on every deploy.'
      );
    }

    return {
      connection: {
        client: 'sqlite',
        connection: { filename: path.join(__dirname, '..', env('DATABASE_FILENAME', '.tmp/data.db')) },
        useNullAsDefault: true,
      },
    };
  }

  return {
    connection: {
      client: 'postgres',
      // Окремі параметри, а не DATABASE_URL: sslmode в рядку DigitalOcean перекриває блок ssl.
      connection: {
        host,
        port: env.int('DATABASE_PORT', 5432),
        database: env('DATABASE_NAME', 'strapi'),
        user: env('DATABASE_USERNAME', 'strapi'),
        password: env('DATABASE_PASSWORD'),
        ssl: env.bool('DATABASE_SSL', !['localhost', '127.0.0.1'].includes(host)) ? { ca: env('DATABASE_CA'), rejectUnauthorized: true } : false,
      },
      // Найменша база DigitalOcean дозволяє близько 22 з'єднань.
      pool: { min: 0, max: env.int('DATABASE_POOL_MAX', 8) },
      acquireConnectionTimeout: 60000,
    },
  };
};
