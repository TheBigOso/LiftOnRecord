# GYM-56.3: check for two different YouTube channels per exercise

**Ticket:** GYM-56 (YouTube built into the Exercise page, with thumbnails and two creators per exercise) · **Skill lane:** `skill:postgres` · **Branch / PR:** `claude/gym-56-3-two-channels`
**Date:** 2026-12-11

## What changed
The app team can now see, in one list, which exercises still break the "two different creators" rule: `exercise_video_channel_check` shows every exercise with approved videos, how many videos and how many different channels it has, and a status: `ok`, `needs_a_second_video` (only one channel so far) or `needs_channel_names` (an approved video has no channel name, so the channels cannot be counted). Channel names are compared loosely, so "HybridFitness" and "hybrid fitness" count as the same channel.

The other half of GYM-56.3, the YouTube video id and thumbnail link, was already in the video table: `exercise_youtube_videos.youtube_id` and `thumbnail_url` (migration 3020, filled in from the link, with `https://i.ytimg.com/vi/<id>/hqdefault.jpg` as the thumbnail when none is given). Nothing was added there.

## Why
GYM-56: "each exercise shows at least two videos, and they come from two different YouTube channels", with the acceptance item "Each exercise with videos shows at least two, from two different channels, or is on the needs a second video list". This view is that list.

## Screenshots
Backend-only change: no screens change. Test output and a sample query are below.

## How it was tested
- [x] `supabase/scripts/db-test.sh gym_channels` on a fresh local Postgres 16 database (auth stand-in, every migration in order, the 2871-exercise catalog seed, every test):

```
migrations ok, tests passed 42, failed 0
```

(41 before this change; the new one is `supabase/tests/11510_exercise_video_channels.test.sql`. Test 9990, which checks every function's grants, still passes with the new helper.)

The new test checks: channel names compare loosely but different channels stay different; two channels is `ok`; two videos from one channel (written two ways) and a single video are `needs_a_second_video`; a named plus an unnamed video is `needs_channel_names`; three videos from two channels plus one unnamed is `ok`; pending, rejected and removed videos do not count; exercises without approved videos or removed from the library are not listed; approving a second channel's video or naming the channel moves an exercise to `ok`, and removing a video puts it back on the list; signed-out visitors and signed-in users can read neither the list nor the helper.

Sample query (inside a transaction that was rolled back, as the service role, using GYM-56's test videos):

```
        exercise_id        | approved_videos | channels | videos_without_channel |        status
---------------------------+-----------------+----------+------------------------+----------------------
 close-grip-dumbbell-press |               2 |        2 |                      0 | ok
 dumbbell-floor-fly        |               1 |        1 |                      0 | needs_a_second_video
 dumbbell-gorilla-row      |               2 |        1 |                      1 | needs_channel_names

 youtube_id  |                  thumbnail_url
-------------+--------------------------------------------------
 hUZ85OKtuDQ | https://i.ytimg.com/vi/hUZ85OKtuDQ/hqdefault.jpg
 zZX5AGyg3VQ | https://i.ytimg.com/vi/zZX5AGyg3VQ/hqdefault.jpg
```

- [ ] Checked on phones and browsers: not applicable (no screen changes).
- [ ] Acceptance items ticked in GYM-56: left for Ryan and the validation run.

## Validation
Waiting for a separate validation run: `docs/validation/GYM-56.3.md`.

## Code diff in plain words
One new migration adds a small helper that turns a channel name into a comparable key, and a read-only view (for the service role only) that counts each exercise's approved videos and distinct channels and gives a status. No table, column or row is changed.

## Files touched
- `supabase/migrations/11510_exercise_video_channels.sql`: the helper `youtube_channel_key` and the view `exercise_video_channel_check`.
- `supabase/tests/11510_exercise_video_channels.test.sql`: new test.
- `supabase/scripts/push-order.md`: where the new migration goes in a push.
- `docs/changes/GYM-56.3.md`: this note.

## Not done / follow-ups
- This is a check, not a block: the database does not refuse approving a lone video (an exercise always starts with one), and it does not force a channel name on approval, because that would change the existing video table's rules (and its test 3020 approves a video without a channel name). If Ryan wants a hard rule (for example "an approved video must name its channel"), that is a small follow-up migration.
- Channels are matched by name. A YouTube channel id column would be exact but means adding a column to the existing table; left for Ryan to decide.
- The eight GYM-56 test videos are not loaded: a person still has to watch them first (GYM-56.4).
- Not pushed to any real Supabase project.

## How to undo
Revert this pull request. On a database where it was applied: `drop view public.exercise_video_channel_check; drop function public.youtube_channel_key(text);`
