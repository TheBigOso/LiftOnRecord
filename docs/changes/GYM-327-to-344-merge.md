# GYM-327 to GYM-344 and GYM-248.3: the version Ryan tried on his Pixel, merged

**Tickets:** GYM-327, 328, 329, 330 to 341, 343, 344, and the Android half of GYM-248.3 · **Skill lane:** `skill:expo-app` · **Branch:** `claude/project-thread-atexw6`
**Date:** 2026-12-23

## What changed
Everything in the Expo Go build of 2026-12-23, plus one fix. Each part has its own change note:
[GYM-327](GYM-327-skip-your-workout/GYM-327-skip-your-workout.md) ·
[GYM-328](GYM-328-home-lists/GYM-328-home-lists.md) ·
[GYM-329](GYM-329-search-and-back-arrow/GYM-329-search-and-back-arrow.md) ·
[GYM-330 to 334](GYM-330-exercise-page-sections/GYM-330-exercise-page-sections.md) ·
[GYM-335 to 339](GYM-335-finished-workout-page/GYM-335-finished-workout-page.md) ·
[GYM-340](GYM-340-yesterday-today/GYM-340-yesterday-today.md) ·
[GYM-341](GYM-341-pick-exercises-top/GYM-341-pick-exercises-top.md) ·
[GYM-343](GYM-343-compact-workout-page/GYM-343-compact-workout-page.md) ·
[GYM-344](GYM-344-workout-names/GYM-344-workout-names.md) ·
[GYM-248.3](GYM-248-android-back/GYM-248-android-back.md)

**The fix, added after Ryan's try:** a plan that was loaded but never started left its name behind, and the next workout got it. The name now goes when its exercises are unticked or dropped the next day, and a name left over in data from an older version is dropped too (`src/save/saved-shape.ts`, `src/save/saved-loop.ts`, `src/pick/picks.ts`).

## Why
Ryan, 2026-12-23, after trying the build: "ok that was some good updates", then "Let's merge them, okay?"

## Pictures: before, after, and what changed in orange
| | Phone (390) | Tablet (1024) | Desktop (1440) |
|---|---|---|---|
| Home | ![](GYM-327-to-344-merge/home-phone.jpg) | ![](GYM-327-to-344-merge/home-tablet.jpg) | ![](GYM-327-to-344-merge/home-desktop.jpg) |
| Pick exercises | ![](GYM-327-to-344-merge/pick-phone.jpg) | ![](GYM-327-to-344-merge/pick-tablet.jpg) | ![](GYM-327-to-344-merge/pick-desktop.jpg) |
| Exercise page | ![](GYM-327-to-344-merge/exercise-phone.jpg) | ![](GYM-327-to-344-merge/exercise-tablet.jpg) | ![](GYM-327-to-344-merge/exercise-desktop.jpg) |
| After Finish | ![](GYM-327-to-344-merge/finished-phone.jpg) | ![](GYM-327-to-344-merge/finished-tablet.jpg) | ![](GYM-327-to-344-merge/finished-desktop.jpg) |

Recording: [demo.webm](GYM-327-to-344-merge/demo.webm), picking exercises, logging a set, finishing and naming the workout. The pictures and recording were taken just before the name fix, which changes no layout.

## How it was tested
10 runs of each check at phone, tablet and desktop size, on the fixed version (GitHub run 51449729439; the last row ran on Ryan's PC).

| Check | Result |
|---|---|
| finish, home, workout, pick, pick-top, stats, shell, slim, your-workout, nav, coach, find-box, back, straight-to-workout, flow-sheets, joining, save-on-device, suggested-weight, workout-settings | 10 of 10 at every size |
| menu (covers all three sizes in one run) | 10 of 10 |
| Unit tests: back-trail, home-layout, sync, today-plan, not-trained, workout-ideas, give-me-a-workout, calendar | 10 of 10 |
| saved-detail | 2 failures every run; main has 3 |
| saved-search | the same 4 failures as main, about the hidden AI coach row |
| calendar in the browser | the same 1 failure as main: it expects the hidden Leaderboards block |
| sign-in-switch | the same 4 failures as main |
| model-storage, once per size | does not finish; stops at the same step on main |
| exercise-order, watch-it-done (YouTube stand-in), a11y | 10 of 10 at every size |

The new step in `check-straight-to-workout.py` fails without the name fix and passes with it. TypeScript and lint are clean.

## Validation
[docs/validation/GYM-327-to-344-merge.md](../validation/GYM-327-to-344-merge.md): PASS on web for the fixed version. The first pass failed on the leftover name.

## Not done
- Not tried: iPhone, the live server (workout names there have unit tests only), and a real phone after the name fix.
- The Android back button passed 18 of 18 on an emulator, once. iPhone's back swipe is not covered, so GYM-248.3 stays open for it.
- Steve's review was not run. The mockups and the wire diagram still show the old pages.
- Found by the validator, still open:
  1. "Set 2 done" ignores the first press right after typing a weight (also on main).
  2. After a restart with exercises picked but not started, Pick exercises shows an empty list until you tap Change (new).
  3. Renaming after Save as a workout leaves the saved copy with the old name (new).
  4. A workout with nothing checked off still counts if you leave by the bottom bar (also on main).
  5. Two rare ways a loaded plan's name can still carry over; it can be changed on the page after Finish.
  6. Server build only, from reading the code: a cancelled workout can stay in Recent workouts until the next history read.

## How to undo it
Revert the merge. Copies saved on a phone still open in the older version.
