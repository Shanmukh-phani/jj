import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'jnj_admin_token';

function parseDurationToMs(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const match = String(value || '')
    .trim()
    .match(/^(\d+)([smhd])$/i);

  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * multipliers[unit];
}

export function getAuthCookieOptions() {
  const sameSite = env.cookieSameSite || 'lax';
  const options = {
    httpOnly: true,
    // SameSite=None requires Secure; always secure in production.
    secure: env.isProduction || sameSite === 'none',
    sameSite,
    path: '/',
    maxAge: parseDurationToMs(env.jwtExpiresIn),
  };

  // Use COOKIE_DOMAIN when API and website share a parent domain
  // (e.g. api.example.com + www.example.com → .example.com).
  if (env.cookieDomain) {
    options.domain = env.cookieDomain;
  }

  return options;
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
}

export function clearAuthCookie(res) {
  const options = getAuthCookieOptions();
  delete options.maxAge;
  res.clearCookie(AUTH_COOKIE_NAME, options);
}
