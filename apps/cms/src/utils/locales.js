'use strict';

const LOCALES = { uk: 'Українська', sk: 'Slovenčina', cs: 'Čeština', en: 'English', de: 'Deutsch', fr: 'Français' };

const ensureLocales = async (strapi) => {
  const service = strapi.plugin('i18n').service('locales');

  for (const [code, name] of Object.entries(LOCALES)) {
    const existing = await service.findByCode(code);
    if (!existing) await service.create({ code, name });
  }

  // Типова мова нової бази — англійська. Якщо клієнт змінить її сам, більше не втручаємося.
  const store = strapi.store({ type: 'core', name: 'gti' });
  if (!(await store.get({ key: 'defaultLocaleSet' }))) {
    await service.setDefaultLocale({ code: 'uk' });
    await store.set({ key: 'defaultLocaleSet', value: true });
  }
};

module.exports = { ensureLocales };
