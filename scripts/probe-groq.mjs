import { readFile } from 'node:fs/promises';

const t = await readFile('apps/web/.env.local', 'utf8');
const env = {};
for (const line of t.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2];
}

async function probe(label, body) {
  const res = await fetch(`${env.LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env.LLM_API_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  console.log(label, res.status, text.slice(0, 500));
}

await probe('with response_format:', {
  model: env.LLM_MODEL,
  messages: [
    { role: 'user', content: 'Return exactly this JSON object: {"questions":[]}' },
  ],
  response_format: { type: 'json_object' },
});

await probe('without response_format:', {
  model: env.LLM_MODEL,
  messages: [
    { role: 'user', content: 'Return exactly this JSON object: {"questions":[]}' },
  ],
});
