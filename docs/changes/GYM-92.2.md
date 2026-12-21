# GYM-92.2: Stop workout saves the sets already checked off

**Ticket:** GYM-92 (Home with a workout in progress: Resume, Stop workout, groups already selected) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-92-2-stop-saves-sets`
**Date:** 2026-12-11

## What changed
Pressing Stop workout no longer throws the workout away. The sets already checked off are saved as today's workout, so Stats shows them, and Home says how many were saved ("Workout stopped. 3 checked sets saved to Stats."). If nothing was checked off, nothing is saved and the message says so. The same happens for "Stop it and pick new exercises" (the question on Next) and for "Finish it now" on the Unfinished workout card (there the message says "Workout finished.").

## Why
GYM-92 says: "Stop workout ends the workout. The card turns back into today's plan with Start workout, the sets already checked off are saved to stats, and a message says the workout was stopped." Acceptance item: "After Stop workout, Start workout is shown and the checked sets are in stats." GYM-93 says "Finish it now saves the sets already checked off and brings back Start workout." Before this change all three buttons only switched the workout off (the code carried the note "Saving the checked sets is GYM-92. Here the workout just ends.").

## Screenshots
Taken by the App proof check on the pull request (after = this change, before = the base branch, changed = the changed areas highlighted). Every shot picks Barbell Bench Press and Dumbbell Bench Press, starts the workout and checks 3 sets.

### Workout screen, workout going: 1 set checked on Dumbbell Bench Press, 2 on Barbell Bench Press

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-92.2/before-workout-sets-checked-phone.png) | ![](media/GYM-92.2/before-workout-sets-checked-tablet.png) | ![](media/GYM-92.2/before-workout-sets-checked-desktop.png) |
| After | ![](media/GYM-92.2/after-workout-sets-checked-phone.png) | ![](media/GYM-92.2/after-workout-sets-checked-tablet.png) | ![](media/GYM-92.2/after-workout-sets-checked-desktop.png) |
| Changed | ![](media/GYM-92.2/changed-workout-sets-checked-phone.png) | ![](media/GYM-92.2/changed-workout-sets-checked-tablet.png) | ![](media/GYM-92.2/changed-workout-sets-checked-desktop.png) |

### Home with the workout in progress (Resume workout and Stop workout, Chest selected)

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-92.2/before-home-in-progress-phone.png) | ![](media/GYM-92.2/before-home-in-progress-tablet.png) | ![](media/GYM-92.2/before-home-in-progress-desktop.png) |
| After | ![](media/GYM-92.2/after-home-in-progress-phone.png) | ![](media/GYM-92.2/after-home-in-progress-tablet.png) | ![](media/GYM-92.2/after-home-in-progress-desktop.png) |
| Changed | ![](media/GYM-92.2/changed-home-in-progress-phone.png) | ![](media/GYM-92.2/changed-home-in-progress-tablet.png) | ![](media/GYM-92.2/changed-home-in-progress-desktop.png) |

### Home right after Stop workout: Start workout is back and the message says 3 checked sets were saved

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-92.2/before-home-stopped-phone.png) | ![](media/GYM-92.2/before-home-stopped-tablet.png) | ![](media/GYM-92.2/before-home-stopped-desktop.png) |
| After | ![](media/GYM-92.2/after-home-stopped-phone.png) | ![](media/GYM-92.2/after-home-stopped-tablet.png) | ![](media/GYM-92.2/after-home-stopped-desktop.png) |
| Changed | ![](media/GYM-92.2/changed-home-stopped-phone.png) | ![](media/GYM-92.2/changed-home-stopped-tablet.png) | ![](media/GYM-92.2/changed-home-stopped-desktop.png) |

### Stats after the stop: today's workout with the 3 checked sets (2 for Barbell Bench Press, 1 for Dumbbell Bench Press)

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-92.2/before-stats-after-stop-phone.png) | ![](media/GYM-92.2/before-stats-after-stop-tablet.png) | ![](media/GYM-92.2/before-stats-after-stop-desktop.png) |
| After | ![](media/GYM-92.2/after-stats-after-stop-phone.png) | ![](media/GYM-92.2/after-stats-after-stop-tablet.png) | ![](media/GYM-92.2/after-stats-after-stop-desktop.png) |
| Changed | ![](media/GYM-92.2/changed-stats-after-stop-phone.png) | ![](media/GYM-92.2/changed-stats-after-stop-tablet.png) | ![](media/GYM-92.2/changed-stats-after-stop-desktop.png) |

## Recording
[media/GYM-92.2/after-stats-after-stop-phone.mp4](media/GYM-92.2/after-stats-after-stop-phone.mp4) (also tablet and desktop): picking two exercises, starting, checking 3 sets, going Home, Stop workout, then See stats showing the 3 sets.

## How it was tested
- [x] Unit tests: `python3 scripts/check-stats-server.py 10` gives `{"checks": 371, "unit_tests_passed": 320, "runs": 10, "failed": 0}` (includes the 8 new tests in `src/workout/stop.test.ts`, run 10 times).
- [x] `npx tsc --noEmit`: no errors. `npx expo lint` on every touched file: no errors.
- [x] `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds.
- [x] `scripts/check-home.py` updated: new part 9b goes through the whole flow in a browser (pick, start, check 2 sets, Home, Stop, message, groups kept, no Resume bar, See stats shows 2 sets) and the stop message checks now expect the new wording. It cannot run in the sandbox (no browser); the App proof check ran it at phone size: 187 checks, 0 fails ([checks.txt](media/GYM-92.2/checks.txt)).
- [ ] Checked on iPhone, Android and tablets: not done here (validation, GYM-92.4).

