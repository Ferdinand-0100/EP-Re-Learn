-- ============================================================
-- Re:Learn — FSRS card fields + atomic review submission
-- ============================================================

-- ts-fsrs v5 Card adds learning_steps; keep review_states aligned.
alter table public.review_states
  add column if not exists learning_steps int not null default 0;

-- Advance the card and write the log atomically.
-- Service-role only (jobs/API server), so no RLS policy is added; the
-- caller must have already authenticated the user and resolved the
-- question to that user.
create or replace function public.submit_review(
  p_user_id        uuid,
  p_question_id    uuid,
  p_rating         smallint,
  p_answer_given   text,
  p_was_correct    boolean,
  p_duration_ms    int,
  p_state_before   smallint,
  p_due            timestamptz,
  p_stability      real,
  p_difficulty     real,
  p_elapsed_days   int,
  p_scheduled_days int,
  p_reps           int,
  p_lapses         int,
  p_state           smallint,
  p_learning_steps int,
  p_last_review     timestamptz
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.review_states
     set due            = p_due,
         stability      = p_stability,
         difficulty     = p_difficulty,
         elapsed_days   = p_elapsed_days,
         scheduled_days = p_scheduled_days,
         reps           = p_reps,
         lapses         = p_lapses,
         state          = p_state,
         learning_steps = p_learning_steps,
         last_review    = p_last_review
   where question_id = p_question_id
     and user_id     = p_user_id;

  if not found then
    raise exception 'REVIEW_STATE_NOT_FOUND';
  end if;

  insert into public.review_logs (
    question_id, user_id, rating, answer_given,
    was_correct, duration_ms, state_before, reviewed_at
  ) values (
    p_question_id, p_user_id, p_rating, p_answer_given,
    p_was_correct, p_duration_ms, p_state_before, now()
  );
end;
$$;

grant execute on function public.submit_review to service_role;
