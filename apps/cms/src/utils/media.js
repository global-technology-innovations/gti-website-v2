'use strict';

const { errors } = require('@strapi/utils');

const FILE = 'plugin::upload.file';

/**
 * Не дає видалити файл, який десь використовується: без головного фото сторінка зникла б із сайту
 * під час наступної збірки. Strapi спершу стирає файл у сховищі, тому перевіряємо раніше, у самій службі.
 */
const protectUsedMedia = (strapi) => {
  const service = strapi.plugin('upload').service('upload');
  const { remove } = service;

  service.remove = async (file) => {
    const { related = [] } = (await strapi.db.query(FILE).findOne({ where: { id: file.id }, populate: { related: true } })) ?? {};
    const titles = [...new Set(related.map((entry) => entry.title ?? entry.name).filter(Boolean))];

    if (related.length) {
      throw new errors.ApplicationError(
        `Файл «${file.name}» використовується${titles.length ? ` в: ${titles.slice(0, 3).join(', ')}` : ''}. Спершу замініть його там.`
      );
    }
    return remove(file);
  };
};

/** Медіатека змінює файли повз документи, тому за нею стежимо окремо. */
const onMediaChange = (strapi, callback) => {
  strapi.db.lifecycles.subscribe({ models: [FILE], afterUpdate: callback, afterDelete: callback });
};

module.exports = { onMediaChange, protectUsedMedia };