## Validation
Waiting for a separate validation run: `docs/validation/GYM-92.2.md`.

## Code diff in plain words
A new `stopWorkout` action in `src/workout/store.ts` builds a workout from only the checked sets (picked exercises in the order picked, then swapped-out exercises), puts it at the front of today's finished list that Stats reads, tells the server adapter in server builds (stopped, or finished for an earlier-day workout) before clearing the record, ends the workout and sets Home's message. The pure part (which sets are kept, the message words) is in `src/workout/stop.ts` so it can be unit tested in node. The three buttons now call it.

## Files touched
- `gymbro/src/workout/stop.ts` (new): which sets a stop keeps, the saved set count, the message.
- `gymbro/src/workout/stop.test.ts` (new): 8 unit tests.
- `gymbro/src/workout/store.ts`: the `stopWorkout` action.
- `gymbro/src/state/today-workout.ts`: optional `stopped` mark on a finished workout.
- `gymbro/src/home/today-card.tsx`: Stop workout and Finish it now call `stopWorkout`.
- `gymbro/src/home/next-bar.tsx`: "Stop it and pick new exercises" calls `stopWorkout`.
- `gymbro/scripts/check-stats-server.py`: runs the new unit test.
- `gymbro/scripts/check-home.py`: new stop-saves-sets flow; new message wording.
- `docs/changes/media/GYM-92.2/shots.json`: the proof shots.
- `.github/workflows/app-proof.yml` (separate commit): serves the web build with `expo serve`; before, every proof picture was a 404 page because the export has no index.html (`web.output: "server"`). Can be moved to the App proof branch on its own.

## Not done / follow-ups
- The rest of GYM-92.2 (Resume and Stop workout on the Home card, groups already selected, no bottom Resume bar on Home, the question on Next) was already in the app before this change; this pull request adds only the saving of checked sets on Stop.
- In the stand-in (no server), Home's Last session card and Recent workouts read the stand-in history, not today's finished list, so they do not change after a stop. This is the same for Finish today. With the server on, the server's history includes stopped workouts (GYM-92.3).
- Phone and tablet checks on real devices, and the logout/login part, are GYM-92.4.

## How to undo
Revert the pull request. No database change.
