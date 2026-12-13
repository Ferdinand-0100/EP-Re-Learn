import { readFile } from 'node:fs/promises';

const t = await readFile('apps/web/.env.local', 'utf8');
const env = {};
for (const line of t.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2];
}

// Approximate what the pipeline sends for a ~1500-word chunk.
const filler = ('This paragraph explains spaced repetition research history. ').repeat(120);
const chunk = filler.slice(0, 12_000);

const SYSTEM_PROMPT = `You help a learner remember what they read. Given the text of a web page,
write Re:Learn questions about its most important, durable ideas.

Rules:
- Test understanding of concepts, causes, definitions, relationships and key facts.
- Every question must stand alone.
- Exactly one unambiguous correct answer. For multiple choice, write 4 plausible distractors.
- Mix types: about 50% multiple choice, 30% cloze, 20% short answer.
- Each question includes sourceSnippet copied exactly from the page.
- Respond with JSON {"questions": [...]} conforming to the schema.`;

async function probe(label, extra) {
  const res = await fetch(`${env.LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env.LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.LLM_MODEL,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Write 7 questions for this page text:\n\n${chunk}` },
      ],
      ...extra,
    }),
  });
  const text = await res.text();
  console.log(label, res.status, text.slice(0, 600));
}

await probe('large-chunk baseline:', {});
await probe('no temperature:', { temperature: undefined });
