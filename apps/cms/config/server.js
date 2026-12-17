const cronTasks = require('./cron-tasks');

module.exports = ({ env }) => {
  const url = env('PUBLIC_URL');

  if (!url && env('NODE_ENV') === 'production') {
    throw new Error('PUBLIC_URL is required in production: admin password reset links are built from it.');
  }

  return {
    host: env('HOST', '0.0.0.0'),
    port: env.int('PORT', 1337),
    url,
    proxy: { koa: true },
    dirs: { public: env('PUBLIC_DIR', './public') },
    app: {
      keys: env.array('APP_KEYS'),
    },
    cron: { enabled: env.bool('CRON_ENABLED', true), tasks: cronTasks },
  };
};
