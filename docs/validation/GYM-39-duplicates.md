# GYM-39: two doubled exercises hidden, one renamed. Validation report

**Validator:** Rachel, 2026-12-27 · **PR 1140** · head `de783d47` · compared with the build before it (`e7af13d2`)

## Verdict: PASS

The change does what its note says. Nothing I tried broke. There is nothing blocking. Two small things Ryan should be told about are below (lost stars, two lost nicknames).

## What I checked

Web test builds, old and new side by side, at 390, 1024 and 1440 wide, one run each. My own scripts, plus the repo's checks.

**Names and search** (49 results compared at each width, the same at all three):
- Home search, the Pick exercises search box and Search all exercises: the two hidden copies are gone. Typing a hidden copy's full name finds the exercise that stays.
- "Frog Crunch" now shows Frog Crunch and Frog Tuck Crunch. Before, two rows had the same name. "Frog Tuck Crunch" still finds it.
- The count reads 2,868, was 2,870. The Legs, Shoulders and Core list shows 1,480, was 1,482.

**Pressed on the new build:** search result rows (a hidden name opens the exercise that stays), the star on the Exercise page (on and off), Add it to today's workout, How to do it, Show more, Picked only, Starred only, Save as a workout, the saved workout and its Start, Finish workout, the calendar day.

**Saved data from the old build, opened on the new one.** The workouts held both hidden copies, Frog Crunch number two and Dumbbell One Arm Lunge.
- Finished and saved: the calendar day, Stats, Recent workouts and Saved workouts open. Every weight and rep is there. Starting the saved workout loads all four with last time's numbers.
- Unfinished: Home offers to carry on, the logged sets are there, and it finishes.
- Picked but not started: all four are still picked and can be started. A hidden copy can be unpicked under Picked only.
- The Frog Crunch that was number two shows as Frog Tuck Crunch everywhere.
- No page or console errors.

**Is each hidden pair really one exercise?** I compared the records in `src/exercises/`.

| Pair | Result |
|---|---|
| Two lunges | Same poses, timing, one dumbbell, camera and floor contacts. Only the wording and a few helper muscles differ (side glute, side abs). Same exercise. |
| Two side lying rotations | Same poses and timing. The one that stays also draws a mat, and has other camera angles, muscle glow strengths and wording. Same exercise. |
| Two Frog Crunches | Different poses, timing and range. Two exercises, so renaming is right and hiding would be wrong. |

The equipment correction is right: the lunge that stays holds one dumbbell.

**Files agree with each other:**
- Regenerating the catalog seed gives a file identical to `seed.sql`.
- Rebuilding `player.html` gives an identical file.
- Running the changed author scripts gives the same records and meta files.
- `npm run validate` passes (run on a copy).
- The three changed lines of the exercise index match their records.

**Repo checks:**
- Spelling test: 4 of 4 pass.
- Type check: passes. Lint on `src/exercises`, `src/pick` and `scripts`: no errors.
- Other unit tests in `src/exercises`, `src/pick` and `src/home`: five files can't load here, before and after the change.
- `check-saved-search.py`: 120 of 124 at each width. The same 4 (AI coach row, hidden in the app) fail on the old build.
- The checks on GitHub for `de783d47` all passed.

## Found, not blocking

1. **Stars on a hidden copy disappear.** I starred both copies on the old build. On the new one neither shows under Starred, and the exercise that stays is not starred. Nothing says so. The change note should mention it, or the star should move to the exercise that stays. The star on Frog Crunch number two stays, now on Frog Tuck Crunch.
2. **Two nicknames of the hidden lunge now find nothing:** "Offset-load forward lunge" and "Opposite-hand dumbbell forward lunge". Before, both found it. Adding them to Dumbbell One Arm Lunge's other names fixes it.
3. **The edited spelling test is weaker.** It still fails if a copy points at an unrelated exercise (I tried). But I hid Barbell Bench Press behind the lunge, added its name as an other name, and all 4 tests passed. It checks that search finds the exercise, not that the two are the same. The Frog test checks only those two ids. A fairer test would list the hidden pairs by id and compare their poses and timing.
4. A hidden copy that was already picked is counted in "4 exercises picked" but shows in the list only under Picked only.

## For Steve

- The equipment correction was not on the card Ryan answered. The change note says so.
- Not from this change: two exercises in the lists are both called "Cable Lying Close Grip Curl" (ids `cable-lying-close-grip-curl` and `cable-lying-close-rip-curl`). Their motion and bar differ. It was like this before.

## Not checked

- iPhone and Android, on a phone or simulator. None is set up for this run. This was web only.
- The 3D models in the app: the web Exercise page shows a stand-in. I did not watch the pairs play; I compared their motion data. The stand-in's Play, view and speed buttons were not pressed.
- The live database. No server was touched and the seed was not loaded.
- Ten repeats (another run is doing them).
- A real upgrade in one browser: I copied the saved data from the old build's address to the new one.
- Friends' shared workouts (Social is hidden), and Edit and Share on a saved workout.
- I did not confirm Ryan's quoted answer to the card.

My screenshots are in `/tmp/rachel/shots/` (not saved in the repo).

## Added by the builder after this report

- Point 1 (stars) was left as it is and is now in the change note.
- Point 2: both nicknames were added to Dumbbell One Arm Lunge, and search finds them.
- Point 3: the spelling test now names the hidden copies and compares the poses and timing of each pair with different names. Hiding Barbell Bench Press behind the lunge makes it fail. The reverse curl pair from GYM-399 has one name but its two records are not motion copies of each other, so it is left out of that comparison.
- The 10 runs were done at all three sizes on the version with these two fixes: 900 checks of our own script, 0 failures.
