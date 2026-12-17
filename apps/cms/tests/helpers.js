const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const SITE_TOKEN = 'site-token-for-tests-only-0123456789abcdef';

// Приймає листи замість Resend і запити на перезбірку замість DigitalOcean.
const startOutside = async () => {
  const state = { mails: [], rebuilds: 0, mailDown: false, refuseReplyTo: null };
  const server = http.createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => (body += chunk));
    request.on('end', () => {
      if (request.url === '/emails') {
        if (state.mailDown) {
          response.statusCode = 503;
          return response.end('{"message":"down"}');
        }
        const mail = JSON.parse(body);
        if (state.refuseReplyTo && mail.reply_to === state.refuseReplyTo) {
          response.statusCode = 422;
          return response.end('{"message":"invalid reply_to"}');
        }
        state.mails.push(mail);
      } else {
        state.rebuilds += 1;
      }
      return response.end('{"id":"1"}');
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { state, server, url: `http://127.0.0.1:${server.address().port}` };
};

const startCms = async (extra = {}) => {
  const outside = await startOutside();
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'gti-cms-'));
  fs.mkdirSync(path.join(directory, 'public/uploads'), { recursive: true });
  const port = 20000 + Math.floor(Math.random() * 20000);

  Object.assign(process.env, {
    NODE_ENV: 'test',
    ENV_PATH: path.join(directory, 'no-env-file'),
    HOST: '127.0.0.1',
    PORT: String(port),
    APP_KEYS: 'a,b',
    API_TOKEN_SALT: 'salt',
    ADMIN_JWT_SECRET: 'secret',
    TRANSFER_TOKEN_SALT: 'salt',
    ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef',
    DATABASE_FILENAME: path.relative(path.join(__dirname, '..'), path.join(directory, 'test.db')),
    PUBLIC_DIR: path.join(directory, 'public'),
    CRON_ENABLED: 'false',
    STRAPI_TELEMETRY_DISABLED: 'true',
    SITE_API_TOKEN: SITE_TOKEN,
    RESEND_API_KEY: 'test',
    RESEND_API_URL: `${outside.url}/emails`,
    FORMS_TO_EMAIL: 'office@example.test',
    DO_API_URL: outside.url,
    DO_API_TOKEN: 'test',
    DO_SITE_APP_ID: 'site',
    SITE_REBUILD_DELAY_MS: '50',
    ...extra,
  });

  const { createStrapi } = require('@strapi/strapi');
  const appDir = path.join(__dirname, '..');
  const strapi = await createStrapi({ appDir, distDir: appDir, serveAdminPanel: false }).start();
  strapi.log.level = 'fatal';

  return {
    strapi,
    outside: outside.state,
    url: `http://127.0.0.1:${port}`,
    stop: async () => {
      await strapi.destroy();
      outside.server.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
};

module.exports = { SITE_TOKEN, startCms };
