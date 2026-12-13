-- Server wave 2, stream s1: the private avatars bucket (GYM-94) and Delete account returning every Storage file
-- (GYM-208). Runs on the Storage stand-in in auth-stub.sql. Rolls back at the end.
\set ON_ERROR_STOP 1
-- GYM-289.1: this test is about the Free plan, so it runs with the Pro-for-everyone switch off (the test rolls back).
select public.service_set_pro_for_everyone(false);
\set A 'a1002000-0000-0000-0000-00000000000a'
\set B 'a1002000-0000-0000-0000-00000000000b'
\set F 'a1002000-0000-0000-0000-00000000000f'

create function pg_temp.ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', label; end if; end $$;
create function pg_temp.fails(stmt text, label text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then return; end;
  raise exception 'FAILED: % (no error)', label;
end $$;
create function pg_temp.touched(stmt text) returns bigint language plpgsql as $$
declare n bigint; begin execute stmt; get diagnostics n = row_count; return n; end $$;
create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  execute 'set local role authenticated';
end $$;
create function pg_temp.as_db_owner() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '', true); execute 'reset role'; end $$;
create function pg_temp.as_anon() returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', '{"role": "anon"}', true); execute 'set local role anon'; end $$;
create function pg_temp.as_service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
  execute 'set local role service_role';
end $$;
create function pg_temp.put(path text) returns void language plpgsql as $$
begin insert into storage.objects (bucket_id, name, owner) values ('avatars', path, auth.uid()); end $$;

-- The bucket: private, 2 MB, three picture types.
select pg_temp.ok((select not public and file_size_limit = 2097152
                          and allowed_mime_types @> array['image/jpeg', 'image/png', 'image/webp']
                          and cardinality(allowed_mime_types) = 3
                   from storage.buckets where id = 'avatars'), 'private bucket, 2 MB, jpeg png webp');

insert into auth.users (id, email) values (:'A', 'a10020@test.local'), (:'B', 'b10020@test.local'), (:'F', 'f10020@test.local');
select pg_temp.act_as(:'A'); select public.create_profile('Ann', 'UTC') is not null;
select pg_temp.act_as(:'B'); select public.create_profile('Ben', 'UTC') is not null;
select pg_temp.act_as(:'F'); select public.create_profile('Fay', 'UTC') is not null;
select pg_temp.as_service();
select (public.service_set_entitlement(:'A', 'pro', 'monthly', 'app_store', true, now() + interval '1 month')).plan;
select (public.service_set_entitlement(:'B', 'pro', 'monthly', 'app_store', true, now() + interval '1 month')).plan;

-- Free cannot upload, not even in their own folder.
select pg_temp.act_as(:'F');
select pg_temp.fails(format('select pg_temp.put(%L)', :'F' || '/11111111-1111-1111-1111-111111111111.jpg'), 'Free uploads');

-- Pro uploads only directly in their own folder, with a plain name and a picture ending.
select pg_temp.act_as(:'A');
select pg_temp.put(:'A' || '/aaaaaaaa-0000-0000-0000-000000000001.jpg');
select pg_temp.put(:'A' || '/aaaaaaaa-0000-0000-0000-000000000002.webp');
select pg_temp.fails(format('select pg_temp.put(%L)', :'B' || '/x.jpg'), 'into another person''s folder');
select pg_temp.fails(format('select pg_temp.put(%L)', :'A' || '/../' || :'B' || '/x.jpg'), 'path traversal with ..');
select pg_temp.fails(format('select pg_temp.put(%L)', :'A' || '/sub/x.jpg'), 'a subfolder');
select pg_temp.fails(format('select pg_temp.put(%L)', :'A' || '/x.jpg.exe'), 'not a picture ending');
select pg_temp.fails(format('select pg_temp.put(%L)', :'A' || '/x.gif'), 'gif');
select pg_temp.fails(format('select pg_temp.put(%L)', '/' || :'A' || '/x.jpg'), 'leading slash');
select pg_temp.fails(format('select pg_temp.put(%L)', 'x.jpg'), 'no folder');
select pg_temp.fails(format('insert into storage.objects (bucket_id, name) values (%L, %L)', 'progress-photos', :'B' || '/x.jpg'),
                     'another person''s progress photo folder');

-- Moving a file into another folder by update is refused; renaming inside the own folder is fine.
select pg_temp.fails(format('update storage.objects set name = %L where name = %L', :'B' || '/moved.jpg', :'A' || '/aaaaaaaa-0000-0000-0000-000000000002.webp'),
                     'move into another folder');
