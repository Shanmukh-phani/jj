import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler(_req, _res, next) {
      next(new ApiError(429, message));
    },
  });
}

export const globalApiRateLimiter = createLimiter({
  windowMs: env.rateLimit.api.windowMs,
  max: env.rateLimit.api.max,
  message: 'Too many requests. Please slow down and try again.',
});

export const loginRateLimiter = createLimiter({
  windowMs: env.rateLimit.login.windowMs,
  max: env.rateLimit.login.max,
  message: 'Too many login attempts. Please wait and try again.',
});

export const enquiryRateLimiter = createLimiter({
  windowMs: env.rateLimit.enquiry.windowMs,
  max: env.rateLimit.enquiry.max,
  message: 'Too many enquiry submissions. Please wait a few minutes and try again.',
});
