const test = require('node:test');
const assert = require('node:assert/strict');
const { setTimeout: wait } = require('node:timers/promises');
const { SITE_TOKEN, startCms } = require('./helpers');

let cms;
let visitor = 0;

const MESSAGES = 'api::contact-message.contact-message';
const APPLICATIONS = 'api::application.application';
const SERVICES = 'api::service.service';

// Кожен тест приходить з нової адреси, щоб обмеження частоти не заважали одне одному.
const newVisitor = () => ({ 'do-connecting-ip': `203.0.113.${(visitor += 1)}` });

const postContact = (body, headers = newVisitor()) =>
  fetch(`${cms.url}/api/contact-form`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

const postApplication = (data, file) => {
  const form = new FormData();
  form.append('data', JSON.stringify(data));
  if (file) form.append('files.cv', new Blob([file.content], { type: 'application/pdf' }), file.name);
  return fetch(`${cms.url}/api/applications`, { method: 'POST', headers: newVisitor(), body: form });
};

const get = (path, token) =>
  fetch(`${cms.url}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

const message = { name: 'Ján Novák', email: 'jan@example.test', phone: '+421917000000', message: 'Dobrý deň' };
const application = { name: 'Ivan', phone: '+421917000001', email: 'ivan@example.test', coverText: 'Мулярна справа' };
const pdf = { name: 'cv.pdf', content: '%PDF-1.4 test' };

test.before(async () => {
  cms = await startCms();
});

test.after(async () => {
  await cms.stop();
});

test.beforeEach(() => {
  cms.outside.mails.length = 0;
  cms.outside.mailDown = false;
});

test('content is closed to anonymous visitors and open to the site token', async () => {
  for (const path of ['services', 'projects', 'jobs', 'blog-articles', 'blog-categories']) {
    assert.equal((await get(`/api/${path}`)).status, 401, path);
    assert.equal((await get(`/api/${path}`, 'wrong')).status, 401, path);
    assert.equal((await get(`/api/${path}`, SITE_TOKEN)).status, 200, path);
  }
});

test('the site token cannot read submissions, files or write content', async () => {
  for (const path of ['applications', 'contact-messages']) {
    assert.ok([404, 405].includes((await get(`/api/${path}`, SITE_TOKEN)).status), path);
  }
  assert.equal((await get('/api/upload/files', SITE_TOKEN)).status, 403);
  const write = await fetch(`${cms.url}/api/services`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${SITE_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: { title: 'x' } }),
  });
  assert.equal(write.status, 403);
});

test('there is no public registration', async () => {
  const response = await fetch(`${cms.url}/api/auth/local/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'a', email: 'a@example.test', password: 'Password1' }),
  });
  assert.ok([404, 405].includes(response.status));
});

test('all six languages exist and Ukrainian is the default', async () => {
  const locales = await cms.strapi.plugin('i18n').service('locales').find();
  assert.deepEqual(locales.map((locale) => locale.code).sort(), ['cs', 'de', 'en', 'fr', 'sk', 'uk']);
  assert.equal(await cms.strapi.plugin('i18n').service('locales').getDefaultLocale(), 'uk');
});

test('a message is stored and mailed', async () => {
  const response = await postContact(message);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });

  const stored = await cms.strapi.documents(MESSAGES).findFirst({ filters: { name: message.name } });
  assert.equal(stored.emailSent, true);

  const [mail] = cms.outside.mails;
  assert.deepEqual(mail.to, ['office@example.test']);
  assert.equal(mail.reply_to, message.email);
  assert.match(mail.text, /Dobrý deň/);
});

test('invalid messages are refused', async () => {
  const nested = `${Array.from({ length: 3000 }, (_, i) => `g${i}`).join(':')}:u@ex.co`;
  const invalid = [
    { ...message, name: '' },
    { ...message, message: '   ' },
    { ...message, name: 'x'.repeat(201) },
    { ...message, message: 'x'.repeat(5001) },
    { ...message, email: 'not-an-email' },
    { ...message, email: nested },
    { ...message, email: undefined, phone: undefined },
    { ...message, name: { $ne: null } },
  ];
  for (const body of invalid) {
    const response = await postContact(body);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { ok: false, error: 'invalid' });
  }
  assert.equal(cms.outside.mails.length, 0);
});

test('a line break in the name cannot add a mail header', async () => {
  await postContact({ ...message, name: 'Eva\r\nBcc: spam@example.test' });
  assert.ok(!/[\r\n]/.test(cms.outside.mails[0].subject));
});

