-- Activity posts, kudos, progress photos and posted comparisons (GYM-20.1, GYM-171, GYM-175, GYM-205, GYM-207).
-- People: A ...4301 (poster), B ...4302 (A's friend), C ...4303 (stranger), D ...4304 (A's friend, later blocked).
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000004301', 'a4300@example.com'),
  ('00000000-0000-0000-0000-000000004302', 'b4300@example.com'),
  ('00000000-0000-0000-0000-000000004303', 'c4300@example.com'),
  ('00000000-0000-0000-0000-000000004304', 'd4300@example.com');
-- With the accounts stream present, plan and role rows point at a profile, so each person gets one.
do $$ begin
  if to_regclass('public.profiles') is not null then
    execute $q$insert into public.profiles (id, profile_name, tag_number)
      select id, 'T' || right(id::text, 4), 1 from auth.users
      where id::text like '00000000-0000-0000-0000-0000000043%' on conflict do nothing$q$;
  end if;
end $$;
insert into public.friendships (requester_id, addressee_id, status) values
  ('00000000-0000-0000-0000-000000004301', '00000000-0000-0000-0000-000000004302', 'accepted'),
  ('00000000-0000-0000-0000-000000004301', '00000000-0000-0000-0000-000000004304', 'accepted');
-- Stand-in for the accounts stream's plan table, when it is not there (see social_is_pro).
create table if not exists public.entitlements (user_id uuid primary key, plan text not null, ends_at timestamptz);

-- A posts a record (needs stats) and a workout (needs workouts).
-- Record posts come only from the server (integrator 9090); the workout post is A's own.
insert into public.activity_posts (id, user_id, kind, payload) values
  ('00000000-0000-0000-0000-0000000043a1', '00000000-0000-0000-0000-000000004301', 'record', '{"exercise": "Barbell Bench Press", "lift": "225 lb for 3"}');
select test_as('00000000-0000-0000-0000-000000004301');
insert into public.activity_posts (id, kind, payload) values
  ('00000000-0000-0000-0000-0000000043a2', 'workout', '{"title": "Finished Legs"}');
do $$ begin
  begin
    insert into public.activity_posts (kind, payload) values ('record', '{"lift": "999 lb for 99"}');
    raise exception 'a person posted their own record';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

select test_as('00000000-0000-0000-0000-000000004302');
do $$ begin
  assert (select count(*) from public.activity_posts) = 0, 'friend sees nothing while sharing is off';
  assert (select count(*) from public.activity_feed()) = 0, 'empty feed while sharing is off';
  begin
    insert into public.kudos (activity_post_id) values ('00000000-0000-0000-0000-0000000043a1');
    raise exception 'kudos on a hidden post';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- A turns on stats only.
select test_as('00000000-0000-0000-0000-000000004301');
insert into public.sharing_settings (stats) values (true);
reset role;

select test_as('00000000-0000-0000-0000-000000004302');
do $$ begin
  assert (select array_agg(kind) from public.activity_posts) = array['record'], 'friend sees only the kind turned on';
  insert into public.kudos (activity_post_id) values ('00000000-0000-0000-0000-0000000043a1');
  assert (select kudos_count from public.activity_feed()) = 1, 'kudos counted';
  assert (select kudos_by_me from public.activity_feed()), 'kudos by me';
  begin
    insert into public.activity_posts (user_id, kind) values ('00000000-0000-0000-0000-000000004301', 'record');
    raise exception 'B posted as A';
  exception when insufficient_privilege then null; end;
  update public.activity_posts set removed_at = now();
  assert (select count(*) from public.activity_posts where removed_at is null) = 1, 'B cannot remove A''s post';
end $$;
reset role;

select test_as('00000000-0000-0000-0000-000000004303');
do $$ begin
  assert (select count(*) from public.activity_posts) = 0, 'stranger sees no posts';
  assert (select count(*) from public.kudos) = 0, 'stranger sees no kudos';
end $$;
reset role;

