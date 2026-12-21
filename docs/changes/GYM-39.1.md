# GYM-39.1: exercise_sources table for research links (with GYM-58.3)

**Ticket:** GYM-39 (Research links for every exercise: studies, journals and websites) · **Skill lane:** `skill:postgres` · **Branch / PR:** `claude/gym-39-1-exercise-sources`
**Date:** 2026-12-11

## What changed
The database now has a place for the research behind every exercise. `exercise_sources` holds each study, journal article or website: which exercise it is about, whether it is a study or a website, its title, authors or site, year, journal or website, link, a one-line note, the day the link was checked, and its status. `exercise_research` holds each exercise's plain-words "Why it works" summary, the "How close the research is" line, and whether an expert has reviewed it. The four demo exercises' sources and summaries (GYM-58.3) are in a load script, ready for the Exercise page (GYM-58.4).

## Why
- GYM-39.1: "`exercise_sources` table: exercise, kind (study or website), title, authors or site, year, journal or website, link, note, checked date and status".
- GYM-58 acceptance: "The sources are stored in the database with the fields from GYM-39, not typed into the screen", and "A kinesiologist or physical therapist has reviewed the four summaries, or they are marked not yet reviewed".
- GYM-39 rules: nothing goes live until its link was opened and checked; a weekly re-check flags dead links; "No good research found yet" instead of padding.

## Screenshots
Backend-only change: no screens change, so there are no pictures. Test output and a sample query are below.

## How it was tested
- [x] `supabase/scripts/db-test.sh gym_sources` on a fresh local Postgres 16 database (auth stand-in, every migration in order, the 2871-exercise catalog seed, every test):

```
migrations ok, tests passed 42, failed 0
```

(41 tests passed before this change; the new one is `supabase/tests/11500_exercise_sources.test.sql`. Test 9990, which checks every function's grants, still passes with the new trigger function.)

The new test checks: the app team (service role) can add sources and summaries; a link cannot go live without a checked date; only `study` or `website`; only `https://` web addresses; no blank title; a sensible year; the same link twice on one exercise is refused (the same link on another exercise is allowed); the exercise must be in the library; a summary needs its how-close line unless nothing was found; "closest movement" must name the movement; "reviewed" must say who and when; `updated_at` moves on every change. Signed-out visitors and signed-in users see only live links and live summaries, and cannot add, change or delete anything. A link marked `dead_link` disappears at once. The demo script loads (twice, to prove a rerun adds nothing) 4 summaries and 12 sources, every demo exercise has at least one study and one website, no source is shared between two demo exercises, and every summary is marked not yet reviewed.

The new test also passes with `SKIP_SEED=1` (it adds stand-in rows for the four exercises). Thirteen older tests need the catalog seed and fail without it, before and after this change.

Sample query, as a signed-out visitor (`set local role anon`):

```
        exercise_id        |  kind   |           authors_or_site           | year |                       title
---------------------------+---------+-------------------------------------+------+----------------------------------------------------
 close-grip-dumbbell-press | study   | Lehman                              | 2005 | The influence of grip width and forearm pronation/
 close-grip-dumbbell-press | study   | Saeterbakken and others             | 2011 | A comparison of muscle activity and 1-RM strength
 close-grip-dumbbell-press | website | American Council on Exercise        | 2012 | ACE-Sponsored Research: Top 3 Most Effective Chest
 dumbbell-floor-fly        | study   | Solstad and others                  | 2020 | A Comparison of Muscle Activation between Barbell
 dumbbell-floor-fly        | study   | Welsch, Bird and Mayhew             | 2005 | Electromyographic activity of the pectoralis major
 dumbbell-floor-fly        | website | American Council on Exercise        |      | Lying Chest Fly
 dumbbell-floor-fly        | website | Healthline                          |      | Dumbbell chest fly: how to do it, benefits and saf
 dumbbell-gorilla-row      | study   | Saeterbakken and others             | 2015 | The Effect of Performing Bi- and Unilateral Row Ex
 dumbbell-gorilla-row      | website | National Academy of Sports Medicine | 2015 | Three Awesome Row Exercise Variations
 dumbbell-gorilla-row      | website | PureGym                             |      | Gorilla rows: how to do them and muscles worked
 dumbbell-pendlay-row      | study   | Fenwick, Brown and McGill           | 2009 | Comparison of different rowing exercises: trunk mu
 dumbbell-pendlay-row      | website | American Council on Exercise        | 2018 | ACE-Sponsored Research: What Is the Best Back Exer
(12 rows)

        exercise_id        |      match       |  review_status   |                               how_close
---------------------------+------------------+------------------+------------------------------------------------------------------------
 close-grip-dumbbell-press | closest_movement | not_yet_reviewed | These studies used a barbell bench press and a dumbbell chest press, t
 dumbbell-floor-fly        | closest_movement | not_yet_reviewed | The studies used a dumbbell fly on a bench. The floor version stops th
 dumbbell-gorilla-row      | closest_movement | not_yet_reviewed | No study of the gorilla row itself was found yet. The study compared o
 dumbbell-pendlay-row      | closest_movement | not_yet_reviewed | No study of the Pendlay row itself was found yet. These sources tested
(4 rows)
```

- [ ] Checked on phones and browsers: not applicable (no screen changes).
- [ ] Acceptance items ticked in GYM-39 and GYM-58: left for Ryan and the validation run.

## Validation
Waiting for a separate validation run: `docs/validation/GYM-39.1.md`.

## Code diff in plain words
One new migration makes two new tables with row-level security (anyone reads live rows; only the service role writes) and one small trigger that keeps `updated_at` current. A new load script fills in the four demo exercises. A new test covers the rules and the data. The push order notes say when to run the new migration and the load script.

## Files touched
- `supabase/migrations/11500_exercise_sources.sql`: new tables `exercise_sources` and `exercise_research`, their rules, grants and indexes.
- `supabase/scripts/research/demo-sources.sql`: the four demo exercises' summaries, how-close lines and 12 sources (GYM-58.3).
- `supabase/tests/11500_exercise_sources.test.sql`: new test.
- `supabase/scripts/push-order.md`: where the new migration and the load script go in a push.
- `docs/changes/GYM-39.1.md`, `docs/changes/GYM-58.3.md`: these notes.

## Not done / follow-ups
- Not pushed to any real Supabase project (only the integrator pushes).
- Each source's one-line `note` is empty: only abstracts and summaries were read so far, and the notes should be written once the sources are read in full (GYM-58.1).
- Finding sources for all 2,871 exercises (GYM-39.3, GYM-39.4), the link checks and weekly dead-link job (GYM-39.5) and the screen (GYM-39.6, GYM-58.4) are separate tickets.
- Migration number 11500 was picked to stay clear of the 10000 to 10990 blocks and 10800, which another branch uses.

## How to undo
Revert this pull request. On a database where it was applied: `drop table public.exercise_sources, public.exercise_research; drop function public.exercise_research_touch();` (nothing else uses them).
