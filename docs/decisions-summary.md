# Decisions summary: what stands today

One page of what Ryan's decisions add up to, so nobody has to read the full log. The log, `docs/decisions.md`, holds his words, dates and reasons, and its newest entry wins over this page. For detail, grep the GYM number there. Keep this page under 150 lines: change lines, don't add history.

Last brought up to date: 2026-12-25 (exercise sources only).

## Direction
- Simplify the app, then build up from there (2026-12-21).
- Hidden and in the backlog: Social, Leaderboard, AI coach, Coaches (real people to hire), Pro, payments and ads, progress photos, the Developer panel (GYM-314). Also in the backlog: comments, the suggestion box and user videos, AI team routines, Apple Health, history import and export, more ready-made workouts. Nothing hidden is deleted.
- Cardio and Stretching stay active work, and show "Coming soon" until their lists are built (GYM-123).
- No Pro for now: everything is free, including history. The paid plan's code stays behind its switch (GYM-289).
- Sign-in is required; there is no guest mode.
- Exercise names that began with "Lever" now begin with "Machine" (GYM-367). 28 misspelled names were corrected (GYM-399). The second of two exercises called Frog Crunch is now Frog Tuck Crunch (issue 993). These are the three exceptions to never renaming library exercises.
- An exercise that is in the library twice shows once in the lists. The copy is hidden, not deleted, and workouts that hold it still open (GYM-399, issues 989 and 993).
- The new red-muscle 3D models go into the phone app together as one group, later. Until then they are reviewed in the demo (2026-12-25).
- Open source the way Supabase does it (Apache 2.0) is planned. First take the GymVisual list (`visual-catalog/`) out of the repo and get a legal check. The exercises themselves carry no GymVisual name or links (GYM-365). No license is added yet.
- Daily walkthrough and daily meetup are off. The app build on pull requests stays on.

## Sign in
- Password: 12 or more characters with a letter, a number and a symbol (GYM-101). Email must be confirmed first (GYM-102).
- One message for a wrong email or password (GYM-108). An existing account gets the "already has an account" message (GYM-103).
- Email links open the app, or the browser if it isn't installed (GYM-105), last 1 hour (GYM-106), and can be resent after 20 seconds (GYM-107).
- A dead link says it "has expired or was already used" and offers both ways forward (GYM-320). A mistyped address can be changed; nothing is deleted (GYM-318).
- Forgot password exists (GYM-110). Minimum age is 13, by a tick box (GYM-148).
- Two-factor is required for owner and developer accounts only.
- Profile name plus #tag, 1 to 9999, unique together (GYM-66).

## Home
- Order: week calendar (future days can be planned), Build a workout, Stats, Yesterday and Today, Saved workouts, Recent workouts (GYM-328, GYM-340, GYM-345). No Favorites list, no muscle group picker (GYM-302) and the search box is hidden, not deleted (GYM-346).
- A finished workout can be saved from its day on the calendar, not only right after Finish (GYM-395).
- Nine muscle groups: Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Cardio, Stretching. Several can be picked at once; tapping one only selects it (GYM-86).
- The app never plans which muscle groups a day is for: no push, pull or leg days (GYM-118). The tag reads "Your goal: muscle size" with Change (GYM-195).
- Nothing picked: "Build today's workout" and no Start button. Tiles ticked but not added: Start asks first (GYM-119).
- During a workout: Resume at the top and Stop workout (GYM-92). Starting another asks "add to current or start new".

