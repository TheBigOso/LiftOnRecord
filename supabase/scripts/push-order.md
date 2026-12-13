# Push order for a real Supabase project

How to put the wave 1 database on a real Supabase project (first `gymbro-dev`, ref nxoizixzlerzxqfoaosx). Only the integrator pushes, and only after `supabase/scripts/db-test.sh <database>` and `supabase/scripts/test-push.sh` pass on the same commit.

**Do not use `supabase db push`.** The Supabase CLI sorts migration versions as text (supabase/cli issue 6036), so `10000_...` would run before `2000_...`. Push with `supabase/scripts/push.sh` (part 2), which sorts with `sort -V`.

Never apply `supabase/tests/auth-stub.sql` or any `supabase/tests/*.test.sql` file to a real project: the stub replaces Supabase's own `auth` functions and the tests make and change rows.

## 1. Connection
Use the project's direct connection (or session pooler) as the `postgres` role, from an environment variable, never a file in the repo:

```
export DATABASE_URL='postgresql://postgres:<password>@db.<ref>.supabase.co:5432/postgres'   # typed in the shell only
```

## 2. Migrations, in this exact order
Every file in `supabase/migrations`, sorted by its number (the same order `db-test.sh` uses, `ls | sort -V`). Each file runs in its own transaction and stops at the first error:

1. `migrations/1000_accounts_base.sql`
2. `migrations/1010_profiles.sql`
3. `migrations/1020_plan.sql`
4. `migrations/1030_profile_cards.sql`
5. `migrations/1040_account_roles.sql`
6. `migrations/1050_ad_views.sql`
7. `migrations/1060_workout_settings.sql`
8. `migrations/1070_notifications.sql`
9. `migrations/1080_profile_functions.sql`
10. `migrations/1090_delete_account.sql`
11. `migrations/2000_training_helpers.sql`
12. `migrations/2010_workout_sessions.sql`
13. `migrations/2020_favorites.sql`
14. `migrations/2030_saved_workouts.sql`
15. `migrations/2040_training_functions.sql`
16. `migrations/3000_catalog.sql`
17. `migrations/3010_catalog_search.sql`
18. `migrations/3020_exercise_youtube_videos.sql`
19. `migrations/4000_social_helpers.sql`
20. `migrations/4001_notifications.sql`
21. `migrations/4010_friendships.sql`
22. `migrations/4020_contacts_and_invites.sql`
23. `migrations/4030_progress_photos.sql`
24. `migrations/4040_activity_posts.sql`
25. `migrations/4050_exercise_comments.sql`
26. `migrations/4060_exercise_feedback.sql`
27. `migrations/4070_leaderboard.sql`
28. `migrations/4080_coach.sql`
29. `migrations/4090_dev_tickets.sql`
30. `migrations/9000_join_account_data_training.sql`
31. `migrations/9010_join_foreign_keys.sql`
32. `migrations/9020_join_friend_reads.sql`
33. `migrations/9030_join_friend_search_and_developer.sql`
34. `migrations/9040_join_library_search_live_rows.sql`
35. `migrations/9050_join_social_seams.sql`
36. `migrations/9060_fix_photos_switch.sql`
37. `migrations/9070_fix_delete_account.sql`
38. `migrations/9080_fix_definer_search_path.sql`
39. `migrations/9090_fix_logged_at_and_record_posts.sql`
40. `migrations/9990_fix_function_grants.sql`

Added after the first dev push (2026-12-08). On a fresh project they run in number order, before 9990:

41. `migrations/9100_fix_exercises_no_delete_search_path.sql`
42. `migrations/9110_coach_message_usage.sql`
43. `migrations/9120_body_weight_logs.sql`

They add no functions, so 9990's grant sweep has nothing to redo for them.

Server wave 2 (2026-12-08), after 9990. Blocks: s1 10000 to 10090, s3 10100 to 10190, s4 10200 to 10290, s5 10300 to 10390, s9 10400 to 10490, s10 10500 to 10590, integrator 10900 to 10990:

