-- Re:Learn remote apply (run in Supabase SQL editor). Safe to re-run.

-- ===== migration 2: FSRS review =====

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


-- ===== migration 4: pages_next_due RPC =====

create or replace function public.pages_next_due(p_user_id uuid)
returns table(page_id uuid, next_due timestamptz)
language sql
security definer
stable
set search_path = public
as $$
  select q.page_id, min(rs.due) as next_due
  from public.review_states rs
  join public.questions q on q.id = rs.question_id
  where rs.user_id = p_user_id
  group by q.page_id;
$$;

grant execute on function public.pages_next_due(uuid) to service_role;


-- ===== grants =====

grant usage on schema public to service_role, authenticated, anon;
grant select, insert, update, delete on table public.pages to service_role;
grant select on table public.pages to authenticated;
grant select, insert, update, delete on table public.questions to service_role;
grant select on table public.questions to authenticated;
grant select, insert, update, delete on table public.review_states to service_role;
grant select on table public.review_states to authenticated;
grant select, insert, update, delete on table public.review_logs to service_role;
grant select on table public.review_logs to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;
grant select on table public.profiles to authenticated;
grant select, insert, update, delete on table public.generation_runs to service_role;
grant select on table public.generation_runs to authenticated;

-- ===== RLS policies (recreated idempotently) =====

drop policy if exists pages_own_rows on public.pages;
create policy pages_own_rows on public.pages for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists questions_own_rows on public.questions;
create policy questions_own_rows on public.questions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists review_states_own_rows on public.review_states;
create policy review_states_own_rows on public.review_states for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists review_logs_own_rows on public.review_logs;
create policy review_logs_own_rows on public.review_logs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists profiles_own_rows on public.profiles;
create policy profiles_own_rows on public.profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists generation_runs_own_rows on public.generation_runs;
create policy generation_runs_own_rows on public.generation_runs for all using (user_id = auth.uid()) with check (user_id = auth.uid());


-- ===== migration 3: shared KV store for LLM rate limiting =====

create table if not exists public.kv_store (
  key        text    primary key,
  value      bigint  not null,  -- bigint so numeric comparison is always correct
  updated_at timestamptz not null default now()
);

alter table public.kv_store disable row level security;

insert into public.kv_store (key, value)
  values ('llm_last_call_at', 0)
  on conflict (key) do nothing;

grant select, insert, update on table public.kv_store to service_role;
