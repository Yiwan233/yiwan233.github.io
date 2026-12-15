import assert from 'node:assert/strict';
import worker from './src/index.js';

function createMockKV(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      store.set(key, String(value));
    },
  };
}

const env = {
  ALLOWED_ORIGINS: 'https://yiwan233.github.io,http://127.0.0.1:43687',
  LIKES_KV: createMockKV(),
};

const req = (method, { origin, body } = {}) => {
  const headers = {};
  if (origin !== undefined) headers.Origin = origin;
  if (body !== undefined && typeof body === 'string') {
    headers['Content-Type'] = 'application/json';
  }
  return new Request('https://prism-likes.example.workers.dev/', {
    method,
    headers,
    body,
  });
};

// 1. OPTIONS preflight: allowed vs disallowed
{
  const okRes = await worker.fetch(req('OPTIONS', { origin: 'https://yiwan233.github.io' }), env);
  assert.equal(okRes.status, 204);
  assert.equal(okRes.headers.get('Access-Control-Allow-Origin'), 'https://yiwan233.github.io');
  assert.equal(okRes.headers.get('Cache-Control'), 'no-store');

  const badRes = await worker.fetch(req('OPTIONS', { origin: 'https://evil.example' }), env);
  assert.equal(badRes.status, 403);
}

// 2. GET initial count -> 0 with Cache-Control: no-store
{
  const res = await worker.fetch(req('GET', { origin: 'https://yiwan233.github.io' }), env);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://yiwan233.github.io');
  assert.deepEqual(await res.json(), { count: 0 });
}

// 3. POST +1 -> 1, +1 -> 2, -1 -> 1, -1 -> 0, -1 -> 0 (clamped)
{
  const postDelta = async (delta) => {
    const res = await worker.fetch(
      req('POST', { origin: 'https://yiwan233.github.io', body: JSON.stringify({ delta }) }),
      env
    );
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
    return res.json();
  };

  assert.deepEqual(await postDelta(1), { count: 1 });
  assert.deepEqual(await postDelta(1), { count: 2 });
  assert.deepEqual(await postDelta(-1), { count: 1 });
  assert.deepEqual(await postDelta(-1), { count: 0 });
  assert.deepEqual(await postDelta(-1), { count: 0 });

  const getRes = await worker.fetch(req('GET', { origin: 'http://127.0.0.1:43687' }), env);
  assert.deepEqual(await getRes.json(), { count: 0 });
}

// 4. POST invalid delta (5, "1", {}, bad JSON) -> 400
{
  for (const payload of ['{"delta":5}', '{"delta":"1"}', '{}', 'not-json']) {
    const res = await worker.fetch(
      req('POST', { origin: 'https://yiwan233.github.io', body: payload }),
      env
    );
    assert.equal(res.status, 400, `Expected 400 for ${payload}`);
  }
}

// 5. POST disallowed or missing origin -> 403
{
  for (const origin of ['https://evil.example', undefined]) {
    const res = await worker.fetch(
      req('POST', { origin, body: JSON.stringify({ delta: 1 }) }),
      env
    );
    assert.equal(res.status, 403);
  }
}

// 6. PUT -> 405
{
  const res = await worker.fetch(req('PUT', { origin: 'https://yiwan233.github.io' }), env);
  assert.equal(res.status, 405);
}

console.log('All likes-worker tests passed.');
