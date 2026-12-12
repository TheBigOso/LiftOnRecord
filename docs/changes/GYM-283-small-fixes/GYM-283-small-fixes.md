# GYM-283 small fixes: set messages, the Not trained label, today's plan line and matching wording

**Tickets:** GYM-283 (#973), GYM-279 (#975), GYM-281 (#971), GYM-906 (#906) · **Skill lane:** `skill:expo-app`
**Branch:** `gym-283-small-fixes` (no pull request; away run) · **Date:** 2026-12-12 · **Base:** main at d0a3e8ad

Six small defects the three independent validation runs found (`val-out/GYM-283`, `val-out/GYM-279`,
`val-out/GYM-281`). No new packages, no server change, no change to `gymbro/src/athlete.js`.

## What changed

1. **An old refusal line no longer sits over a good number** (GYM-283 validation, problem 1). Typing 1000 reps
   showed "The most is 999 reps"; typing 999 after it was accepted but the line stayed. An accepted weight or reps
   number now clears the line.
2. **A minus number says why it was refused** (GYM-283 validation, problem 2). `-5` in Weight said "Weight can have
   one decimal digit."; it now says "Weight cannot be below zero." Reps say "Reps cannot be below zero."
3. **`scripts/check-stats.py` passes on main again** (GYM-279 validation, failure 1). Its Free checks opened `/stats`
   with no plan, and everyone reads as Pro while GYM-278 is on, so the run stopped with a TypeError at line 314. The
   Free addresses now ask for `?plan=free`, the same fix check-home and check-workout already had. **The app was not
   wrong here: only the check script was.**
4. **The "Show all 7" button in Not trained lately has an accessibility label** (GYM-906; GYM-279 validation,
   defect 2): "Show all 7 muscle groups", or "Show fewer muscle groups" when the list is open. This was the one
   failure left in every Stats check run.
5. **Today's plan line reads in full at 320 px** (GYM-281 validation, finding 1). With all nine muscle groups the
   line was cut after "Cardio" because `today-plan.tsx` held it to two lines. It now allows four lines, so the whole
   list reads at 320 px and a silly made-up group name still cannot run away with the card.
6. **The two screens word it the same way** (GYM-281 validation, finding 2). The Pick exercises list now reads
   "Chest and Back" (not "Chest, Back") and its button is "Back to muscle groups" (not "Back to Muscle groups"),
   matching the Exercise page. **Wording chosen: the Exercise page's**, as the task said, since no ticket says
   otherwise; the Pick exercises line now uses the same `joinGroups` helper as the Exercise page.

## Not changed, on purpose: two questions for Ryan

- **The "Ready when you are" card between Sets and reps and Picked for today** (GYM-283 validation, point B). Before
  a workout is started this card, and a save offline part after Picked for today, sit inside Ryan's list of six
  sections. They are not in his list. Left exactly as they are. **Ryan: should the "Ready when you are" card stay
  between the sets and Picked for today, move, or go away while a workout has not started?**
- **The sets card starts about 40 percent down a phone screen** (GYM-283 validation, point A). Back to muscle groups
  (GYM-281), Previous and Next are still above it, so on a 390x844 phone the Sets and reps title is at 352 px.
  Sets 1 and 2 are in view without scrolling. Left exactly as it is. **Ryan: is that high enough on your phone, or
  should the Back to muscle groups card and the Exercise 1 of 4 strip move below the sets?**

## Pictures

Taken after the fixes, on the test export of this branch. Phone 390x844, tablet 820x1180, desktop 1440x900 and the
narrowest phone 320x700. No "before" pictures: the three validation folders already hold them
(`val-out/GYM-283/phone-4-big-numbers.png` for problem 1, `val-out/GYM-281/screens/narrow320-nine-groups.png` for the
cut line).

| | Phone 390x844 | Tablet 820x1180 | Desktop 1440x900 | Narrow 320x700 |
|---|---|---|---|---|
| Too many reps: the message shows | ![](shots/phone-1-too-many-reps.png) | ![](shots/tablet-1-too-many-reps.png) | ![](shots/desktop-1-too-many-reps.png) | ![](shots/narrow320-1-too-many-reps.png) |
| 999 reps accepted: the old line is gone | ![](shots/phone-2-good-number-no-old-line.png) | ![](shots/tablet-2-good-number-no-old-line.png) | ![](shots/desktop-2-good-number-no-old-line.png) | ![](shots/narrow320-2-good-number-no-old-line.png) |
| Minus weight: "Weight cannot be below zero." | ![](shots/phone-3-minus-weight-message.png) | ![](shots/tablet-3-minus-weight-message.png) | ![](shots/desktop-3-minus-weight-message.png) | ![](shots/narrow320-3-minus-weight-message.png) |
| All nine muscle groups in today's line | ![](shots/phone-4-nine-groups.png) | ![](shots/tablet-4-nine-groups.png) | ![](shots/desktop-4-nine-groups.png) | ![](shots/narrow320-4-nine-groups.png) |
| Pick exercises: the matching wording | ![](shots/phone-5-pick-exercises-wording.png) | ![](shots/tablet-5-pick-exercises-wording.png) | ![](shots/desktop-5-pick-exercises-wording.png) | ![](shots/narrow320-5-pick-exercises-wording.png) |
| Not trained lately, with the labelled Show all button | ![](shots/phone-6-not-trained-card.png) | ![](shots/tablet-6-not-trained-card.png) | ![](shots/desktop-6-not-trained-card.png) | ![](shots/narrow320-6-not-trained-card.png) |

No recording: nothing in this change moves or flows.

## How it was tested

- `npx tsc --noEmit`: clean. `npx eslint src scripts`: 0 errors (1 pre-existing warning in `scripts/proof/shots.mjs`,
  a file this change does not touch).
- Wire diagram: `build_data.py`, `build_html.py`, `verify.py` all pass ("RESULT: all checks passed").
- A first pass over all six fixes (`tools/smoke.py`) at 390x844, 820x1180, 1440x900 and 320x700: **48 checks, 0
  failed.**
- The check scripts, three runs at each of phone 390x844, tablet 820x1180 and desktop 1440x900: see the table below.
  New checks were added to `check-workout.py` (the cleared line, both minus messages, letters still get the decimal
  message) and to `check-exercise-order.py` (all nine groups read in full, nothing cut off, no sideways scroll).
  Scripts whose own tablet size is 1024x768 gained a `tablet820` size so the brief's tablet size can be run without
  changing their own.

### Check script runs

| Script | Phone 390x844 | Tablet 820x1180 | Desktop 1440x900 | Failures |
|---|---|---|---|---|
| `check-workout.py` (touched: new message checks) | 3 runs, 628 checks | 3 runs, 610 checks | 3 runs, 610 checks | 3 per size, all the same pre-existing one: "empty suggestion sent". Not from this change; the same line fails in the run logs of GYM-250, GYM-251 and GYM-15.4 on main. Every new message check passed. |
| `check-exercise-order.py` (touched: nine group check, size argument) | 3 runs, 60 checks | 3 runs, 66 checks | 3 runs, 66 checks | 0 |
| `check-stats.py` (touched: `?plan=free`) | 3 runs, 577 checks | 3 runs, 532 checks | 3 runs, 544 checks | 0. It now runs to the end instead of stopping at line 314, and the Not trained label failure is gone. |
| `check-pick.py` (touched: wording, banner address) | 3 runs, 213 checks | 3 runs, 213 checks | 3 runs, 213 checks | 0. Before the banner address fix it failed 3 per size on "no banner on Free" (`runs/check-pick-group-before-banner-fix.txt`), the same GYM-278 cause as the Stats script. |
| `check-saved-search.py` (touched: wording) | 3 runs, 317 checks | 3 runs, 317 checks | 3 runs, 317 checks | 0 |
| `check-saved-detail.py` (touched: wording; its own tablet is already 820x1180) | 3 runs, 158 checks | 3 runs, 158 checks | 3 runs, 158 checks | 9 per size: three pre-existing checks, three runs each ("back label Back to Muscle groups" from the shell back trail, "list not renamed", "Start groups None"). All three appear word for word in the GYM-249 and GYM-933 run logs on main. Because the today bar is not reachable in that flow, the wording line I changed there is not actually exercised; `check-pick.py` and `check-saved-search.py` cover it. |

Every run above is three runs of the script at that size. Raw output: `runs/`. One shared browser lock serves every away
run at once, so each hold waited 20 to 40 minutes; the three sizes of one script were run inside one hold.

**Runs owed: none for the scripts this change touches.** Not run: the same scripts at their own extra sizes (320x700,
360x740, 1024x768), a real iPhone or Android, and Edge.

## Files touched

- `gymbro/src/workout/sets-card.tsx`: an accepted number clears the message line.
- `gymbro/src/workout/sets.ts`: a minus weight or reps number gets its own message.
- `gymbro/src/home/not-trained-card.tsx`: an accessibility label on the Show all button.
- `gymbro/src/workout/today-plan.tsx`: today's line may use four lines instead of two.
- `gymbro/src/pick/exercise-step.tsx`: the same wording as the Exercise page ("Chest and Back", "Back to muscle groups").
- `gymbro/scripts/check-stats.py`: `?plan=free` on the Free addresses, and the `tablet820` size.
- `gymbro/scripts/check-workout.py`: new checks for the message fixes, and the `tablet820` size.
- `gymbro/scripts/check-exercise-order.py`: the nine group check, an optional size argument, and the `tablet820` size.
- `gymbro/scripts/check-pick.py`, `check-saved-search.py`, `check-saved-detail.py`: the today bar now reads
  "Chest and Back", so their expected text changed (and `tablet820` where the script's tablet was 1024).
- `design-source/wire-diagram/build/base-screens.json` and `design-source/wire-diagram/data.json`: the Pick
  exercises button label is now "Back to muscle groups".
- `docs/changes/GYM-283-small-fixes/`: this note, the pictures, the raw run output and the two proof scripts.

## Also fixed while running the checks

- `check-pick.py` asked for the banner ad on `/pick-exercises` with no plan in the address, so it failed three times a
  run on "no banner on Free" for the same GYM-278 reason as the Stats script. The address now says `plan=free`.

## Pre-existing failures this change does not touch

- `check-workout.py`: "empty suggestion sent", once a run at every size. Also in the GYM-250, GYM-251 and GYM-15.4 logs.
- `check-saved-detail.py`: "back label Back to Muscle groups" (the shell back trail names the step, not this button),
  "list not renamed" and "Start groups None", three a run at every size. Also in the GYM-249 and GYM-933 logs.
- Both were reported to Ryan rather than fixed here: they belong to other tickets and this run was asked for six
  named defects.

## Not done, follow-ups

- Real iPhone and Android: not checked (web export in headless Chrome only), as in all three validation runs.
- Edge: not checked. Anything with the server switched on: not checked.
- `frontend-tickets.md` still has no section for GYM-279, GYM-281, GYM-283 or GYM-906; their text lives in the
  GitHub issues and in `design-source/wire-diagram/build/tickets-extra.json`. The GYM-281 validation run already
  raised this for Steve, and inventing ticket text here would not be Ryan's own words.
- The count of sets box still answers `-1` with "Sets can be a whole number or a half." Only weight and reps were
  named in this task.
- `docs/decisions.md` has no entry for these six fixes; they come from validation reports, not from Ryan's words.

## How to undo

Revert the commits on `gym-283-small-fixes`. No migration, no data change, nothing shipped.
