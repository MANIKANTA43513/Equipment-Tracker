import { createServer } from 'node:http';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { createSocketServer } from './sockets/index.js';

try {
  await connectDatabase(env.mongoUri);
  const app = createApp(env);
  const httpServer = createServer(app);
  app.set('io', createSocketServer(httpServer, env.clientOrigin));
  httpServer.listen(env.port, () => console.log(`API listening on port ${env.port}`));
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exit(1);
}
