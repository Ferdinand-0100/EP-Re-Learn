-- ============================================================
-- Re:Learn — initial schema
-- ============================================================

-- ── pages ────────────────────────────────────────────────────
create table public.pages (
  id              uuid        primary key default gen_random_uuid(),
  user_id         uuid        not null references auth.users(id) on delete cascade,
  url             text        not null,
  canonical_url   text        not null,
  url_hash        text        not null,   -- sha256 of canonical_url
  title           text,
  site_name       text,
  excerpt         text,
  lang            text,
  content_text    text,                   -- extracted readable text
  content_source  text        check (content_source in ('extension', 'server')),
  status          text        not null default 'pending'
                              check (status in ('pending', 'extracting', 'generating', 'ready', 'failed')),
  error           text,
  created_at      timestamptz not null default now(),
  unique (user_id, url_hash)
);

alter table public.pages enable row level security;
create policy pages_own_rows on public.pages
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ── questions ────────────────────────────────────────────────
create table public.questions (
  id               uuid        primary key default gen_random_uuid(),
  page_id          uuid        not null references public.pages(id) on delete cascade,
  user_id          uuid        not null references auth.users(id) on delete cascade,
  type             text        not null check (type in ('mcq', 'cloze', 'short_answer')),
  prompt           text        not null,
  options          jsonb,                 -- mcq: array of 4 strings
  answer           text        not null,
  accepted_answers jsonb,                 -- cloze: alternate accepted answers
  explanation      text,
  source_snippet   text,
  gen_version      int         not null default 1,
  archived         boolean     not null default false,
  created_at       timestamptz not null default now()
);

alter table public.questions enable row level security;
create policy questions_own_rows on public.questions
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ── review_states ─────────────────────────────────────────────
create table public.review_states (
  question_id     uuid        primary key references public.questions(id) on delete cascade,
  user_id         uuid        not null references auth.users(id) on delete cascade,
  due             timestamptz not null default now(),
  stability       real        not null default 0,
  difficulty      real        not null default 0,
  elapsed_days    int         not null default 0,
  scheduled_days  int         not null default 0,
  reps            int         not null default 0,
  lapses          int         not null default 0,
  state           smallint    not null default 0, -- 0 New, 1 Learning, 2 Review, 3 Relearning
  last_review     timestamptz
);

alter table public.review_states enable row level security;
create policy review_states_own_rows on public.review_states
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

create index review_states_due_idx on public.review_states (user_id, due);

-- ── review_logs ──────────────────────────────────────────────
create table public.review_logs (
  id            uuid        primary key default gen_random_uuid(),
  question_id   uuid        not null references public.questions(id) on delete cascade,
  user_id       uuid        not null references auth.users(id) on delete cascade,
  rating        smallint    not null, -- 1 Again, 2 Hard, 3 Good, 4 Easy
  answer_given  text,
  was_correct   boolean,
  duration_ms   int,
  state_before  smallint,
  reviewed_at   timestamptz not null default now()
);

alter table public.review_logs enable row level security;
create policy review_logs_own_rows on public.review_logs
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ── profiles ─────────────────────────────────────────────────
create table public.profiles (
  user_id           uuid    primary key references auth.users(id) on delete cascade,
  timezone          text    default 'UTC',
  daily_new_limit   int     default 20,
  email_reminders   boolean default false,
  plan              text    default 'free'
);

alter table public.profiles enable row level security;
create policy profiles_own_rows on public.profiles
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Auto-create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── generation_runs ──────────────────────────────────────────
create table public.generation_runs (
  id                  uuid        primary key default gen_random_uuid(),
  page_id             uuid        references public.pages(id) on delete cascade,
  user_id             uuid        references auth.users(id) on delete cascade,
  model               text,
  input_tokens        int,
  output_tokens       int,
  questions_generated int,
  questions_kept      int,
  created_at          timestamptz not null default now()
);

alter table public.generation_runs enable row level security;
create policy generation_runs_own_rows on public.generation_runs
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());
