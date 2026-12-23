# GYM-343: a more compact Exercise page

**Ticket:** GYM-343 (issue 1072) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-343-compact-workout-page`, built on `claude/gym-335-finished-workout-page`
**Date:** 2026-12-23

## What changed
- Today's muscles and the button back to them share one row.
- Previous, Next and Finish stay on the same line as "Exercise 1 of 2" on a 390 wide phone.
- The set that is up next is already open, and the next one opens when a set is done.
- Minus, the number and plus are on one line, with bigger buttons that have an orange edge.
- A closed set is one line. The suggested numbers and last time show on the open set.

## Why
Ryan, by voice on 2026-12-23: "It needs to be more compact", set one "should be opened", and "The plus and minus buttons should be on the same line as the numbers, and they should be kind of big and easy to choose from and definitive."

## Screenshots (phone, 390 wide, before on the left)
![](before-after-phone.jpg)

## How it was tested (phone, one run each)
All pass: exercise-order (also at 320 wide), workout, slim, suggested-weight, finish, joining, flow-sheets, straight-to-workout, find-box, nav, save-on-device, today-plan and a11y. After the last layout fix, exercise-order, workout, slim, suggested-weight, save-on-device, today-plan and a11y ran again; the others ran just before it. TypeScript and lint are clean.

Checks that changed with the page: exercise-order now wants the one row at the top, set 1 open, and minus, number and plus on one line with buttons of at least 48 px. It no longer wants weight and reps side by side. suggested-weight opens each set to read its suggestion.

## Not done yet
- Owed before the merge: tablet and desktop checks, the full 10 runs, proof at all three sizes with highlighted diffs and a recording, and the independent validation (GYM-343.1).
- Not tried on a real phone. The mockups still show the old page.

## How to undo it
Revert the GYM-343 commits.
