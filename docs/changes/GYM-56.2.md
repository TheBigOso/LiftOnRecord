# GYM-56.2: Videos change with the exercise on Next, Previous and a tap in Picked for today

**Ticket:** GYM-56 · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-56-1-watch-it-done`, built together with GYM-56.1 in [pull request #957](https://github.com/TheBigOso/gym/pull/957)
**Date:** 2026-12-11

## What changed
"Watch it done" belongs to the exercise on screen. Next, Previous and a tap on a tile in Picked for today switch it to that exercise's own videos, stop any video that was playing, and the line under the heading names the exercise (for example "Dumbbell Floor Fly: 2 videos from 2 channels"). This works the same way as the 3D model (GYM-52) and the sets and reps (GYM-55): the Workout screen gives the section a new key for each exercise.

## Proof, tests and files
Everything is in [GYM-56.1.md](GYM-56.1.md): the "videos-change-exercise" pictures and recording, the unit test "the videos belong to the exercise" in `gymbro/src/workout/youtube.test.ts`, and the browser check `gymbro/scripts/check-watch-it-done.py` (Next, Previous and a tile each show the right two video ids and no player is left running).

## How to undo
Revert the pull request.
