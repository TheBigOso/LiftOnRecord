# GYM-58.3: sources and summaries for the four demo exercises, stored in the database

**Ticket:** GYM-58 (Cited references for the four demo exercises) · **Skill lane:** `skill:postgres` · **Branch / PR:** `claude/gym-39-1-exercise-sources` (built together with GYM-39.1)
**Date:** 2026-12-11

## What changed
The "Why it works" summaries, the "How close the research is" lines and the twelve sources for Close-grip dumbbell press, Dumbbell floor fly, Dumbbell gorilla row and Dumbbell Pendlay row are now database rows (in the tables from GYM-39.1), loaded by `supabase/scripts/research/demo-sources.sql`, instead of only living in the mockup.

## Where the words come from
- Sources: GYM-58 in `frontend-tickets.md`, with Ryan's 2026-12-01 update that gives each exercise its own sources (no source is shared between two exercises). Close-grip dumbbell press: Lehman 2005, Saeterbakken 2011, ACE 2012. Dumbbell floor fly: Solstad 2020, Welsch, Bird and Mayhew 2005, ACE "Lying Chest Fly", Healthline. Dumbbell gorilla row: Saeterbakken 2015, NASM 2015, PureGym (marked in the script as the weakest source, to replace when a better one is found). Dumbbell Pendlay row: Fenwick, Brown and McGill 2009, ACE 2018.
- Summaries and how-close lines: word for word from the mockup's "Why it works" section on the Exercise page.
- Every source is `live` with `checked_on` 2026-12-01 (found and opened that day, as the ticket and mockup say). Every summary is `not_yet_reviewed`.

## Screenshots
Backend-only change. Test output and a sample query are in [GYM-39.1.md](GYM-39.1.md).

## How it was tested
See [GYM-39.1.md](GYM-39.1.md): `migrations ok, tests passed 42, failed 0`. Part 5 of `supabase/tests/11500_exercise_sources.test.sql` loads the script twice and checks 4 summaries, 12 sources, at least one study and one website per exercise, no shared source, and "not yet reviewed" on all four.

## Not done / follow-ups
- One-line notes per source stay empty until the sources are read in full (GYM-58.1).
- Expert review of the four summaries (GYM-58.2).
- The screen that reads these rows (GYM-58.4).

## How to undo
Revert the pull request. On a database where the script ran: `delete from public.exercise_sources where exercise_id in ('close-grip-dumbbell-press', 'dumbbell-floor-fly', 'dumbbell-gorilla-row', 'dumbbell-pendlay-row'); delete from public.exercise_research where exercise_id in (the same four);`
