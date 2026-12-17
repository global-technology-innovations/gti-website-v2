'use strict';

const { rm } = require('node:fs/promises');

/**
 * Стоїть одразу після strapi::body. Strapi зберігає файли запиту на диск на будь-якій адресі,
 * а прибирає лише поле «files», тому список запам'ятовуємо тут і стираємо все самі.
 */
module.exports = () => async (ctx, next) => {
  const files = Object.values(ctx.request.files ?? {}).flat();

  try {
    return await next();
  } finally {
    await Promise.all(files.map((file) => rm(file.filepath, { force: true })));
  }
};
