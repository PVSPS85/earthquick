import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import { connectDB, getDBStatus } from './config/db.js';
import { createEarthquakeRouter } from './routes/earthquakes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

function parseCorsOrigins() {
  const raw = process.env.CORS_ORIGIN || 'http://localhost:5173';
  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return origins.length === 1 ? origins[0] : origins;
}

export function createApp({
  earthquakeRouter = createEarthquakeRouter(),
  dbStatusProvider = getDBStatus,
} = {}) {
  const app = express();

  app.use(
    cors({
      origin: parseCorsOrigins(),
    })
  );
  app.use(compression());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const database = dbStatusProvider();
    res.json({
      status: database.connected ? 'ok' : 'degraded',
      service: 'earthquick-server',
      database,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/earthquakes', earthquakeRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

async function startServer() {
  const PORT = process.env.PORT || 5001;
  await connectDB();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[Server] EarthQuick API listening on port ${PORT}`);
  });
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  startServer();
}
