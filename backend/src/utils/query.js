export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildSearchFilter(search, fields = []) {
  const term = String(search || '').trim();
  if (!term || !fields.length) return {};

  const regex = new RegExp(escapeRegex(term), 'i');
  return {
    $or: fields.map((field) => ({ [field]: regex })),
  };
}

export function parseBoolean(value, fallback = undefined) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return fallback;
}