test('a bot that fills the hidden field gets success but nothing is stored', async () => {
  const response = await postContact({ ...message, name: 'Bot', _hp: 'x' });
  assert.equal(response.status, 200);
  assert.equal(await cms.strapi.documents(MESSAGES).count({ filters: { name: 'Bot' } }), 0);
});

test('the sixth submission within ten minutes is refused', async () => {
  const headers = newVisitor();
  const statuses = [];
  for (let i = 0; i < 6; i += 1) statuses.push((await postContact(message, headers)).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
  assert.equal((await postContact(message)).status, 200);
});

test('an oversized request is refused before it is read', async () => {
  const response = await postContact({ ...message, message: 'x'.repeat(7 * 1024 * 1024) });
  assert.equal(response.status, 413);
});

test('when mail is down the message is kept, the visitor sees success and it is sent later', async () => {
  cms.outside.mailDown = true;
  const response = await postContact({ ...message, name: 'Later' });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });

  const find = () => cms.strapi.documents(MESSAGES).findFirst({ filters: { name: 'Later' } });
  assert.equal((await find()).emailSent, false);

  cms.outside.mailDown = false;
  await require('../src/utils/submissions').resendUnsent(cms.strapi, new Date(Date.now() + 10 * 60 * 1000));
  assert.equal((await find()).emailSent, true);
  assert.equal(cms.outside.mails.length, 1);
});

test('a CV goes out as an attachment and is never stored', async () => {
  const response = await postApplication({ ...application, name: 'With CV' }, pdf);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, cvDelivered: true });

  const [attachment] = cms.outside.mails[0].attachments;
  assert.equal(attachment.filename, 'cv.pdf');
  assert.equal(Buffer.from(attachment.content, 'base64').toString(), pdf.content);
  assert.equal(await cms.strapi.db.query('plugin::upload.file').count(), 0);
});

test('an application without a CV is accepted', async () => {
  const response = await postApplication({ ...application, name: 'No CV' });
  assert.deepEqual(await response.json(), { ok: true, cvDelivered: null });
});

test('the visitor is told when the CV did not arrive', async () => {
  cms.outside.mailDown = true;
  const response = await postApplication({ ...application, name: 'Lost CV' }, pdf);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, cvDelivered: false });

  cms.outside.mailDown = false;
  await require('../src/utils/submissions').resendUnsent(cms.strapi, new Date(Date.now() + 10 * 60 * 1000));
  assert.match(cms.outside.mails.find((mail) => /Lost CV/.test(mail.text)).text, /CV не вдалося доставити/);
});

test('a file that only pretends to be a PDF is refused', async () => {
  const response = await postApplication(application, { name: 'cv.pdf', content: '<html><script>1</script>' });
  assert.equal(response.status, 400);
  assert.equal(cms.outside.mails.length, 0);
});

test('submissions older than six months are deleted', async () => {
  const { deleteExpired } = require('../src/utils/submissions');
  const count = () => cms.strapi.documents(APPLICATIONS).count({});
  const before = await count();
  assert.ok(before > 0);
  await deleteExpired(cms.strapi);
  assert.equal(await count(), before);
  const inSevenMonths = new Date();
  inSevenMonths.setMonth(inSevenMonths.getMonth() + 7);
  await deleteExpired(cms.strapi, inSevenMonths);
  assert.equal(await count(), 0);
});

test('publishing and unpublishing rebuild the site, drafts and forms do not', async () => {
  const category = cms.strapi.documents('api::blog-category.blog-category');
  const rebuilds = async (action) => {
    await wait(120);
    const before = cms.outside.rebuilds;
    const result = await action();
    await wait(120);
    return [cms.outside.rebuilds - before, result];
  };

  const [draft, entry] = await rebuilds(() => category.create({ locale: 'uk', data: { name: 'Поради' } }));
  assert.equal(draft, 0);
  const { documentId } = entry;
  assert.equal((await rebuilds(() => category.publish({ documentId, locale: 'uk' })))[0], 1);
  assert.equal((await rebuilds(() => category.unpublish({ documentId, locale: 'uk' })))[0], 1);
  assert.equal((await rebuilds(() => postContact(message)))[0], 0);
});

test('every content type has the fields the site needs', () => {
  const attributes = (uid) => Object.keys(cms.strapi.contentType(uid).attributes);
  assert.ok(attributes('api::job.job').includes('salary'));
  assert.ok(attributes('api::project.project').includes('projectStatus'));
  assert.ok(attributes('api::project.project').includes('description'));
  assert.ok(attributes(SERVICES).includes('description'));
});
