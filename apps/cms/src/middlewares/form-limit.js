'use strict';

const { createLimiter } = require('../utils/limiter');

const TEN_MINUTES = 10 * 60 * 1000;

const perVisitor = createLimiter({ max: 5, windowMs: TEN_MINUTES });
// Запобіжник, якщо спам іде з багатьох адрес: щоб не вичерпати ліміт листів.
const overall = createLimiter({ max: 100, windowMs: 60 * 60 * 1000 });

module.exports = () => async (ctx, next) => {
  // App Platform передає справжню адресу відвідувача в цьому заголовку.
  const visitor = ctx.get('do-connecting-ip') || ctx.ip;

  if (!perVisitor(visitor) || !overall('all')) {
    ctx.status = 429;
    ctx.body = { ok: false, error: 'too_many' };
    return undefined;
  }

  return next();
};
