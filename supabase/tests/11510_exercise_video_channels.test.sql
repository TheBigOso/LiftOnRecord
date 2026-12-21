-- GYM-56.3: two different YouTube channels per exercise, the check view exercise_video_channel_check (migration 11510).
-- Rolls back at the end.
\set ON_ERROR_STOP 1

create function pg_temp.ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', label; end if; end $$;
create function pg_temp.fails(stmt text, code text, label text) returns void language plpgsql as $$
begin
  begin execute stmt;
  exception when others then
    if sqlstate <> code then raise exception 'FAILED: % (wanted %, got % %)', label, code, sqlstate, sqlerrm; end if;
    return;
  end;
  raise exception 'FAILED: % (no error)', label;
end $$;
create function pg_temp.as_service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
  execute 'set local role service_role';
end $$;
create function pg_temp.as_anon() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '{"role": "anon"}', true); execute 'set local role anon'; end $$;
create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  execute 'set local role authenticated';
end $$;
create function pg_temp.as_db_owner() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '', true); execute 'reset role'; end $$;

-- Channel names compare loosely.
select pg_temp.ok(public.youtube_channel_key('HybridFitness') = 'hybridfitness', 'key is lower case');
select pg_temp.ok(public.youtube_channel_key(' Hybrid  Fitness! ') = public.youtube_channel_key('hybridfitness'), 'spaces and marks ignored');
select pg_temp.ok(public.youtube_channel_key('Body Factory Bali') <> public.youtube_channel_key('HybridFitness'), 'different channels stay different');
select pg_temp.ok(public.youtube_channel_key(null) is null and public.youtube_channel_key('  ') is null and public.youtube_channel_key('--') is null,
  'missing or empty name has no key');

insert into public.exercises (id, name, muscle_group, equipment, model_path) values
  ('c56-two', 'C56 Two', 'Chest', 'Dumbbell', 'm'),        -- two videos, two channels: ok
  ('c56-same', 'C56 Same', 'Chest', 'Dumbbell', 'm'),      -- two videos, one channel written two ways: needs a second
  ('c56-one', 'C56 One', 'Back', 'Dumbbell', 'm'),         -- one approved video (plus a pending and a rejected one)
  ('c56-unnamed', 'C56 Unnamed', 'Back', 'Dumbbell', 'm'), -- one named and one unnamed: cannot tell yet
  ('c56-three', 'C56 Three', 'Back', 'Dumbbell', 'm'),     -- three videos, two channels plus one unnamed: ok
  ('c56-none', 'C56 None', 'Legs', 'Dumbbell', 'm'),       -- no approved video: not listed
  ('c56-gone', 'C56 Gone', 'Legs', 'Dumbbell', 'm');       -- left the library: not listed

