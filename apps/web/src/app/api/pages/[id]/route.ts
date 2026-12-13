import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api/auth';
import { unauthorized, notFound } from '@/lib/api/respond';
import { createAdminClient } from '@/lib/supabase/admin';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const user = await getApiUser(req);
  if (!user) return unauthorized();

  const { id } = await ctx.params;
  const admin = createAdminClient();

  const { data: page } = await admin
    .from('pages')
    .select(
      'id, url, canonical_url, title, site_name, excerpt, lang, status, error, created_at',
    )
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!page) return notFound();

  const { data: questions } = await admin
    .from('questions')
    .select(
      'id, page_id, type, prompt, options, answer, accepted_answers, explanation, source_snippet, gen_version, archived, created_at',
    )
    .eq('page_id', id)
    .eq('archived', false)
    .order('created_at', { ascending: true });

  return NextResponse.json({
    page: {
      id: page.id,
      url: page.url,
      canonicalUrl: page.canonical_url,
      title: page.title,
      siteName: page.site_name,
      excerpt: page.excerpt,
      lang: page.lang,
      status: page.status,
      error: page.error,
      createdAt: page.created_at,
    },
    questions: (questions ?? []).map((question) => ({
      id: question.id,
      pageId: question.page_id,
      type: question.type,
      prompt: question.prompt,
      options: question.options,
      answer: question.answer,
      acceptedAnswers: question.accepted_answers,
      explanation: question.explanation,
      sourceSnippet: question.source_snippet,
      genVersion: question.gen_version,
      archived: question.archived,
      createdAt: question.created_at,
    })),
  });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const user = await getApiUser(req);
  if (!user) return unauthorized();

  const { id } = await ctx.params;
  const admin = createAdminClient();

  const { error } = await admin
    .from('pages')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Could not delete the page.' } },
      { status: 500 },
    );
  }

  return new NextResponse(null, { status: 204 });
}
