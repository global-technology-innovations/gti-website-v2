'use strict';

const { isIPv6 } = require('node:net');
const { createLimiter } = require('../utils/limiter');

const allow = createLimiter({ max: 10, windowMs: 10 * 60 * 1000 });

// Одному користувачеві IPv6 належить ціла мережа /64, тому рахуємо її як одну адресу.
const toNetwork = (address) => {
  if (!isIPv6(address) || address.startsWith('::ffff:')) return address;

  const [head, tail = ''] = address.split('::');
  const start = head.split(':').filter(Boolean);
  const end = tail.split(':').filter(Boolean);
  const groups = [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill('0'), ...end];
  return groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(':');
};

module.exports = () => async (ctx, next) => {
  // App Platform передає справжню адресу відвідувача в цьому заголовку.
  if (allow(toNetwork(ctx.get('do-connecting-ip') || ctx.ip))) return next();

  ctx.status = 429;
  ctx.body = { ok: false, error: 'too_many' };
  return undefined;
};