-- The app team adds the videos (the GYM-56 test set's ids and channels).
select pg_temp.as_service();
insert into public.exercise_youtube_videos (exercise_id, url, channel, match_rating, status) values
  ('c56-two', 'https://youtu.be/zZX5AGyg3VQ', 'HybridFitness', 'exact', 'approved'),
  ('c56-two', 'https://youtu.be/hUZ85OKtuDQ', 'Body Factory Bali', 'exact', 'approved'),
  ('c56-same', 'https://youtu.be/Z2plyYaToHQ', 'Coach Nick Fitness', 'exact', 'approved'),
  ('c56-same', 'https://youtu.be/fUWA_KAXKyQ', 'coach nick fitness', 'variation', 'approved'),
  ('c56-one', 'https://youtu.be/sIfC9QsjHys', 'Syracuse Fitness Center', 'exact', 'approved'),
  ('c56-one', 'https://youtu.be/B1AUuOzWG5U', 'The Barbell Physio', 'needs_a_look', 'pending'),
  ('c56-one', 'https://youtu.be/SePa6ADv1gM', 'Coach Kayne', 'not_a_match', 'rejected'),
  ('c56-unnamed', 'https://youtu.be/fFdEw3f6WaA', 'Chris Borel', 'exact', 'approved'),
  ('c56-unnamed', 'https://youtu.be/zZX5AGyg3VQ', null, 'exact', 'approved'),
  ('c56-three', 'https://youtu.be/hUZ85OKtuDQ', 'Body Factory Bali', 'exact', 'approved'),
  ('c56-three', 'https://youtu.be/Z2plyYaToHQ', 'Coach Nick Fitness', 'exact', 'approved'),
  ('c56-three', 'https://youtu.be/fUWA_KAXKyQ', '', 'variation', 'approved'),
  ('c56-none', 'https://youtu.be/sIfC9QsjHys', 'Syracuse Fitness Center', 'needs_a_look', 'pending'),
  ('c56-gone', 'https://youtu.be/B1AUuOzWG5U', 'The Barbell Physio', 'exact', 'approved');
-- The exercise leaves the library after its video was approved.
select pg_temp.as_db_owner();
update public.exercises set removed_at = now() where id = 'c56-gone';
select pg_temp.as_service();

do $$
declare r record;
begin
  for r in select * from (values
      ('c56-two', 2, 2, 0, 'ok'),
      ('c56-same', 2, 1, 0, 'needs_a_second_video'),
      ('c56-one', 1, 1, 0, 'needs_a_second_video'),
      ('c56-unnamed', 2, 1, 1, 'needs_channel_names'),
      ('c56-three', 3, 2, 1, 'ok')) w(ex, videos, channels, unnamed, status)
  loop
    perform pg_temp.ok(exists (select 1 from public.exercise_video_channel_check c
                                where c.exercise_id = r.ex and c.approved_videos = r.videos and c.channels = r.channels
                                  and c.videos_without_channel = r.unnamed and c.status = r.status),
      format('%s should be %s videos, %s channels, %s unnamed, %s; got %s', r.ex, r.videos, r.channels, r.unnamed, r.status,
             (select row(c.*)::text from public.exercise_video_channel_check c where c.exercise_id = r.ex)));
  end loop;
  perform pg_temp.ok(not exists (select 1 from public.exercise_video_channel_check where exercise_id in ('c56-none', 'c56-gone')),
    'exercises with no approved video, or removed from the library, are not listed');
  -- The "needs a second video" list.
  perform pg_temp.ok((select string_agg(exercise_id, ',' order by exercise_id) from public.exercise_video_channel_check
                       where exercise_id like 'c56-%' and status <> 'ok') = 'c56-one,c56-same,c56-unnamed', 'the list of exercises still to fix');
end $$;

-- Approving a second channel's video moves an exercise to ok; naming the channel fixes "needs channel names".
update public.exercise_youtube_videos set status = 'approved', match_rating = 'exact' where exercise_id = 'c56-one' and youtube_id = 'B1AUuOzWG5U';
update public.exercise_youtube_videos set channel = 'HybridFitness' where exercise_id = 'c56-unnamed' and youtube_id = 'zZX5AGyg3VQ';
select pg_temp.ok((select status from public.exercise_video_channel_check where exercise_id = 'c56-one') = 'ok', 'second channel approved: ok');
select pg_temp.ok((select status from public.exercise_video_channel_check where exercise_id = 'c56-unnamed') = 'ok', 'channel named: ok');
-- Removing a video puts the exercise back on the list.
update public.exercise_youtube_videos set status = 'removed' where exercise_id = 'c56-two' and youtube_id = 'hUZ85OKtuDQ';
select pg_temp.ok((select status from public.exercise_video_channel_check where exercise_id = 'c56-two') = 'needs_a_second_video',
  'a removed video puts the exercise back on the list');
select pg_temp.as_db_owner();

-- The list is for the app team only: signed-out visitors and signed-in users cannot read it or run the helper.
select pg_temp.as_anon();
select pg_temp.fails('select * from public.exercise_video_channel_check', '42501', 'anon reads the check');
select pg_temp.fails($s$select public.youtube_channel_key('x')$s$, '42501', 'anon runs the channel helper');
select pg_temp.as_db_owner();
select pg_temp.act_as('a1151000-0000-0000-0000-000000000001');
select pg_temp.fails('select * from public.exercise_video_channel_check', '42501', 'a signed-in user reads the check');
select pg_temp.fails($s$select public.youtube_channel_key('x')$s$, '42501', 'a signed-in user runs the channel helper');
select pg_temp.as_db_owner();

rollback;
