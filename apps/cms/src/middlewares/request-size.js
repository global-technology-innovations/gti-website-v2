'use strict';

// CV до 5 МБ плюс решта полів. Більші файли приймає лише медіатека адмінки.
const LIMIT = 6 * 1024 * 1024;
const READ_ONLY = ['GET', 'HEAD', 'OPTIONS'];

const refuse = (ctx, status) => {
  ctx.status = status;
  ctx.body = { ok: false, error: 'too_large' };
};

/**
 * Тіло запиту Strapi читає на будь-якій адресі, навіть неіснуючій, тому завеликі запити
 * відхиляємо ще до цього.
 */
module.exports = () => async (ctx, next) => {
  if (READ_ONLY.includes(ctx.method)) return next();

  const isMediaLibrary = /^\/+upload(\/|$)/i.test(ctx.path);
  if (!isMediaLibrary) {
    if (ctx.get('transfer-encoding')) return refuse(ctx, 411);
    if (Number(ctx.get('content-length')) > LIMIT) return refuse(ctx, 413);
  }

  return next();
};