## Picking exercises
- Favorites come first everywhere. Today's picks have a thin orange border. The star never covers the name (GYM-131).
- On Pick exercises, Muscle group is a list of checkboxes with today's muscles checked (GYM-347). Picking an exercise adds its muscle to the day (GYM-348).
- The search box on Pick exercises is always in sight; tapping it also opens the filters, and a button at its end closes them (GYM-371). Unchecking a muscle takes it off the day, and with none picked every exercise is listed (GYM-372).
- Workout settings chooses how big the exercises on Pick exercises are: thin (no picture), small (the start), medium, large or tiles. Starred exercises come first in every size (GYM-448). The same choice is in the gear on Pick exercises, and the exercise at the top stays there when it changes (GYM-494).
- Under the search box on Pick exercises: a gear at the left and Filters with its + at the right (GYM-493). The gear opens List settings over the list.
- In the gear, each person chooses the muscle groups selected when picking starts: All (the start), None, or any of them (GYM-495). With None the list still shows every exercise. Changes by hand are for that time only.
- The exercise list keeps its search, filters and place whichever way the person comes back. Add exercise clears the search; Finish and Stop start the list over (GYM-481). An exercise can be picked and added from its details page (GYM-480). With two or more picked the bar names them and the button says how many it adds (GYM-482).
- Every exercise has a fixed number, #1 to #12047 (GYM-483), shown in the lists and on its details page; typing #12001 in the search finds it. Numbers are never changed or used again: after adding exercises run `liftonrecord/scripts/make-exercise-numbers.py`.
- The button there says "Add exercise" (GYM-385). During a workout, unchecking what was just picked is the cancel and the button says "Back to workout" (GYM-386); adding opens the exercise just added (GYM-387).
- Details on each exercise of the list (in place of "How to do it") opens the 3D model, how to do it, articles, videos and my stats over the list; closing returns to the same place (GYM-389).
- The first muscle group tile, upper left, is All. It is on until a group is picked, and the app then says "All muscle groups are selected" (GYM-396). Its star is on from the start and keeps it first; without the star it is the very last tile (GYM-445).
- Picks stay when switching muscle groups or going back, and clear each new day (GYM-257).
- Recent means the last 30 days, newest first (GYM-129). A Starred only switch starts off (GYM-206).
- On Home, a saved workout opens in place and shows its exercises and sets. Load workout goes to the Muscle group page with its groups on, then Next shows its exercises, already picked (GYM-362). It replaces today's picks after asking (GYM-125).
- The first page of Pick exercises (Give me a workout, Saved workouts, Workout ideas, muscle groups) is hidden and flagged for removal, not deleted (GYM-362, `gymbro/src/pick/first-page-switch.ts`). The exercise list stays.
- No Download for offline button on the list (GYM-124). The Workout page has a small down arrow on the 3D demo instead (GYM-434). Equipment types and My gym are not approved (#910).

## Sets, reps and weight
- Tap a set to open it, with big plus and minus. One exercise open at a time (GYM-51).
- Steps: 5 lb or 2.5 kg, and 1 rep. Limits: 9,999 lb, 4,500 kg, 999 reps, 10 standard sets (GYM-137, GYM-138).
- One decimal digit can be typed; it is a hidden feature with no hint. Sets are whole or end in .5, and the last row is then a "half set" (GYM-138).
- The standard starts at 4 sets of 10. Six styles: Straight sets, Pyramid 10-8-6-4-2, Reverse pyramid, 5x5, Drop sets, Supersets (GYM-180).
- Last time's numbers are remembered per set, from checked-off sets only (GYM-89, GYM-257, GYM-376). With no last time, a set just done fills in the ones after it, 5 lb up with the same reps (GYM-392). Each set shows a suggested weight (GYM-282). A saved workout also opens with last time's sets; the saved numbers are for exercises never done (GYM-470).
- Set checks start unchecked; checking the first one starts the workout (GYM-88).

## Exercise page
- Order: sets and reps, today's muscles, the 3D model, how to, why it works, your stats (GYM-283, GYM-351). Picked for today is hidden (GYM-357). Easier and harder versions and similar exercises come after that; comments are last (GYM-60).
- Swimming and other cardio (54 exercises, listed in `liftonrecord/src/exercises/timed.ts`) are logged by minutes only: no sets, weight or reps (GYM-471).
- On the phone, weight and reps sit side by side, in a different color from the sets.
- Previous and Next go round in a circle; swiping stops at the first and last exercise (GYM-349). A short, quick or slightly slanted swipe counts (GYM-381). The big Finish workout button is white, shows on the last exercise only (GYM-374) and floats above the bottom bar, except while the Android keyboard is up (GYM-72, GYM-355).
- The orange button at the top is Add more exercises (GYM-350). Done sets have a green check mark (GYM-354), and the next exercise's button waits for every set (GYM-356). On the last exercise that button is Add workout (GYM-373).
- Tapping a set opens it with the cursor in its weight and the keyboard up (GYM-378), Set done does the same for the next set (GYM-388), and tapping away closes it (GYM-377), so there is no Close set button (GYM-382). Add a set sits under the last set (GYM-383). The count of sets says "Number of sets" (GYM-384).
- Tapping the 3D model plays it, unless that is switched off in Workout settings (GYM-379, GYM-380).
- Dragging the 3D model sideways turns it, and up or down tilts it. The page scrolls from beside the model (GYM-52, GYM-398).
- Your stats opens on 7 days, with blank days left blank; longer ranges show one bar per time the exercise was done (GYM-358).
- A timer of the whole workout sits at the top beside the profile icon, on every page while a workout is going (GYM-473).
- No rest timer and no "go up 5 lb" note (GYM-85). The screen stays awake for the whole workout, with a setting (GYM-294).
- Videos play inside the page (GYM-56).

## Finish and Stats
- Finish opens Stats, with "Workout finished. Undo" for a few seconds (GYM-76). There is a way back to the workout.
- Save as a workout saves and stays on Stats (GYM-141). Notes stay private (GYM-140). A name changed after saving also renames the saved copy (GYM-416).
- Time ranges on a slider: 1, 7, 30, 90, 180 and 275 days, then 1 to 5 years and all time. Check GYM-65 and GYM-88 before changing them.
- Pounds are bars and reps are a line on top (GYM-84). The year calendar is for looking; a month opens to tap days.
- Stats from the menu opens on the last finished workout (GYM-144).

## Settings and data
- Switching units converts past workouts too (GYM-202). Removed saved workouts stay 30 days in Recently removed (GYM-201).
- "Erase everything on this phone" is in Settings, with a confirm step (GYM-257). Delete account asks twice (GYM-208).
- Logging works offline and syncs later without duplicates. An exercise's 3D animation downloads when it is picked or opened; Settings on Profile turns that off or keeps it to Wi-Fi (GYM-464). Before the first one, the app says once that downloads use data (GYM-465).

## Servers
- Supabase: a free dev project now, a paid one before real users (GYM-214). Exercise models stay on Supabase Storage.
- Rust services on Fly.io in San Jose (GYM-215, GYM-219). Resend sends the email (GYM-216).

## Look and wording
- Black, white and orange. Lettering on orange is black and bold (GYM-255).
- Phone 390, tablet 1024 and desktop 1440 px. The bottom bar stays fixed on every screen, and an open sheet covers it (GYM-130).

## Backlog rules worth knowing before anything comes back
- Sharing is off by default, with separate switches for the ratio, weight class and age group (GYM-21, GYM-148).
- A lift more than 20 lb over a previous best is held for review on leaderboards.
- Photo AI may keep photos up to 30 days for abuse checks only, never for training (GYM-175).
- The AI coach has a $100 monthly cap, with alerts to Ryan only at $50, $80 and $95 (#924).
