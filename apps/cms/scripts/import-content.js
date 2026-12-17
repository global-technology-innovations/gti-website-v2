'use strict';

/**
 * Перше наповнення CMS: 17 послуг шістьма мовами і чернетки об'єктів портфоліо з фото.
 * Можна запускати повторно: записи, які вже є, скрипт не чіпає.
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

const importServices = async (strapi, upload) => {
  const documents = strapi.documents(SERVICE);
  let created = 0;

  for (const { image, locales } of readJson('content/services.json')) {
    const { [DEFAULT_LOCALE]: main, ...translations } = locales;
    const existing = await documents.findFirst({ locale: DEFAULT_LOCALE, filters: { slug: main.slug } });
    if (existing) continue;

    const imageId = await upload(image, main.title);
    const { documentId } = await documents.create({ locale: DEFAULT_LOCALE, data: { ...main, image: imageId } });
    for (const [locale, data] of Object.entries(translations)) {
      await documents.update({ documentId, locale, data: { ...data, image: imageId } });
    }
    await documents.publish({ documentId, locale: '*' });
    created += 1;
  }

  strapi.log.info(`Послуги: додано ${created}.`);
};

const importProjects = async (strapi, upload) => {
  if (!fs.existsSync(path.join(ROOT, 'content/projects.json'))) return;

  const documents = strapi.documents(PROJECT);
  let created = 0;

  for (const project of readJson('content/projects.json').projects) {
    const existing = await documents.findFirst({ locale: DEFAULT_LOCALE, filters: { slug: project.id } });
    if (existing) continue;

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
    created += 1;
  }

  strapi.log.info(`Об'єкти: додано ${created} чернеток.`);
};

const main = async () => {
  const appDir = path.join(__dirname, '..');
  const strapi = await createStrapi({ appDir, distDir: appDir }).load();
  const upload = createUploader(strapi);

  await importServices(strapi, upload);
  await importProjects(strapi, upload);
  await strapi.destroy();
};

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  }
);
