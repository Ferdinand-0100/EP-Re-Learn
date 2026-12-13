import { readFile } from 'node:fs/promises';

const t = await readFile('apps/web/.env.local', 'utf8');
const env = {};
for (const line of t.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2];
}

const headers = {
  apikey: env.SUPABASE_SECRET_KEY,
  authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
  'content-type': 'application/json',
  prefer: 'return=representation',
};

const res = await fetch(
  `${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/pages?status=in.(generating,extracting)`,
  { method: 'PATCH', headers, body: JSON.stringify({ status: 'pending', error: null }) },
);
const json = await res.json().catch(() => null);
console.log('reset status:', res.status);
if (Array.isArray(json)) {
  console.log('rows reset:', json.length);
  for (const r of json) console.log(' -', r.id, r.url?.slice(0, 60));
} else {
  console.log(JSON.stringify(json).slice(0, 300));
}
