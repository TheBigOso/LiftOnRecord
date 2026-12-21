-- GYM-39.1 and GYM-58.3: research links (exercise_sources) and the Why it works summary (exercise_research),
-- plus the four demo exercises' data from scripts/research/demo-sources.sql. Rolls back at the end.
\set ON_ERROR_STOP 1

create function pg_temp.ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', label; end if; end $$;
-- Passes only when the statement fails with the given SQLSTATE.
create function pg_temp.fails(stmt text, code text, label text) returns void language plpgsql as $$
begin
  begin execute stmt;
  exception when others then
    if sqlstate <> code then raise exception 'FAILED: % (wanted %, got % %)', label, code, sqlstate, sqlerrm; end if;
    return;
  end;
  raise exception 'FAILED: % (no error)', label;
end $$;
create function pg_temp.touched(stmt text) returns bigint language plpgsql as $$
declare n bigint; begin execute stmt; get diagnostics n = row_count; return n; end $$;
create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  execute 'set local role authenticated';
end $$;
create function pg_temp.as_anon() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '{"role": "anon"}', true); execute 'set local role anon'; end $$;
create function pg_temp.as_service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
  execute 'set local role service_role';
end $$;
create function pg_temp.as_db_owner() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '', true); execute 'reset role'; end $$;

insert into public.exercises (id, name, muscle_group, equipment, model_path) values
  ('s39-press', 'S39 Press', 'Chest', 'Dumbbell', 'm'), ('s39-row', 'S39 Row', 'Back', 'Dumbbell', 'm');
insert into auth.users (id, email) values ('a1150000-0000-0000-0000-000000000001', 's39-a@example.com') on conflict do nothing;

-- 1. The app team (service role) adds sources and summaries. The rules hold for it too.
select pg_temp.as_service();
insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, year, journal_or_website, link, checked_on, status, sort_order) values
  ('s39-press', 'study', 'A press study', 'Someone and others', 2011, 'Journal of Tests', 'https://pubmed.ncbi.nlm.nih.gov/1/', '2026-12-01', 'live', 1),
  ('s39-press', 'website', 'A press page', 'A Site', null, 'example.org', 'https://example.org/press', '2026-12-01', 'live', 2),
  ('s39-press', 'website', 'Not opened yet', 'Other Site', null, null, 'https://example.org/later', null, 'unchecked', 3),
  ('s39-row', 'study', 'A row study', 'Rower', 2009, 'Journal of Rows', 'https://pubmed.ncbi.nlm.nih.gov/2/', '2026-12-01', 'live', 1);
insert into public.exercise_research (exercise_id, summary, match, how_close, closest_movement, searched_on, status) values
  ('s39-press', 'Plain words.', 'closest_movement', 'Only the closest movement was studied.', 'barbell press', '2026-12-01', 'live');
insert into public.exercise_research (exercise_id, match, searched_on, status) values ('s39-row', 'none_found', '2026-12-01', 'draft');

select pg_temp.ok((select review_status from public.exercise_research where exercise_id = 's39-press') = 'not_yet_reviewed',
  'a new summary starts not yet reviewed');
select pg_temp.ok((select status from public.exercise_sources where link = 'https://example.org/later') = 'unchecked',
  'a source left without a status is unchecked');

select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link, status)
  values ('s39-press', 'website', 'Live but unchecked', 'X', 'https://example.org/x', 'live')$s$, '23514', 'live without a checked date');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-press', 'video', 'T', 'X', 'https://example.org/v')$s$, '23514', 'kind other than study or website');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-press', 'website', 'T', 'X', 'http://example.org/plain')$s$, '23514', 'link that is not https');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-press', 'website', 'T', 'X', 'javascript:alert(1)')$s$, '23514', 'link that is not a web address');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-press', 'website', ' ', 'X', 'https://example.org/blank')$s$, '23514', 'blank title');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, year, link)
  values ('s39-press', 'study', 'T', 'X', 3026, 'https://example.org/year')$s$, '23514', 'year out of range');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-press', 'study', 'Again', 'X', 'https://pubmed.ncbi.nlm.nih.gov/1/')$s$, '23505', 'same link twice on one exercise');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('not-in-library', 'study', 'T', 'X', 'https://example.org/none')$s$, '23503', 'exercise not in the library');
