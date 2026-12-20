'use strict';

const { createLimiter } = require('./limiter');

const MESSAGES = 'api::contact-message.contact-message';
const APPLICATIONS = 'api::application.application';

// Лише латиниця: «ján@…» майже завжди описка на словацькій розкладці. Таке саме правило в lib/email.ts сайту.
const EMAIL = /^[\w%+'-]+(?:\.[\w%+'-]+)*@(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z][a-z\d-]*[a-z\d]$/i;
const PHONE = /^\+?[\d\s()./-]{5,39}$/;
const KEEP_MONTHS = 6;
const RESEND_AFTER_MS = 2 * 60 * 1000;

// Запобіжник від спаму: решта листів піде пізніше, за розкладом. Самі заявки зберігаються завжди.
const withinMailBudget = createLimiter({ max: 100, windowMs: 60 * 60 * 1000 });

const text = (value, max) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' || value.length > max) return null;
  return value.trim() || undefined;
};

const matching = (value, max, pattern) => {
  const result = text(value, max);
  return result && !pattern.test(result) ? null : result;
};

// undefined — поле порожнє, null — поле некоректне.
const parse = (fields, required) => {
  const invalid =
    Object.values(fields).includes(null) || required.some((name) => fields[name] === undefined);
  return invalid ? null : fields;
};

const parseMessage = (body) => {
  const fields = parse(
    {
      name: text(body.name, 200),
      email: matching(body.email, 254, EMAIL),
      phone: matching(body.phone, 40, PHONE),
      message: text(body.message, 5000),
    },
    ['name']
  );
  if (!fields || !(fields.email || fields.phone)) return null;
  return { ...fields, message: fields.message ?? 'Без повідомлення, просить передзвонити.' };
};

const parseApplication = (body) =>
  parse(
    {
      name: text(body.name, 200),
      email: matching(body.email, 254, EMAIL),
      phone: matching(body.phone, 40, PHONE),
      coverText: text(body.coverText, 5000),
      jobTitle: text(body.jobTitle, 300),
    },
    ['name', 'phone', 'coverText']
  );

const oneLine = (value) => value.replace(/\s+/g, ' ');

const mailFor = {
  [MESSAGES]: (item) => ({
    subject: oneLine(`Повідомлення із сайту: ${item.name}`),
    text: [
      `Ім'я: ${item.name}`,
      `Телефон: ${item.phone ?? '—'}`,
      `Email: ${item.email ?? '—'}`,
      '',
      item.message,
    ].join('\n'),
  }),
  [APPLICATIONS]: (item, cv) => ({
    subject: oneLine(`Заявка на вакансію: ${item.name}${item.jobTitle ? `, ${item.jobTitle}` : ''}`),
    text: [
      `Вакансія: ${item.jobTitle ?? '—'}`,
      `Ім'я: ${item.name}`,
      `Телефон: ${item.phone}`,
      `Email: ${item.email ?? '—'}`,
      item.hadCv && !cv
        ? 'CV не вдалося доставити, попросіть кандидата надіслати його ще раз.'
        : `CV: ${cv ? 'у вкладенні' : 'немає'}`,
      '',
      item.coverText,
    ].join('\n'),
    attachments: cv && [{ filename: cv.filename, content: cv.content.toString('base64') }],
  }),
};

/** Надсилає збережену заявку. Помилка пошти не скасовує заявку, її надішле resendUnsent. */
const deliver = async (strapi, uid, item, cv) => {
  if (!withinMailBudget('all')) return false;

  const { send } = strapi.plugin('email').provider;
  const mail = { to: strapi.config.get('gti.mail.to'), ...mailFor[uid](item, cv) };
  const update = (data) => strapi.documents(uid).update({ documentId: item.documentId, data });

  try {
    const sent = await send({ ...mail, replyTo: item.email ?? undefined }).catch((error) => {
      // Поштовий сервіс міг не прийняти адресу відвідувача. Вона є й у тексті листа.
      if (item.email && error.status >= 400 && error.status < 500 && error.status !== 429) return send(mail);
      throw error;
    });
    if (!sent) return false;
  } catch (error) {
    strapi.log.error(`Submission ${item.documentId} is stored but not mailed: ${error.message}`);
    await update({ mailAttempts: (item.mailAttempts ?? 0) + 1 });
    return false;
  }

  await update({ emailSent: true });
  return true;
};

const resendUnsent = async (strapi, now = new Date()) => {
  for (const uid of [MESSAGES, APPLICATIONS]) {
    const items = await strapi.documents(uid).findMany({
      filters: { emailSent: false, createdAt: { $lt: new Date(now.getTime() - RESEND_AFTER_MS) } },
      // Листи, які вперто не йдуть, не повинні затримувати нові.
      sort: ['mailAttempts:asc', 'createdAt:asc'],
      limit: 50,
    });
    for (const item of items) await deliver(strapi, uid, item);
  }
};

/** Персональні дані зберігаємо шість місяців, як обіцяє політика конфіденційності. */
const deleteExpired = async (strapi, now = new Date()) => {
  const border = new Date(now);
  border.setMonth(border.getMonth() - KEEP_MONTHS);

  for (const uid of [MESSAGES, APPLICATIONS]) {
    const { count } = await strapi.db.query(uid).deleteMany({ where: { createdAt: { $lt: border } } });
    if (count) strapi.log.info(`Deleted ${count} expired submissions (${uid}).`);
  }
};

module.exports = {
  APPLICATIONS,
  MESSAGES,
  deleteExpired,
  deliver,
  parseApplication,
  parseMessage,
  resendUnsent,
};
