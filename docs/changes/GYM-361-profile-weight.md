# GYM-361: Profile shows only weights you logged, and keeps them

**Ticket:** GYM-361 (issue 1090) · **Skill lane:** `skill:expo-app` · **Branch:** claude/gym-361-profile-weight
**Date:** 2026-12-24

## What changed
Profile no longer shows a made-up body weight. A weight you log stays on the phone after the app closes.

## Why
Ryan, by voice on the Pixel: "I haven't ever done this, so I should have no weight logged." "It's showing last weight is 206.2. On December 16th. Which is wrong." Keeping logged weights was found while fixing it.

## Screenshots
![Before and after at phone size](media/GYM-361/before-after-phone.jpg)

## How it was tested
Phone size, one run each, in Chrome:
- `check-weigh-in.py` (new, on a normal build): 15 of 15. On main it fails 12 of 15.
- `check-profile.py`: 323 of 323. `check-save-on-device.py`: 51 of 51.
- TypeScript, and lint on the changed app files: clean.

## Code in plain words
The six sample weigh-ins are now only in builds for the check scripts. The copy saved on the phone has one new optional part, the weight log. A copy without it is read as before, and an unreadable weigh-in is skipped without touching the workouts.

## Files touched
- `gymbro/src/profile/store.ts`, `gymbro/src/save/saved-shape.ts`, `gymbro/src/save/saved-loop.ts`
- `gymbro/src/save/saved-shape.test.ts`, `gymbro/scripts/check-weigh-in.py`

## Not done / follow-ups
- Not tried on a real phone. Still owed before the merge: tablet and desktop, the full 10 runs, and the separate check (GYM-361.1).
- Profile still starts with a sample height (5 ft 11), name and email, and a height you save is not kept after the app closes.
