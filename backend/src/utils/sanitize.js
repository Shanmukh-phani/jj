const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const TAG_PATTERN = /<\/?[^>]+(>|$)/g;

export function sanitizeString(value) {
  if (typeof value !== 'string') return value;

  return value
    .replace(CONTROL_CHARS, '')
    .replace(TAG_PATTERN, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function sanitizeValue(value) {
  if (typeof value === 'string') {
    return sanitizeString(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, sanitizeValue(nested)]),
    );
  }

  return value;
}