44. `migrations/10000_workout_settings_use_flags.sql` (use_last_time, use_standard, save_workout_choices)
45. `migrations/10010_service_role.sql` (the gymbro_service login, part 4)
46. `migrations/10020_avatars_bucket.sql` (avatars bucket and file rules; account_storage_files returns every file in the person's folders)
47. `migrations/10030_saved_exercises_soft_delete.sql` (saved_workout_exercises.deleted_at)

Wave 3 fixes (2026-12-08), block 10600 to 10690:

- `migrations/10600_dev_ticket_creates.sql` (developer ticket create reservations, service only; no functions)

Research links (2026-12-11, GYM-39.1 and GYM-58.3):

- `migrations/11500_exercise_sources.sql` (exercise_sources and exercise_research; anyone reads live rows, only the service role writes; one trigger function, revoked from everyone)

Every function made at 10000 or later revokes EXECUTE from `public` and `anon` itself (and from `authenticated` when it is for the service only), because 9990 is no longer last. Test 9990 still checks every function.

Two channels per exercise (2026-12-11, GYM-56.3), after the files above:

- `migrations/11510_exercise_video_channels.sql` (the view `exercise_video_channel_check` and the helper `youtube_channel_key`, service role only)

Everyone is Pro for now (2026-12-12, GYM-289.1), after the files above:

- `migrations/11600_pro_for_everyone.sql` (the switch table `private.app_switches`, `public.pro_for_everyone()`, `private.has_paid_pro()`, and `private.is_pro()` now answers Pro for every account while the switch is on; `public.service_set_pro_for_everyone(boolean)` flips it, service role only). The switch starts ON. To bring Free back: `select public.service_set_pro_for_everyone(false);`

Edited sets judged again by the 20 lb hold (2026-12-12, batch 3 finding F4), after the files above, and before the worker with the matching `stamp.rs` runs:

- `migrations/11920_set_edit_rejudge.sql` (the column `set_logs.rejudge_floor_lb` and the trigger `set_logs_rejudge`; run this before deploying the worker, or an edit made in between is judged by the old code and keeps the old hold)

### How to push: supabase/scripts/push.sh

```
export DATABASE_URL='postgresql://postgres:<password>@db.<ref>.supabase.co:5432/postgres'   # typed in the shell only
supabase/scripts/push.sh --dry-run     # lists what would run, in order; changes nothing
supabase/scripts/push.sh               # applies what is missing
```

- Files run in `sort -V` order, each in its own transaction together with its version record, with `ON_ERROR_STOP`. A failing file keeps nothing and stops the run; fix it and run again.
- Applied versions live where the Supabase CLI keeps them, `supabase_migrations.schema_migrations` (version, name, statements); push.sh makes that table if it is missing and skips every version already in it.
- gymbro-dev (first push, 1000 to 9120): if those versions are already in `schema_migrations`, push.sh skips them. If they were applied with psql and never recorded, run `supabase/scripts/push.sh --baseline 9120` once: it records every file up to and including 9120 as applied without running it, then applies 10000 and later. Check with `--dry-run --baseline 9120` first.
- A file numbered below the newest applied one (for example a late 9130 after 10030) still runs, in number order, with a note.
- `supabase/scripts/test-push.sh` proves all of this on a scratch local database (dry run, order, second run applies 0, a failing file keeps nothing, baseline).

Why this order matters:
- 1000 to 1090 (accounts) first: `private` schema, `private.account_data`, `profiles`, `private.is_pro`, `private.is_developer`.
- 2000 to 2040 (training) and 3000 to 3020 (catalog) next; 3000 enables `pg_trgm` in the `extensions` schema.
- 4000 to 4090 (social) after accounts, because its seams and rules call the accounts functions. 4030 makes the private `progress-photos` bucket and its file rules only where `storage.buckets` exists, which is true on a real project.
- 9000 to 9090 (integrator joins and validation fixes) after that: they need every stream's tables. 9010 adds the foreign keys to `public.exercises`; on an empty project they validate at once.
- 9990 (function grants) was the last file of wave 1: it removes the EXECUTE that Supabase gives anon and authenticated on every function made before it. Every later migration revokes for itself; test 9990 checks every function.
- 10000 and later (wave 2) after 9990. 10020 makes the `avatars` bucket only where `storage.buckets` exists (a real project, or the local stand-in in `tests/auth-stub.sql`).

## 3. Catalog seed (right after the migrations, before any app traffic)
Training rows must name a real exercise (9010), so load the catalog before anyone signs in:

```
psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -f supabase/scripts/catalog/seed.sql
psql "$DATABASE_URL" -X -Atc "select count(*) from public.exercises where removed_at is null; select public.catalog_version();"
```

Expect 2871 live exercises. Loading the same seed again must leave `catalog_version()` unchanged (the seed is safe to rerun). Regenerate it with `supabase/scripts/catalog/make_seed.py` whenever the animation files change, then load it the same way.

Then the "Why it works" sources and summaries for the four demo exercises (GYM-58.3), which need those exercises to exist:

```
psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -f supabase/scripts/research/demo-sources.sql
```

Expect 4 rows in `exercise_research` and 12 in `exercise_sources` for them. It is safe to rerun: rows already there are left as they are.

## 4. The Rust service's database login (10010)
Migration 10010 makes the `gymbro_service` login role when it is missing: `login noinherit`, no superuser or other special powers, **no password**. It is a member of `authenticated` and `service_role`, has usage on `public`, `private` and `auth`, and may read `auth.users.id` and delete `auth.users` rows. It has no table rights of its own: NOINHERIT means it gets a role's rights only after switching to it. If postgres may not give one of those grants on the real project, the migration does not stop: it prints a WARNING naming the statement, and that statement must be run by hand (SQL editor as an admin) before the service starts.

Ryan sets the password by hand once, in the SQL editor, never in a file:

```
alter role gymbro_service with password '<typed there only>';
```

The service's `DATABASE_URL` (Fly secret only) uses that login. Through the Supabase pooler the user name is `gymbro_service.<project ref>`; on the direct connection it is `gymbro_service`. For every request made for a person, the service runs inside one transaction:

```
select set_config('request.jwt.claims', '<the checked token claims, role forced to authenticated>', true);
set local role authenticated;
```

so row level security applies exactly as for the app. Jobs that must see everyone's rows use `set local role service_role` the same way. Check it once after the push, logged in as gymbro_service (psql with the new password):

```
select pg_has_role('gymbro_service', 'authenticated', 'member') as can_act_as_user,
       pg_has_role('gymbro_service', 'service_role', 'member') as can_act_as_service,
       has_table_privilege('gymbro_service', 'auth.users', 'delete') as can_delete_login;
begin; set local role authenticated; select current_user; rollback;
```

All three must be true and `current_user` must read `authenticated`. Delete account: the endpoint calls `public.delete_account()` (no arguments) inside that transaction; it deletes only the caller (`auth.uid()`), refuses calls that come straight through the Supabase API (PostgREST logs in as `authenticator`), and returns `storage_files` (since 10020: every file in the person's own folder in the avatars and progress-photos buckets, not only the ones their rows name), which the service deletes through the Storage API (with SUPABASE_SECRET_KEY); then, after `reset role`, it deletes the caller's auth.users row in the same transaction and commits only if every step worked. Test `10010_service_role.test.sql` runs those exact steps as gymbro_service.

## 5. After the push
1. Run the Supabase advisors (security and performance) and fix anything they raise before the app uses the project.
2. Check the API grants (PostgREST): Supabase grants every new table to `anon` and `authenticated` by default. The migrations revoke what is not needed; confirm with
   `select table_name, grantee, privilege_type from information_schema.role_table_grants where table_schema = 'public' and grantee = 'anon';`
   Only the catalog tables (`exercises`, `muscle_groups`, `muscle_group_nicknames`, `catalog_state`) and approved YouTube links should be readable by `anon`.
3. Check that the `private` schema is not in the API's exposed schemas (Settings, API: only `public`).
4. Storage: confirm the `progress-photos` bucket is private with its three file rules (4030), and the `avatars` bucket (10020) is private, 2 MB, JPEG, PNG and WebP only, with its four file rules (`avatars_files_read`, `avatars_files_add`, `avatars_files_change`, `avatars_files_delete`). Pictures are read through signed links.
5. Owner row: after Ryan's account exists, set it by hand in the SQL editor (snippet in `1040_account_roles.sql`). Giving developer status then needs a two-factor session (`aal2`) and a friend (9030).
6. Smoke checks as a real signed-in user: `select public.ad_status();`, `select * from public.library_search('bench');`, `select public.catalog_version();`.
