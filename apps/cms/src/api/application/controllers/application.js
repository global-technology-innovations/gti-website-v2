'use strict';

const { readFile } = require('node:fs/promises');
const { APPLICATIONS, deliver, parseApplication } = require('../../../utils/submissions');

const MAX_CV_SIZE = 5 * 1024 * 1024;

const parseJson = (value) => {
  try {
    const result = typeof value === 'string' ? JSON.parse(value) : value;
    return result && typeof result === 'object' ? result : {};
  } catch {
    return {};
  }
};

/** undefined — файлу немає, null — файл не PDF або завеликий. */
const readCv = async (file) => {
  if (!file) return undefined;
  if (Array.isArray(file) || file.size > MAX_CV_SIZE) return null;

  const content = await readFile(file.filepath);
  if (!content.subarray(0, 5).equals(Buffer.from('%PDF-'))) return null;

  const name = (file.originalFilename ?? 'cv').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\.pdf$/i, '').slice(0, 100);
  return { filename: `${name || 'cv'}.pdf`, content };
};

module.exports = {
  async submit(ctx) {
    const body = parseJson(ctx.request.body?.data);
    if (body._hp) return { ok: true, cvDelivered: null };

    try {
      const data = parseApplication(body);
      const cv = await readCv(ctx.request.files?.['files.cv']);

      if (!data || cv === null) {
        ctx.status = 400;
        return { ok: false, error: 'invalid' };
      }

      const item = await strapi.documents(APPLICATIONS).create({ data: { ...data, hadCv: Boolean(cv) } });
      const delivered = await deliver(strapi, APPLICATIONS, item, cv);
      return { ok: true, cvDelivered: cv ? delivered : null };
    } catch (error) {
      if (error.name === 'ValidationError') {
        ctx.status = 400;
        return { ok: false, error: 'invalid' };
      }
      strapi.log.error(`Application form: ${error.stack}`);
      ctx.status = 500;
      return { ok: false, error: 'server' };
    }
  },
};
