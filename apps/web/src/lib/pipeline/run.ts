import crypto from 'node:crypto';
import { MIN_CONTENT_WORDS } from '@relearn/shared';
import { createAdminClient } from '@/lib/supabase/admin';
import { extractFromUrl } from './extract';
import { generateQuestions, llmConfigured } from './generate';

/** Pages stuck in an in-flight status longer than this are considered stranded. */
const STALE_AFTER_MS = 10 * 60 * 1000;
/** Cap on concurrently requeued pipelines so a sweep can't stampede the LLM quota. */
const MAX_REQUEUE_PER_SWEEP = 3;

export function hashUrl(canonicalUrl: string): string {
  return crypto.createHash('sha256').update(canonicalUrl).digest('hex');
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

type PageRow = {
  id: string;
  url: string;
  content_text: string | null;
  content_source: string | null;
};

async function setStatus(
  admin: ReturnType<typeof createAdminClient>,
  pageId: string,
  status: string,
  error?: string | null,
  extra: Record<string, unknown> = {},
) {
  await admin
    .from('pages')
    .update({ status, error: error ?? null, ...extra })
    .eq('id', pageId);
}

/**
 * extract -> generate -> validate-and-save -> init review states.
 * Plain functions for now; the boundaries match the future Inngest steps.
 */
export async function runPipeline(pageId: string): Promise<void> {
  const admin = createAdminClient();

  const { data: page, error: pageError } = await admin
    .from('pages')
    .select('id, url, content_text, content_source')
    .eq('id', pageId)
    .single();
  if (pageError || !page) return;

  if (!llmConfigured()) {
    await setStatus(
      admin,
      pageId,
      'failed',
      'Question generation is not configured on the server (LLM_API_KEY / LLM_MODEL).',
    );
    return;
  }

  try {
    // ── extract ──────────────────────────────────────────────
    let page_ = page as PageRow;

    if (!page_.content_text || countWords(page_.content_text) < MIN_CONTENT_WORDS) {
      await setStatus(admin, pageId, 'extracting');
      const extracted = await extractFromUrl(page_.url);

      if (countWords(extracted.text) < MIN_CONTENT_WORDS) {
        await setStatus(
          admin,
          pageId,
          'failed',
          "Couldn't read this page. Try the browser extension.",
        );
        return;
      }

      await admin
        .from('pages')
        .update({
          content_text: extracted.text,
          title: extracted.title,
          excerpt: extracted.excerpt ?? null,
          site_name: extracted.siteName ?? null,
          lang: extracted.lang ?? null,
          content_source: 'server',
        })
        .eq('id', pageId);

      page_ = { ...page_, content_text: extracted.text };
    }

    // ── generate + validate + save ────────────────────────────
    await setStatus(admin, pageId, 'generating');
    const contentText = page_.content_text!;
    const { kept, generated, model } = await generateQuestions(contentText);

    if (kept.length === 0) {
      await setStatus(
        admin,
        pageId,
        'failed',
        'Question generation produced no usable questions for this page.',
      );
      return;
    }

    const userIds = await admin
      .from('pages')
      .select('user_id')
      .eq('id', pageId)
      .single();
    const userId = userIds.data?.user_id as string;

    const { data: inserted, error: insertError } = await admin
      .from('questions')
      .insert(
        kept.map((q) => ({
          page_id: pageId,
          user_id: userId,
          type: q.type,
          prompt: q.prompt,
          options: q.options ?? null,
          answer: q.answer,
          accepted_answers: q.acceptedAnswers ?? null,
          explanation: q.explanation,
          source_snippet: q.sourceSnippet,
        })),
      )
      .select('id');

    if (insertError || !inserted) throw insertError ?? new Error('Insert failed');

    // ── init review states (one FSRS card per question) ───────
    const { error: stateError } = await admin.from('review_states').insert(
      inserted.map((row) => ({
        question_id: row.id,
        user_id: userId,
        learning_steps: 0,
      })),
    );
    if (stateError) throw stateError;

    await admin.from('generation_runs').insert({
      page_id: pageId,
      user_id: userId,
      model,
      questions_generated: generated,
      questions_kept: kept.length,
    });

    await setStatus(admin, pageId, 'ready');
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unexpected failure while processing the page.';
    await setStatus(admin, pageId, 'failed', message);
  }
}

/**
 * Requeue pages stranded mid-pipeline (process restart, crash, deploy).
 * Returns how many pipelines were relaunched. Call from instrumentation
 * or an admin route; safe to run repeatedly.
 */
export async function requeueStrandedPages(): Promise<number> {
  const admin = createAdminClient();
  const cutoff = new Date(Date.now() - STALE_AFTER_MS).toISOString();

  // Failed pages with no questions yet also get one automatic retry.
  const { data: stranded } = await admin
    .from('pages')
    .select('id, status, created_at')
    .or(
      `status.in.(extracting,generating),and(status.eq.failed,error.is.null)`,
    )
    .lt('created_at', cutoff)
    .limit(MAX_REQUEUE_PER_SWEEP);

  if (!stranded || stranded.length === 0) return 0;

  let launched = 0;
  for (const row of stranded) {
    // Claim the row first so concurrent sweeps can't double-run it.
    const { data: claimed } = await admin
      .from('pages')
      .update({ status: 'pending', error: null })
      .eq('id', row.id)
      .eq('status', row.status)
      .select('id')
      .maybeSingle();

    if (!claimed) continue;

    runPipeline(row.id).catch(() => {
      /* status flips to failed inside runPipeline */
    });
    launched += 1;
  }

  return launched;
}
