# GYM-349 to GYM-358: the Workout page after Ryan's walkthrough

**Tickets:** GYM-349 to GYM-354 (issues 1076 to 1081), GYM-355 to GYM-358 (issues 1084 to 1087), GYM-363 (issue 1094) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-349-workout-page`, from main
**Date:** 2026-12-23

## What changed
- Swipe right to left for the next exercise and left to right for the one before, with a small tug at both ends. Previous and Next stay (GYM-349).
- The top button is orange and reads "Add more exercises", with its arrow. It always opens the exercise list, also when the workout was opened from Home. On a phone the word Workout sits under it as plain text (GYM-350).
- "Today: Shoulders" and the Muscles button moved under the sets (GYM-351).
- The small Finish left the Previous and Next row (GYM-352).
- A starred exercise has a solid orange star on every page (Ryan's tap, 2026-12-25). Starred muscle groups match, and so do the stars on the hidden leaderboard (GYM-353).
- A done set has a green check mark (GYM-354).
- Finish workout is white and stays in place while scrolling. It hides only while the Android keyboard is up, and so does Start workout. That is a piece of GYM-360, which this does not finish. The bar with "All 4 sets done", Log set and Next is hidden (GYM-355).
- "Next: (exercise)" and "Finish: see your stats" show only when every set is checked (GYM-356).
- Picked for today is hidden, and with it its set counts and Edit (GYM-357).
- Your stats opens on 7 days. 1 day shows today's sets, 7 days shows seven days with the empty ones blank, and longer ranges show one bar for each time the exercise was done, with its top set (GYM-358).
  - A week with nothing logged shows seven blank days, not a sentence ([picture](empty-week-phone.png)).
  - **Claude's call, confirmed by Ryan on 2026-12-26 for now:** when any of the 7 days is blank, the reps go under the date and the reps line (GYM-84) goes. With more than 8 bars there is no room for the weights and reps, so only the first and last date show.
- Found while checking, also on main: typing a weight and then tapping "Set 2 done" could lose the tap, because a line above went away under the finger. That line now goes when typing starts.
- Found on the Android emulator: a weight or reps typed in was lost when the keyboard was closed with its own button before tapping "Set 1 done", and the set was saved as Bodyweight. A good number now counts as it is typed. The number of sets has the same fix when the keyboard closes.

Nothing is deleted: the hidden parts are `exercisePicked` and `exerciseLogBar` in `liftonrecord/src/slim/slim-loop.ts`.

## Why
Ryan, by voice on 2026-12-23, trying build 1.1 on the Pixel. His words are in each ticket.

## Screenshots
Each picture shows before, after, and the differences in orange.

**Top of the page**

![Top of the page, phone](top-before-after-changed-phone.jpg)

![Top of the page, tablet](top-before-after-changed-tablet.jpg)

![Top of the page, desktop](top-before-after-changed-desktop.jpg)

**One set done**

![One set done, phone](one-set-done-before-after-changed-phone.jpg)

![One set done, tablet](one-set-done-before-after-changed-tablet.jpg)

![One set done, desktop](one-set-done-before-after-changed-desktop.jpg)

**Every set done**

![Every set done, phone](every-set-done-before-after-changed-phone.jpg)

![Every set done, tablet](every-set-done-before-after-changed-tablet.jpg)

![Every set done, desktop](every-set-done-before-after-changed-desktop.jpg)

**Your stats**

![Your stats, phone](stats-before-after-changed-phone.jpg)

![Your stats, tablet](stats-before-after-changed-tablet.jpg)

![Your stats, desktop](stats-before-after-changed-desktop.jpg)

**The solid star on Pick exercises**

![](solid-star-phone.jpg)

## Recording
Swiping on to the last exercise, the tug at the end, and back: [phone](swipe-phone.mp4), [tablet](swipe-tablet.mp4), [desktop](swipe-desktop.mp4). `shots.json` lists the steps.

## First tests, while building (phone, one run each, 2026-12-23)
New: `check-workout-top.py`, also at 320 wide. All pass: exercise-order, workout, finish, joining, slim, back, nav, find-box, save-on-device, your-workout, straight-to-workout, pick-top, today-plan, stats-server, model-turn, back-trail and a11y. workout and your-workout were corrected and run again; the last wording change in the sets card came after the other runs. TypeScript and lint are clean.

Checks that changed with the page: workout, finish, joining, slim, back, save-on-device, your-workout and exercise-order no longer look for the small Finish, the tiles or Next before the sets are done, and Your stats is expected to open on 7 days.

## Before the merge (2026-12-25)
- main was merged in, with the core loop gate (GYM-368). GYM-363 left the gate's list of known bugs, so the gate now fails if a typed weight is lost again.
- `check-workout-top.py` had only run at phone size. On tablet and desktop its swipe started on the 3D figure, which turns the figure instead. It now swipes across the sets there.
- That turned up a small bug: on a computer, a mouse swipe that started on a picture or an icon did nothing, because the browser dragged the picture. Fixed in `use-exercise-swipe.ts`. Phones were not affected.
- Every check above, and the gate, passed once at phone, tablet and desktop.
- The independent check found that Add more exercises opened an empty list when the app had been closed and opened mid-workout, because the chosen muscle groups are not kept. It now opens on the groups of the exercises already picked (`navigate.ts`, [picture](add-more-reopened-phone.png)). A chosen group with nothing picked from it is not remembered.
- `check-save-on-device.py` could not repeat: each repeat left a workout going, so the app asked about it. Each repeat now starts on a clean device. Main's copy stopped the same way.
- `check-workout.py` had stopped pressing "Finish: see your stats". `check-workout-top.py` now presses it and then Undo.
- `check-joining.py` failed once at desktop on a busy computer: it looked for an exercise before the list had drawn. It now waits for the list. It passed 15 more desktop runs as it was.
- Full 10 runs: every check passes 10 of 10, the ones with sizes at phone, tablet and desktop. Two small fixes came late (the empty list after reopening, then the blank week), so not all of the 10 were on the final code:

| Checks | On the final code |
|---|---|
| The gate, workout-top, workout, stats-server, model-turn, today-plan, back-trail | Full 10 runs |
| finish, your-workout, joining, nav, a11y | Once at each size |
| save-on-device, pick-top, exercise-order | Once at phone size |
| slim, back, straight-to-workout, find-box | Not run. Their 10 runs came before the blank week (find-box, slim, back and straight-to-workout after the list fix) |

- Independent validation: [PASS on web](../../validation/GYM-349.md). Not on a real phone.

## Mockups
Updated on 2026-12-26, before the merge: [5 · Workout](https://claude.ai/artifact/Ch5f4PkAY4xZsDX1di8zpT) matches the app at phone, tablet and desktop. The earlier drawing is kept on the page "Earlier design". Source: `design-source/mockup/gen/workout_now.py`.

## Not done yet
- Found by the independent check, and already on main: dragging the 3D figure does not turn it properly in a desktop browser. It needs its own ticket.
- GYM-353: on an Android 14 emulator the star already turned orange in main, so Ryan's bug was not reproduced. "On" was only a thin outline; it is now solid, and he should see on his Pixel whether that settles it.
- An earlier emulator run on this branch, phone size, was 8 of 8: star, swipe and its end stops, scrolling, Finish workout and the keyboard, and a typed 45 lb kept. It has not been repeated since the merge of main.
- Not tested: a real phone of any kind, iPhone, Edge, Safari, Firefox, kilograms, reduced motion, screen reader, keyboard only, offline, and the signed-in server build. "Phone" above means a phone-sized window in Chrome.
- The other mockup screens (Home, Pick exercises, Stats and the rest) are still the December 5 design.
- `src/hooks/use-keyboard-open.ts` is the same file as on `claude/gym-360-keyboard`.

## How to undo it
Revert the merge of the pull request. There are several commits.
