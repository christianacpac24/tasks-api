// Business logic only: no HTTP code here. Data is kept in memory.
class ValidationError extends Error {}

function createTaskService() {
  const tasks = new Map();
  let nextId = 1;

  function cleanTitle(title) {
    if (typeof title !== 'string' || title.trim() === '') {
      throw new ValidationError('title is required');
    }
    if (title.trim().length > 100) {
      throw new ValidationError('title must be 100 characters or fewer');
    }
    return title.trim();
  }

  return {
    list: () => [...tasks.values()],
    get: (id) => tasks.get(id) || null,
    create({ title } = {}) {
      const task = { id: nextId, title: cleanTitle(title), done: false };
      tasks.set(task.id, task);
      nextId += 1;
      return task;
    },
    update(id, changes = {}) {
      const task = tasks.get(id);
      if (!task) return null;
      const updated = { ...task };
      if (changes.title !== undefined) updated.title = cleanTitle(changes.title);
      if (changes.done !== undefined) {
        if (typeof changes.done !== 'boolean') {
          throw new ValidationError('done must be true or false');
        }
        updated.done = changes.done;
      }
      tasks.set(id, updated);
      return updated;
    },
    remove: (id) => tasks.delete(id),
  };
}

module.exports = { createTaskService, ValidationError };
