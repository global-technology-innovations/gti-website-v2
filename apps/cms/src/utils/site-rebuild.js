'use strict';

const ATTEMPTS = 3;

/**
 * Просить DigitalOcean зібрати сайт наново. Кілька публікацій поспіль дають одну збірку:
 * відлік починається спочатку після кожної зміни.
 */
const createRebuilder = ({
  apiUrl,
  appId,
  token,
  delayMs,
  retryMs = 5 * 60 * 1000,
  fetch = globalThis.fetch,
  log,
}) => {
  let timer;

  const run = async (attempt) => {
    try {
      const response = await fetch(`${apiUrl}/v2/apps/${appId}/deployments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: '{}',
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      log.info('Site rebuild requested.');
    } catch (error) {
      log.error(`Site rebuild failed (attempt ${attempt} of ${ATTEMPTS}): ${error.message}`);
      if (attempt < ATTEMPTS) start(retryMs, attempt + 1);
    }
  };

  const start = (delay, attempt) => {
    clearTimeout(timer);
    timer = setTimeout(() => run(attempt), delay);
    timer.unref();
  };

  return {
    schedule() {
      if (appId && token) start(delayMs, 1);
    },
  };
};

module.exports = { createRebuilder };
