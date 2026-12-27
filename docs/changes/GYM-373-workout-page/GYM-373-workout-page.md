# GYM-373 to GYM-384 and GYM-388, GYM-390 to GYM-392: the Workout page after Ryan's notes from build 1.3

**Tickets:** GYM-373 to GYM-384 GYM-388 and GYM-390 to GYM-392 (issues 1107 to 1118, 1122, 1124 to 1126) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-373-workout-page-december-26`
**Date:** 2026-12-26

## What changed
- **GYM-373** The orange button after the last set says Add workout and opens the exercise list for the same workout.
- **GYM-374** Finish workout shows on the last exercise only.
- **GYM-375** The open set and its button move above the Android keyboard.
- **GYM-376** Each set starts with its own weight and reps from last time. With no last time, a set just done fills in the ones after it: 5 lb up, the same reps (**GYM-392**).
- **GYM-377, GYM-382** Tapping away closes the open set, so the Close set button is hidden.
- **GYM-378** Tapping a set puts the cursor in its weight with the keyboard up.
- **GYM-379, GYM-380** Tapping the 3D model plays or pauses it, with a switch in Workout settings.
- **GYM-381** Shorter, quicker and slightly slanted swipes move to the next exercise.
- **GYM-383** Add a set, under the last set.
- **GYM-388** One tap on Set done finishes the set and opens the next one with the keyboard up in its weight.
- **GYM-390** Every digit typed counts. On Android a box can select its number a second time after the first key; that is the likely cause, and it is off now.
- **GYM-391** One tap on plus or minus works with the keyboard up, and closes it.
- **GYM-384** The count of sets says "Number of sets" and has its own look.

## Pictures (phone)
| Opening | A set being typed in | Tapped away |
|---|---|---|
| ![](0-top-phone.png) | ![](1-typing-phone.png) | ![](2-closed-phone.png) |

| Set 1 fills in the rest | The next workout | Last exercise, all done |
|---|---|---|
| ![](3-filled-in-phone.png) | ![](4-next-time-phone.png) | ![](7-last-exercise-done-phone.png) |

| 3D model playing after a tap | The switch in Workout settings |
|---|---|
| ![](5-model-playing-phone.png) | ![](6-setting-phone.png) |

## How it was tested
- One run each at phone size in Chrome: set rows (new, `scripts/check-set-rows.py`), workout top, workout, finish, joining, slim, saving on the device, your workout, straight to workout, workout settings, core loop, accessibility, navigation, back and exercise order.
- Unit tests for the swipe rules and for last time, set by set: `scripts/check-model-turn.py`.
- Android 14 emulator, phone size, on the last version: every step of the walk right (23 of 23), and three typing walks right (126 of 126 numbers, typed at different speeds, and 12 of 12 taps on plus and minus with the keyboard up). Two of three walks on the version before that were also 23 of 23; the third stopped reading the screen while the 3D model was playing, so its second half says nothing.
- Ten short, slanted swipes in each of four walks: 40 of 40. Before the fix, none of them worked.

## Not done
- Tablet, desktop, the full 10 runs, the independent validation and Steve's review. They come before the merge.
- The mockup's source (`design-source/mockup/gen/workout_now.py`) has the new page, but it has not been looked at in the canvas or published there yet.
- iPhone and a real Pixel have not been tried.
- The lost digit itself (GYM-390) never happened on the emulator in the app before the fix, so only Ryan's phone can confirm it.
- GYM-392 (5 lb up) was tried in the browser and with unit tests, not on the emulator.
