import cors from 'cors';
import express from 'express';
import { isDatabaseReady } from './config/db.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { router } from './routes/index.js';

export function createApp({ clientOrigin }) {
  const app = express();
  app.set('trust proxy', 'loopback, uniquelocal'); // Nginx sits in front in Docker
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => {
    const ready = isDatabaseReady();
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'database unavailable' });
  });

  app.use('/api', router);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
