# GYM-340: Yesterday and Today on Home

**Ticket:** GYM-340 · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-340-yesterday-today`, on top of `claude/gym-335-finished-workout-page`
**Date:** 2026-12-22

## What changed
The two day cards under the Home calendar are Yesterday, then Today. They were Yesterday and the day before, by its weekday name. Today shows the muscle groups trained, or "Nothing yet". Tapping it opens today, where a workout can be scheduled.

## Why
Ryan, 2026-12-22 (voice): "I should have yesterday and today. Right now it has Sunday. Rest day. It should be yesterday and then today."

## Screenshot (phone)
![](home-phone.jpg)

## How it was tested
Phone size, one run: `check-home.py` passes, with new steps for the two cards. The calendar unit tests pass. `check-calendar.py browser` has 1 failure of 78: it expects the Leaderboards block, which GYM-314 hides. TypeScript and lint are clean.

## Not done yet
Owed before the merge: tablet and desktop, the full 10 runs, and independent validation.

## How to undo it
Revert the GYM-340 commit.
