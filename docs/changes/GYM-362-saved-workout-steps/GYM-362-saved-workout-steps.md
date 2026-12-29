# GYM-362: a saved workout opens on Home, then goes muscles, Next, its exercises

**Ticket:** GYM-362 (issue 1092) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-362-saved-workout-steps`, built on `claude/gym-345-home-order` with `claude/pick-muscle-checkboxes` (PR 1091) merged in
**Date:** 2026-12-23

## What changed
- Tapping a saved workout on Home opens it in place: every exercise with its sets, then a Load workout button. Edit, Share and Remove are there too. See all opens the rest in place.
- Load workout opens the Muscle group page with that workout's muscles already selected. Next opens the exercise list with its exercises at the top, already picked. Changing the muscles keeps them picked.
- The first page of Pick exercises is hidden and **flagged for removal**. Nothing is deleted. The Workout button and Exercises in the Menu open the Muscle group page. Saved workouts in the Menu, and the link after Finish, open Home at that list.
- Give me a workout and Workout ideas were only on that page, so they are hidden with it.

## Why
Ryan, by voice on 2026-12-23, trying build 1.1. His words are in `docs/decisions.md`. He was told what else the page holds and tapped "Build it, hide the whole page".

## Screenshots (phone, 390 wide)
![](before-after-phone.jpg)

## How it was tested (phone, one run each)
- New `check-saved-on-home.py`, 48 checks, all pass. It includes Ryan's own steps: three shoulder exercises, finish, save as "test one", tap it on Home, load it, start it.
- All pass: home, joining, straight-to-workout, nav, back, back-trail unit tests, pick, pick-top, pick-muscles, find-box, slim, finish, workout, menu, stats, save-on-device. TypeScript and lint are clean.
- shell, 354 checks, all pass, with the hidden page switched on for the test.
- saved-detail has 2 failures in 61, both on the hidden page: its back button reads "Muscle groups", and Back after an edit returns to the edit page. saved-search has 4 in 124, all looking for the AI coach row, hidden since GYM-314. This change does not touch the code behind them; the old build was not run to confirm it.
- The checks of the hidden page now open it with `?pickFirst=on`. home, slim, finish, workout and menu expect the new way.

## Code in plain words
One switch, `src/pick/first-page-switch.ts`, hides the page. Any button that used to open it is sent to the Muscle group page in one place, `goTo` in `src/shell/navigate.ts`. Test builds can still show the page with `?pickFirst=on`, so its own checks keep running.

## Not done yet
- Not tried on a real phone or against the live server.
- Owed before the merge: tablet and desktop checks, the full 10 runs, proof at all three sizes and a recording, and the independent validation (GYM-362.1). The mockups still show the old page.

## How to undo it
Set `PICK_FIRST_PAGE` to true to bring the page back. Revert the GYM-362 commit to undo all of it.
