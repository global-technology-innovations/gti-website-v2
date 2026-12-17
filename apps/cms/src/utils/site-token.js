'use strict';

const NAME = 'Збірка сайту';
const READABLE = ['service', 'project', 'job', 'blog-article', 'blog-category'];

/**
 * Ключ, яким збірка сайту читає контент. Значення задає SITE_API_TOKEN, тому його не треба
 * створювати вручну в адмінці. Заявки з форм цим ключем прочитати не можна.
 */
const ensureSiteToken = async (strapi, accessKey) => {
  if (!accessKey) return;

  const tokens = strapi.service('admin::api-token');
  const permissions = READABLE.flatMap((name) => [`api::${name}.${name}.find`, `api::${name}.${name}.findOne`]);
  const existing = await strapi.db.query('admin::api-token').findOne({ where: { name: NAME } });

  const token = existing
    ? await tokens.update(existing.id, { type: 'custom', permissions })
    : await tokens.create({
        name: NAME,
        description: 'Створюється автоматично зі змінної SITE_API_TOKEN.',
        kind: 'content-api',
        type: 'custom',
        lifespan: null,
        permissions,
      });

  await strapi.db.query('admin::api-token').update({
    where: { id: token.id },
    data: { accessKey: tokens.hash(accessKey), encryptedKey: null },
  });
};

module.exports = { ensureSiteToken };
