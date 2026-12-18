import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/api/auth';
import { unauthorized } from '@/lib/api/respond';
import { createAdminClient } from '@/lib/supabase/admin';

/** GET /api/reviews/due — due questions plus new ones up to the daily limit. */
export async function GET(req: Request) {
  const user = await getApiUser(req);
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const limit = Math.min(50, Number(searchParams.get('limit') ?? 20) || 20);

  const admin = createAdminClient();

  const now = new Date().toISOString();

  const [{ data: profile }, { data: due }, { data: fresh }, { data: upcoming }] = await Promise.all([
    admin
      .from('profiles')
      .select('daily_new_limit')
      .eq('user_id', user.id)
      .maybeSingle(),
    admin
      .from('review_states')
      .select(
        'question_id, due, state, question:questions(id, page_id, type, prompt, options, answer, accepted_answers, explanation, source_snippet)',
      )
      .eq('user_id', user.id)
      .neq('state', 0)
      .lte('due', now)
      .order('due', { ascending: true })
      .limit(limit),
    admin
      .from('review_states')
      .select(
        'question_id, due, state, question:questions(id, page_id, type, prompt, options, answer, accepted_answers, explanation, source_snippet)',
      )
      .eq('user_id', user.id)
      .eq('state', 0)
      .order('due', { ascending: true })
      .limit(limit), // trimmed to newLimit below after profile resolves
    // Earliest future-scheduled card — used by the client to show "next review on X"
    admin
      .from('review_states')
      .select('due')
      .eq('user_id', user.id)
      .gt('due', now)
      .order('due', { ascending: true })
      .limit(1),
  ]);

  const newLimit = Math.min(limit, profile?.daily_new_limit ?? 20);

type ReviewRow = {
  question_id: string;
  due: string;
  state: number;
  question:
    | {
        id: string;
        page_id: string;
        type: string;
        prompt: string;
        options: string[] | null;
        answer: string;
        accepted_answers: string[] | null;
        explanation: string | null;
        source_snippet: string | null;
      }
    | null;
};

  const shape = (row: unknown) => {
    const r = row as ReviewRow;
    return {
    questionId: r.question_id,
    due: r.due,
    state: r.state,
    question: r.question && {
      id: r.question.id,
      pageId: r.question.page_id,
      type: r.question.type,
      prompt: r.question.prompt,
      options: r.question.options,
      answer: r.question.answer,
      acceptedAnswers: r.question.accepted_answers,
      explanation: r.question.explanation,
      sourceSnippet: r.question.source_snippet,
    },
  };
  };

  return NextResponse.json({
    items: [...(due ?? []), ...(fresh ?? []).slice(0, newLimit)].map((row) => shape(row)),
    nextScheduled: upcoming?.[0]?.due ?? null,
  });
}
