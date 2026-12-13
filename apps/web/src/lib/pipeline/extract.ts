import { Readability } from '@mozilla/readability';
import { parseHTML } from 'linkedom';
import dns from 'node:dns/promises';
import {
  FETCH_MAX_BYTES,
  FETCH_MAX_REDIRECTS,
  FETCH_TIMEOUT_MS,
} from '@relearn/shared';

export type ExtractedPage = {
  title: string;
  text: string;
  excerpt?: string;
  siteName?: string;
  lang?: string;
};

function isPrivateIp(ip: string): boolean {
  if (ip === '::1' || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80')) return true;
  if (ip.includes(':')) return false; // other global IPv6
  const parts = ip.split('.').map(Number);
  const [a, b] = parts;
  if (a === 127 || a === 10 || a === 0) return true; // loopback, private, this-network
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 169 && b === 254) return true; // link-local
  return false;
}

/** Throws when the host resolves to (or is) a private/loopback address. */
async function assertPublicHost(hostname: string): Promise<void> {
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Refusing to fetch a local hostname.');
  }

  const literal = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':');
  if (literal) {
    if (isPrivateIp(hostname)) throw new Error('Refusing to fetch a private address.');
    return;
  }

  const records = await dns.lookup(hostname, { all: true }).catch(() => {
    throw new Error('Could not resolve the page host.');
  });
  if (records.some((r) => isPrivateIp(r.address))) {
    throw new Error('The page host resolves to a private address.');
  }
}

async function fetchWithGuards(url: string): Promise<string> {
  let current = url;

  for (let hop = 0; hop <= FETCH_MAX_REDIRECTS; hop++) {
    const parsed = new URL(current);
    await assertPublicHost(parsed.hostname);

    const res = await fetch(current, {
      redirect: 'manual',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; ReLearnBot/1.0)',
        accept: 'text/html,application/xhtml+xml',
      },
    });

    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = res.headers.get('location');
      if (!location) throw new Error('The page redirected without a target.');
      current = new URL(location, current).toString();
      continue;
    }

    if (!res.ok) {
      throw new Error(`The page responded with status ${res.status}.`);
    }

    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('text/html') && !type.includes('application/xhtml')) {
      throw new Error('Only HTML pages are supported for now.');
    }

    const declared = Number(res.headers.get('content-length') ?? 0);
    if (declared && declared > FETCH_MAX_BYTES) {
      throw new Error('The page is too large to process.');
    }

    const buffer = await res.arrayBuffer();
    if (buffer.byteLength > FETCH_MAX_BYTES) {
      throw new Error('The page is too large to process.');
    }

    return new TextDecoder('utf-8', { fatal: false }).decode(buffer);
  }

  throw new Error('The page redirected too many times.');
}

/** Parse HTML with Readability over linkedom (server-side DOM). */
function parseArticle(html: string, baseUrl: string): ExtractedPage {
  const { document } = parseHTML(html);
  const reader = new Readability(document as unknown as Document, { charThreshold: 250 });
  const article = reader.parse();

  return {
    title: article?.title || document.title || new URL(baseUrl).hostname,
    text: (article?.textContent ?? '').trim(),
    excerpt: article?.excerpt || undefined,
    siteName: article?.siteName || undefined,
    lang: document.documentElement?.lang || undefined,
  };
}

export async function extractFromUrl(url: string): Promise<ExtractedPage> {
  const html = await fetchWithGuards(url);
  return parseArticle(html, url);
}
