'use strict';

const { MESSAGES, deliver, parseMessage } = require('../../../utils/submissions');

module.exports = {
  async handleSubmit(ctx) {
    const body = ctx.request.body ?? {};

    // Приховане поле заповнюють лише боти.
    if (body._hp) return { ok: true };

    const data = parseMessage(body);
    if (!data) {
      ctx.status = 400;
      return { ok: false, error: 'invalid' };
    }

    try {
      const item = await strapi.documents(MESSAGES).create({ data });
      await deliver(strapi, MESSAGES, item);
      return { ok: true };
    } catch (error) {
      if (error.name === 'ValidationError') {
        ctx.status = 400;
        return { ok: false, error: 'invalid' };
      }
      strapi.log.error(`Contact form: ${error.stack}`);
      ctx.status = 500;
      return { ok: false, error: 'server' };
    }
  },
};
