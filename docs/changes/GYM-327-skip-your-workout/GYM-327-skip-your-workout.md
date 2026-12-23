# GYM-327: picking exercises goes straight to the workout

**Ticket:** GYM-327 · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-327-skip-your-workout`
**Date:** 2026-12-21

## What changed
The Your workout page no longer sits between picking exercises and the Workout page.
- **Let's go to the workout** starts the workout.
- A **saved workout**, a **workout idea** and **Give me a workout** open the Workout page not started. Start workout is now pinned at the bottom, where Finish workout sits later. Before, it was under all the sets and out of sight.
- With a workout already going, Let's go and Use this workout ask: add to it, or start a new one.
- A loaded plan's name now ends with its own workout. Without the page's name box, it would have silently landed on the next one.

## Why
Ryan, 2026-12-21: "I want that removed." and "Save it for another time if we want it."

## Screenshots (phone, 390 x 844)
Before and after, picking exercises by hand:
![](before-after-phone.jpg)

A loaded plan, and the question when a workout is going:
![](loaded-plan-and-question-phone.jpg)

## How to bring the page back
Set `YOUR_WORKOUT_PAGE` to true in `liftonrecord/src/pick/your-workout/page-switch.ts` (backlog ticket GYM-326, issue 1056). Its code and its check are kept; a test build shows it with `?yourWorkout=on`.

## How it was tested
One run each, phone size, on one test build. The same checks were run on the build before the change to compare.

| Check | Result |
|---|---|
| straight-to-workout (new, 41 checks) | pass |
| your-workout (the hidden page, 155) | pass |
| pick, back, finish, flow-sheets, workout, slim, nav, coach, stats | pass |
| shell (354) | pass |
| a11y, Pick exercises only | pass |
| back-trail, workout-ideas, give-me-a-workout unit tests | pass |
| saved-detail | 2 failures, both there before |
| saved-search | the same 4 failures as before, all about the hidden AI coach row |
| joining | the same 3 failures as before |
| save-on-device (46) | pass; it stopped partway on the build before the change |
| TypeScript, lint on the changed screens | clean |

Checks that walked through the page now walk the new path. The steps that tested the page itself are still tested by `check-your-workout.py`.

## Not done yet
- Owed before the merge: tablet and desktop, the full 10 runs, proof at all three sizes with highlighted diffs and a recording, and the independent validation (GYM-327.1).
- `check-model-storage.py` was updated for the new path but not run; it needs its own storage build.
- The mockups and the wire diagram still show the Your workout page.
