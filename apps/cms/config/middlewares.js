const MEGABYTE = 1024 * 1024;

module.exports = ({ env }) => {
  const siteUrl = env('SITE_URL');

  if (!siteUrl && env('NODE_ENV') === 'production') {
    throw new Error('SITE_URL is required in production: the forms accept requests only from the site.');
  }

  const origins = (siteUrl || 'http://localhost:3000').split(',').map((url) => new URL(url.trim()).origin);
  const cdn = env('SPACES_CDN_URL');
  const media = cdn ? [new URL(cdn).origin] : [];

  return [
    'strapi::logger',
    'strapi::errors',
    {
      name: 'strapi::security',
      config: {
        contentSecurityPolicy: {
          useDefaults: true,
          directives: {
            'connect-src': ["'self'", 'https:'],
            'img-src': ["'self'", 'data:', 'blob:', 'https://market-assets.strapi.io', ...media],
            'media-src': ["'self'", 'data:', 'blob:', ...media],
            upgradeInsecureRequests: null,
          },
        },
      },
    },
    { name: 'strapi::cors', config: { origin: origins } },
    'strapi::query',
    'global::request-size',
    { name: 'strapi::body', config: { formidable: { maxFileSize: 100 * MEGABYTE } } },
    'global::temp-files',
    'strapi::session',
    'strapi::favicon',
    'strapi::public',
  ];
};
