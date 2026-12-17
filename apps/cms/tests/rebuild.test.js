const test = require('node:test');
const assert = require('node:assert/strict');
const { setTimeout: wait } = require('node:timers/promises');
const { createRebuilder } = require('../src/utils/site-rebuild');

const setup = (overrides = {}) => {
  const calls = [];
  const errors = [];
  const rebuilder = createRebuilder({
    apiUrl: 'https://api.example.test',
    appId: 'app-1',
    token: 'secret',
    delayMs: 20,
    retryMs: 20,
    fetch: async (url, options) => {
      calls.push({ url, options });
      return { ok: true, status: 200 };
    },
    log: { info() {}, error: (message) => errors.push(message) },
    ...overrides,
  });
  return { calls, errors, rebuilder };
};

test('ten publishes in a row cause one rebuild', async () => {
  const { calls, rebuilder } = setup();
  for (let i = 0; i < 10; i += 1) rebuilder.schedule();
  await wait(80);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.example.test/v2/apps/app-1/deployments');
  assert.equal(calls[0].options.method, 'POST');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer secret');
});

test('nothing is sent when the site app is not configured', async () => {
  const { calls, rebuilder } = setup({ appId: undefined });
  rebuilder.schedule();
  await wait(50);
  assert.equal(calls.length, 0);
});

test('a failed request is retried three times, logged and never thrown', async () => {
  let attempts = 0;
  const { errors, rebuilder } = setup({
    fetch: async () => {
      attempts += 1;
      throw new Error('network down');
    },
  });
  rebuilder.schedule();
  await wait(200);
  assert.equal(attempts, 3);
  assert.equal(errors.length, 3);
  assert.ok(!errors.join().includes('secret'));
});
