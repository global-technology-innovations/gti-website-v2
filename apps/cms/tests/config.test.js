const test = require('node:test');
const assert = require('node:assert/strict');

const load = (name, values) => {
  const env = (key, fallback) => values[key] ?? fallback;
  env.int = (key, fallback) => (values[key] === undefined ? fallback : Number(values[key]));
  env.bool = (key, fallback) => (values[key] === undefined ? fallback : values[key] === 'true');
  env.array = (key, fallback) => values[key]?.split(',') ?? fallback;
  return require(`../config/${name}`)({ env });
};

const production = { NODE_ENV: 'production' };

test('production refuses to fall back to local disk or to run half configured', () => {
  assert.throws(() => load('database', production), /DATABASE_HOST/);
  assert.throws(() => load('plugins', production), /SPACES_BUCKET/);
  assert.throws(() => load('gti', production), /RESEND_API_KEY/);
  assert.throws(() => load('gti', { ...production, RESEND_API_KEY: 'x' }), /SITE_API_TOKEN/);
  assert.throws(() => load('server', production), /PUBLIC_URL/);
  assert.throws(() => load('middlewares', production), /SITE_URL/);
});

test('production Postgres verifies the server certificate', () => {
  const { connection } = load('database', { ...production, DATABASE_HOST: 'db', DATABASE_CA: 'CERT' });
  assert.equal(connection.client, 'postgres');
  assert.deepEqual(connection.connection.ssl, { ca: 'CERT', rejectUnauthorized: true });
});

test('the admin may show media from Spaces, and only the site may call the forms', () => {
  const middlewares = load('middlewares', {
    SPACES_CDN_URL: 'https://gti.fra1.cdn.digitaloceanspaces.com/media',
    SITE_URL: 'https://www.global-technology-innovations.com, https://gti.ondigitalocean.app',
  });
  const config = (name) => middlewares.find((item) => item.name === name).config;
  const { directives } = config('strapi::security').contentSecurityPolicy;
  for (const directive of ['img-src', 'media-src']) {
    assert.ok(directives[directive].includes('https://gti.fra1.cdn.digitaloceanspaces.com'));
  }
  assert.deepEqual(config('strapi::cors').origin, [
    'https://www.global-technology-innovations.com',
    'https://gti.ondigitalocean.app',
  ]);
});
