# GYM-416: Renaming a workout also renames its saved copy

**Ticket:** GYM-416 · **Skill lane:** `skill:expo-app` · **Branch:** `claude/project-thread-atexw6`
**Date:** 2026-12-29

## What changed
After Finish you can save a workout and still change its name on the same page. The saved copy now takes the new name too. Before, it kept the old one.

## Why
Found in the check of GYM-327 to GYM-344 (`docs/validation/GYM-327-to-344-merge.md`, problem 4). Ryan was offered the fix with two others and said on 2026-12-29 to go ahead with the workout app changes.

The other two need no new code here:
- The first tap on "Set 2 done" being ignored after typing a weight: already fixed on main (GYM-355).
- The exercise list looking empty after reopening the app: pull request 1091 lists every exercise when no muscle group is picked (GYM-372). It is not merged yet, so main still has the problem. Read in its code, not run here.

## Screenshots (phone, before and after)
![The page after Finish](after-finish-phone.jpg)
![Saved workouts](saved-workouts-phone.jpg)

After, at tablet and desktop size: the page after Finish, then Saved workouts.

![Tablet](after-tablet.jpg)
![Desktop](after-desktop.jpg)

## How it was tested
- `check-finish.py` has a new step: save, rename, open Saved workouts. It fails on main and passes here at phone, tablet and desktop, one run each.
- The full runs: `check-finish.py`, `check-stats.py`, `check-save-on-device.py`, `check-straight-to-workout.py` and `check-home.py`, 10 times each at phone, tablet and desktop (150 runs). All clean except the one Share step below, which failed every time.
- That Share step, in `check-finish.py`, fails on main too on this Windows PC. It passed on GitHub's Linux machines on 2026-12-23.
- Independent check: PASS on web, `docs/validation/GYM-416.md`. The saved workouts and sync unit tests (90), TypeScript and lint pass.
- By hand at phone size: a workout saved with no name and named afterwards; the name cleared again (the list shows the muscle groups and date); the app closed and opened (the new name stays).

## Code in plain words
Stats remembers which saved workout the button made, and the name box now updates that one as well. If the saved copy was given its own name, or was removed, it is left alone. With the server on, the new name is sent a moment after the last letter.

## Not done
- The rules for a copy with its own name or a removed copy could not be reached by tapping. The independent check ran the code for both, and both are left alone.
- Before the server is switched on: the new name is sent 0.8 seconds after the last letter. If the saved list is read again, or the app is closed, inside that time, the server keeps the old name. Main never sends it at all. (Problems 1 and 2 in `docs/validation/GYM-416.md`)
- After reloading the page after Finish, the button offers to save again and a rename no longer reaches the copy. Main is the same.
- Real phone and live server: not tried.
- Reopen workout, then Finish again, counts as a new workout, so the button offers to save a second copy. That is how main works too.

## How to undo
Revert the pull request. Nothing stored changes shape.
