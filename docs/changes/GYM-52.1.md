# GYM-52.1: Drag the 3D model left or right to turn it all the way around

**Ticket:** GYM-52 (Exercise page: moving 3D model, Previous and Next), issue #435 · **Skill lane:** `skill:3d-player` · **Branch / PR:** `claude/gym-52-1-drag-turn-360`
**Date:** 2026-12-11

## What changed
On the Exercise page you can now put a finger (or the mouse) on the 3D model and drag left or right to turn it all the way around, 360 degrees. It keeps playing while you turn it. Dragging up and down over the model still scrolls the page. Front, Side and Back put it back on that straight angle, and the line under the model says how far it is turned (for example "Side view, turned 90° right, normal speed, playing at 0:02 of 0:05").

## Why
GYM-52 acceptance item: "Play starts the model, it repeats without stopping, and it can be turned all the way around by dragging." Ryan's 2026-12-01 walkthrough: "The user can drag to turn it all the way around (360) ... Dragging up and down over the model still scrolls the page."

Play, Pause, repeat (the clip loops), the still image while loading, the loading message and the try-again message were already built in GYM-238 and GYM-241; this change adds the missing drag to turn and keeps the rest as it was.

## Screenshots
The "App proof" check adds these pictures when the pull request opens (Exercise page for Barbell Bench Press, the first of the top 50).

Opened, not dragged:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-52.1/before-exercise-page-phone.png) | ![](media/GYM-52.1/before-exercise-page-tablet.png) | ![](media/GYM-52.1/before-exercise-page-desktop.png) |
| After | ![](media/GYM-52.1/after-exercise-page-phone.png) | ![](media/GYM-52.1/after-exercise-page-tablet.png) | ![](media/GYM-52.1/after-exercise-page-desktop.png) |

After dragging 120 px to the right on the model (before this change the drag did nothing):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-52.1/before-exercise-dragged-phone.png) | ![](media/GYM-52.1/before-exercise-dragged-tablet.png) | ![](media/GYM-52.1/before-exercise-dragged-desktop.png) |
| After | ![](media/GYM-52.1/after-exercise-dragged-phone.png) | ![](media/GYM-52.1/after-exercise-dragged-tablet.png) | ![](media/GYM-52.1/after-exercise-dragged-desktop.png) |
| Diff | ![](media/GYM-52.1/changed-exercise-dragged-phone.png) | ![](media/GYM-52.1/changed-exercise-dragged-tablet.png) | ![](media/GYM-52.1/changed-exercise-dragged-desktop.png) |

## Recording
[media/GYM-52.1/after-drag-recording-phone.mp4](media/GYM-52.1/after-drag-recording-phone.mp4) and [media/GYM-52.1/after-drag-recording-desktop.mp4](media/GYM-52.1/after-drag-recording-desktop.mp4): Play, then three drags (right, right, back left) while it keeps playing, then Front straightens it.

## How it was tested
- [x] Unit test of the angle maths, run 10 times: `python3 scripts/check-model-turn.py` → `{"checks": 11, "runs": 10, "unit_tests_passed": 90, "failed": 0}` (9 tests: wrapping to -180..180, sideways versus up-and-down, a full box width is a full turn both ways, every angle reachable, same share of the box turns the same on phone, tablet and computer, the camera goes the opposite way, nearest view for the see-through parts, the status words).
- [x] `npx tsc --noEmit`: no errors. `npx expo lint` on the touched files: no problems.
- [x] Web test build: `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web` builds, and the bundle has the drag area.
- [x] `node --test src/exercises/top50.test.ts`: 6 passed.
- [ ] Checked on: iPhone · Android · iPad/Android tablet · Chrome · Edge (no browser or phone in the build sandbox; the App proof pictures and recording are taken in Chromium on GitHub; phones are for the validation run)
- [ ] Acceptance items ticked in GYM-52 (after validation)

`scripts/check-top50.py` now also drags on each exercise: an up-and-down drag must not turn the model, a quarter of the box sideways must turn it about 90 degrees and change the picture, the status must say "turned", and Front must straighten it. It needs Pillow, which the App proof check does not install, so it is for local and validation runs.

## Validation
Validated by a separate run: [docs/validation/GYM-52.1.md](../validation/GYM-52.1.md) · Result: pending

## Code diff in plain words
A new small file, `turn.ts`, holds the angle maths. The 3D player puts a see-through layer over the model that listens for sideways drags (pointer events on the web, the touch responder on phones), turns the camera round the model live while the finger moves, and tells the page the final angle when the finger lifts, so the angle carries over to the next exercise like the other model settings. Up-and-down moves and taps are never taken, so the page still scrolls.

## Files touched
- `gymbro/src/workout/turn.ts` (new): the angle maths (wrap, sideways test, drag to degrees, camera yaw, nearest view, status words).
- `gymbro/src/workout/turn.test.ts` (new): its unit test.
- `gymbro/scripts/check-model-turn.py` (new): compiles and runs the unit test 10 times.
- `gymbro/src/workout/model-player.tsx`: the drag layer (testID `model-drag`, with `data-turn` on the web), the turned camera, see-through parts from the nearest view.
- `gymbro/src/workout/model-box.tsx`: `turn` in the model state (starts at 0), Front/Side/Back set it back to 0, the status line says how far it is turned.
- `gymbro/scripts/check-top50.py`: the drag checks above.
- `docs/changes/media/GYM-52.1/shots.json`: the proof pictures and recording.

## Not done / follow-ups
- Checking on real phones (iPhone, Android) is left to the validation run (GYM-52.5); the phone drag uses the touch responder and never takes taps or up-and-down moves, so the page keeps scrolling.
- The model gets slightly closer or further while it turns, because the camera keeps the whole movement in view from every angle (the same rule Front, Side and Back use).
- Previous and Next keeping the angle is GYM-52.3; the turn is stored with the other model settings, so it already carries over.

## How to undo
Revert the pull request. No data or database changes.
