'use strict';

const { createMailer } = require('./utils/mailer');
const { createRebuilder } = require('./utils/site-rebuild');
const { ensureLocales } = require('./utils/locales');
const { ensureSiteToken } = require('./utils/site-token');
const { onMediaChange, protectUsedMedia } = require('./utils/media');

const SITE_CONTENT = new Set(
  ['service', 'project', 'job', 'blog-article', 'blog-category'].map((name) => `api::${name}.${name}`)
);

const changesSite = ({ uid, action, params }) =>
  SITE_CONTENT.has(uid) &&
  (['publish', 'unpublish', 'delete'].includes(action) ||
    (['create', 'update'].includes(action) && params.status === 'published'));

module.exports = {
  register({ strapi }) {
    const store = strapi.store({ type: 'core', name: 'gti', key: 'siteRebuild' });

    strapi.siteRebuilder = createRebuilder({
      ...strapi.config.get('gti.rebuild'),
      store: { get: () => store.get(), set: (value) => store.set({ value }) },
      notify: (reason) =>
        strapi.plugin('email').provider.send({
          to: strapi.config.get('gti.mail.to'),
          subject: 'Сайт не оновлюється після змін у CMS',
          text: [
            'CMS кілька разів не змогла запустити оновлення сайту. Зміни збережені, але на сайті їх поки не видно.',
            'Спроби тривають кожні 10 хвилин. Якщо лист про це прийшов, перекажіть його розробнику.',
            '',
            `Причина: ${reason}. Найчастіше це прострочений ключ DO_API_TOKEN (див. docs/deploy.md).`,
          ].join('\n'),
        }),
      log: strapi.log,
    });

    strapi.documents.use(async (context, next) => {
      const result = await next();
      if (changesSite(context)) strapi.siteRebuilder.schedule();
      return result;
    });
  },

  async bootstrap({ strapi }) {
    // Плагін пошти приймає лише пакети з npm, тому наш відправник підставляємо тут.
    strapi.plugin('email').provider = createMailer({ ...strapi.config.get('gti.mail'), log: strapi.log });

    protectUsedMedia(strapi);
    onMediaChange(strapi, () => strapi.siteRebuilder.schedule());

    await ensureLocales(strapi);
    await ensureSiteToken(strapi, strapi.config.get('gti.siteApiToken'));

    // Прохання, яке не встигло виконатися до перезапуску.
    strapi.siteRebuilder.retry();
  },
};
