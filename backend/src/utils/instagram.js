/**
 * Normalize Instagram reel/post URLs for the official Instagram embed script.
 * Does not scrape Instagram content.
 */
export function normalizeInstagramPermalink(rawUrl = '') {
  const value = String(rawUrl || '').trim();
  if (!value) return '';

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return '';
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  if (host !== 'instagram.com' && host !== 'instagr.am') {
    return '';
  }

  const match = parsed.pathname.match(/\/(reel|reels|p|tv)\/([^/?#]+)/i);
  if (!match) return '';

  const kind = match[1].toLowerCase() === 'reels' ? 'reel' : match[1].toLowerCase();
  const code = match[2];
  return `https://www.instagram.com/${kind}/${code}/`;
}

export function isValidInstagramUrl(rawUrl = '') {
  return Boolean(normalizeInstagramPermalink(rawUrl));
}
