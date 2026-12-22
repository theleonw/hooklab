-- HookLab phase 2: production status for the board.

-- Keep these values in sync with STATUSES in src/backend/ideas.ts.
alter table public.ideas
  add column status text not null default 'idea'
  check (status in ('idea', 'script', 'recorded', 'edited', 'published'));

-- Row Level Security from phase 1 still applies: these only open the new column.
grant insert (status), update (status) on public.ideas to authenticated;
