# GYM-323: archive the full flow, and bring the wire diagram up to date

**Ticket:** GYM-323 - **Skill lane:** `skill:research`, `skill:qa` - **Branch:** `gym-323-wire-diagram-archive`
**Date:** 2026-12-20 - **Base:** origin/main 9d820ced

Ryan, by voice on 2026-12-20: "let's update the wire diagram", then "the current wire diagram needs
to be archived because we want to be able to pick it up again."

Two jobs. First, freeze the diagram as it stood after the 2026-12-14 rework, so the full app flow
stays something he can open, not only something in git history. Second, make the live diagram tell
the truth about the app as it is now, after GYM-311 to GYM-321 merged.

No app code was touched. This is the diagram and its paperwork only.

## Job 1: the archive

`design-source/wire-diagram/archive/2026-12-20-full-flow/` holds `index.html`, `data.json` and
`README.md`, frozen from commit 9d820ced. 39 boards and lanes, 1,034 features, 286 tickets: the whole
planned app, with the Leaderboard, Social, Friends, Coaches, the AI coach, the weight class sheet,
progress photos, joining and the Developer panel all still drawn as live parts of the product.

It opens by a plain double click. The copy of the page carries the whole of `data.json` inside it in
one script block, so it fetches nothing: no build step, no local server and no browser flag. Proved
on 2026-12-20 by opening it in headless Chrome at 390x844 **without**
`--allow-file-access-from-files`, which the live page still needs.

The live diagram links to it from a strip under the note at the top of the page, so a person looking
at the slim diagram can find the full one, and the archive's banner links back to the live diagram.

### How to make the next archive

Do not copy files by hand. `design-source/wire-diagram/build/make_archive.py` does it, and `verify.py`
now checks that the archive the diagram links to exists, carries its own data, and is linked to.

1. Build the page you want to keep: `python3 design-source/wire-diagram/build/build_data.py` then
   `build_html.py`, and run `verify.py`.
2. `python3 design-source/wire-diagram/build/make_archive.py <YYYY-MM-DD>-<short-name> "one line on why"`.
   The script refuses to archive broken JSON and refuses to run if the page's data loader has changed
   shape, rather than writing a copy that will not open.
3. Write a `README.md` beside the copy, like the one in this archive: what it is, the date, the commit
   it came from, why it was kept, and where the live diagram is.
4. Point the live diagram at it: set `archive` in the meta row that `build_data.py` writes (path, day,
   and one line saying what it is), then rebuild. `build_html.py` turns that into the strip on the page.
5. Commit the archive with the change note that caused it. An archive is never edited again.

## Job 2: the live diagram

### The state chosen for the nine hidden areas: `hidden`, not `to_remove`

GYM-314 hid nine areas. They are **not** deleted, their tickets stay open, and Ryan means to bring
them back, so they must not read like the Removed state the 2026-12-14 rework uses. The diagram now
has a separate state, `hidden`, that reads differently in four ways:

| | Removed (`to_remove`) | Hidden (`hidden`, new) |
|---|---|---|
| The name | struck through | left alone, greyed |
| Where it leads | cleared, the arrow goes | kept, because the screen is still in the code |
| The tag | orange `Removed` | solid grey `Hidden by GYM-314, still in the code` |
| The board | not marked | dashed, faded, with a `Hidden by GYM-314` badge and a line saying why |
| The first words | "Removed on ... not built yet." | "Hidden on 2026-12-20 by GYM-314, not deleted." |

Every hidden feature keeps everything it said before, after "Before:", and names the one switch
(`gymbro/src/slim/slim-loop.ts`) and the area key inside it. A new filter, **Hidden by GYM-314**,
shows all 380 of them. A feature the rework had already marked Removed is left Removed, not hidden.

**9 areas, 9 whole boards, 380 features:** ads 19, Pro 49, Leaderboard 64, Social (with Friends and
Coaches) 67, AI coach 42, weight class 31, progress photos 40, joining 41, Developer panel 36. The
hidden boards are 2 Free plan ad, 2a Go Pro, 7 Leaderboard, 7a Weight class, 8 Social, 8a Consent,
10 AI coach, 9a Progress photos and 12 Developer panel.

### Everything else on the diagram

- **The bottom bar is three buttons.** Every control that named the five main buttons now reads
  Home, Muscle group, Workout: 16 controls, with a note that GYM-314 hides Leaderboards and the AI
  coach and that the five-button bar is recorded on GYM-307 and ships when they come back. GYM-307
  moved from not started to **partly** built for the same reason.
- **The app is MusclePicker (GYM-313).** 23 controls renamed on the screen boards, the page title,
  the heading and the GitHub link in the page. The Supabase project keeps the name `gymbro-dev` and
  the 3D player keeps the name RepRig, so both are left alone.
- **New screen 1a Check your email (GYM-317)**, in the Getting in lane after Sign in, with 11
  features: what it says (the address in full, exactly as typed), Send the confirmation again and its
  20 second wait (GYM-316), and the three parts still open, fixing a mistyped address (GYM-318), the
  link opening the app at `musclepicker://sign-in` (GYM-319) and an expired or used link (GYM-320).
  Create account on Sign in now leads to it.
- **Real sign-in (GYM-97).** A new section on Sign in, "Real sign-in and the narrow switch": sign-in
  runs for real behind `EXPO_PUBLIC_USE_SERVER_AUTH`, the other fifteen server areas are still
  asleep, and Confirm email stays on in Supabase by Ryan's choice.
