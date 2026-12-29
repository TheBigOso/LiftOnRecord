# GYM-395 (#1130) Save a finished workout from its day

Ryan, 2026-12-26: "I looked up that says workout after finished and I think we should give the user the ability to press save workout. Make it a ticket and do the work".

**What changed:** "Workouts that day" has an orange Save workout button under each finished workout. After the tap it says "Saved as" and the name. The workout is in Saved workouts with the same exercises, sets, reps and weight. Removing it there brings the button back. The day card in Workout history has the same button.

**Our choices, not Ryan's words:** one button per workout, the wording "Saved as", and the button in Workout history too.

![Before the tap, after the tap, and on Home](save-phone.jpg)

**Checked, phone size, one run each:** home 223, stats 201, finish 133, slim 794, your-workout 155, a11y 3,921, all pass. By hand in the browser: saved, reopened the app, removed, button back. Calendar: 1 of 78 fails, because that check still looks for the Leaderboard, which is hidden (GYM-314).

**Not checked:** tablet, desktop, the 10 runs, independent validation, a real phone, two workouts on one day, a signed-in account on the live server. Mockups not updated yet.
