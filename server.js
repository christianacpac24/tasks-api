const { createApp } = require('./app');
const config = require('./config');

const server = createApp();
server.listen(config.port, '0.0.0.0', () => {
  console.log(`Tasks API listening on port ${config.port}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
