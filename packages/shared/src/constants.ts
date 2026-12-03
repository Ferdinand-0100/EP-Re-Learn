/** Minimum word count before we consider extraction successful */
export const MIN_CONTENT_WORDS = 300;

/** Target words per generated question */
export const WORDS_PER_QUESTION = 200;

/** Hard limits on question counts per page */
export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 15;

/** Chunk size (words) when splitting long articles */
export const CHUNK_SIZE_WORDS = 1500;

/** Server-side fetch constraints */
export const FETCH_TIMEOUT_MS = 10_000;
export const FETCH_MAX_BYTES = 3 * 1024 * 1024; // 3 MB
export const FETCH_MAX_REDIRECTS = 5;

/** URL params stripped during normalization */
export const TRACKING_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'mc_eid',
  'ref',
];