select pg_temp.fails($s$insert into public.exercise_research (exercise_id, summary, match, how_close)
  values ('s39-press-x', 'S', 'exact', 'H')$s$, '23503', 'summary for a missing exercise');
-- The same link on a different exercise is allowed (one study can cover several exercises).
insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-row', 'study', 'A press study', 'Someone and others', 'https://pubmed.ncbi.nlm.nih.gov/1/');

update public.exercise_research set summary = null where exercise_id = 's39-row';
select pg_temp.fails($s$update public.exercise_research set match = 'exact' where exercise_id = 's39-row'$s$, '23514',
  'exact match without a summary and how-close line');
select pg_temp.fails($s$update public.exercise_research set closest_movement = null where exercise_id = 's39-press'$s$, '23514',
  'closest movement match without naming the movement');
select pg_temp.fails($s$update public.exercise_research set review_status = 'reviewed' where exercise_id = 's39-press'$s$, '23514',
  'reviewed without who and when');
select pg_temp.fails($s$update public.exercise_research set status = 'shown' where exercise_id = 's39-press'$s$, '23514',
  'status other than draft or live');

-- updated_at follows every change.
update public.exercise_sources set updated_at = '2000-01-01' where link = 'https://example.org/press';
update public.exercise_sources set note = 'Says the press works the chest.' where link = 'https://example.org/press';
select pg_temp.ok((select updated_at from public.exercise_sources where link = 'https://example.org/press') > '2020-01-01',
  'updated_at moves on change');
select pg_temp.as_db_owner();

-- 2. Signed out: only checked (live) links and live summaries; nothing can be written.
select pg_temp.as_anon();
select pg_temp.ok((select count(*) from public.exercise_sources where exercise_id like 's39-%') = 3, 'anon sees the three live links only');
select pg_temp.ok(not exists (select 1 from public.exercise_sources where link = 'https://example.org/later'), 'anon never sees an unchecked link');
select pg_temp.ok((select count(*) from public.exercise_research where exercise_id like 's39-%') = 1, 'anon sees the live summary only');
select pg_temp.ok((select count(*) from public.exercise_sources where exercise_id = 's39-press' and kind = 'study') = 1
              and (select count(*) from public.exercise_sources where exercise_id = 's39-press' and kind = 'website') = 1,
  'the two lists split by kind');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-press', 'website', 'Spam', 'X', 'https://example.org/spam')$s$, '42501', 'anon adds a source');
select pg_temp.fails($s$update public.exercise_sources set title = 'Changed' where exercise_id = 's39-press'$s$, '42501', 'anon edits a source');
select pg_temp.fails($s$delete from public.exercise_sources where exercise_id = 's39-press'$s$, '42501', 'anon deletes a source');
select pg_temp.fails($s$insert into public.exercise_research (exercise_id, match) values ('s39-row', 'none_found')$s$, '42501', 'anon adds a summary');
select pg_temp.fails($s$update public.exercise_research set summary = 'Changed' where exercise_id = 's39-press'$s$, '42501', 'anon edits a summary');
select pg_temp.as_db_owner();

-- 3. Signed in: the same reads, and no writes.
select pg_temp.act_as('a1150000-0000-0000-0000-000000000001');
select pg_temp.ok((select count(*) from public.exercise_sources where exercise_id like 's39-%') = 3, 'a signed-in user sees the three live links');
select pg_temp.ok((select count(*) from public.exercise_research where exercise_id like 's39-%') = 1, 'a signed-in user sees the live summary only');
select pg_temp.fails($s$insert into public.exercise_sources (exercise_id, kind, title, authors_or_site, link)
  values ('s39-press', 'website', 'Mine', 'X', 'https://example.org/mine')$s$, '42501', 'a user adds a source');
select pg_temp.fails($s$update public.exercise_sources set status = 'live', checked_on = current_date where link = 'https://example.org/later'$s$,
  '42501', 'a user marks a link checked');
