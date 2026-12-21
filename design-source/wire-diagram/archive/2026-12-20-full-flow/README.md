# Archived wire diagram: the full app flow

Frozen on 2026-12-20 from commit `9d820ced` of `main` (the merge of pull request 1046, GYM-311).

## What this is

`index.html` and `data.json` in this folder are the wire diagram exactly as it stood after the
2026-12-14 rework: 39 boards and lanes, 1,034 features, 286 tickets. It is the whole planned app,
with the Leaderboard, Social, Friends, Coaches, the AI coach, the weight class sheet, progress
photos, the joining flow, the Developer panel, the banner ad and the Pro card all still drawn as
live parts of the product.

## The name on these pages

The pages in this folder call the app **MusclePicker**, the name it carried for one day. The app was
renamed **Lift On Record** (liftonrecord.com) on 2026-12-20, the same day this snapshot was frozen
(GYM-324, issue 1050). Nothing in this folder was changed for the rename: it is a record of how the
diagram stood at the time.

## How to open it

Double click `index.html`. The page carries its own copy of the data inside it, so it needs no
build step, no local server and no browser flag. The `data.json` beside it is the same data as a
separate file, kept for comparing against a later snapshot.

## Why it was archived

GYM-314 (issue 1035) slimmed the app down to its core loop on 2026-12-20: Home and the week
calendar, Muscle group, Pick exercises, the Exercise page, Finish and the summary, Recent and
Saved workouts, Stats, Sign in, Profile and Workout settings. Nine areas came off the live app.

**Nothing was deleted.** Every hidden area is still in the code, behind one switch, and its tickets
stay open. Ryan intends to bring them back, so this snapshot is the plan he is coming back to, not
a record of something abandoned. The live diagram marks those areas Hidden, not Removed, for the
same reason.

## Where the live diagram is

`design-source/wire-diagram/index.html`, two folders up. It follows the app as it actually is, and
it links back here.

## Making the next one

`python3 design-source/wire-diagram/build/make_archive.py <YYYY-MM-DD>-<short-name> "why"`,
run after `build_data.py` and `build_html.py`. Then write a README beside it like this one.
