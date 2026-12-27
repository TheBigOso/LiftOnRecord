# GYM-347 and GYM-348: check several muscles on Pick exercises, and the day follows what you pick

Ryan, 2026-12-23 (voice, trying build 1.1 on the Pixel): "So you see where it says muscle group? I should have a drop down, and muscle shoulder should be checked. And I should have the ability to check other muscle groups within this pick exercise." "And then it should automatically, if I select the chest exercise, it should automatically select the chest and record it as shoulders and chest day."

## What changed
- Muscle group on Pick exercises is a drop-down with checkboxes. Today's muscles are checked, and checking another adds its exercises to the list. It stays open while checking.
- Checking a muscle only changes the list. Picking one of its exercises adds the muscle to the day: the top row, the checkboxes, Muscle groups and the finished workout on Home.
- Picking from the search box or Search all exercises does the same.
- A search still looks through every exercise until the checks are changed. The drop-down says "All muscle groups" meanwhile.

## Our choices, not Ryan's words
- Taking off the last chest exercise takes Chest off the day again, unless Chest was chosen by hand.
- Cardio and Stretching are not in the list, because they have no exercises yet.

![](before-after-phone.jpg)

"Before" was taken with Chest and Back chosen, from the GYM-341 change note.

## How it was tested
One run each at phone size on a test build.
- Pass: pick-muscles (new, 22), pick (87), find-box (22), pick-top (18, without its part on a build with no test flag), workout (227), home (220), straight-to-workout (48), exercise-order (151), the unit tests for the day rule, TypeScript and lint.
- check-pick and check-find-box were updated for the checkboxes. find-box also now expects Arms in the list after a curl is picked.
- Still failing: saved-search (4, the hidden AI coach row), as before this change.

## Not done yet
- Owed before the merge: tablet and desktop, the full 10 runs, a recording, independent validation (GYM-347.1, GYM-348.1) and Steve's review.
- Not tried on a real phone. The mockups do not show the checkboxes yet.

## How to undo it
Revert the commit.
