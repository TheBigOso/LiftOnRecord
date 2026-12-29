# GYM-371 (#1105) and GYM-372 (#1106): a real search bar, and no muscle picked shows every exercise

Ryan, 2026-12-26 (chat, with a screenshot from the Pixel): "The search where it says search and filter . The bar should be a search bar when you click on it it allows you to type and the filters alsobexplains and the + button will collapse it back  if you would like." "Sometimes I want to change up the workout I should be able to remove the chest back groups and click nothing to select everything."

## What changed
- The bar is the search box. One tap types and opens the filters under it. The + opens the filters without typing; it turns into a minus, which closes them and puts the keyboard away. Closing keeps what is typed and set, and the button says how many filters are on.
- Unchecking a muscle takes it off the day; checking it again puts it back.
- With nothing checked, every exercise is listed and the page says "All muscle groups". Next with no muscle group picked does the same, where it used to say "Pick a muscle group first." The Next bar says so.
- With the keyboard up, the first tap on a filter or an exercise counts.

## Our choices, not Ryan's words
- A muscle whose exercise is already picked stays in the day when unchecked, so the workout is recorded right.
- The button changes from + to a minus.

![](before-after-phone.jpg)

"Before" is from the GYM-341 change note. The stars in the others are sample ones from the test build.

## How it was tested
One run each at phone size on a test build in Chrome.
- Pass: find-box (26), pick-muscles (28), pick-top (18), pick (88), nav (148), workout (226), home (220), straight-to-workout (48), back (80), the unit tests, TypeScript and lint.
- Checks updated for the new behavior: find-box, pick-top, pick-muscles, pick, nav and a11y. a11y was not run.
- Still failing, as before this change: saved-search (4, the hidden AI coach row) and saved-detail (2).

## Not done yet
- Not tried with a real Android keyboard.
- Owed before the merge: tablet and desktop, the full 10 runs, a recording, independent validation (GYM-371.1, GYM-372.1) and Steve's review. The mockups do not show this yet.

## How to undo it
Revert the commit.
