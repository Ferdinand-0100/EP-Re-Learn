import { NextResponse, after } from 'next/server';
import {
  CreatePageBody,
  canonicalizeUrl,
  isHttpUrl,
  MIN_CONTENT_WORDS,
} from '@relearn/shared';
import { getApiUser } from '@/lib/api/auth';
import { badRequest, unauthorized, invalidUrl } from '@/lib/api/respond';
import { createAdminClient } from '@/lib/supabase/admin';
import { hashUrl, runPipeline } from '@/lib/pipeline/run';

export async function POST(req: Request) {
  const user = await getApiUser(req);
  if (!user) return unauthorized();

  const body = await req.json().catch(() => null);
  const parsed = CreatePageBody.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues.map((i) => i.message).join('; '));
  }

  if (!isHttpUrl(parsed.data.url)) return invalidUrl();

  const canonical = canonicalizeUrl(parsed.data.url);
  const urlHash = hashUrl(canonical);

  const admin = createAdminClient();

  // Upsert by (user_id, url_hash). Extension-supplied text short-circuits extraction.
  const { data: existing } = await admin
    .from('pages')
    .select('id, status')
    .eq('user_id', user.id)
    .eq('url_hash', urlHash)
    .maybeSingle();

  const text = parsed.data.text?.trim();
  const hasUsableText =
    !!text && text.split(/\s+/).filter(Boolean).length >= MIN_CONTENT_WORDS;

  const row = {
    user_id: user.id,
    url: parsed.data.url,
    canonical_url: canonical,
    url_hash: urlHash,
    title: parsed.data.title ?? null,
    site_name: parsed.data.siteName ?? null,
    excerpt: parsed.data.excerpt ?? null,
    lang: parsed.data.lang ?? null,
    content_text: hasUsableText ? text : null,
    content_source: hasUsableText ? 'extension' : null,
    status: hasUsableText ? 'generating' : 'pending',
  };

  let pageId: string;

  if (existing) {
    const { data: updated, error } = await admin
      .from('pages')
      .update(row)
      .eq('id', existing.id)
      .select('id, status')
      .single();
    if (error || !updated) {
      return NextResponse.json(
        { error: { code: 'DB_ERROR', message: 'Could not save the page.' } },
        { status: 500 },
      );
    }
    pageId = updated.id;
  } else {
    const { data: inserted, error } = await admin
      .from('pages')
      .insert(row)
      .select('id, status')
      .single();
    if (error || !inserted) {
      return NextResponse.json(
        { error: { code: 'DB_ERROR', message: 'Could not save the page.' } },
        { status: 500 },
      );
    }
    pageId = inserted.id;
  }

  // Use Next.js `after()` so Vercel keeps the function alive until the
  // pipeline finishes rather than killing it when the response is sent.
  // Falls back to fire-and-forget on runtimes that don't support after().
  const pipeline = runPipeline(pageId);
  try {
    after(pipeline);
  } catch {
    pipeline.catch(() => { /* status flips to failed inside runPipeline */ });
  }

  return NextResponse.json(
    { id: pageId, status: hasUsableText ? 'generating' : 'pending' },
    { status: 202 },
  );
}

export async function GET(req: Request) {
  const user = await getApiUser(req);
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') ?? undefined;
  const q = searchParams.get('q') ?? undefined;
  const cursor = searchParams.get('cursor') ?? undefined;
  const limit = Math.min(50, Number(searchParams.get('limit') ?? 20) || 20);

  const admin = createAdminClient();
  let query = admin
    .from('pages')
    .select('id, url, canonical_url, url_hash, title, site_name, excerpt, lang, status, error, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit + 1);

  if (status) query = query.eq('status', status);
  if (q) query = query.ilike('title', `%${q}%`);
  if (cursor) query = query.lt('created_at', cursor);

  const [{ data, error }, { data: dueDates }] = await Promise.all([
    query,
    admin.rpc('pages_next_due', { p_user_id: user.id }),
  ]);

  if (error) {
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Could not list pages.' } },
      { status: 500 },
    );
  }

  const nextDueMap = new Map<string, string>(
    (dueDates ?? []).map((r: { page_id: string; next_due: string }) => [r.page_id, r.next_due]),
  );

  const hasMore = data.length > limit;
  const items = hasMore ? data.slice(0, limit) : data;
  const nextCursor = hasMore ? items[items.length - 1].created_at : null;

  return NextResponse.json({
    items: items.map((p) => ({
      id: p.id,
      url: p.url,
      canonicalUrl: p.canonical_url,
      title: p.title,
      siteName: p.site_name,
      excerpt: p.excerpt,
      lang: p.lang,
      status: p.status,
      error: p.error,
      createdAt: p.created_at,
      nextDue: nextDueMap.get(p.id) ?? null,
    })),
    nextCursor,
  });
}
