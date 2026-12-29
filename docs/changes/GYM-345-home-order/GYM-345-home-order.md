# GYM-345 and GYM-346: Home's day cards move, and the search box is hidden

**Tickets:** GYM-345 (issue 1074), GYM-346 (issue 1075) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-345-home-order`, from main 4862203a
**Date:** 2026-12-23

## What changed
- The Yesterday and Today cards sit under Stats and above Saved workouts. They were under the calendar.
- Home shows no search box, on a phone or in the top bar on tablet and computer. It is hidden, not deleted: `homeSearch` in `gymbro/src/slim/slim-loop.ts` brings it back. Pick exercises and the other screens keep theirs.

## Why
Ryan, 2026-12-23 (voice, on the Pixel): "yesterday and today need to be moved below stats. And above save workouts." and "The search for muscle groups and exercises don't need to be there. On the homepage." Later on the same call, about another page: "maybe just archived, right? We don't want to remove anything yet." We applied that to the Home search box too.

## Screenshot (phone)
![](home-phone.jpg)

## How it was tested
Phone size, one run each: home (221, including the search box coming back with `?slim=off`), slim (788), pick (88), find-box (21) and the calendar unit tests pass. `check-calendar.py browser` has 1 failure of 78, the same as before: it expects the Leaderboards block, which GYM-314 hides. TypeScript and lint are clean. The search checks that ran on Home now run on Pick exercises.

## Not done yet
Owed before the merge: tablet and desktop, the full 10 runs, before and after pictures at all sizes, and independent validation. The mockups still show the old Home.

## How to undo it
For the search box, set `homeSearch` to false in `slim-loop.ts`. For the day cards, revert the GYM-345 commits.
