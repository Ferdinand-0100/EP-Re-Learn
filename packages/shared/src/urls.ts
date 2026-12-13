import { TRACKING_PARAMS } from './constants';

/**
 * Canonicalize a URL for dedup purposes:
 * - lowercase scheme and host
 * - drop the fragment
 * - drop tracking params (utm_*, fbclid, gclid, ...)
 * - sort remaining params
 * - drop a trailing slash on the path
 * - drop the default port
 */
export function canonicalizeUrl(input: string): string {
  const u = new URL(input);

  u.protocol = u.protocol.toLowerCase();
  u.hostname = u.hostname.toLowerCase();
  u.hash = '';

  for (const param of TRACKING_PARAMS) {
    u.searchParams.delete(param);
  }
  u.searchParams.sort();

  if (u.pathname.length > 1 && u.pathname.endsWith('/')) {
    u.pathname = u.pathname.slice(0, -1);
  }

  if (
    (u.protocol === 'http:' && u.port === '80') ||
    (u.protocol === 'https:' && u.port === '443')
  ) {
    u.port = '';
  }

  return u.toString();
}

/** True when the URL is something the server is allowed to fetch */
export function isHttpUrl(input: string): boolean {
  try {
    const u = new URL(input);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}