- **Saving on the device (GYM-315).** Three new features say the calendar day view, the workout in
  progress with its sets and weights, and saved workouts with Last done now survive a restart. The
  one line on the diagram that said the opposite, "Everything you do is saved on the phone" in the
  Database lane, was rewritten: the loop is on the device now and only the account copy is missing.
- **Statuses moved** for GYM-302 to GYM-311, all merged in pull requests 1044 and 1046, and eleven
  new tickets were added, GYM-312 to GYM-322. Each moved ticket carries a note on the diagram.
- **Issue #1019** (a bug with no GYM id in its title) and the refreshed count of the old exercise
  animation issues went into the Future and decisions lane.
- **The meta stamp** now reads 2026-12-20.

## Counts, before and after

| | 2026-12-14 (9d820ced) | 2026-12-20 |
|---|---|---|
| Boards and lanes | 39 | 40 |
| Features | 1,034 | 1,059 |
| Tickets | 286 | 297 |
| GitHub issues read | 909 | 921 |
| Features with no GYM ticket | 21 | 22 |
| Built | 140 | 151 |
| Partly built | 85 | 88 |
| On a branch | 7 | 7 |
| Not started | 20 | 14 |
| Process done | 13 | 16 |
| Process open | 18 | 18 |
| Folded into another ticket | 3 | 3 |
| Features changed or added on the day | 92 | 425 |
| Features hidden by the slim switch | 0 | 380 |
| Valid JSON input files | 11 | 14 |
| Issues with no GYM id | 110 | 111 |
| Old animation issues | 51 open, 26 closed | 29 open, 48 closed |

Two printed lines in `verify.py` changed meaning rather than drifting. "Controls that name Home,
Muscle group, Workout, Leaderboards, AI coach" went from 16 on 15 screens to 0 on 0, because the bar
is three buttons now; the check beside it, that no control still names the older five-button wording,
still passes at 0. "Older tickets with a note" went from 35 to 51, because the 2026-12-20 notes join
the 2026-12-14 ones on the same line.

## Checks

No check in `verify.py` was relaxed. Two were re-pointed and sixteen were added.

- **Re-pointed, not weakened.** The block that checks the 2026-12-14 rework now reads its day from
  `meta.rework.day` instead of from the day the build speaks for, and compares the 2026-12-12 and
  2026-12-14 ticket records, as it always did. Before this, a later day made the block fall silent.
  Inside it, "new tickets that were not marked not started or open" and "older tickets whose status
  the rework changed" now read the 2026-12-14 record rather than today's, because they are statements
  about that day, and a later day is allowed to move those tickets on, as GYM-314 and the merges did.
- **Added:** no ticket record dropped since 2026-12-14; every new ticket on a control or lane; every
  ticket whose status moved carries a note; every area in the update file hid something; every hidden
  feature says it is still in the code and keeps what it said before; no feature is hidden and struck
  through at once; every hidden feature is dated 2026-12-20; every feature on a hidden board is
  hidden; the new screen is led to and has features; nothing still names the old wordings; and three
  on the archive, that it exists, that it carries its own data, and that the live page links to it.
- `build_data.py`, `build_html.py`, `verify.py`: **all checks passed**.
- Running `build_data.py` and `build_html.py` again reproduces exactly what is committed, byte for
  byte (`data.json` md5 71b35f78a2fc05a5861375605b197d33, `index.html` md5
  9e773ec2e4f6339d1a863e5c78466c62).
- Headless Chrome at phone 390x844, one run each, screenshots looked at: the live diagram and the
  archive both render, and neither logs a page error.

### Runs still owed before this is merged

Light checking while building is GYM-312 rule 4, so these were not run and are owed:

1. The live diagram at tablet 820x1180 and desktop 1440x900.
2. The archive at tablet 820x1180 and desktop 1440x900.
3. Ten runs per size, at all three sizes, for both pages, in place of the one run each done here.
4. A separate validator pass over the diagram, as GYM-311 had.
5. Ryan's own read of the nine hidden areas, to say whether any of them should have stayed on.

## Files

- `design-source/wire-diagram/archive/2026-12-20-full-flow/index.html`, `data.json`, `README.md` (new)
- `design-source/wire-diagram/build/make_archive.py` (new)
- `design-source/wire-diagram/build/ticket-status-2026-12-20.json` (new, 297 records)
- `design-source/wire-diagram/build/update-2026-12-20.json` (new)
- `design-source/wire-diagram/build/issues-2026-12-20.json` (new, 921 issues)
- `design-source/wire-diagram/build/build_data.py` (the rework pass became a function run twice, once
  for 2026-12-14 and once for 2026-12-20, plus the new `hidden` verb)
- `design-source/wire-diagram/build/build_html.py` (the hidden state, the new filter, the archive
  strip, the new name and repo link)
- `design-source/wire-diagram/build/verify.py` (see Checks)
- `design-source/wire-diagram/build/tickets-extra.json` (7 ticket texts read from their GitHub issues)
- `design-source/wire-diagram/build/future.json` (issue #1019, refreshed animation issue counts)
- `design-source/wire-diagram/data.json`, `design-source/wire-diagram/index.html` (both generated)
- `docs/changes/GYM-323-wire-diagram-archive.md` (this note)
