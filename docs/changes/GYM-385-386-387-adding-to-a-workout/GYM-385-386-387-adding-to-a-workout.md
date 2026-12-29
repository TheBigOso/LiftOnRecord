# GYM-385 (#1119), GYM-386 (#1120), GYM-387 (#1121): adding exercises to a workout

Ryan, 2026-12-26 (chat): "Ticket it should say add excerise instead of let's go" "Ticket canceling should just be me unchecking an excerise at that point you should be a able to return to the current workout without addinf anything" "When I add an new excerise it should bring me to that workout it currently me brought me to they place I left off last"

## What changed
- The button says "Add exercise", in both sizes.
- With a workout going, unchecking what you just picked is the cancel. The button then says "Back to workout" and goes there with no question. The question has no Cancel button on this page any more.
- Adding an exercise opens the Workout page on it (the first one, if several). With nothing added it opens where you left off.

![](before-after-phone.jpg)

![](add-or-uncheck-phone.jpg)

## How it was tested
Phone size, on a test build in Chrome.
- Three runs each: find-box (76), pick-muscles (84), pick (225).
- One run: straight-to-workout (54), workout (226), back (80), new-picks unit tests, TypeScript and lint.
- A walk by touch through GYM-371, 372, 385, 386 and 387, five times with different muscles and searches: 65 checks pass. Finished sets stay after unchecking and after adding.
- Still failing, as before this change: saved-detail (2).

## Found while testing, not changed
- Clear during a workout unchecks the workout's own exercises too, not only the new ones, with no warning. The button then says "Back to workout" but is off.
- Coming back from "How to do it" loses the typed search and the place in the list (part of GYM-389).

## Not done yet
- Not tried on a real phone. Owed before the merge: tablet and desktop, the full 10 runs, a recording, independent validation and Steve's review. The mockups do not show this yet.

## How to undo it
Revert the commit.
