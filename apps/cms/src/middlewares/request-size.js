'use strict';

const { rm } = require('node:fs/promises');

// CV до 5 МБ плюс решта полів. Адмінка завантажує файли через /upload, її це не стосується.
const LIMIT = 6 * 1024 * 1024;

/** Відмовляє завеликим запитам до публічного API ще до читання і прибирає тимчасові файли. */
module.exports = () => async (ctx, next) => {
  const isPublicWrite = /^\/+api(\/|$)/i.test(ctx.path) && !['GET', 'HEAD', 'OPTIONS'].includes(ctx.method);
  if (!isPublicWrite) return next();

  const length = Number(ctx.get('content-length'));
  if (!ctx.get('content-length') || Number.isNaN(length) || length > LIMIT) {
    ctx.status = length > LIMIT ? 413 : 411;
    ctx.body = { ok: false, error: 'too_large' };
    return undefined;
  }

  try {
    return await next();
  } finally {
    const files = Object.values(ctx.request.files ?? {}).flat();
    await Promise.all(files.map((file) => rm(file.filepath, { force: true })));
  }
};
