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
};

const url =
  `${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/pages` +
  `?select=id,url,status,error,content_source,created_at,title&order=created_at.desc&limit=10`;

const res = await fetch(url, { headers });
const rows = await res.json();
if (!Array.isArray(rows)) {
  console.log('query failed:', JSON.stringify(rows).slice(0, 400));
  process.exit(1);
}
for (const r of rows) {
  console.log(
    new Date(r.created_at).toISOString(),
    '|', r.status.padEnd(10),
    '| src:', (r.content_source ?? '-').padEnd(9),
    '|', (r.error ?? '-').slice(0, 140),
    '|', r.url.slice(0, 70),
  );
}
