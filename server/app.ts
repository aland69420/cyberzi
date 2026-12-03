import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { healthRouter } from './routes/health.js';
import { radarRouter } from './routes/radar.js';
import { createOperationZeroRouter } from './routes/operationZero.js';
import type { OzStore } from './storage/sqliteStore.js';
import { config } from './config.js';

export function createApp(options?: { store?: OzStore; serveStatic?: boolean }) {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '64kb' }));

  app.use('/api', healthRouter);
  app.use('/api/radar', radarRouter);
  app.use('/api/oz', createOperationZeroRouter(options?.store));

  // Global safe API error handler (never leaks stack traces or secrets)
  app.use('/api', (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[cyberzi-api-error]', err.message);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  // Serve built Vite SPA in standalone Node production mode
  if (options?.serveStatic ?? config.nodeEnv === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { maxAge: '1h' }));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  return app;
}
