const { ValidationError } = require('../services/taskService');

const MAX_BODY_BYTES = 10_000;

function send(res, status, body) {
  if (body === undefined) {
    res.writeHead(status);
    return res.end();
  }
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new ValidationError('request body too large');
    chunks.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString() || '{}');
  } catch {
    throw new ValidationError('invalid JSON');
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new ValidationError('body must be a JSON object');
  }
  return data;
}

// Handles /tasks and /tasks/:id
async function handleTasks(req, res, path, service) {
  if (path === '/tasks') {
    if (req.method === 'GET') return send(res, 200, service.list());
    if (req.method === 'POST') return send(res, 201, service.create(await readJson(req)));
    return send(res, 405, { error: 'method not allowed' });
  }

  const id = Number(path.split('/')[2]);
  const notFound = () => send(res, 404, { error: 'task not found' });

  if (req.method === 'GET') {
    const task = service.get(id);
    return task ? send(res, 200, task) : notFound();
  }
  if (req.method === 'PATCH') {
    const task = service.update(id, await readJson(req));
    return task ? send(res, 200, task) : notFound();
  }
  if (req.method === 'DELETE') {
    return service.remove(id) ? send(res, 204) : notFound();
  }
  return send(res, 405, { error: 'method not allowed' });
}

module.exports = { handleTasks, send };