select pg_temp.ok(pg_temp.touched(format('update storage.objects set name = %L where name = %L',
                  :'A' || '/aaaaaaaa-0000-0000-0000-000000000003.png', :'A' || '/aaaaaaaa-0000-0000-0000-000000000002.webp')) = 1, 'rename in own folder');

-- Set the picture on the card.
select public.set_avatar(:'A' || '/aaaaaaaa-0000-0000-0000-000000000001.jpg');

-- B uploads one file, not on a card.
select pg_temp.act_as(:'B');
select pg_temp.put(:'B' || '/bbbbbbbb-0000-0000-0000-000000000001.png');
-- B reads A's card picture, not A's other file; B cannot change or delete A's files.
select pg_temp.ok((select array_agg(name) from storage.objects where bucket_id = 'avatars' and name like :'A' || '/%')
                  = array[:'A' || '/aaaaaaaa-0000-0000-0000-000000000001.jpg'], 'B reads only the card picture of A');
select pg_temp.ok(pg_temp.touched(format('delete from storage.objects where name like %L', :'A' || '/%')) = 0, 'B deletes nothing of A');
select pg_temp.ok(pg_temp.touched(format('update storage.objects set metadata = %L where name like %L', '{}', :'A' || '/%')) = 0, 'B changes nothing of A');

-- F (Free, signed in) reads A's card picture but not B's file.
select pg_temp.act_as(:'F');
select pg_temp.ok((select count(*) from storage.objects where bucket_id = 'avatars') = 1, 'F reads only the card picture');

-- Signed out: nothing.
select pg_temp.as_anon();
select pg_temp.ok((select count(*) from storage.objects) = 0, 'anon reads nothing');
select pg_temp.fails(format('insert into storage.objects (bucket_id, name) values (%L, %L)', 'avatars', :'A' || '/z.jpg'), 'anon uploads');

-- A stops being Pro: the card hides the picture, so others no longer read it; A cannot upload or replace, but can
-- still read and delete their own files.
select pg_temp.as_service();
select (public.service_set_entitlement(:'A', 'free')).plan;
select pg_temp.act_as(:'F');
select pg_temp.ok((select count(*) from storage.objects where bucket_id = 'avatars') = 0, 'Free person''s picture hidden from others');
select pg_temp.act_as(:'A');
select pg_temp.ok((select count(*) from storage.objects where bucket_id = 'avatars' and name like :'A' || '/%') = 2, 'A reads own files');
select pg_temp.fails(format('select pg_temp.put(%L)', :'A' || '/aaaaaaaa-0000-0000-0000-000000000009.jpg'), 'no longer Pro uploads');
select pg_temp.ok(pg_temp.touched(format('update storage.objects set metadata = %L where name like %L', '{}', :'A' || '/%')) = 0,
                  'no longer Pro replaces');
select pg_temp.ok(pg_temp.touched(format('delete from storage.objects where name = %L', :'A' || '/aaaaaaaa-0000-0000-0000-000000000003.png')) = 1,
                  'own file deleted on Free');

-- Delete account returns every avatar file in the person's folder, current or not, once each.
select pg_temp.act_as(:'B');
select public.set_avatar(:'B' || '/bbbbbbbb-0000-0000-0000-000000000001.png');
select pg_temp.put(:'B' || '/bbbbbbbb-0000-0000-0000-000000000002.jpg');
select pg_temp.as_service();
select pg_temp.ok((select array_agg(bucket || ':' || path order by path) from public.account_storage_files(:'B'))
                  = array['avatars:' || :'B' || '/bbbbbbbb-0000-0000-0000-000000000001.png',
                          'avatars:' || :'B' || '/bbbbbbbb-0000-0000-0000-000000000002.jpg'], 'all of B''s files, once each');
select pg_temp.ok((select jsonb_array_length(public.delete_account(:'B') -> 'storage_files')) = 2, 'delete_account returns both');
select pg_temp.ok((select count(*) from public.account_storage_files(:'A')) = 1, 'A''s remaining file');
select pg_temp.ok(not exists (select 1 from public.account_storage_files(:'F')), 'F has none');
select pg_temp.as_db_owner();
select pg_temp.ok(not has_function_privilege('authenticated', 'public.account_storage_files(uuid)', 'execute'), 'service only');
rollback;
