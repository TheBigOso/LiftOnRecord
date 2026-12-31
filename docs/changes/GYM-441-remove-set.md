# GYM-441: remove any set from inside it, with Undo

**Ticket:** [issue 1191](https://github.com/TheBigOso/LiftOnRecord/issues/1191) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-441-remove-set`, on top of `claude/gym-440-keyboard-stays` (issue 1190)
**Date:** 2026-12-30

## What changed
- The open set has "Remove set 4" under its buttons, on any set but the only one. The sets after it move up a number.
- "Set 4 removed" with Undo stands in its place until the next set is checked off, another set is removed, or the count is typed.
- Minus and plus beside Number of sets work as before (GYM-91). Plus also brings back a last set taken away this way.

## Why
Ryan, 2026-12-30, on Pixel build 1.5: "There is no way to remove a set". Minus at the top takes off only the last set, and is off the screen when working on a later one.

## Screenshots
The link in the open set, the last set removed, and a done set in the middle removed:

![](media/GYM-441-remove-set/phone.jpg)

## Checked
`sets.test.ts` 5 of 5; `check-set-rows.py` at phone size, one run, 42 checks, no failures. Owed before the merge: tablet, desktop, the full 10 runs, independent validation, a real Android phone.
