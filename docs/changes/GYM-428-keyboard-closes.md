# GYM-428: Picking an exercise closes the keyboard

**Ticket:** GYM-428 (issue #1178) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-428-keyboard-closes`, from `claude/try-build-1.5`
**Date:** 2026-12-30

## What changed
On Pick exercises, tapping an exercise with the keyboard up picks it and closes the keyboard. The typed word and the results stay, so the rest can be scrolled. Unpicking does the same. The star leaves the keyboard open.

## Why
Ryan, 2026-12-30 (voice): "select this one, and then the keyboard collapses, and it shows me the rest of the workouts where I could scroll through."

## How it was tested
- `scripts/check-find-box.py`, phone size, one run: 29 checks. The build without the change fails the two new keyboard checks; with it, all pass.
- `scripts/check-exercise-details.py`, phone size, one run: 25 checks pass.
- Type check and lint of the changed file pass.

## Validation
Not done yet.

## Files touched
- `liftonrecord/src/pick/exercise-step.tsx`: picking a row dismisses the keyboard first
- `liftonrecord/scripts/check-find-box.py`: checks it

## Not done / follow-ups
- A real Android phone with its keyboard, tablet and desktop, the full 10 runs, screenshots, and the separate validation.
