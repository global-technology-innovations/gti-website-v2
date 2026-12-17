'use strict';

const { createMailer } = require('./utils/mailer');
const { createRebuilder } = require('./utils/site-rebuild');
const { ensureLocales } = require('./utils/locales');
const { ensureSiteToken } = require('./utils/site-token');

const SITE_CONTENT = new Set(
  ['service', 'project', 'job', 'blog-article', 'blog-category'].map((name) => `api::${name}.${name}`)
);

const changesSite = ({ uid, action, params }) =>
  SITE_CONTENT.has(uid) &&
  (['publish', 'unpublish', 'delete'].includes(action) ||
    (['create', 'update'].includes(action) && params.status === 'published'));

module.exports = {
  register({ strapi }) {
    const rebuilder = createRebuilder({ ...strapi.config.get('gti.rebuild'), log: strapi.log });

    strapi.documents.use(async (context, next) => {
      const result = await next();
      if (changesSite(context)) rebuilder.schedule();
      return result;
    });
  },

  async bootstrap({ strapi }) {
    // Плагін пошти приймає лише пакети з npm, тому наш відправник підставляємо тут.
    strapi.plugin('email').provider = createMailer({ ...strapi.config.get('gti.mail'), log: strapi.log });

    await ensureLocales(strapi);
    await ensureSiteToken(strapi, strapi.config.get('gti.siteApiToken'));
  },
};
