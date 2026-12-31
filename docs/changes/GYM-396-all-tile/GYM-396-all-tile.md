# GYM-396 (#1131): an All tile for the muscle groups

Ryan, 2026-12-27 (chat): "One of the muscle group tiles needs to be in select all"
Ryan, 2026-12-30 (voice, on his phone): "when you click on the muscle groups, in the upper left tile should be an all button." "It says no muscle groups picked yet. It should say all muscle groups are selected."

## What changed
- The first tile, upper left, is All. It is on from the start, and Next then shows every exercise.
- Picking a muscle group turns All off. Tapping All takes the picked ones off again.
- The bar at the bottom and the top row of Pick exercises say "All muscle groups are selected" instead of "0 muscle groups picked" and "No muscle groups picked yet".
- This replaces the Select all tile in PR 1091 (commit 84b100e), which ticked all nine tiles.

![](all-tile-phone.jpg)
Left to right: the start, two groups picked, the exercise list after Next with All, and the start on a small phone.

## Our choices, not Ryan's words
- All stays first, before starred groups, and has no star.
- The nine tiles are not ticked one by one while All is on, so one tap on Chest means only Chest.
- With only some muscles checked in the filter and none on the day, the top row names the checked ones.
- Picking all nine by hand also turns All on.

## How it was tested
A test build in Chrome, one run each: the All tile at phone, small phone, tablet and desktop (17 checks each), pick at phone (90), nav at phone (148), the older muscle checkbox checks at phone (30), the Home unit tests, TypeScript and lint.
`check-pick-muscles.py` now stops opening the list once all seven muscles are seen, where the check only asks for those: opening 12,034 rows took minutes. With `PART` set to day, none, search or all it runs one part, so the parts can run side by side. Two old expectations were brought up to date: Finish shows on the last exercise only (GYM-374), and Cardio has exercises (GYM-417).

## Not done yet
Not tried on a real phone. Owed before the merge: the other sizes for the older checks, the full 10 runs, independent validation and Steve's review. The mockups do not show this yet.

## How to undo it
Revert the commit.
