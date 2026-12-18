-- ============================================================
-- Re:Learn — pages_next_due RPC
-- Returns the earliest review_states.due per page for a user.
-- Used by the pages list API to show accurate scheduling status.
-- ============================================================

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
