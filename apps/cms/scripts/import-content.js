'use strict';

/**
 * Перше наповнення CMS: 17 послуг шістьма мовами і чернетки об'єктів портфоліо з фото.
 * Можна запускати повторно: перерваний імпорт продовжиться, а завершені записи скрипт більше не чіпає.
 *
 *   pnpm --filter cms-gti import-content
 *
 * Послуги публікуються одразу. Об'єкти лишаються чернетками: у них бракує фактів від клієнта.
 */
const fs = require('node:fs');
const path = require('node:path');
const { createStrapi } = require('@strapi/strapi');

const ROOT = path.join(__dirname, '../../..');
const PHOTOS = path.join(ROOT, 'content/photos');
const VIDEOS = path.join(ROOT, 'backups/videos-web');
const DEFAULT_LOCALE = 'uk';
const MIME = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4' };

const SERVICE = 'api::service.service';
const PROJECT = 'api::project.project';

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));

const createUploader = (strapi) => {
  const uploaded = new Map();

  return async (file, alternativeText) => {
    if (uploaded.has(file)) return uploaded.get(file);

    const existing = await strapi.db.query('plugin::upload.file').findOne({ where: { name: file } });
    if (existing) {
      uploaded.set(file, existing.id);
      return existing.id;
    }

    const extension = path.extname(file).toLowerCase();
    const filepath = path.join(extension === '.mp4' ? VIDEOS : PHOTOS, file);
    if (!fs.existsSync(filepath)) {
      strapi.log.warn(`Немає файлу ${filepath}, пропускаю.`);
      return null;
    }

    const [result] = await strapi
      .plugin('upload')
      .service('upload')
      .upload({
        data: { fileInfo: { name: file, alternativeText } },
        files: {
          filepath,
          originalFilename: file,
          mimetype: MIME[extension],
          size: fs.statSync(filepath).size,
        },
      });
    uploaded.set(file, result.id);
    return result.id;
  };
};

/** Позначки про завершені записи: перерваний імпорт можна продовжити, а правки клієнта лишаються недоторканими. */
const createProgress = (strapi, name) => {
  const store = strapi.store({ type: 'core', name: 'gti-imported', key: name });
  let done;

  return {
    has: async (id) => {
      done ??= (await store.get()) ?? [];
      return done.includes(id);
    },
    add: async (id) => {
      done.push(id);
      await store.set({ value: done });
    },
  };
};

const importServices = async (strapi, upload) => {
  const documents = strapi.documents(SERVICE);
  const progress = createProgress(strapi, 'services');
  let completed = 0;

  for (const { id, image, locales } of readJson('content/services.json')) {
    if (await progress.has(id)) continue;

    const { [DEFAULT_LOCALE]: main, ...translations } = locales;
    const imageId = await upload(image, main.title);
    const existing = await documents.findFirst({ locale: DEFAULT_LOCALE, filters: { slug: main.slug } });
    const { documentId } =
      existing ?? (await documents.create({ locale: DEFAULT_LOCALE, data: { ...main, image: imageId } }));

    for (const [locale, data] of Object.entries(translations)) {
      const draft = await documents.findOne({ documentId, locale });
      if (!draft) await documents.update({ documentId, locale, data: { ...data, image: imageId } });
    }
    await documents.publish({ documentId, locale: '*' });
    await progress.add(id);
    completed += 1;
  }

  strapi.log.info(`Послуги: завантажено ${completed}.`);
};

const importProjects = async (strapi, upload) => {
  if (!fs.existsSync(path.join(ROOT, 'content/projects.json'))) return;

  const documents = strapi.documents(PROJECT);
  const progress = createProgress(strapi, 'projects');
  let completed = 0;

  for (const project of readJson('content/projects.json').projects) {
    if (await progress.has(project.id)) continue;

    const existing = await documents.findFirst({ locale: DEFAULT_LOCALE, filters: { slug: project.id } });
    if (!existing) {
      const media = [];
      for (const file of [...project.photos, ...project.videos]) {
        const id = await upload(file, project.title);
        if (id) media.push(id);
      }

      await documents.create({
        locale: DEFAULT_LOCALE,
        data: {
          title: project.title,
          slug: project.id,
          shortDescription: project.shortDescription,
          location: project.location,
          projectStatus: 'completed',
          mainImage: project.photos.length ? media[0] : null,
          images: media,
        },
      });
      completed += 1;
    }
    await progress.add(project.id);
  }

  strapi.log.info(`Об'єкти: завантажено ${completed} чернеток.`);
};

/** Скрипт працює поруч із робочою CMS, тому не повинен робити за неї нічого, крім завантаження контенту. */
const prepareEnvironment = () => {
  if (process.env.DATABASE_HOST && !process.env.SPACES_BUCKET) {
    throw new Error('Задайте SPACES_*: інакше фото лишаться на цьому комп\'ютері, а не у сховищі сайту.');
  }

  Object.assign(process.env, {
    CRON_ENABLED: 'false',
    // CMS на сервері працює в UTC: без цього дати записів зсуваються на різницю з місцевим часом.
    TZ: 'UTC',
    SITE_API_TOKEN: '',
    DO_API_TOKEN: '',
    STRAPI_TELEMETRY_DISABLED: 'true',
  });
  for (const name of ['APP_KEYS', 'API_TOKEN_SALT', 'ADMIN_JWT_SECRET', 'TRANSFER_TOKEN_SALT']) {
    process.env[name] ||= 'import-only';
  }
};

const main = async () => {
  prepareEnvironment();

  const appDir = path.join(__dirname, '..');
  const strapi = await createStrapi({ appDir, distDir: appDir }).load();
  const upload = createUploader(strapi);

  await importServices(strapi, upload);
  await importProjects(strapi, upload);
  await strapi.destroy();
};

module.exports = { importProjects, importServices };

if (require.main === module) {
  main().then(
    () => process.exit(0),
    (error) => {
      console.error(error);
      process.exit(1);
    }
  );
}
