# GYM-341: Pick exercises starts with nothing selected, and has a shorter top

Ryan, 2026-12-22 (voice): "for whatever reason, there was two that was already selected: the barbell bench press and the pull up. Nothing should be selected there." "There's too much clutter up top." "No, remove groups and exercises. That whole line up there." "it should say chest and back or whatever today is. And then change should be in the middle. And then another button to the right that brings me back to the muscles." "have a button that will collapse this filter." "I want to be able to see my starred items up top." Starred only "could just be like a button. Just like picked only."

## Why bench press and pull-up looked selected
Two causes were found in the code. Ryan then said on the same call "I'm gonna unselect this and this", which points to the second one, picks left from an earlier workout. It was not confirmed on the Pixel. Both are fixed.
- The app came with three sample starred exercises: Barbell Bench Press, Pull-up and Dumbbell Lateral Raise. With Chest and Back chosen, the first two sat at the top with orange stars.
- Picks were never cleared by Finish or Stop, and were saved on the phone, so an earlier workout's picks came back as "Picked for today".

## What changed
- No sample stars, except in builds made for the check scripts. That covers exercises and the Chest and Back muscle groups. Stars of both kinds are now kept on the phone; before, they were lost at every restart.
- Finish and Stop clear the picks. Picks from an earlier day are dropped at start unless a workout is going. Back to the workout after Finish still brings its picks back.
- The Groups and Exercises line is gone.
- One row: today's muscles, Change, and Muscles with the double arrow. It is the shared `DayRow` from GYM-343.
- Search and filters opens and closes the filters and starts closed. Closing keeps what is set and says how many are on.
- Picked only, Starred only and Search all are three small buttons on one line.
- Each step now opens at its top. Before, the exercise list opened as far down as the muscle page had been scrolled.
- Next opens the exercise step without a muscle group when exercises are already picked, because the step line used to allow that.

Before, after with the filters closed, and with them open (the stars in the last picture are sample ones from the test build):
![](before-closed-open-phone.jpg)

## How it was tested
One run each at phone size. check-pick-top (new, 25 checks) also ran on an export without the test flag, for the stars, and at 320 px before the last two fixes.
- Pass: pick-top, pick, find-box, back, straight-to-workout, your-workout, nav, home, stats, slim, finish, flow-sheets, coach, save-on-device, exercise-order, back-trail, workout (227).
- After the muscle group stars were cleared, only pick-top, save-on-device, TypeScript and lint were run again.
- Still failing, as before this change: saved-search (4, the hidden AI coach row) and saved-detail (2).
- find-box, back, your-workout, finish, flow-sheets, saved-detail and save-on-device ran before the last two fixes (opening at the top, and Next with picks) and were not run again.
- The checks that used the step line now use Next and Muscles. check-workout now picks again after Finish, because the picks are cleared.

## Not done yet
- Owed before the merge: tablet and desktop, the full 10 runs, highlighted diffs, a recording, and the independent validation (GYM-341.1).
- Not tried on a real phone. check-joining was updated for the new button names but not run. check-model-storage was updated but not run; it needs its own build.
- The mockups do not show the new top yet.

## How to undo it
Revert the commit. A copy saved on the phone with stars in it still opens in the older version.