-- Progress photos: private to A.
select test_as('00000000-0000-0000-0000-000000004301');
insert into public.progress_photos (id, pose, storage_path, taken_on, body_weight, weight_unit) values
  ('00000000-0000-0000-0000-0000000043b1', 'front', '00000000-0000-0000-0000-000000004301/front-1.jpg', current_date - 30, 209, 'lb'),
  ('00000000-0000-0000-0000-0000000043b2', 'front', '00000000-0000-0000-0000-000000004301/front-2.jpg', current_date, 206.2, 'lb'),
  ('00000000-0000-0000-0000-0000000043b3', 'side', '00000000-0000-0000-0000-000000004301/side-1.jpg', current_date, null, null);
do $$ begin
  -- A file path outside A's own folder is refused.
  begin
    insert into public.progress_photos (pose, storage_path) values ('back', '00000000-0000-0000-0000-000000004302/x.jpg');
    raise exception 'photo path outside own folder';
  exception when check_violation then null; end;
  -- A photo is never edited.
  begin
    update public.progress_photos set taken_on = current_date - 1;
    raise exception 'photo date was changed';
  exception when insufficient_privilege then null; end;
  -- Posting needs Pro first.
  begin
    perform public.post_photo_comparison('00000000-0000-0000-0000-0000000043b1', '00000000-0000-0000-0000-0000000043b2');
    raise exception 'Free person posted a comparison';
  exception when raise_exception then
    if sqlerrm <> 'pro_only' then raise; end if;
  end;
end $$;
reset role;
insert into public.entitlements (user_id, plan) values ('00000000-0000-0000-0000-000000004301', 'pro');

select test_as('00000000-0000-0000-0000-000000004301');
do $$ begin
  begin
    perform public.post_photo_comparison('00000000-0000-0000-0000-0000000043b1', '00000000-0000-0000-0000-0000000043b2');
    raise exception 'posted without photo permission';
  exception when raise_exception then
    if sqlerrm <> 'needs_permission' then raise; end if;
  end;
  insert into public.photo_analysis_consent (status) values ('allowed');
  begin
    perform public.post_photo_comparison('00000000-0000-0000-0000-0000000043b1', '00000000-0000-0000-0000-0000000043b3');
    raise exception 'posted two different poses';
  exception when raise_exception then
    if sqlerrm <> 'different_poses' then raise; end if;
  end;
  perform public.post_photo_comparison('00000000-0000-0000-0000-0000000043b1', '00000000-0000-0000-0000-0000000043b2');
  assert (select count(*) from public.photo_comparison_posts where removed_at is null) = 1, 'one live post';
end $$;
reset role;

-- While A's Photos sharing switch is off (the default), no friend sees the post (integrator 9060).
select test_as('00000000-0000-0000-0000-000000004302');
do $$ begin
  assert (select count(*) from public.photo_comparison_posts) = 0, 'photos switch off: friend sees no post';
  assert (select count(*) from public.activity_feed() where kind = 'photos') = 0, 'photos switch off: not in the feed';
end $$;
reset role;
set local role service_role;
do $$ begin
  assert (select count(*) from public.photo_post_paths('00000000-0000-0000-0000-000000004302', (select id from public.photo_comparison_posts))) = 0,
    'photos switch off: no paths for the friend';
end $$;
reset role;
select test_as('00000000-0000-0000-0000-000000004301');
update public.sharing_settings set photos = true;
reset role;

