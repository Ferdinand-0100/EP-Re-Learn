import { NextResponse } from 'next/server';
import { SubmitReviewBody } from '@relearn/shared';
import { getApiUser } from '@/lib/api/auth';
import { badRequest, unauthorized, notFound } from '@/lib/api/respond';
import { createAdminClient } from '@/lib/supabase/admin';
import { Rating } from '@/lib/fsrs';
import type { Grade } from 'ts-fsrs';

type QuestionRow = {
  id: string;
  answer: string;
  accepted_answers: string[] | null;
};

type CardStateRow = {
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: number;
  learning_steps: number;
  last_review: string | null;
};

function gradeLocally(
  answer: string,
  accepted: string[],
  given?: string,
): boolean {
  if (!given) return false;
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  return [answer, ...accepted].some((a) => norm(a) === norm(given));
}

/** POST /api/reviews — grade the attempt, advance the FSRS card, log it. */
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
  const q = question as unknown as QuestionRow;

  const given = parsed.data.answerGiven?.trim();
  const wasCorrect = gradeLocally(
    q.answer,
    q.accepted_answers ?? [],
    given,
  );

  const rating: Grade = (parsed.data.rating ?? (wasCorrect ? Rating.Good : Rating.Again)) as Grade;

  const { data: cardRow } = await admin
    .from('review_states')
    .select(
      'due, stability, difficulty, elapsed_days, scheduled_days, reps, lapses, state, learning_steps, last_review',
    )
    .eq('question_id', q.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!cardRow) return notFound();

  const stateBefore = (cardRow as unknown as CardStateRow).state;

  const { nextCard, rowToCard } = await import('@/lib/fsrs');
  const { card, log } = nextCard(
    rowToCard(cardRow as unknown as CardStateRow),
    rating,
  );

  // Card + log land in one transaction via the Postgres function.
  const { error } = await admin.rpc('submit_review', {
    p_user_id: user.id,
    p_question_id: q.id,
    p_rating: rating,
    p_answer_given: given ?? null,
    p_was_correct: wasCorrect,
    p_duration_ms: parsed.data.durationMs ?? null,
    p_state_before: stateBefore,
    p_due: card.due.toISOString(),
    p_stability: card.stability,
    p_difficulty: card.difficulty,
    p_elapsed_days: card.elapsed_days,
    p_scheduled_days: card.scheduled_days,
    p_reps: card.reps,
    p_lapses: card.lapses,
    p_state: card.state,
    p_learning_steps: card.learning_steps,
    p_last_review: card.last_review ? card.last_review.toISOString() : null,
  });

  if (error) {
    return NextResponse.json(
      { error: { code: 'DB_ERROR', message: 'Could not record the review.' } },
      { status: 500 },
    );
  }

  return NextResponse.json({
    wasCorrect,
    nextDue: card.due.toISOString(),
    state: log.state,
  });
}
