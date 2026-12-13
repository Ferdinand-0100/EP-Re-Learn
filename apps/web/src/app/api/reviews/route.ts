import { NextResponse } from 'next/server';
import { SubmitReviewBody } from '@relearn/shared';
import { getApiUser } from '@/lib/api/auth';
import { badRequest, unauthorized, notFound } from '@/lib/api/respond';
import { createAdminClient } from '@/lib/supabase/admin';

/** POST /api/reviews — record an attempt and advance the FSRS state. */
export async function POST(req: Request) {
  const user = await getApiUser(req);
  if (!user) return unauthorized();

  const body = await req.json().catch(() => null);
  const parsed = SubmitReviewBody.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues.map((i) => i.message).join('; '));
  }

  const admin = createAdminClient();

  // Ownership check through the question's user_id.
  const { data: question } = await admin
    .from('questions')
    .select('id, answer, accepted_answers')
    .eq('id', parsed.data.questionId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!question) return notFound();

  const given = parsed.data.answerGiven?.trim();
  const wasCorrect = gradeLocally(
    question.answer,
    (question.accepted_answers as string[] | null) ?? [],
    given,
  );

  const suggestedRating = parsed.data.rating ?? (wasCorrect ? 3 : 1);

  // Write the log; the review_states advance lands with the ts-fsrs integration.
  const { error } = await admin.from('review_logs').insert({
    question_id: question.id,
    user_id: user.id,
    rating: suggestedRating,
    answer_given: given ?? null,
    was_correct: wasCorrect,
    duration_ms: parsed.data.durationMs ?? null,
  });

  if (error) {
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Could not record the review.' } },
      { status: 500 },
    );
  }

  return NextResponse.json({ wasCorrect });
}

function gradeLocally(
  answer: string,
  accepted: string[],
  given?: string,
): boolean {
  if (!given) return false;
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  return [answer, ...accepted].some((a) => norm(a) === norm(given));
}
