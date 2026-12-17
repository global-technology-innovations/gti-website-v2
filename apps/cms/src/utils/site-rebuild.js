'use strict';

const REPORT_AFTER = 3;

/**
 * Просить DigitalOcean зібрати сайт наново.
 *
 * Кілька публікацій поспіль дають одну збірку. Прохання зберігається в базі, доки не виконане,
 * тому його не губить ні перезапуск CMS, ні збій DigitalOcean: retry() викликають після старту і за розкладом.
 */
const createRebuilder = ({ apiUrl, appId, token, delayMs, store, notify, fetch = globalThis.fetch, log }) => {
  const enabled = Boolean(appId && token);
  let timer = null;
  let changes = 0;

  const request = async () => {
    const response = await fetch(`${apiUrl}/v2/apps/${appId}/deployments`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      // Код сайту не змінився, тому без force_build платформа взяла б попередню збірку зі старим контентом.
      body: JSON.stringify({ force_build: true }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  };

  const run = async () => {
    const pending = await store.get();
    if (!pending) return;

    const changesBefore = changes;
    try {
      await request();
      log.info('Site rebuild requested.');
      // Якщо під час запиту опублікували ще щось, прохання лишається в силі.
      if (changes === changesBefore) await store.set(null);
    } catch (error) {
      const failures = (pending.failures ?? 0) + 1;
      log.error(`Site rebuild failed (attempt ${failures}): ${error.message}`);
      await store.set({ failures });
      if (failures === REPORT_AFTER) await notify(error.message);
    }
  };

  const guarded = (task) => task().catch((error) => log.error(`Site rebuild: ${error.message}`));

  return {
    schedule() {
      if (!enabled) return;

      changes += 1;
      guarded(() => store.set({ failures: 0 }));
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        guarded(run);
      }, delayMs);
      timer.unref();
    },
    async retry() {
      if (enabled && !timer) await guarded(run);
    },
  };
};

module.exports = { createRebuilder };
