-- ============================================================
-- Re:Learn — shared key-value store for server-side coordination
-- ============================================================
-- Used to persist the LLM rate-limit timestamp across function instances.
-- Service-role only; no RLS, no user data.

create table if not exists public.kv_store (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);

-- Seed the LLM rate-limit key so upserts always find a row.
insert into public.kv_store (key, value)
  values ('llm_last_call_at', '0')
  on conflict (key) do nothing;

grant select, insert, update on table public.kv_store to service_role;