-- A turns Photos on: B (Free, B's own switches off) sees the posted comparison, but never a photo row.
select test_as('00000000-0000-0000-0000-000000004302');
do $$ begin
  assert (select count(*) from public.progress_photos) = 0, 'friend never reads photo rows';
  assert (select count(*) from public.photo_comparison_posts) = 1, 'friend sees the post';
  assert (select count(*) from public.activity_feed() where kind = 'photos') = 1, 'post in the feed';
  assert (select last_taken_on from public.photo_comparison_posts) = current_date - 30, 'friend sees the dates';
  begin
    perform 1 from public.photo_post_paths('00000000-0000-0000-0000-000000004302', (select id from public.photo_comparison_posts));
    raise exception 'app called the service-only paths function';
  exception when insufficient_privilege then null; end;
  begin
    perform public.post_photo_comparison('00000000-0000-0000-0000-0000000043b1', '00000000-0000-0000-0000-0000000043b2');
    raise exception 'B posted A''s photos';
  exception when raise_exception then
    if sqlerrm not in ('pro_only', 'needs_permission', 'not_your_photos') then raise; end if;
  end;
end $$;
reset role;

select test_as('00000000-0000-0000-0000-000000004303');
do $$ begin
  assert (select count(*) from public.progress_photos) = 0, 'stranger reads no photos';
  assert (select count(*) from public.photo_comparison_posts) = 0, 'stranger sees no post';
end $$;
reset role;

-- The service signs paths only for viewers allowed to see the post.
set local role service_role;
do $$
declare post uuid := (select id from public.photo_comparison_posts);
begin
  assert (select count(*) from public.photo_post_paths('00000000-0000-0000-0000-000000004302', post)) = 1, 'friend gets paths';
  assert (select count(*) from public.photo_post_paths('00000000-0000-0000-0000-000000004303', post)) = 0, 'stranger gets none';
end $$;
reset role;

-- A blocks D: D no longer sees the post or the paths.
insert into public.blocks (blocker_id, blocked_id) values ('00000000-0000-0000-0000-000000004301', '00000000-0000-0000-0000-000000004304');
select test_as('00000000-0000-0000-0000-000000004304');
do $$ begin
  assert (select count(*) from public.photo_comparison_posts) = 0, 'blocked friend sees no post';
  assert (select count(*) from public.activity_posts) = 0, 'blocked friend sees no activity';
  assert (select count(*) from public.activity_feed()) = 0, 'blocked friend has an empty feed';
end $$;
reset role;
set local role service_role;
do $$ begin
  assert (select count(*) from public.photo_post_paths('00000000-0000-0000-0000-000000004304', (select id from public.photo_comparison_posts))) = 0,
    'blocked friend gets no paths';
end $$;
reset role;

-- Remove takes it down for friends at once; photos stay.
select test_as('00000000-0000-0000-0000-000000004301');
do $$ begin
  assert public.remove_photo_post((select id from public.photo_comparison_posts where removed_at is null)), 'removed';
  assert (select count(*) from public.progress_photos) = 3, 'photos stay after Remove';
end $$;
reset role;
select test_as('00000000-0000-0000-0000-000000004302');
do $$ begin
  assert (select count(*) from public.photo_comparison_posts) = 0, 'removed post gone for the friend';
end $$;
reset role;
set local role service_role;
do $$ begin
  assert (select count(*) from public.photo_post_paths('00000000-0000-0000-0000-000000004302',
          (select id from public.photo_comparison_posts limit 1))) = 0, 'no paths for a removed post';
end $$;
reset role;

-- Post again; deleting one photo takes the post down; Delete all my photos empties the list.
select test_as('00000000-0000-0000-0000-000000004301');
do $$ begin
  perform public.post_photo_comparison('00000000-0000-0000-0000-0000000043b1', '00000000-0000-0000-0000-0000000043b2');
  delete from public.progress_photos where id = '00000000-0000-0000-0000-0000000043b1';
  assert (select count(*) from public.photo_comparison_posts) = 0, 'deleting a photo deletes its posts';
  assert (select count(*) from public.delete_all_my_photos()) = 2, 'delete all returns both paths';
  assert (select count(*) from public.progress_photos) = 0, 'no photos left';
  assert (select count(*) from public.activity_posts) = 2, 'everything else stays';
end $$;
reset role;

-- A turns stats off: the record leaves B's feed at once.
select test_as('00000000-0000-0000-0000-000000004301');
update public.sharing_settings set stats = false;
reset role;
select test_as('00000000-0000-0000-0000-000000004302');
do $$ begin
  assert (select count(*) from public.activity_posts) = 0, 'switch off hides posts at once';
  assert (select count(*) from public.kudos) = 0, 'and their kudos';
end $$;
reset role;

-- GYM-289.1: this test does not roll back, so put the Pro-for-everyone switch back on for the tests after it.
reset role;
select public.service_set_pro_for_everyone(true);
