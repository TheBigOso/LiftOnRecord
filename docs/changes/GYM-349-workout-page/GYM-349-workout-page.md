# GYM-349 to GYM-358: the Workout page after Ryan's walkthrough

**Tickets:** GYM-349 to GYM-354 (issues 1076 to 1081), GYM-355 to GYM-358 (issues 1084 to 1087) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-349-workout-page`, from main
**Date:** 2026-12-23

## What changed
- Swipe right to left for the next exercise and left to right for the one before, with a small tug at both ends. Previous and Next stay (GYM-349).
- The top button is orange and reads "Add more exercises", with its arrow. It always opens the exercise list, also when the workout was opened from Home. On a phone the word Workout sits under it as plain text (GYM-350).
- "Today: Shoulders" and the Muscles button moved under the sets (GYM-351).
- The small Finish left the Previous and Next row (GYM-352).
- A starred exercise has a solid orange star on every page (Ryan's tap, 2026-12-25). Starred muscle groups match, and so do the stars on the hidden leaderboard (GYM-353).
- A done set has a green check mark (GYM-354).
- Finish workout is white and stays in place while scrolling. It hides only while the Android keyboard is up. The bar with "All 4 sets done", Log set and Next is hidden (GYM-355).
- "Next: (exercise)" and "Finish: see your stats" show only when every set is checked (GYM-356).
- Picked for today is hidden, and with it its set counts and Edit (GYM-357).
- Your stats opens on 7 days. 1 day shows today's sets, 7 days shows seven days with the empty ones blank, and longer ranges show one bar for each time the exercise was done, with its top set (GYM-358).
- Found while checking, also on main: typing a weight and then tapping "Set 2 done" could lose the tap, because a line above went away under the finger. That line now goes when typing starts.
- Found on the Android emulator: a weight or reps typed in was lost when the keyboard was closed with its own button before tapping "Set 1 done", and the set was saved as Bodyweight. A good number now counts as it is typed. The number of sets has the same fix when the keyboard closes.

Nothing is deleted: the hidden parts are `exercisePicked` and `exerciseLogBar` in `liftonrecord/src/slim/slim-loop.ts`.

## Why
Ryan, by voice on 2026-12-23, trying build 1.1 on the Pixel. His words are in each ticket.

## Screenshots (phone, 390 wide, after)
![](after-phone.jpg)

![](solid-star-phone.jpg)

The page before is the right side of [GYM-343's picture](../GYM-343-compact-workout-page/before-after-phone.jpg).

## How it was tested (phone, one run each)
New: `check-workout-top.py`, also at 320 wide. All pass: exercise-order, workout, finish, joining, slim, back, nav, find-box, save-on-device, your-workout, straight-to-workout, pick-top, today-plan, stats-server, model-turn, back-trail and a11y. workout and your-workout were corrected and run again; the last wording change in the sets card came after the other runs. TypeScript and lint are clean.

Checks that changed with the page: workout, finish, joining, slim, back, save-on-device, your-workout and exercise-order no longer look for the small Finish, the tiles or Next before the sets are done, and Your stats is expected to open on 7 days.

After the solid star, the merge of main and the typed-weight fix, workout, check-workout-top, pick-top and slim ran again and pass; the others have not run on the merged branch.

## Not done yet
- Owed before the merge: tablet and desktop checks, the full 10 runs, proof at all three sizes with highlighted diffs and a recording, and the independent validation.
- GYM-353: on an Android 14 emulator the star already turned orange in main, so Ryan's bug was not reproduced. "On" was only a thin outline; it is now solid, and he should see on his Pixel whether that settles it.
- The same emulator run on this branch, phone size, 8 of 8: star, swipe and its end stops, scrolling, Finish workout and the keyboard, and a typed 45 lb kept. Main loses the typed weight there (GYM-363).
- The mockups still show the old page.
- `src/hooks/use-keyboard-open.ts` is the same file as on `claude/gym-360-keyboard`.

## How to undo it
Revert the GYM-349 commit.
