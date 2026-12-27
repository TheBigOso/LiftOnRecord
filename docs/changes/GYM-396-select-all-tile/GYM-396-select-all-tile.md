# GYM-396 (#1131): a Select all muscle group tile

Ryan, 2026-12-27 (chat): "One of the muscle group tiles needs to be in select all"

## What changed
- The muscle group tiles start with Select all, on the Muscle group page and on Pick exercises. One tap picks all nine; another takes them all off.
- With all picked, the app says "All muscle groups" instead of listing nine names.

![](select-all-phone.jpg)

## Our choices, not Ryan's words
- It is the first tile, before starred groups, and has no star.
- It also picks Cardio and Stretching, which have no exercises yet.

## How it was tested
Phone size, one run each on a test build in Chrome, all pass: pick-muscles (42, with new checks for this), pick (89), nav (148), home (220), the unit tests, TypeScript and lint.

## Not done yet
Not tried on a real phone. Owed before the merge: tablet and desktop, the full 10 runs, independent validation and Steve's review. The mockups do not show this yet.

## How to undo it
Revert the commit.
