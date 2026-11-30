import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

dotenv.config({ path: path.join(backendRoot, '.env'), quiet: true });

function required(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function positiveInt(name, fallback) {
  const value = Number(process.env[name] || fallback);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const port = Number(process.env.PORT || 5050);

if (!Number.isInteger(port) || port <= 0) {
  throw new Error('PORT must be a positive integer');
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

const cloudinary = {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  apiKey: process.env.CLOUDINARY_API_KEY || '',
  apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  folder: process.env.CLOUDINARY_FOLDER || 'jnj-interiors/projects',
};

const cloudinaryConfigured = Boolean(cloudinary.cloudName && cloudinary.apiKey && cloudinary.apiSecret);

if (isProduction && !cloudinaryConfigured) {
  console.warn(
    'Cloudinary is not fully configured. Production image uploads will fail until CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are set.',
  );
}

const cookieSameSiteRaw = (process.env.COOKIE_SAME_SITE || (isProduction ? 'lax' : 'lax')).toLowerCase();
const cookieSameSite = ['lax', 'strict', 'none'].includes(cookieSameSiteRaw)
  ? cookieSameSiteRaw
  : 'lax';

export const env = {
  nodeEnv,
  isProduction,
  port,
  mongoUri: required('MONGODB_URI'),
  clientOrigins: (process.env.CLIENT_URL || 'http://localhost:5174')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieDomain: process.env.COOKIE_DOMAIN || '',
  cookieSameSite,
  rateLimit: {
    api: {
      windowMs: positiveInt('API_RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
      max: positiveInt('API_RATE_LIMIT_MAX', 300),
    },
    login: {
      windowMs: positiveInt('LOGIN_RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
      max: positiveInt('LOGIN_RATE_LIMIT_MAX', 10),
    },
    enquiry: {
      windowMs: positiveInt('ENQUIRY_RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
      max: positiveInt('ENQUIRY_RATE_LIMIT_MAX', 8),
    },
  },
  // Backward-compatible alias used by older imports.
  loginRateLimit: {
    windowMs: positiveInt('LOGIN_RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
    max: positiveInt('LOGIN_RATE_LIMIT_MAX', 10),
  },
  seedAdmin: {
    name: process.env.ADMIN_NAME || 'Studio Admin',
    email: process.env.ADMIN_EMAIL || 'admin@jnjinteriors.com',
    password: process.env.ADMIN_PASSWORD || 'ChangeMe123!',
  },
  cloudinary,
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    // gpt-image-1 was shut down; use gpt-image-1.5 (edit + generate, always returns b64_json).
    imageModel: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1.5',
    imageQuality: process.env.OPENAI_IMAGE_QUALITY || 'low',
    visionModel: process.env.OPENAI_VISION_MODEL || 'gpt-4o-mini',
  },
  upload: {
    maxFileBytes: Number(process.env.UPLOAD_MAX_FILE_BYTES || 5 * 1024 * 1024),
    maxFiles: Number(process.env.UPLOAD_MAX_FILES || 12),
    maxVideoBytes: Number(process.env.UPLOAD_MAX_VIDEO_BYTES || 50 * 1024 * 1024),
  },
};
