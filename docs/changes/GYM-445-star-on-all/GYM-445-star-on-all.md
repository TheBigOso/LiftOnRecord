# GYM-445 (#1195): a star on the All tile

Ryan, 2026-12-30 (voice): "I want the all button to stay in the upper left hand corner no matter what." "If the person wants to remove it from the upper left hand corner, they have to unstar it." "It's got a [...] thin orange color around the thing, indicating that that's what you have selected. And you can unselect it if you want, right? And it will stay in the upper left hand corner. But if you press the star will move that all the way down to the very end."

## What changed
- All has a star, on from the start. Starred, it is the first tile, ahead of every other starred group. Unstarred, it is the very last, also with More categories open. The phone remembers it.
- Tapping All while it is selected unselects it, and it stays where it is. The thin orange outline and the tick mean selected, as on every tile.

![](star-on-all-phone.jpg)
Left to right: the start, All unselected, and All at the end after tapping its star.

## Our choices, not Ryan's words
- Starring it again puts it back in the upper left.
- With All unselected and nothing picked, the bar says "0 muscle groups picked" and Next still shows every exercise.
- All is selected again each time the page opens with no group picked, and after Clear.

## How it was tested
A test build in Chrome, one run each: the All tile at phone, small phone, tablet and desktop (41 checks each, including opening the app again), and at phone the pick (90), nav (148) and muscle checkbox checks (30), the unit tests, TypeScript and lint.

## Not done yet
Not tried on a real phone. Owed before the merge: the other sizes for the older checks, the full 10 runs, independent validation and Steve's review. The mockups do not show this yet.

## How to undo it
Revert the commit.
