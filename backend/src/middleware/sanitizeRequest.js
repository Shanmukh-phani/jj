import { sanitizeValue } from '../utils/sanitize.js';

export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  // Express 5 exposes query as a getter; sanitize values in place when possible.
  if (req.query && typeof req.query === 'object') {
    for (const [key, value] of Object.entries(req.query)) {
      req.query[key] = sanitizeValue(value);
    }
  }

  if (req.params && typeof req.params === 'object') {
    for (const [key, value] of Object.entries(req.params)) {
      req.params[key] = sanitizeValue(value);
    }
  }

  next();
}
