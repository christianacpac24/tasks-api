const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../../src/app');

let server;
let base;

test.before(async () => {
  server = createApp();
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => server.close());

test('GET /health responds ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('full task lifecycle: create, read, update, delete', async () => {
  const created = await fetch(`${base}/tasks`, { method: 'POST', body: JSON.stringify({ title: 'Demo' }) });
  assert.equal(created.status, 201);
  const { id } = await created.json();

  assert.equal((await fetch(`${base}/tasks/${id}`)).status, 200);

  const updated = await fetch(`${base}/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ done: true }) });
  assert.equal((await updated.json()).done, true);

  assert.equal((await fetch(`${base}/tasks/${id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(`${base}/tasks/${id}`)).status, 404);
});

test('bad input returns 400 and unknown route returns 404', async () => {
  for (const body of ['{not json', 'null', '{}']) {
    const res = await fetch(`${base}/tasks`, { method: 'POST', body });
    assert.equal(res.status, 400);
  }
  assert.equal((await fetch(`${base}/nope`)).status, 404);
});
