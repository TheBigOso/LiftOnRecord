# GYM-328: a simpler Home

**Ticket:** GYM-328 (issue 1060) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-328-home-lists`, built on GYM-327 (PR 1059)
**Date:** 2026-12-21

## What changed
- Favorites is off Home.
- Saved workouts comes before Recent workouts: above it on a phone, to its left on a tablet and a computer.
- The Home button says Build a workout. It still opens the Muscle group page.

Stars still work, and Stats keeps its Favorites list on the computer layout. "Start workout" on the Workout and Stats pages is unchanged.

## Why
Ryan, 2026-12-21: "remove the favorites and keep recent workouts and saved workouts. save workouts shoul be above recentwokouts. it also shouldnt say start workout it should say build a workout."

## Screenshots (phone, 390 wide)
![](before-after-phone.jpg)

## How it was tested
| Check | Result |
|---|---|
| home, phone, one run (216 checks) | pass |
| home-layout unit tests | pass |
| sign-in-switch | 4 failures, the same 4 as before this change |
| TypeScript, lint on the changed screens | clean |

The Favorites steps came out of `check-home.py` with the list; new steps check that it stays gone and that starring still works.

## Not done yet
- Owed before the merge: tablet and desktop checks, the full 10 runs, proof at all three sizes with highlighted diffs, and the independent validation (GYM-328.1).
- The mockups and the wire diagram still show the old Home.

## How to undo it
Revert the GYM-328 commits.
