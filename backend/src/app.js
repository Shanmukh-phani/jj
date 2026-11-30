import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { globalApiRateLimiter } from './middleware/rateLimit.js';
import { sanitizeRequest } from './middleware/sanitizeRequest.js';
import apiRoutes from './routes/index.js';
import { ApiError } from './utils/ApiError.js';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendDist = path.resolve(backendRoot, '../frontend/dist');

export const app = express();

if (env.isProduction) {
  app.set('trust proxy', 1);
}

app.disable('x-powered-by');

app.use(
  helmet({
    contentSecurityPolicy: env.isProduction
      ? {
          useDefaults: true,
          directives: {
            "default-src": ["'self'"],
            "base-uri": ["'self'"],
            "font-src": ["'self'", 'https://fonts.gstatic.com', 'data:'],
            "style-src": ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            "img-src": [
              "'self'",
              'data:',
              'blob:',
              'https://res.cloudinary.com',
              'https://images.unsplash.com',
            ],
            "script-src": ["'self'", 'https://www.instagram.com'],
            "script-src-elem": ["'self'", 'https://www.instagram.com'],
            "connect-src": [
              "'self'",
              ...env.clientOrigins,
              'https://www.instagram.com',
              'https://res.cloudinary.com',
            ],
            "frame-src": [
              "'self'",
              'https://maps.google.com',
              'https://www.google.com',
              'https://www.instagram.com',
            ],
            "media-src": ["'self'", 'blob:', 'https://res.cloudinary.com', 'https://www.instagram.com'],
            "object-src": ["'none'"],
            "upgrade-insecure-requests": [],
          },
        }
      : false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new ApiError(403, 'Origin not allowed by CORS'));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));
app.use(cookieParser());
app.use(sanitizeRequest);
app.use('/api', globalApiRateLimiter);
app.use(
  '/uploads',
  express.static(path.join(backendRoot, 'uploads'), {
    fallthrough: true,
    maxAge: env.isProduction ? '7d' : 0,
  }),
);

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

app.use('/api', apiRoutes);
app.use('/api', notFound);

if (env.isProduction && fs.existsSync(frontendDist)) {
  const assetsDir = path.join(frontendDist, 'assets');

  if (fs.existsSync(assetsDir)) {
    app.use(
      '/assets',
      express.static(assetsDir, {
        immutable: true,
        maxAge: '1y',
      }),
    );
  }

  app.use(express.static(frontendDist, { index: false }));

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    if (req.path.startsWith('/api') || path.extname(req.path)) {
      next();
      return;
    }

    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
} else if (env.isProduction) {
  console.warn('Frontend build not found at frontend/dist. API routes are still available.');
}

app.use(notFound);
app.use(errorHandler);
