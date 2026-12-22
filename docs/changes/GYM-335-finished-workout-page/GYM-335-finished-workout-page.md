# GYM-335 to GYM-339: a shorter page after Finish, with Reopen workout

**Tickets (backlog, to bring each part back):** GYM-335 (issue 1066), GYM-336 (1067), GYM-337 (1068), GYM-338 (1069), GYM-339 (1070) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-335-finished-workout-page`, built on GYM-330
**Date:** 2026-12-21

## What changed
- Five parts are off the page after Finish: Records, the note, Share this workout, Where you left off, and Not trained lately. Save as a workout stays, with its name box.
- **Reopen workout** now sits beside Done and stays on screen while scrolling. It opens the same workout, every set kept, at the first exercise with a set not checked off. It replaces "Back to the workout" and "Pick up where you left off" on this page.
- Stats opened any other way still has Where you left off and Not trained lately, and the Muscle group page still has Not trained lately.
- **Done** is now under the "Nothing logged yet" card too, full width. It goes Home and drops the empty workout, exactly what "Close without saving" does, so that button is hidden (`finishCloseEmpty`). Hiding it was Claude's call, not Ryan's words.
- The bar at the top reads **"15 sets unfinished"** (the real count) with **Back to the workout**, in place of "15 sets not checked off were left out" and Undo. It still goes away after about 8 seconds.
- That button and Reopen workout now run the same code. Before, Undo opened the exercise that was open at Finish and Reopen opened the first one with sets left. Both now stay on the open exercise if it has sets left, else go to the first that does.
- **Cancel, don't save workout** is under Save as a workout. It asks once, then drops the workout from stats and history and goes Home. Server builds mark the session, its exercises and its sets removed (`discardWorkout`, `src/sync/domain.ts`).
- Workout settings now opens with "Change these anytime." The rest of that line named a Change link that left Home in GYM-302 (Claude's call, not Ryan's words).

## Why
Ryan, 2026-12-21, with a screenshot of each: "ok remove these items for now. make each of them as a ticket and put them in the backlog for later review or use, we should keep save as a workout" and "we also need a button to re open the workout before pressing done." Later the same day, with a drawing on the Nothing logged yet page: "we need a done button". Then, about the bar: "lets put back to the worklout 15 sets unfisinshed", and "we also need a cancle do not save workout button"

## Screenshots (phone, 390 wide: top and end of the page, and the question)
![](after-phone.jpg)

Nothing logged yet, phone and computer:
![](nothing-logged.jpg)

## How it was tested (phone, one run each)
| Check | Result |
|---|---|
| finish (new steps for the five parts, Reopen workout and Done with nothing logged) | pass |
| stats (201 checks, with `?slim=off`) | pass |
| slim | pass |
| workout (227 checks) | pass |
| sync and stats unit tests (new one for not saving) | pass |
| joining (74 checks) | pass, after updating 3 checks that also fail on main: they expected the Home from before GYM-302 (goal and Change link) and GYM-305 (See all opened Stats) |
| TypeScript, lint on the changed folders | clean |

The finish check reopens a workout, logs one more set, finishes again, and sees both sets in one workout.

## Not done yet
- `check-workout-settings.py` fails 28 of 88 checks at phone size, all because it saves through the Change link and reads the goal tag that left Home in GYM-302. The new line passes, and so does saving from Profile and with Back. The check needs a new way in.
- Owed before the merge: tablet and desktop checks, the full 10 runs, proof at all three sizes with before pictures and highlighted diffs, and the independent validation.
- The mockups still show the old page.

## How to undo it
Each part is one line in `hiddenAreas` in `gymbro/src/slim/slim-loop.ts`: set it to false.
