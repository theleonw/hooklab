-- Checks the migration against a plain PostgreSQL database, without Supabase.
-- See docs/supabase.md for how to run it. Any failed check stops the script.
\set ON_ERROR_STOP on

-- Minimal copy of what Supabase provides.
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

\ir ../supabase/migrations/20261222000000_phase_1.sql
\ir ../supabase/migrations/20261222160000_phase_2.sql

insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

-- Ana saves an idea. Beto must not see, change or delete it.
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.ideas (title, tags) values ('Idea de Ana', '{estudio}');
do $$
begin
  assert (select status from public.ideas) = 'idea', 'a new idea must start in the first column';
  update public.ideas set status = 'recorded';
  assert (select status from public.ideas) = 'recorded', 'Ana cannot move her idea';
  begin
    update public.ideas set status = 'viral';
    assert false, 'an unknown status was accepted';
  exception when check_violation then null;
  end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare touched integer;
begin
  assert (select count(*) from public.ideas) = 0, 'Beto can read Ana''s ideas';
  update public.ideas set title = 'hacked';
  get diagnostics touched = row_count;
  assert touched = 0, 'Beto can change Ana''s ideas';
  delete from public.ideas;
  get diagnostics touched = row_count;
  assert touched = 0, 'Beto can delete Ana''s ideas';

  begin
    insert into public.ideas (title, user_id) values ('fake', '00000000-0000-0000-0000-00000000000a');
    assert false, 'Beto can write as Ana';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.ideas (title) values ('   ');
    assert false, 'an empty title was accepted';
  exception when check_violation then null;
  end;
  begin
    perform public.consume_ai_use('00000000-0000-0000-0000-00000000000b', 999);
    assert false, 'a user can choose their own limit';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.ai_usage;
    assert false, 'a user can reset their usage';
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;
set role anon;
do $$
begin
  perform 1 from public.ideas;
  assert false, 'signed-out visitors can read ideas';
exception when insufficient_privilege then null;
end $$;

-- The backend counts up to the limit and then returns null.
reset role;
set role service_role;
do $$
declare ana constant uuid := '00000000-0000-0000-0000-00000000000a';
begin
  assert public.get_ai_use(ana) = 0;
  assert public.consume_ai_use(ana, 0) is null, 'a limit of 0 must block everything';
  assert public.consume_ai_use(ana, 2) = 1;
  assert public.consume_ai_use(ana, 2) = 2;
  assert public.consume_ai_use(ana, 2) is null, 'the limit was passed';
  assert public.get_ai_use(ana) = 2;
end $$;

-- Deleting the account removes everything that belongs to it.
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
do $$
begin
  assert (select count(*) from public.ideas) = 0, 'ideas were left behind';
  assert (select count(*) from public.ai_usage) = 0, 'usage was left behind';
end $$;

\echo 'Database checks passed'
