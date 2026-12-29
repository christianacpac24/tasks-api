const test = require('node:test');
const assert = require('node:assert/strict');
const { createTaskService, ValidationError } = require('../../src/services/taskService');

test('create adds a task with a trimmed title', () => {
  const service = createTaskService();
  assert.deepEqual(service.create({ title: '  Study  ' }), { id: 1, title: 'Study', done: false });
  assert.equal(service.list().length, 1);
});

test('create rejects missing, blank or too long titles', () => {
  const service = createTaskService();
  for (const title of [undefined, '   ', 123, 'a'.repeat(101)]) {
    assert.throws(() => service.create({ title }), ValidationError);
  }
  assert.equal(service.list().length, 0);
});

test('update changes a task and validates input', () => {
  const service = createTaskService();
  service.create({ title: 'Study' });
  assert.equal(service.update(1, { done: true }).done, true);
  assert.throws(() => service.update(1, { done: 'yes' }), ValidationError);
  assert.equal(service.update(99, { done: true }), null);
});

test('remove deletes a task only once', () => {
  const service = createTaskService();
  service.create({ title: 'Study' });
  assert.equal(service.remove(1), true);
  assert.equal(service.remove(1), false);
  assert.equal(service.get(1), null);
});
