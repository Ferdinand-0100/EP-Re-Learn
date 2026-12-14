-- ============================================================
-- Re:Learn — shared key-value store for server-side coordination
-- ============================================================
-- Used to persist the LLM rate-limit timestamp across function instances.
-- Service-role only; no user data, RLS intentionally disabled.

create table if not exists public.kv_store (
  key        text    primary key,
  value      bigint  not null,  -- bigint so numeric comparison is always correct
  updated_at timestamptz not null default now()
);

-- RLS is explicitly off — this table has no user rows and is only
-- accessed by the service role. Enabling it would add overhead with
-- no security benefit.
alter table public.kv_store disable row level security;

-- Seed the LLM rate-limit key so upserts always find a row.
insert into public.kv_store (key, value)
  values ('llm_last_call_at', 0)
  on conflict (key) do nothing;

grant select, insert, update on table public.kv_store to service_role;