select pg_temp.fails($s$delete from public.exercise_research where exercise_id = 's39-press'$s$, '42501', 'a user deletes a summary');
select pg_temp.fails($s$update public.exercise_research set review_status = 'reviewed', reviewed_by = 'Me', reviewed_on = current_date$s$,
  '42501', 'a user marks a summary reviewed');
select pg_temp.as_db_owner();

-- 4. The weekly re-check marks a dead link; it drops out of the app at once.
select pg_temp.as_service();
select pg_temp.ok(pg_temp.touched($s$update public.exercise_sources set status = 'dead_link' where link = 'https://example.org/press'$s$) = 1,
  'service marks a dead link');
select pg_temp.as_db_owner();
select pg_temp.as_anon();
select pg_temp.ok(not exists (select 1 from public.exercise_sources where link = 'https://example.org/press'), 'a dead link is hidden');
select pg_temp.as_db_owner();

-- 5. The four demo exercises (GYM-58.3). The catalog seed normally has them; without it (SKIP_SEED) add stand-ins.
insert into public.exercises (id, name, muscle_group, equipment, model_path) values
  ('close-grip-dumbbell-press', 'Close-Grip Dumbbell Press', 'Chest', 'Dumbbell', 'm'),
  ('dumbbell-floor-fly', 'Dumbbell Floor Fly', 'Chest', 'Dumbbell', 'm'),
  ('dumbbell-gorilla-row', 'Dumbbell Gorilla Row', 'Back', 'Dumbbell', 'm'),
  ('dumbbell-pendlay-row', 'Dumbbell Pendlay Row', 'Back', 'Dumbbell', 'm')
on conflict (id) do nothing;
\ir ../scripts/research/demo-sources.sql
-- Running it a second time changes nothing.
\ir ../scripts/research/demo-sources.sql

select pg_temp.as_anon();
do $$
declare
  demo text[] := array['close-grip-dumbbell-press', 'dumbbell-floor-fly', 'dumbbell-gorilla-row', 'dumbbell-pendlay-row'];
  e text;
begin
  perform pg_temp.ok((select count(*) from public.exercise_research where exercise_id = any (demo)) = 4, 'four live summaries');
  perform pg_temp.ok((select count(*) from public.exercise_sources where exercise_id = any (demo)) = 12, 'twelve live sources, no doubles after a rerun');
  foreach e in array demo loop
    perform pg_temp.ok(exists (select 1 from public.exercise_sources where exercise_id = e and kind = 'study'), e || ' has a study');
    perform pg_temp.ok(exists (select 1 from public.exercise_sources where exercise_id = e and kind = 'website'), e || ' has a website');
    perform pg_temp.ok((select summary is not null and how_close is not null and match = 'closest_movement' and closest_movement is not null
                          and review_status = 'not_yet_reviewed'
                          from public.exercise_research where exercise_id = e), e || ' summary, how-close line, not yet reviewed');
  end loop;
  -- Ryan's 2026-12-01 update: no source is shared between two demo exercises.
  perform pg_temp.ok(not exists (select link from public.exercise_sources where exercise_id = any (demo)
                                  group by link having count(distinct exercise_id) > 1), 'no source shared between two demo exercises');
  perform pg_temp.ok(not exists (select 1 from public.exercise_sources where exercise_id = any (demo)
                                  and (checked_on <> '2026-12-01' or note is not null)), 'checked on 2026-12-01, notes left for GYM-58.1');
  perform pg_temp.ok((select string_agg(authors_or_site || ' ' || coalesce(year::text, '-'), ', ' order by sort_order)
                        from public.exercise_sources where exercise_id = 'dumbbell-pendlay-row')
                     = 'Fenwick, Brown and McGill 2009, American Council on Exercise 2018', 'Pendlay row sources in order');
  perform pg_temp.ok((select how_close from public.exercise_research where exercise_id = 'dumbbell-gorilla-row')
                     like 'No study of the gorilla row itself was found yet.%', 'gorilla row is honest about the match');
end $$;
select pg_temp.as_db_owner();

rollback;
