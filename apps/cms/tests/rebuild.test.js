const test = require('node:test');
const assert = require('node:assert/strict');
const { setTimeout: wait } = require('node:timers/promises');
const { createRebuilder } = require('../src/utils/site-rebuild');

const setup = (overrides = {}, saved = null) => {
  const state = { calls: [], errors: [], notices: 0, saved };
  const options = {
    apiUrl: 'https://api.example.test',
    appId: 'app-1',
    token: 'secret',
    delayMs: 20,
    store: {
      get: async () => state.saved,
      set: async (value) => {
        state.saved = value;
      },
    },
    notify: async () => {
      state.notices += 1;
    },
    fetch: async (url, request) => {
      state.calls.push({ url, request });
      return { ok: true, status: 200 };
    },
    log: { info() {}, error: (message) => state.errors.push(message) },
    ...overrides,
  };
  return { state, options, rebuilder: createRebuilder(options) };
};

test('ten publishes in a row cause one rebuild', async () => {
  const { state, rebuilder } = setup();
  for (let i = 0; i < 10; i += 1) rebuilder.schedule();
  await wait(80);
  assert.equal(state.calls.length, 1);
  assert.equal(state.calls[0].url, 'https://api.example.test/v2/apps/app-1/deployments');
  assert.equal(state.calls[0].request.method, 'POST');
  assert.equal(state.calls[0].request.headers.Authorization, 'Bearer secret');
  assert.deepEqual(JSON.parse(state.calls[0].request.body), { force_build: true });
  assert.equal(state.saved, null);
});

test('nothing is sent or remembered when the site app is not configured', async () => {
  const { state, rebuilder } = setup({ appId: undefined });
  rebuilder.schedule();
  await wait(50);
  assert.equal(state.calls.length, 0);
  assert.equal(state.saved, null);
});

test('a failed rebuild is kept, retried later and reported once', async () => {
  let down = true;
  const { state, rebuilder } = setup({
    fetch: async () => ({ ok: !down, status: down ? 401 : 200 }),
  });
  rebuilder.schedule();
  await wait(50);
  assert.ok(state.saved);

  for (let i = 0; i < 5; i += 1) await rebuilder.retry();
  assert.equal(state.notices, 1);
  assert.ok(state.saved);
  assert.ok(!state.errors.join().includes('secret'));

  down = false;
  await rebuilder.retry();
  assert.equal(state.saved, null);
});

test('a rebuild interrupted by a restart runs after the start', async () => {
  const first = setup({ delayMs: 60000 });
  first.rebuilder.schedule();
  await wait(10);
  assert.equal(first.state.calls.length, 0);

  const second = setup({}, first.state.saved);
  await second.rebuilder.retry();
  assert.equal(second.state.calls.length, 1);
});

test('retry does nothing when there is nothing to rebuild', async () => {
  const { state, rebuilder } = setup();
  await rebuilder.retry();
  assert.equal(state.calls.length, 0);
});

test('a change made while the request is running is not forgotten', async () => {
  let rebuilder;
  let calls = 0;
  const { state, ...rest } = setup({
    fetch: async () => {
      calls += 1;
      if (calls === 1) rebuilder.schedule();
      await wait(5);
      return { ok: true, status: 200 };
    },
  });
  rebuilder = rest.rebuilder;
  rebuilder.schedule();
  await wait(120);
  assert.equal(calls, 2);
  assert.equal(state.saved, null);
});
