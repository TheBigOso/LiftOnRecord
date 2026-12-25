GYM-285 to GYM-300: tickets for the items marked New on the wire diagram

Written 2026-12-12. Ryan said by voice on 2026-12-12: "where it says new on the diagram, we need to make sure that we have tickets for those new items", and each ticket has several parts: "one, creating them, and then two, testing, and three, doing research, after testing, and then testing it again, and then verifying with me." Words in quotation marks come from notes of what he said aloud and may not be word for word.

The wire diagram (https://claude.ai/artifact/Hxcr4YzGjHgSUWe2BCJZsC, data as of 2026-12-11) had 146 features marked New. 127 already pointed at a ticket. These 16 tickets cover the other 19. Two tickets each cover two features on the diagram (GYM-286 and GYM-293), and the history export appears twice (Profile and Future).

Every ticket follows docs/tickets/TEMPLATE.md (GYM-100) and ends with the same five tasks, in this order:

1. Build the feature (or confirm what is already built on main).
2. Test: every function 10 times, and the formatting 10 times at phone (390 px), tablet (1024 px) and desktop (1440 px).
3. Research: after the first test, look at how other apps do it, what users complain about, and the sources (.claude/skills/acsm-references/SKILL.md for any training claim). Write up what should change.
4. Test again: with fresh context, after any changes from the research, against the testing list (this is the GYM-80 check task, skill:qa).
5. Ryan verifies: Ryan tries it on his phone and says yes or what to change. Nothing ships to production before he says yes.

Tickets marked Waits for Ryan's approval do not start task 1 until Ryan approves the idea (its GitHub issue has the needs-approval label). Task 3 may start earlier, so his decision is better informed.

Ticket	Feature on the diagram	Screen	GitHub issue	Where it stands
GYM-285	Phone-only mode by default, sign-in optional	1 Sign in	#918	Waits for Ryan's approval
GYM-286	Week strip on Home and the History calendar	3 Home, 6 Stats	#846 (built as GYM-272)	Approved; built on main
GYM-287	Not trained lately card	3 Home	#906	Built on main
GYM-288	Past workouts list: open, edit, add a missed session	3 Home	#912	Waits for Ryan's approval
GYM-289	Free history, ads and the paid plan on hold, everyone gets everything free	3 Home and every screen	#920	Decided 2026-12-11 and 2026-12-12; partly built (GYM-278, GYM-279)
GYM-290	Fresh ideas row and a Never tried filter	4 Pick exercises	#908	Waits for Ryan's approval
GYM-291	Ready-made workouts: 36 to start, with sets and reps	4 Pick exercises	#909	Approved 2026-12-11; built on main
GYM-292	Better equipment filter and a My gym kit list	4a Search all exercises	#910	Waits for Ryan's approval
GYM-293	More ready-made workouts, and an In these workouts line on each exercise page	4 Pick exercises, 5 Workout	#931	Approved 2026-12-11
GYM-294	Faster logging: one-tap sets, last time's numbers per set, screen stays awake	5 Workout	#916	Waits for Ryan's approval
GYM-295	Better set data: warm-up flag, four record kinds, supersets, up to 20 sets	5 Workout	#915	Waits for Ryan's approval
GYM-296	Numbers you can trust: decimal comma, odd-jump check, time zones, workout length	5 Workout	#917	Waits for Ryan's approval
GYM-297	Export and import of your history	9 Profile, Future	#914	Later: keep the ticket, do not build yet
GYM-298	Save workouts and weigh-ins to Apple Health and Health Connect, plus a this-week widget	9 Profile	#930	Approved 2026-12-11
GYM-299	Show Push, Pull, Legs tags on workouts, off by default	11 Workout settings	#933	Approved 2026-12-11; built on main
GYM-300	Starting sets and reps from what users actually do	Future	#932	Later, once there are enough users

GYM-285 Phone-only mode: use the app without an account

Layer: 0 (foundation)
Skills: skill:expo-app, skill:backend, skill:qa
Storyboard step: 1 Sign in
Build

• Asked for by Ryan on 2026-12-11 (chat): keep the app "as cheap as possible, basically free"; the main goals are getting workout ideas and tracking what he has done. He asked for all 19 openGym ideas to be filed as tickets waiting for approval. Issue #918.
• How to build it: the app opens without an account by default and keeps workouts on the phone (the on-device store that already exists: SQLite on phones, local storage on the web). Sign-in becomes an optional upgrade from the Menu and Profile; on sign-in, the phone's data is copied to the account once and not duplicated.
• Open point: Ryan has not approved this. It changes the sign-in-first flow (GYM-03) and what Social, Leaderboard and the AI coach do without an account. Do not build until he says yes.
Testing
• Every function tested 10 times: open the app with no account; log a workout with no account; close and reopen, the workout is still there; sign in later and the workouts are on the account once, not twice; sign out and back in.
• Edge cases: no connection; phone storage full; a person who already has an account opens the app on a new phone; Social, Leaderboard and AI coach with no account.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• No-account start: the app opens to Home with no sign-in step.
• Local save: a workout logged with no account is still there after a restart.
• Upgrade: signing in carries local workouts over once.
Acceptance
• ☐ Can a new person log a workout without making an account?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-285.4 has passed and Ryan has said yes in GYM-285.5.
Skill tasks
• ☐ GYM-285.1 Build (after Ryan approves #918).
• ☐ GYM-285.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-285.3 Research: how Strong, Hevy, FitNotes and openGym handle no-account use and carrying data over; write up what to change.
• ☐ GYM-285.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-285.5 Ryan verifies on his phone and says yes or what to change.

GYM-286 Week strip on Home and the History calendar

Layer: 3 (training)
Skills: skill:expo-app, skill:qa
Storyboard step: 3 Home and 6 Stats
Build

• Asked for by Ryan on 2026-12-11 (chat): he picked the Home week strip and the History calendar (issue #846, "Approved, planned").
• How to build it: built on main as GYM-272 (see docs/changes/GYM-272.md). A This week strip near the top of Home with arrows to page back and forward, a mark on each day trained; tapping This week opens the History calendar (2 weeks, a month or a year, totals, and the workout for the day tapped).
• Open point: none; this ticket adds the test, research, retest and Ryan's check, which GYM-272 had no written ticket for.
Testing
• Every function tested 10 times: page back and forward a week; tap a trained day; tap a rest day; tap a day ahead; open the History calendar; switch 2 weeks, month and year; page months.
• Edge cases: no workouts yet; a workout logged near midnight; a week that crosses a month or year; two workouts on one day.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Week paging: arrows move one week and the dates are right.
• Day marks: every trained day is marked, and no other day.
• History calendar: each view shows the right days and totals.
Acceptance
• ☐ Can Ryan see at a glance which days he trained this week, and page back?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-286.4 has passed and Ryan has said yes in GYM-286.5.
Skill tasks
• ☑︎ GYM-286.1 Build: on main as GYM-272 (merged 2026-12-11).
• ☐ GYM-286.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-286.3 Research: how other training apps show weekly and monthly history; write up what to change.
• ☐ GYM-286.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-286.5 Ryan verifies on his phone and says yes or what to change.

GYM-287 Not trained lately card

Layer: 3 (training)
Skills: skill:expo-app, skill:qa
Storyboard step: 3 Home (also on Stats)
Build

• Asked for by Ryan on 2026-12-11 (chat): filed with the openGym ideas, issue #906. Built on main (docs/changes/GYM-906.md).
• How to build it: a Not trained lately card that ranks the seven muscle groups (Chest, Back, Shoulders, Arms, Legs, Glutes, Core) by days since each was last trained; tapping one opens Pick exercises with that group selected.
• Open point: Ryan has not said yes to the card as built. GYM-287.5 is that check.
Testing
• Every function tested 10 times: the order after logging a new workout; tapping each group; a group never trained.
• Edge cases: no workouts at all; every group trained today; a workout that hits several groups.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Ranking: groups are ordered by days since last trained, never-trained first.
• Tap: each group opens Pick exercises with it selected.
Acceptance
• ☐ Does the card point Ryan at the groups he has skipped?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-287.4 has passed and Ryan has said yes in GYM-287.5.
Skill tasks
• ☑︎ GYM-287.1 Build: on main as GYM-906.
• ☐ GYM-287.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-287.3 Research: how other apps nudge people toward skipped muscle groups; write up what to change.
• ☐ GYM-287.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-287.5 Ryan verifies on his phone and says yes or what to change.

GYM-288 Past workouts list: open, edit, add a missed session

Layer: 3 (training)
Skills: skill:expo-app, skill:backend, skill:qa
Storyboard step: 3 Home
Build

• Asked for by Ryan on 2026-12-11 (chat): filed with the openGym ideas waiting for approval, issue #912.
• How to build it: a full list of past workouts, newest first; open one to see its sets; edit a set's weight or reps; delete a set; add a session for a past day you forgot to log. Edits update Stats, records and the History calendar.
• Open point: Ryan has not approved this. Whether edits to old workouts can change records and leaderboard entries is not decided.
Testing
• Every function tested 10 times: open a past workout; edit a set; delete a set; add a missed session on a past day; the change shows in Stats and the calendar.
• Edge cases: empty list; letters or a negative number in weight; a session dated in the future; editing a workout that set a record.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• List: every past workout appears once, newest first.
• Edit and add: changes are saved and show everywhere that uses them.
Acceptance
• ☐ Can Ryan fix a set he logged wrong and add a workout he forgot?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-288.4 has passed and Ryan has said yes in GYM-288.5.
Skill tasks
• ☐ GYM-288.1 Build (after Ryan approves #912).
• ☐ GYM-288.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-288.3 Research: how other logging apps let people edit history; write up what to change.
• ☐ GYM-288.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-288.5 Ryan verifies on his phone and says yes or what to change.

GYM-289 Everyone gets everything free while the app grows; the paid plan waits behind its switch

Layer: 0 (foundation)
Skills: skill:expo-app, skill:backend, skill:qa
Storyboard step: every screen (3 Home, 2 Free plan ad, 2a Go Pro, 13 Menu, 12 Developer panel)
Build

• Asked for by Ryan on 2026-12-11 (chat): everyone gets Pro for now; the Free plan is not deleted (GYM-94, #936; issue #920 free history, ads and Pro on hold). On 2026-12-12 (voice) he said: "keep the pro plan behind later. I need users to test... if it's paid, they're not going to test those features", so everyone gets every feature free "until we can see a significant amount of user influx". He confirmed: keep the paid plan behind the switch, do not delete it.
• Already built: GYM-278 and GYM-279 (liftonrecord/src/plan/everyone-pro.ts, PRO_FOR_EVERYONE = true). The app reads every account as Pro; no screen shows Go Pro, a locked card or the daily ad.
• How to build what is left: (a) the server: the plan rows and the Pro checks in Supabase (supabase/migrations/1020_plan.sql and the functions that read the plan, for example the leaderboard, coach and photo functions) must treat everyone as Pro while the switch is on, with one server-side switch that matches the app's; (b) the Menu plan line says "Pro, monthly" for everyone, which reads like a paid subscription; change it to plain words Ryan approves (suggested: "Everything free while we test"); (c) the addresses /go-pro and /ad go to Home while the switch is on; (d) the developer panel's Pro switch stays for testing the hidden Free plan, and is labelled as a test switch; (e) fix the browser check scripts that still expect Free (walkthrough bug B-022) so they test Free through ?plan=free.
• Open point: the exact words for the Menu plan line need Ryan's yes. Never turn PRO_FOR_EVERYONE off without Ryan.
Testing
• Every function tested 10 times: sign in and land on Home (no ad); every Pro feature opens with no lock; /go-pro and /ad go to Home; the Menu line; the server lets a new account use the Pro leaderboard and coach; ?plan=free still shows the Free plan in test builds; the developer Pro switch.
• Edge cases: an account made before the change; an account whose plan row says Free; switch off in a test build brings Free back unchanged.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• App: no Go Pro, lock or ad anywhere while the switch is on.
• Server: Pro-only functions accept a Free account while the switch is on.
• Free kept: turning the switch off brings back the Free plan with no other change.
Acceptance
• ☐ Does a brand-new user get every feature with no mention of paying?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-289.4 has passed and Ryan has said yes in GYM-289.5.
Skill tasks
• ☐ GYM-289.1 Build the parts left: server, Menu line, /go-pro and /ad, developer switch label, check scripts.
• ☐ GYM-289.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-289.3 Research: how other apps run a free beta and later add a paid plan without upsetting early users (for example, keeping early users' features); write up what to change.
• ☐ GYM-289.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-289.5 Ryan verifies on his phone and says yes or what to change.

GYM-290 Fresh ideas row and a Never tried filter

Layer: 3 (training)
Skills: skill:expo-app, skill:qa
Storyboard step: 4 Pick exercises
Build

• Asked for by Ryan on 2026-12-11 (chat): filed with the openGym ideas waiting for approval, issue #908. It serves his main goal of finding ideas when tired of the routine.
• How to build it: each muscle group list on Pick exercises gets a row of exercises the person has never done or has not done in a long time, and a Never tried filter.
• Open point: Ryan has not approved this. How long counts as "dropped" is not decided.
Testing
• Every function tested 10 times: the row for each muscle group; the Never tried filter on and off; doing an exercise removes it from Never tried.
• Edge cases: a new account (everything is never tried); someone who has done every exercise in a group.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Row: shows only exercises never done or not done in the set time.
• Filter: Never tried hides every exercise the person has logged.
Acceptance
• ☐ Does Ryan see new exercise ideas for each muscle group?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-290.4 has passed and Ryan has said yes in GYM-290.5.
Skill tasks
• ☐ GYM-290.1 Build (after Ryan approves #908).
• ☐ GYM-290.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-290.3 Research: how other apps suggest new exercises; write up what to change.
• ☐ GYM-290.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-290.5 Ryan verifies on his phone and says yes or what to change.

GYM-291 Ready-made workouts: 36 to start, with sets and reps

Layer: 3 (training)
Skills: skill:expo-app, skill:gym-domain, skill:qa
Storyboard step: 4 Pick exercises
Build

• Asked for by Ryan on 2026-12-11 (chat): "Keep all 36 ready-made workouts with sets and reps" (docs/decisions.md, #909). Built on main (docs/changes/GYM-909.md).
• How to build it: a Workout ideas section under Saved workouts with the 36 ready-made workouts, each with exercises, sets, reps, minutes, equipment and muscle groups; tap one to load it into the workout.
• Open point: none for the build. GYM-291.5 is Ryan's check of the result.
Testing
• Every function tested 10 times: open the list; open each workout; load it into a workout; start it.
• Edge cases: loading a workout while another is in progress; a workout with equipment the person does not have.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• List: all 36 workouts show with their details.
• Load: each loads its exercises, sets and reps correctly.
Acceptance
• ☐ Can Ryan pick a ready-made workout and start it in a few taps?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-291.4 has passed and Ryan has said yes in GYM-291.5.
Skill tasks
• ☑︎ GYM-291.1 Build: on main as GYM-909.
• ☐ GYM-291.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-291.3 Research: check each workout's sets and reps against ACSM guidance (.claude/skills/acsm-references/SKILL.md) and how other apps present ready-made workouts; write up what to change.
• ☐ GYM-291.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-291.5 Ryan verifies on his phone and says yes or what to change.

GYM-292 Better equipment filter and a My gym kit list

Layer: 3 (training)
Skills: skill:expo-app, skill:gym-domain, skill:qa
Storyboard step: 4a Search all exercises
Build

• Asked for by Ryan on 2026-12-11 (chat): filed with the openGym ideas waiting for approval, issue #910.
• How to build it: split the Other equipment group into real equipment types, and let a person save the kit their gym has, so exercises they cannot do are hidden.
• Open point: Ryan has not approved this. The equipment list needs Kate (skill:gym-domain) to check it.
Testing
• Every function tested 10 times: each equipment filter; saving My gym kit; hiding exercises outside the kit; clearing the kit.
• Edge cases: an empty kit; a kit with everything; an exercise that needs two pieces of kit.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Filter: each equipment type shows only exercises that use it.
• Kit: exercises that need kit outside the saved list are hidden.
Acceptance
• ☐ Does Ryan only see exercises his gym can do?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-292.4 has passed and Ryan has said yes in GYM-292.5.
Skill tasks
• ☐ GYM-292.1 Build (after Ryan approves #910).
• ☐ GYM-292.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-292.3 Research: how other apps let people set their gym's equipment; write up what to change.
• ☐ GYM-292.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-292.5 Ryan verifies on his phone and says yes or what to change.

GYM-293 More ready-made workouts, and an In these workouts line on each exercise page

Layer: 3 (training)
Skills: skill:expo-app, skill:gym-domain, skill:qa
Storyboard step: 4 Pick exercises and 5 Workout
Build

• Asked for by Ryan on 2026-12-11 (chat): "more workouts across most of the library" (docs/decisions.md, #931).
• How to build it: grow the ready-made list past 36 so a large share of the 2,871 exercises appear in at least one workout with sets and reps; on each exercise page, an In these workouts line lists the ready-made workouts that use it, with their sets and reps.
• Open point: how many workouts, and what share of the library, is not decided. Ask Steve before building past a first batch.
Testing
• Every function tested 10 times: the bigger list; the In these workouts line on exercises that are and are not in a workout; tapping a workout in that line.
• Edge cases: an exercise in no workout; an exercise in many workouts.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Coverage: the share of exercises in at least one workout matches the target.
• Line: each exercise page lists exactly the workouts that use it.
Acceptance
• ☐ Do most exercises show a ready-made workout that uses them?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-293.4 has passed and Ryan has said yes in GYM-293.5.
Skill tasks
• ☐ GYM-293.1 Build.
• ☐ GYM-293.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-293.3 Research: check the new workouts' sets and reps against ACSM guidance and how other apps build workout libraries; write up what to change.
• ☐ GYM-293.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-293.5 Ryan verifies on his phone and says yes or what to change.

GYM-294 Faster logging: one-tap sets, last time's numbers, screen stays awake

Layer: 3 (training)
Skills: skill:expo-app, skill:qa
Storyboard step: 5 Workout
Build

• Asked for by Ryan on 2026-12-11 (chat): filed with the openGym ideas waiting for approval, issue #916.
• How to build it: log a set in one tap with last time's weight and reps filled in for each set number, and keep the screen awake during a workout.
• Open point: Ryan has not approved this. How it fits with the suggested weight and reps already on each set (GYM-282) is not decided.
Testing
• Every function tested 10 times: one-tap log of each set; last time's numbers per set; the screen stays on during a workout and sleeps after it.
• Edge cases: the first time an exercise is done; a workout with more sets than last time; leaving the app mid-workout.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• One tap: logs the set with the filled-in numbers.
• Last time: each set shows the matching set from the last session.
• Awake: the screen does not sleep while a workout is running.
Acceptance
• ☐ Can Ryan log a set in one tap without retyping numbers?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-294.4 has passed and Ryan has said yes in GYM-294.5.
Skill tasks
• ☐ GYM-294.1 Build (after Ryan approves #916).
• ☐ GYM-294.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-294.3 Research: how Strong, Hevy and FitNotes speed up logging; write up what to change.
• ☐ GYM-294.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-294.5 Ryan verifies on his phone and says yes or what to change.

GYM-295 Better set data: warm-up flag, four record kinds, supersets, up to 20 sets

Layer: 3 (training)
Skills: skill:expo-app, skill:backend, skill:gym-domain, skill:qa
Storyboard step: 5 Workout
Build

• Asked for by Ryan on 2026-12-11 (chat): filed with the openGym ideas waiting for approval, issue #915.
• How to build it: mark a set as a warm-up (left out of records); track four kinds of record (heaviest weight, most reps, best estimated one-rep max, most volume); save exercises as a superset; allow up to 20 sets.
• Open point: Ryan has not approved this. Which four record kinds, and how supersets show, need his yes.
Testing
• Every function tested 10 times: warm-up flag on and off; each record kind; making and breaking a superset; adding sets up to 20.
• Edge cases: a 21st set; a warm-up that would have been a record; a superset with one exercise.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Warm-up: warm-up sets never count toward records.
• Records: each kind updates only when beaten.
• Supersets: saved and shown together.
Acceptance
• ☐ Do Ryan's records ignore warm-ups and show the four kinds?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-295.4 has passed and Ryan has said yes in GYM-295.5.
Skill tasks
• ☐ GYM-295.1 Build (after Ryan approves #915).
• ☐ GYM-295.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-295.3 Research: how other apps handle warm-ups, records and supersets; write up what to change.
• ☐ GYM-295.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-295.5 Ryan verifies on his phone and says yes or what to change.

GYM-296 Numbers you can trust: decimal comma, odd-jump check, time zones, workout length

Layer: 3 (training)
Skills: skill:expo-app, skill:backend, skill:qa
Storyboard step: 5 Workout
Build

• Asked for by Ryan on 2026-12-11 (chat): filed with the openGym ideas waiting for approval, issue #917.
• How to build it: accept 22,5 as well as 22.5; ask "Is that right?" when a weight jumps oddly from last time; keep workout dates right across time zones; record how long each workout took.
• Open point: Ryan has not approved this. What counts as an odd jump is not decided.
Testing
• Every function tested 10 times: typing 22,5 and 22.5; an odd jump (for example 20 to 200); logging in one time zone and viewing in another; workout length after Finish.
• Edge cases: letters in weight; "22,,5"; a workout over midnight; a workout left open for a day.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Decimal comma: 22,5 is saved as 22.5.
• Odd jump: the question appears and Cancel keeps the old number.
• Dates and length: right in every time zone, and the length is saved.
Acceptance
• ☐ Are Ryan's numbers and dates always right, even with a typo?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-296.4 has passed and Ryan has said yes in GYM-296.5.
Skill tasks
• ☐ GYM-296.1 Build (after Ryan approves #917).
• ☐ GYM-296.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-296.3 Research: common logging mistakes users report in other apps; write up what to change.
• ☐ GYM-296.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-296.5 Ryan verifies on his phone and says yes or what to change.

GYM-297 Export and import of your history

Layer: 4 (profile)
Skills: skill:expo-app, skill:backend, skill:qa
Storyboard step: 9 Profile (and Future and decisions)
Build

• Asked for by Ryan on 2026-12-11 (chat): keep the ticket but do not build it now (issue #914).
• How to build it, later: a spreadsheet (CSV) of every set the person has logged, and bringing history in from Strong, Hevy and FitNotes exports.
• Open point: Later. Do not start GYM-297.1 until Ryan says to.
Testing
• Every function tested 10 times: export; open the file in a spreadsheet; import a Strong, a Hevy and a FitNotes file.
• Edge cases: no history; a very large history; a file from another app in the wrong format; importing the same file twice.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Export: every set is in the file once.
• Import: each app's file brings in its workouts without duplicates.
Acceptance
• ☐ Can Ryan get all his sets out, and bring in history from another app?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-297.4 has passed and Ryan has said yes in GYM-297.5.
Skill tasks
• ☐ GYM-297.1 Build (later, when Ryan says to).
• ☐ GYM-297.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-297.3 Research: the export formats of Strong, Hevy and FitNotes; write up what to change.
• ☐ GYM-297.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-297.5 Ryan verifies on his phone and says yes or what to change.

GYM-298 Save workouts and weigh-ins to Apple Health and Health Connect, plus a this-week widget

Layer: 4 (profile)
Skills: skill:expo-app, skill:qa
Storyboard step: 9 Profile
Build

• Asked for by Ryan on 2026-12-11 (chat): "Approved saving workouts and weigh-ins to Apple Health and Health Connect, off by default, plus a home-screen widget for this week" (docs/decisions.md, #930).
• How to build it: a switch on Profile, off by default; when on, finished workouts and body weight entries are saved to Apple Health on iPhone or Health Connect on Android; a home-screen widget shows this week's workouts.
• Open point: none for the scope. The widget's look goes to Jane in the mockups first.
Testing
• Every function tested 10 times: turn the switch on and grant permission; finish a workout and see it in Apple Health or Health Connect; log a weigh-in; turn the switch off; the widget updates.
• Edge cases: permission denied; the switch on with no workouts; the web, which has neither (the switch is hidden there).
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Off by default: nothing is saved until the switch is on.
• Saving: each finished workout and weigh-in appears once.
• Widget: shows this week's workouts.
Acceptance
• ☐ Do Ryan's workouts show up in Apple Health when he turns it on?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-298.4 has passed and Ryan has said yes in GYM-298.5.
Skill tasks
• ☐ GYM-298.1 Build.
• ☐ GYM-298.2 Test: every function 10 times on a real iPhone and Android phone; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-298.3 Research: Apple Health and Health Connect rules for workout and weight data, and how other apps word the permission; write up what to change.
• ☐ GYM-298.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-298.5 Ryan verifies on his phone and says yes or what to change.

GYM-299 Show Push, Pull, Legs tags on workouts, off by default

Layer: 3 (training)
Skills: skill:expo-app, skill:qa
Storyboard step: 11 Workout settings
Build

• Asked for by Ryan on 2026-12-11 (chat): "Push, Pull, Legs tags as an off-by-default Settings option, not in workout names" (docs/decisions.md, #933). Built on main (docs/changes/GYM-933.md).
• How to build it: a Show Push, Pull, Legs tags switch in Workout settings, off by default; when on, saved and ready-made workouts show a Push, Pull or Legs tag. Workout names still describe the muscles.
• Open point: none. GYM-299.5 is Ryan's check of the result.
Testing
• Every function tested 10 times: the switch on and off; tags on saved and ready-made workouts; the setting is remembered.
• Edge cases: a workout that is a mix of push and pull; a workout with no exercises.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Off by default: no tags until the switch is on.
• Tags: each workout gets the right tag.
Acceptance
• ☐ Do the tags show only when Ryan turns them on?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-299.4 has passed and Ryan has said yes in GYM-299.5.
Skill tasks
• ☑︎ GYM-299.1 Build: on main as GYM-933.
• ☐ GYM-299.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-299.3 Research: how other apps label push, pull and legs days; write up what to change.
• ☐ GYM-299.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-299.5 Ryan verifies on his phone and says yes or what to change.

GYM-300 Starting sets and reps from what users actually do

Layer: 5 (later)
Skills: skill:backend, skill:gym-domain, skill:qa
Storyboard step: Future and decisions
Build

• Asked for by Ryan on 2026-12-11 (chat): "later, defaults from real averages" (docs/decisions.md, #932), once there are enough users.
• How to build it, later: a scheduled job averages the logged sets, reps and rest for each exercise and uses them as the starting numbers instead of the fixed ones.
• Open point: Later. How many users or logged sets are enough is not decided. Do not start GYM-300.1 until Ryan says to.
Testing
• Every function tested 10 times: the job's averages for a sample exercise; the new starting numbers on that exercise; an exercise with too little data keeps the fixed numbers.
• Edge cases: one user with an odd number skewing the average; an exercise nobody has done.
• Formatting checked 10 times at phone, tablet and desktop.
Function review
• Job: averages match the logged data.
• Fallback: exercises with too little data keep the fixed starting numbers.
Acceptance
• ☐ Do starting numbers come from real users once there are enough of them?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-300.4 has passed and Ryan has said yes in GYM-300.5.
Skill tasks
• ☐ GYM-300.1 Build (later, when Ryan says to).
• ☐ GYM-300.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-300.3 Research: how much data is needed for a fair average, and ACSM guidance as the floor; write up what to change.
• ☐ GYM-300.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-300.5 Ryan verifies on his phone and says yes or what to change.
