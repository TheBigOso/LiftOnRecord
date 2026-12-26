# GYM-248.3: the Android back button goes back instead of closing the app

**Ticket:** GYM-248.3 (Android half) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-248-android-back`, built on `claude/gym-335-finished-workout-page`
**Date:** 2026-12-23

Ryan, 2026-12-23 (voice, trying the app on his phone): "I noticed that if I press the back button, at least on my Android, it brings me out of the app."

## The cause
Opening Stats, Profile or Workout history from Home uses `dismissTo`, which replaces Home when the new screen is not already open. Nothing was left underneath, so Android closed the app. The back button on the screen was right all along, because it follows its own trail.

## What changed
- The phone's back button now does what the back button on the screen does.
- On Muscle group and Workout, which have no back button, it goes Home. Started from the Workout tab, Muscle group goes back to Workout.
- On the exercise step of Pick exercises it goes back to muscle groups, like the button on the page. Before, it jumped to Home.
- Only Home closes the app. The Menu and the sheets close first, as before; My QR code in Profile now does too.

The new version: Stats, then Home after pressing back. There is no picture of the old version closing, because the emulator hung on that run.

![](after-phone.jpg)

## Files
`src/shell/phone-back.ts` (new), `src/shell/back-trail.ts`, `src/shell/back-trail.test.ts`, `src/shell/shell.tsx`, `src/profile/qr-sheet.tsx`, all in `liftonrecord/`.

## How it was tested
- The app was built before and after the change, and back was pressed 18 times across the pages on an Android 14 emulator (Pixel 7 size): 11 of 18 right before, 18 of 18 after. Stats, Profile and Workout history closed the app before. GitHub run 51272429127; the script is `.github/walk_back.py` on the test-only branch `claude/try-android-back`.
- Unit tests (`check-back-trail.py`): 24 pass, one run. TypeScript and lint: clean.

## Not done yet
- My QR code was not pressed on the emulator.
- No side by side picture with the old version.
- Not tried on a real phone. The back swipe was not tried separately; Android sends it as the same back press.
- iPhone: the back swipe is not covered by this change, so GYM-248.3 stays open for it.
- Owed before the merge: tablet size, the full 10 runs, and the independent validation.

## How to undo it
Revert the commit. No data changes.
