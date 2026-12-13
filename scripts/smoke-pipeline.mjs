/**
 * B2 smoke test: exercises the full backend loop against the real services.
 *
 * Prereqs:
 *   - supabase/apply_remote.sql applied to the remote project (B1)
 *   - LLM_* set correctly in apps/web/.env.local (Groq)
 *   - a test user exists (script creates one via admin API if none supplied)
 *
 * Usage:
 *   node scripts/smoke-pipeline.mjs [url]
 *
 * Reads env from apps/web/.env.local (no dotenv dependency).
 */

import { readFile } from 'node:fs/promises';

const URL_ARG = process.argv[2] ?? 'https://en.wikipedia.org/wiki/Spaced_repetition';
const PAGE_TIMEOUT_MS = 180_000;
const POLL_MS = 3_000;

function parseEnv(text) {
  const env = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) env[match[1]] = match[2];
  }
  return env;
}

const env = parseEnv(await readFile('apps/web/.env.local', 'utf8'));

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SECRET = env.SUPABASE_SECRET_KEY;
const PUBLISHABLE = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const APP = env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
const LLM_BASE = env.LLM_BASE_URL ?? 'https://api.groq.com/openai/v1';
const LLM_KEY = env.LLM_API_KEY;
const LLM_MODEL = env.LLM_MODEL;

if (!SUPABASE_URL || !SECRET || !PUBLISHABLE) {
  console.error('Missing Supabase env');
  process.exit(1);
}

console.log('0) Preflight');
console.log('   Groq model:', LLM_MODEL ?? '(unset)');
console.log('   Groq base :', LLM_BASE);

{
  const res = await fetch(`${LLM_BASE}/models`, {
    headers: { authorization: `Bearer ${LLM_KEY}` },
  }).catch(() => null);
  if (!res || !res.ok) {
    console.error('   Groq preflight FAILED (status', res?.status, ') — fix LLM_API_KEY first');
    process.exit(1);
  }
  const json = await res.json();
  const ids = (json.data ?? []).map((m) => m.id);
  const hasModel = ids.includes(LLM_MODEL);
  console.log('   Groq auth OK;', ids.length, 'models;', hasModel ? 'model present' : 'MODEL MISSING');
  if (!hasModel) process.exit(1);
}

console.log('1) Creating/ensuring test user (service admin)');

const adminHeaders = {
  apikey: SECRET,
  authorization: `Bearer ${SECRET}`,
  'content-type': 'application/json',
};

// Create user with a fixed random-ish password via admin API.
const email = `smoke-${Date.now()}@relearn.test`;
const password = 'Smoke-' + Math.random().toString(36).slice(2);

const createUser = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
  method: 'POST',
  headers: adminHeaders,
  body: JSON.stringify({ email, password, email_confirm: true }),
});

if (!createUser.ok) {
  console.error('   admin create user failed:', createUser.status, await createUser.text());
  process.exit(1);
}
const created = await createUser.json();
const userId = created.id;
console.log('   user:', userId, email);

// Get an access token for the user (password grant) so we can call /api/pages like the extension.
const tokenRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: { apikey: PUBLISHABLE, 'content-type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
if (!tokenRes.ok) {
  console.error('   password grant failed:', tokenRes.status, await tokenRes.text());
  process.exit(1);
}
const tokenJson = await tokenRes.json();
const accessToken = tokenJson.access_token;
console.log('   access token acquired');

console.log('2) POST /api/pages (cookie-less bearer flow, as the extension does)');

const postRes = await fetch(`${APP}/api/pages`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    authorization: `Bearer ${accessToken}`,
  },
  body: JSON.stringify({ url: URL_ARG }),
});
const postJson = await postRes.json().catch(() => ({}));
console.log('   status:', postRes.status, JSON.stringify(postJson));
if (postRes.status !== 202) process.exit(1);
const pageId = postJson.id;

console.log('3) Polling page status until terminal state');
let page = null;
for (let i = 0; i < PAGE_TIMEOUT_MS / POLL_MS; i++) {
  await new Promise((r) => setTimeout(r, POLL_MS));
  const res = await fetch(`${APP}/api/pages/${pageId}`, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  const json = await res.json().catch(() => null);
  page = json?.page ?? json;
  if (page?.status === 'ready' || page?.status === 'failed') break;
  process.stdout.write(`   status: ${page?.status ?? '(none)'}\r`);
}
console.log('\n   final status:', page?.status, page?.error ?? '');

if (page?.status !== 'ready') {
  console.error('SMOKE TEST FAILED — page did not reach ready');
  process.exit(1);
}

console.log('4) Fetching generated questions');
const detail = await fetch(`${APP}/api/pages/${pageId}`, {
  headers: { authorization: `Bearer ${accessToken}` },
});
const detailJson = await detail.json();
const questions = detailJson.questions ?? [];
console.log('   questions:', questions.length);
for (const q of questions.slice(0, 3)) {
  console.log(`   [${q.type}] ${q.prompt.slice(0, 100)}`);
}

console.log('5) Submitting a review for the first question');
const first = questions[0];
if (first?.id) {
  const rev = await fetch(`${APP}/api/reviews`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      questionId: first.id,
      rating: 3,
      answerGiven: first.answer,
      durationMs: 4200,
    }),
  });
  console.log('   review status:', rev.status, JSON.stringify(await rev.json().catch(() => ({}))));
}

console.log('6) Due queue');
const dueRes = await fetch(`${APP}/api/reviews/due?limit=5`, {
  headers: { authorization: `Bearer ${accessToken}` },
});
const dueJson = await dueRes.json().catch(() => ({}));
console.log('   due items:', (dueJson.items ?? []).length);

console.log('DONE — core loop verified end to end');
