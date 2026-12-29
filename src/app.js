const http = require('node:http');
const config = require('./config');
const { handleTasks, send } = require('./routes/tasks');
const { createTaskService, ValidationError } = require('./services/taskService');

function createApp(service = createTaskService()) {
  return http.createServer(async (req, res) => {
    const path = req.url.split('?')[0];
    try {
      if (req.method === 'GET' && path === '/') {
        return send(res, 200, { message: 'Tasks API is running' });
      }
      if (req.method === 'GET' && path === '/health') {
        return send(res, 200, { status: 'ok', version: config.version });
      }
      if (/^\/tasks(\/\d+)?$/.test(path)) {
        return await handleTasks(req, res, path, service);
      }
      return send(res, 404, { error: 'not found' });
    } catch (err) {
      if (err instanceof ValidationError) return send(res, 400, { error: err.message });
      console.error(err);
      return send(res, 500, { error: 'internal server error' });
    }
  });
}

module.exports = { createApp };
