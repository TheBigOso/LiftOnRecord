# GYM-329: search box and double back arrow on Pick exercises

Ryan, 2026-12-21: "there needs to be a search box ablge the serch alll excerisese and we need a dubble arrow in white that shows the user you are going to go back"

## What changed
- The Exercises step has a search box right above Search all exercises. It looks through the whole library and narrows the list on the page, so a result is picked in place.
- Matches in the name come first, then matches in a nickname, with today's muscle groups first in each.
- On tablet and computer the search box in the top bar no longer shows on this step, so there is one box. It still shows on the Muscle groups step.
- Back to muscle groups has a white double arrow, here and on the Workout page.

![](search-and-arrow.jpg)

## Files
`src/pick/find-box.tsx` (new), `src/pick/exercise-step.tsx`, `src/search-all/filter.ts`, `src/components/button.tsx`, `src/components/icon.tsx`, `src/shell/shell.tsx`, `src/workout/today-plan.tsx`, `assets/icons/back-double.svg` (new), `scripts/check-find-box.py` (new), all in `gymbro/`.

## How it was tested
One run each on one test build.
- find-box (new, 17 checks): pass at phone and at desktop.
- pick (88), straight-to-workout (41), your-workout (155), back (80), flow-sheets (69), shell (354): pass at phone size.
- TypeScript and lint: clean.

## Not done yet
- Owed before the merge: the tablet size, the other checks at desktop, the full 10 runs, before and after proof with highlighted diffs, a recording, and the independent validation (GYM-329.1).
- The mockups do not show the new box or arrow yet.

## How to undo it
Revert the commit. No data changes.
