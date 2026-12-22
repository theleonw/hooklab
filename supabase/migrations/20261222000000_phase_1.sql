-- HookLab phase 1: idea bank and daily AI limit.

create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 300),
  notes text not null default '' check (char_length(notes) <= 5000),
  tags text[] not null default '{}' check (cardinality(tags) <= 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index ideas_user_updated_idx on public.ideas (user_id, updated_at desc);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger ideas_set_updated_at before update on public.ideas
for each row execute function public.set_updated_at();

-- Row Level Security: each person can only reach their own rows.
alter table public.ideas enable row level security;

create policy "Read own ideas" on public.ideas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own ideas" on public.ideas
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own ideas" on public.ideas
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own ideas" on public.ideas
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.ideas from anon, authenticated;
grant select, delete on public.ideas to authenticated;
grant insert (title, notes, tags), update (title, notes, tags) on public.ideas to authenticated;

-- AI usage: one row per person and day. Only the backend can touch it.
create table public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  used integer not null check (used > 0),
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant select, insert, update on public.ai_usage to service_role;

-- Keep this time zone in sync with USAGE_TIME_ZONE in _shared/limits.ts.
create function public.ai_usage_day() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Bogota')::date;
$$;

create function public.get_ai_use(p_user_id uuid) returns integer
language sql stable set search_path = '' as $$
  select coalesce(
    (select used from public.ai_usage where user_id = p_user_id and day = public.ai_usage_day()),
    0
  );
$$;

-- Counts one use and returns the new total, or null when the limit was already reached.
-- It is a single statement, so two requests at the same time cannot pass the limit.
create function public.consume_ai_use(p_user_id uuid, p_limit integer) returns integer
language sql volatile set search_path = '' as $$
  insert into public.ai_usage as u (user_id, day, used)
  select p_user_id, public.ai_usage_day(), 1 where p_limit > 0
  on conflict (user_id, day) do update set used = u.used + 1 where u.used < p_limit
  returning u.used;
$$;

revoke execute on function public.ai_usage_day() from public, anon, authenticated;
revoke execute on function public.get_ai_use(uuid) from public, anon, authenticated;
revoke execute on function public.consume_ai_use(uuid, integer) from public, anon, authenticated;
grant execute on function public.ai_usage_day() to service_role;
grant execute on function public.get_ai_use(uuid) to service_role;
grant execute on function public.consume_ai_use(uuid, integer) to service_role;
