# Decisions log: what Ryan has said he wants

Steve (the project manager) checks every change against this file. Newest entry wins. Add entries only from Ryan's own words, with the date and where it came from.

## Earlier decisions (exercise animation library, before 2026-11-29)
- A scalable library of custom, truly 3D exercise animations across the whole exercise catalog, able to live inside a 3D model.
- A realistic, human-like figure with real muscle definition and body type, not cartoonish or a faceless mannequin; no shirts, so the muscles show; muscles highlighted per body group so you can see which ones fire.
- Chose the light-gray "Studio clay" character (option 9 of 10 athlete designs); male only for now, male/female switch later.
- Work through roughly 1,600+ GymVisual exercises as a to-do list for building original animations (no GymVisual membership; animations are our own). The library reached 2,871 exercises in November 2026.
- Separate exercises when movements differ (e.g. straight-arm reach back rotation stretch vs hand-behind-head quadruped thoracic rotation).
- A daily scheduled review ("Gym app daily review") of the exercise models: correct naming, correct movement, correct muscles firing, with fix prompts I can paste into chat.
- Batches must be much faster than batch 8 (about 20 hours): use the full set of 20 parallel helpers end to end, including packaging and video rendering.
- Render videos on my own PC (more horsepower and GPUs), not the sandbox; split CI into parallel jobs.
- Keep skills.md and memory.md in the repo with lessons from building the library, plus a 20+ agent playbook, a rollback tag, a status file and a new-chat starter prompt.
- Next step after the library: a front end to display and test every exercise, using the first "Exercise page" layout with the Studio clay character.

## 2026-11-29 (planning session, voice and chat)
- Front end: after sign-in, a ☰ (hamburger) menu at the top to navigate anywhere; below it, muscle group tiles; tapping a group lists its exercises with small animated previews; tapping one opens the Exercise page layout.
- The player uses the Studio clay character (male only for now; male/female switch later).
- In the player, pick sets and reps, log the exercise to the profile, then go on to the next one; flow from one exercise to the next easily.
- (Earlier, now replaced by the evening decision below) Workout style routine (push-pull, pyramid 10-8-6-4-2, reverse pyramid 2-4-6-8-10) chosen in profile settings and asked as "What is your workout style routine?".
- Home is an endless scroll: muscle groups, then recent workouts, then a small stats section, all clickable.
- Stats: weight per set, reps, where I left off, and a graph of the previous session.
- Profile: first and last name, login email, custom profile picture, height, body weight tracked over time, and a progress photo tracker.
- Muscle groups are generic everyday body areas, not scientific.
- A search bar at the top of Home that searches muscle groups and exercises.
- Star favorite workouts and muscle groups; starred ones show at the top.
- Comment form at the bottom of each exercise; comments are open and visible to other users.
- Comments are never hidden; reports notify me, and I can reply to users about how we adapted the app.
- Suggestion box on every workout for "this isn't correct" feedback; AI researches it and gives me a daily report with how to fix each one.
- Database: Postgres (Supabase), not NoSQL.
- Exercises are pulled from my server; keep the app small; users can pre-download workouts for gyms with no reception.
- AI coach I can talk to for workout, set and rep suggestions.
- Friends: add users and friends, see friends' stats only if they opt in; competitions.
- Facebook as an optional login; Facebook friends as suggestions; phone contacts as another way to find and share.
- Permission and sharing screens must be very clear and concise.
- Bottom tab bar on every page: Home, Social, Workout, Exercises (back to the exercises for the group I'm working on).
- Works on Chrome and Edge on Windows and Mac, all iPhones and Android phones, and larger tablets; responsive.
- Build in layers, most important first; tickets importable into GitHub issues; the issue tracker comes first.
- Research other apps and bring back suggestions; nothing added without my approval.
- Design and mock up every page and storyboard it before building; I want to move things around first.
- Tickets must be very granular and specific, grouped by skill; each agent focuses on one skill set, then moves on; set up the skills first.
- Share workouts, routines and rep sets.
- Users can upload a YouTube video or a video of themselves doing the exercise.
- Future: 360° walkaround video of a new exercise; AI turns it into a new exercise if it's not in the library.
- Every edit comes with screenshots and/or video, a visual diff, and a document describing it.
- An extra, independent validation layer tests everything before I see it, plus a daily walkthrough of every button, video, link, doc, the chat, the forum (comments) and all selections.
- Steve, the project manager, checks every push against what I've said; if I haven't said it, he asks me (push notification), I approve, and he tells the builder.
- Colours: black, orange and white. White lettering, black as the main background, bright orange behind the lettering (chosen over a deeper orange).
- Keep a CLAUDE.md / guardrail file in the repo summarising my goals, so a new chat knows what I'm trying to achieve.
- Run the tickets through Claude's Dispatch feature (from my phone, on my desktop).
- Write it all up in the repo README so we understand what we're looking for.
- Start order: update all Claude plugins first, then GitHub issues, then update the tickets, then review and approve the flow (storyboard) and mockups, then start building.


## 2026-11-29 (evening, voice, from the gym's point of view)
- The core loop at the gym: see the body groups, tap one, scroll its exercises, pick one, and land on that exercise's page.
- The player screen is called **Exercise**: it opens the exercise I selected (the "RepRig" player name is dropped).
- On the exercise page, below the workout: the forum (open comments), then suggestions, then the stats.
- A separate stats page for each exercise with weekly, monthly, quarterly and yearly stats.
- Entering weight and reps must be easy, and the app remembers my previous weights.
- Skills wanted: a good UI skill, a Postgres skill, exercise science (physical therapist / kinesiologist) knowledge, project management, validation of apps and logins, and web crawling and research (see docs/skills-shortlist.md).
- Use OAuth as a login option, and offer two-factor authentication.
- Every user has a profile name followed by a #tag number (e.g. TheBigOso#7777), so two people can share a name; the name and number together are unique, and users can pick their own number.
- A world ranking leaderboard, for users who want it (opt-in).
- Approved the round 2 skills list (docs/skills-shortlist.md): official Supabase, Expo, Vercel, Anthropic, Microsoft Playwright, Maestro, GitHub, Firecrawl, Exa and Sentry tools first; community skills only after review; our own exercise-science skill grounded in open data and ACSM guidelines, reviewed by a kinesiologist or physical therapist; no non-commercial skill packs.
- Leaderboard columns: total weight moved (weight × reps × sets, e.g. 100 lb × 10 × 5 = 5,000 lb) and strength relative to body weight (lift ÷ body weight), so a 109 lb lifter squatting 300 lb ranks above a 350 lb lifter squatting 300 lb.
- An overall weight score for 30 days, 90 days, 180 days, 270 days, 1 year, 2 years, 5 years and all time, in both the leaderboards and personal stats.
- The main leaderboard shows the last 90 days by default.
- Compare the stats other apps show and use them as a reference for ours.
- Each kind of work has its own named specialist who does only that job (e.g. a note taker only takes notes); easy-to-spell common names, referred to as title / name.
- No cheating on leaderboards: a lift more than 20 lb above someone's previous best is held for review before it counts.
- The overall weight score and the strength ratio appear in all the statistics as well as the leaderboards.
- Add cardio exercises (running a mile and a quarter mile, StairMaster, bike, stationary bike and the like), built at the end.
- Web design gets its own named specialist (Designer / Jane), separate from the person who builds the screens.
- The Exercise page keeps the step-by-step description of what you do in each step (loved it).
- Show scientific documentation (kinesiology and physical therapy studies) on why each exercise is beneficial.
- Add stretching, with all the different stretches.
- Each specialist has an L1 (base model), an L2 (one model up, high effort) and an L3 (Fable or Mythos) for design, groundwork and checking tickets; L3 works with Steve so every worker has tickets and no one sits idle. (Mythos isn't publicly available, so L3 uses Fable.)
- Stretching comes later (moved to the end, before cardio).
- A daily meetup where the specialists talk to each other, come up with storyboard ideas, and research other apps, the web and forums, going deeper every day.
- OAuth covers Apple, Facebook and Google sign-in.
- The team (each referred to as Title / Name): Project Manager / Steve, Note Taker / Nancy, Designer / Jane, Database / Dave, App Screens / Amy, Sign-in and Security / Sam, Builds and Releases / Mike, 3D Animation / Tom, Exercise Expert / Kate, Offline and Sync / Ben, Phone Features / Lisa, Charts and Stats / Emma, AI Coach / Max, Tester / Jill, Validator / Rachel, Researcher / Rob.


## 2026-11-29 (night, voice and chat)
- Don't ask the workout routine question at sign-in. Goal and style belong in **Workout settings** in my profile (also in the ☰ menu), because my focus changes week to week.
- Goal question: "What are you looking for?" with Strength, Endurance, HIIT (high-intensity interval training), One-rep max, Muscle size.
- Style options: push-pull-legs, upper/lower, full body, bro split, pyramid 10-8-6-4-2, reverse pyramid, 5x5, straight sets, drop sets, supersets.
- A quick **This week's focus** switch at the top of the Workout tab.
- Every mockup screen at phone (390 px), tablet (1024 px) and desktop (1440 px) sizes, done before I review the flow and mockups. Proof screenshots must show all three sizes.
- This all goes in a ticket (GYM-38), done before my review (GYM-32).

## Parked (decide later)
- Signing in with GitHub, ChatGPT or Claude so the AI builds stats and I don't have to store the data.
- Supporting phones older than iOS 16 / Android 8.

## 2026-11-29 (night, push)
- Ryan approved the GYM-38 update for pushing to TheBigOso/gym.
- The repo already has a README.md for the animation library, so it stays. The project report goes in as `docs/project-report.md`, and CLAUDE.md links to it.

## 2026-11-30 (voice, after reviewing the reworked mockups)
- Home, Social, Workout and Exercises float while I scroll, so I can always click them. They stay fixed in place on every screen at phone, tablet and desktop sizes (GYM-02).
- The reworked mockups (new design system, real exercise stills, tablet and desktop layouts) look great. (no ticket needed: approval of the mockups)
- On the leaderboard, I can pick a workout (an exercise) and compare on it against my friends and the world (GYM-21).
- Leaderboard weight classes: someone who is 300 lb should see their friends and also how they rank against everyone in the world who is 300 lb. Classes are divided like wrestling, every 10 lb, in a drop-down from 100 to 500 lb (the class name is the top weight). I can switch "my class" off to see everyone. (GYM-21)
- Leaderboard order: Friends / World, then All exercises / pick an exercise, then the time range, then the ranking, then the weight class below it, out of the way but still visible. (GYM-21)
- Time ranges now start at 1 day and 7 days: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time (275 replaces 270), shown as a slider I slide back and forth. (GYM-21)
- Sets and reps: I want to add weight without typing. Chose Option A: tap a set to open it, with big plus and minus buttons next to the weight and the reps; weight steps by 5 lb and reps by 1 (GYM-08).
- The leaderboard's "Pick an exercise" picker (search, body-area chips, starred, recent, then the whole library) looks great (GYM-21).
- Weight class: I may want to select weight classes close to mine, so more than one can be picked. In the drop-down I can star the classes I want to show up. When it's open there is a Clear weight class button. (This replaces the "only my weight class" switch.) (GYM-21)
- The layout is fantastic. One add: a place on the Exercise page, down near the bottom of the scroll, for YouTube videos of how the exercise is performed. One or several videos can be linked, and they play in the app (GYM-40).
- Below the videos: scholarly journals and links to websites that talk about that exercise and why it is beneficial (GYM-39).
- Two tickets: look up every exercise in scholarly studies and websites that show its benefits (GYM-39), and look up every exercise on YouTube to find every video we could match to it (GYM-40).
- The flow is confusing in places: it is not clear how to get from one section to the next and back, and there are not enough buttons to bring me back. Five reviewers (coder, a gym guy who doesn't know the app, a doctor, a therapist, an app builder) went through it; results are in docs/reviews/2026-11-30-flow-review.md. (GYM-48)
- Future ticket, not now: a recurring walkthrough with different perspectives, possibly different bots or agents, comparing other apps. Daily at first, then weekly, then monthly once things are worked out (GYM-41).
- Money: I want this to be almost a free app. Free: create your workout, see how many reps, look through every muscle group. Paywall: statistics, leaderboards and the advanced features (GYM-42).
- Ads, two kinds: a video ad, and small banner ads you see while scrolling. The video ad shows when a free user is about to start a workout: they can't pick their workout until they watch it, once a day (GYM-42).
- Exercise page: at the bottom, a Similar exercises section, and above it Easier and harder versions of the exercise (GYM-07).
- Exercises tab: it now opens all nine muscle group tiles first, with search; the Chest list is one level down with a back button to Exercises. Two reviewers asked for this and I agreed. This replaces opening the last group worked on (GYM-02).
- Leaderboard privacy: by default only I see my own row. If I want to share to the whole world I turn that on. A separate switch covers the weight ratio: I can share how much I lifted without showing the ratio, and it shows as a dash (GYM-21).
- Group for the day: on the Exercises tab I pick the muscle group I am training today, or two together like chest and back, bis and tris, or legs and glutes. The exercises stay tailored to that pick just for that day. The next day I have to select again, and I can unselect it any time (GYM-02, GYM-06).
- Weight class on leaderboards gets its own separate switch, off by default, because showing my class reveals my weight to within 10 lb. With it off I only show in the everyone ranking. The switch sits under the leaderboard and in Profile (GYM-21).
- Working muscles on the Exercise page gets a Change button that brings me back to where I pick today's muscle groups (GYM-07).
- In the exercise list, my starred exercises are my favorites and go at the top. The exercises I selected for today show a thin orange banner around them saying they are picked for today, and they also show on the Exercise page where I put in my reps and weight (GYM-06, GYM-07).
- On the Exercise page I can go back and select more exercises. If I change the workout or add something, I should not lose what I picked for today (GYM-06, GYM-07).
- The AI coach someone can talk to should be a button at the bottom, so it is now a fifth button in the bottom bar (GYM-02).
- Because this is ongoing development, I need a place just for me for the meantime: a developer panel where I can talk to Claude or add tickets. It needs to be hidden, under the hamburger menu, and only my account sees it (GYM-43).
- The developer panel should be a developer status and not just me, because I may have my friends use this and they may want to give suggestions (GYM-43).
- AI coach: I should be able to give it a video and it should be able to analyze it. It also gets a microphone so I can talk to it (GYM-19).
- Flow fixes I chose after the five-reviewer walkthrough, all three: a workout strip with Finish and a summary, a Resume bar on every screen, and smarter labelled back buttons with jump chips (GYM-48).
- I need a summary of everything I talked about today, tickets for it, and those tickets need follow-up validation making sure everything is working correctly. Summary: docs/summaries/2026-11-30.md. Tickets GYM-44 to GYM-49; every ticket ends with a validation task.
- People like being able to pose and post a picture. It should be private unless they want to post. An area where the person takes a picture of themselves and it compares it to the previous picture and shows where they have gained muscle or toned up (GYM-12).
- An idea, not done yet and way farther down the line: allow people to add their Claude, ChatGPT or Grok account, and the pictures and videos would be housed there with a prompt. I don't know how that will work yet. Ticket it and reference it back to the video storage decision (GYM-50).
- After logging in I should be able to select multiple muscle groups, and then I should have a button that says something like Next to select workouts. This replaces the limit of one or two groups (GYM-44).
- The next page (picking exercises) should have the same functionality as picking muscle groups. There might be a small phone or a long list, and both should show the button at the bottom but above the home buttons. Once I have selected something it should appear, to show me I did something. Selecting the workouts gets a button that says Let's go to the workout (GYM-44).
- If I select an exercise it should hold what I selected and allow me to go to different muscle groups (GYM-44).
- What I selected should go to the next slide or page where I can enter the number of reps (GYM-44).

## 2026-12-01 (walking through the mockups)
- When I click on a star it should favorite it and put it at the top (GYM-44).
- The scroll bars should not be on the Today's workout screen, and the buttons should not be cut off (GYM-44).
- The muscle group and equipment choices are better as a pop-up or drop-down, because there may be more of them and they could grow too big to fit on the page. Went with drop-downs (GYM-44).
- Setting sets, reps and weight was a little hard and the arrows were too small. Now I tap a number and it expands with a big minus and plus (GYM-44, GYM-08).
- At the bottom of the muscle group screen, show the last 10 workout plans we put together. Picking one brings that same plan up on Today's workout, already selected and displayed, so I can review it, edit it and confirm (GYM-44).
- Make the things we improved today into a ticket and add it to the ticket list: GYM-51.
- On Your workout I do not need an OK button. I should just be able to select the next exercise, and the confirmation button is Start workout (GYM-51).
- I can name the workout if I want. If I leave the name blank it shows as the workout groups and the date (GYM-51).
- Only one exercise's plus and minus should be open at a time, to reduce the expansion. When I select another exercise, the plus and minus go away on the first, the sets, reps and weight I set stay, and the plus and minus show on the one I selected (GYM-51).
- After pressing Let's go to the workout, the back button should not bring me all the way back. It should bring me to the pick screen, because I want to add more, and it should show what I have already selected. I can change the muscle group and equipment and my picks stay (GYM-51).
- On Your workout, selecting an exercise's tile should bring me to that exercise with the minus and plus displayed, without having to press the sets, reps or weight button first (GYM-51).
- On the Exercise page the video needs to work: I press play and it puts me in the demo where the guy is moving on repeat, and I can move it 360 (GYM-52).
- The type of day needs to be removed from the Exercise page. Push day goes; just the number of exercises (GYM-52).
- When I press Fill on the phone I should not have a white bar (GYM-52).
- Instead of Previous and Skip, use Previous and Next, and it goes in a circle: at the beginning I can press Previous and go to the back. Keep Finish; pressing Finish goes to the overall workout and stats (GYM-52).
- When I press Next or Previous it should change workouts (GYM-52).
- We should start downloading the 3D assets onto the phone once they have favorited them or picked them for the workout, but it should not slow the whole process down (GYM-53).
- Make 4 example 3D renderings for a test, and just load those for now no matter what is selected (GYM-52).
- We need another ticket to bring in all the 3D models (GYM-54).
- Very important: everything we have said goes into tickets, all the changes (GYM-51 to GYM-54).
- On the Workout done screen I need a button to go back to the previous screen and continue with the workout (GYM-52).
- Sets and reps are tailored to the workouts. I should be able to switch between workouts and the reps and sets change. Make a ticket for this (GYM-55).
- On the Exercise page, when I select a set it should expand with the plus and minus. I should be able to go back, select a set and change things, and the expansion should not happen until I press on one of the boxes (GYM-55).
- Find two videos for each of the 4 model exercises loaded. I would love them to be from different people on YouTube (GYM-56).
- Have YouTube baked in with their thumbnail photos (GYM-56).
- The YouTube thumbnails and showing the correct videos needs to work, be documented, and be in a ticket (GYM-56).
- Review what we talked about the last two days and make sure I have not missed any tickets. That should be a part of our building once we start, because right now we are just in the mockup phase (GYM-59).
- We need to build the cited references. We need cited references for the four exercises we have preloaded for the demo (GYM-58).
- Put how to do the exercise right below the tiles where I select the exercise, with sets and reps, and make it collapsed: I press the button and it expands. Make a ticket for that too (GYM-57).
- The comments should be at the very, very, very bottom (GYM-60).
- The why it works should be filled in with different studies and different articles for each exercise that is preloaded for the demo, and it should be moved up right under the sets and reps (GYM-58, GYM-60).
- Below that should be your stats, below that harder and easier versions, and similar exercises below that (GYM-60).
- Make sure the easier and harder versions work and can be selected, and the similar exercises work and can be selected (GYM-62).
- Make sure the stats are live and working correctly. When I do a current workout it shows me the progress of where I am compared to the rest of the weeks I have been doing it (GYM-61).
- Stats are shown with the slider like we talked about: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time. The stats change depending on the exercise I pick, because right now it is exercise focused. These stats are also displayed once I complete the workout (GYM-61).
- Make sure the comments are working and I can add a comment (GYM-63).
- Make tickets for each and every item I just talked about, and list the tickets (GYM-57 to GYM-63).
- A physical therapist recommended https://acsm.org/ (the American College of Sports Medicine) as a really good website, and we should use it as references if we can. Use it as a skill, make sure it is in the Claude notes, and put in a ticket to review it later, way further in the project (GYM-64; skill: .claude/skills/acsm-references).

## 2026-12-02
- When I get to the stats page I should see the overall workout, the total workout, and then also the exercises that I chose (GYM-65).
- I do not like the scroller of exercises on the stats page. Make it a drop-down that lets me select the total workout, and it should be shown for that day (GYM-65).
- The time range should be the slider, kept congruent everywhere: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 3 years, 4 years, 5 years (GYM-65, GYM-21, GYM-61).
- It looks like there are two home pages on the mockup. The second one can be removed (no ticket needed: mockup board removed).
- On the My profile page I cannot edit the profile name or the tag number, or the private details: first name, last name, email address, phone number. I cannot edit my body weight (GYM-66).
- Progress photos I cannot edit (GYM-66).
- Under What friends can see I cannot choose anything, and Preview what friends see does nothing (GYM-66).
- Two-factor sign-in: I do not think we need to set that up quite yet. Sign out should work (GYM-66).
- My suggestions is cut off (GYM-66).
- Make all of these a ticket, and the ticket needs to say we review the function (GYM-66).
- For the tag number, make sure it is unique. It can be #1, #12, #777 or #7777. The most it can be is 9999 (GYM-66).
- I do not know how to get to the leaderboards from the flow we have been using. Put it on a button at the bottom so people can get there: replace Exercises with Leaderboard (GYM-67).
- On the leaderboard, the Compare on buttons need to work, Pick an exercise should work, the time range should work, and the ranks should work (GYM-68).
- Changing the weight class should also work, and I can clear my weight class (GYM-68).
- The screen list: 1 should be sign in, 2 should be home, 3 should be pick exercise, 4 should be workout, not 5-7 exercise page, 5 should be the stats of that workout, 6 should be the leaderboard page (GYM-69).
- 8 is profile, 9 should be the AI agent, 10 should be settings. I did not name 7, so Social sits there until I say otherwise (GYM-69).
- Under my muscle groups and my equipment there should be a button that says pick the exercise or search the exercise, you choose the better name. It should pull up what was Pick an exercise with the search bar, and I should see the exercises on a long list (GYM-70).
- I don't think we need to delete the Pick an exercise screen right now. We need to incorporate it into our stream (GYM-70).
- Download for offline should be below the ad (GYM-70).
- On Search all exercises, the muscle groups that I selected on the previous page should all already be checked. You should also be able to check All. And this should be a drop-down because I can see it's getting cut off (GYM-70).
- 3a (Search all exercises) goes under 3, so the list goes 3, 3a, 4 (GYM-69).
- The weight class screen should be 6a, under Leaderboard, so it goes 6, 6a, 7. It should be working where I can select everything, and I need a way to press confirm (GYM-71).
- On the workout screen I want a big Finish workout right above the bottom buttons that always stays there, floating, always ready to be pressed, because I may finish the workout early and I want a way to finish it quickly (GYM-72).
- After pressing Done on Workout done, we should be brought to the leaderboard to review and compare. Just to be clear, it should go to the same leaderboard that we've built before (GYM-73).
- I love the button that says see how you compare, but I would like it floating just like we did with the finish (GYM-73).
- The free plan ad should go after you sign in, it should be displayed just once a day, and it can be removed if you pay (GYM-74).
- We also need to change the order of everything: the ad should be number two and home should be number three (GYM-69).
- If you click the Go Pro button, you should be sent to the Go Pro page where you can choose your subscription. It should be listed as 2a and go right underneath the ad (GYM-75).
- What's the difference between Stats for that workout and Workout done? They look the same. Let's keep number 6: merge Workout done into Stats, so Finish opens Stats with the note, share and the floating Done (GYM-76).
- After 11 should come the developer page. Everything should be working on the page, and each function should have a ticket to verify that the function works when we put it into production (GYM-77).
- When you get to the leaderboard page you shouldn't have a Resume button. It should say Finish and bring you back home, or ask AI for a critique to review your workout and set up your next workout for the next time (GYM-78).
- There should also be a back button in the upper left of the leaderboard (GYM-78).
- Let's call it AI coach, and let's make sure all these buttons on the AI coach page work (GYM-79).
- Let's make sure everything I've said has a ticket where we can check if the function works before putting it into production (GYM-80).
- 3a, 3b and 3c (the Workout tab, the muscle group page and Repeat a recent workout) should be removed. Delete them from the mockup (GYM-81).
- Approved after seeing the picture sheet: Consent is 8a, Progress photos is 9a, the Menu is 13, and the three Options boards are removed (GYM-81, GYM-69).
- For the free plan ad, make a quick 12 second countdown saying this would be an ad (GYM-82).
- Put a button there for now if I want to skip, just for testing. That button will have to be removed (GYM-82).
- When I press Change on the workout screen, it doesn't remember what I selected for the number of reps or what exercise I selected. Change is fine, but it should remember how many reps and what exercises I picked (GYM-83).
- The back button on the workout screen says Today. It should say Exercises (GYM-83).
- Legs and Glutes have no exercises in the mockup right now. That's fine for now, but they will when it goes live. Make sure that's a ticket (GYM-83).
- In Your stats we show pounds but not the number of reps. Do a bar graph for the pounds, like we have now, and the reps as a line graph on top of the bar graph (GYM-84).
- On the workout screen, remove the rest timer and the go up 5 lb next time note. Also remove Your last note and the rest time in the workout-in-progress bar (GYM-85).
- When I get to the home screen after the ad and click on a muscle group, the screen immediately changes and pushes me to another part of the app. It should just allow me to select. Fix that on all platforms: phone, tablet and computer (GYM-86).
- The walkthrough found buttons that do nothing when tapped. Make them all work (GYM-87).
- On the Workout screen, these set check buttons should be unchecked as you are first starting out (GYM-88).
- Create a settings gear in the right corner of Your workout to set the user's standard sets and reps. Also a setting that saves the sets, reps and weights used the previous time. If it is your first time you might want the standard to be 10 sets and 12 reps (GYM-89).
- Both options can be checked: a standard for an exercise you have never used before, but if there is data on what the sets were last time, use that (GYM-89).
- The sets and reps are not working correctly: I selected 10 sets and only see 5. If I select 10, I should have all 10 and it should not cut them out (GYM-89).
- It needs to remember the pounds I used the previous round per set, like 40, 45, 50, 50, 50. Another workout may be different, like 10, 15, 20, 25, 25, 25 (GYM-89).
- Both screens should have the same settings. Once you set the number of sets, you can go in and edit all the sets. On Your workout the sets should be shown expanded like the Workout screen, and collapse when I click on the next one so it does not take up the whole screen (GYM-90).
- Change the Muscle size button on Sets and reps to the gear we created on the previous screen, so it goes into the same settings (GYM-90).
- When you press add or remove a set nothing happens (GYM-91).
- If I accidentally remove a set it removes my previous lift (GYM-91).
- If we are logging back into the app and a workout is in progress, Home needs a button that says Stop workout, and it should then show the Start workout button. The muscle groups should already be selected because I already selected them with the current workout (GYM-92).
- We do not need the Resume at the bottom of Home: the Resume at the top and Stop workout are all we need. We need it on the following pages because we are still in the middle of the workout (GYM-92).
- If we press Next: pick your exercises during a workout, it should pop up asking: do you want to resume your workout or stop your workout (GYM-92).
- For testing, the sign-in screen has a button to sign in as a new session or use the current session. A new session removes the user from the current workout, and the current session brings the user into the current workout (GYM-93).
- If a user leaves the old session on from the previous workout without completing it, he still sees the selection and needs to finish the workout before starting a new one (GYM-93).
- Real users do not get the new session button: they close the last workout and that gives a new one. The two buttons are test only. No separate button for a workout left from days ago, the app just remembers the current session (GYM-93).

## 2026-12-04 (voice, going through the open questions)
- We are just going to keep Home. Home is perfect how it is: the weekly focus stays as the tag on Home, no weekly row of days (GYM-81).
- Repeat a recent workout: leave it out (GYM-81).
- Saved workouts in the menu and Save as a workout on Stats lead inside Pick exercises (GYM-81).
- Today we work through the foundation: set it, draw it out, connect all the dots, look at each and every ticket and make sure all the tickets are there. Once we have all the tickets, draw up a wire diagram of how everything flows (GYM-100).

## 2026-12-03 (voice, driving home; written up on 2026-12-04 from notes, not word for word)
- The mockup is good enough. Start building the app foundation instead of perfecting the mockup, so nothing is built and tested twice (GYM-100).
- First a flowchart of how everything fits together, with a ticket for every button (GYM-100).
- Stack: Rust for backend services, React Native with Expo for the app, TypeScript for the app and edge functions, Postgres on Supabase for data. Standard responsive layouts (GYM-100).
- Every ticket says what I said, how to build it with code, and its testing. Every function is tested 10 times, and formatting is checked 10 times at phone, tablet and desktop, before the flowchart and foundation (GYM-100).
- Free and Pro: Stay on Free keeps ads and the paywall. Free gets muscle groups, sets, reps, weight, every 3D model and adding workouts. Pro gets stats, leaderboards, progress photo compare and the AI coach (GYM-94).

## 2026-12-04 (voice, the Pro plan)
- The Pro subscription: let's make it ten dollars. Chosen: 10 dollars a month, 100 dollars a year (GYM-94).
- Stats and leaderboards should be added to the Pro plan. Picture comparison and profile picture should also be added (GYM-94).
- Making a custom number extension for your username should be another part of the Pro plan (GYM-94).
- If they paid for the Pro plan and changed their ID and their username, it should just stay, even if they go back to the Free plan (GYM-94).
- Profile picture is Pro only and goes back to the default on Free; the old picture comes back when they pay for Pro again (GYM-94).
- Make it a ticket too, so we can follow up on all these things (GYM-94).

## 2026-12-04 (the ticket check and its gap tickets)
- After Finish workout, a Free user sees a short summary (sets done, Save as a workout, Done) with the stats charts and the Leaderboard as locked cards (GYM-94, GYM-98).
- Muscle groups: nine, as the mockup shows: Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Cardio, Stretching (GYM-96, GYM-99).
- Two-factor sign-in: later, not in the first build (GYM-97, GYM-99).
- Approved writing the six gap tickets from the ticket check: navigation, search everywhere, sign in, every unclear button screen by screen, the ticket clean-up, and the foundation (GYM-95, GYM-96, GYM-97, GYM-98, GYM-99, GYM-100).
- Where a ticket does not say what a control does, follow the newest ticket first and the mockup second; anything neither settles is a question for Ryan and is not guessed (GYM-98, docs/reviews/open-questions-2026-12-04.md).

## 2026-12-04 (voice while driving: the 14 decisions from the open questions)
- A brand new Free user picks a profile name, then goes to Home, with no ad on the very first sign-in (GYM-97, GYM-74).
- If a Free user taps Go Pro on the ad and leaves without paying, today's ad counts as shown (GYM-98, GYM-74).
- Start workout on Home begins with the exercises I last picked, and the plan on the card if I picked none (GYM-98, GYM-92).
- Start workout ignores the muscle group tiles selected on Home; Next uses them (GYM-98, GYM-86).
- The Last session card on Home is a locked card with Go Pro on the Free plan (GYM-98, GYM-94).
- Cardio and Stretching show Coming soon until their lists are built (GYM-98).
- Save as a workout saves and stays on Stats (GYM-98, GYM-81).
- Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published (GYM-98, GYM-21).
- A posted photo comparison shows friends the photos and the text (GYM-98, GYM-12).
- Posting one comparison and sharing the photo list are separate (GYM-98, GYM-12).
- Ask permission before the first photo comparison (GYM-98, GYM-12).
- Side by side photos are locked on the Free plan (GYM-98, GYM-94).
- A new exercise starts at the gear's standard sets and reps. The style picked in Settings is a label and is used by the AI coach (GYM-98, GYM-89).

## 2026-12-05 (voice: every answer to the open questions read back with pictures; these are the final answers, each with its ticket)
- Each answer became its own ticket, GYM-101 to GYM-198, with one GitHub issue per ticket and the check task and function review kept inside it (Ryan's choice).
- Password must be at least 12 characters with a letter, a number and a special character. Confirmed on 2026-12-05 as: "password 12+ characters with a letter (any case), a number and a symbol." So the letter can be a capital or a small letter, and "special character" means a symbol. (GYM-101)
- Yes, the person must confirm their email before using the app. (GYM-102)
- Show the "already has an account" message, and sign them in if the password is right. Added on 2026-12-05: "There's also a email that will be sent and notified to the person that someone is trying to sign in." Read back to him as: when Create account is tried with an email that already has an account and the password is wrong, the account owner gets an email saying someone tried to use their email. He agreed the warning email is for this case only ("No, I think that sounds right"). (GYM-103)
- Send the link, and create the account when the link is opened. (GYM-104)
- The link opens in the gymbro app. Confirmed on 2026-12-05 with a fallback: the link opens in the gymbro app when the app is installed, and if the app is not installed it opens in the browser (web version or app store). His words: "Yeah, that sounds good". (GYM-105)
- The link works for 1 hour. (GYM-106)
- Another link can be sent after 20 seconds. This replaces the 60 seconds recorded on 2026-12-04. On the read back of 2026-12-05 he said: "Maybe do 20 seconds." (GYM-107)
- One message for a wrong email or a wrong password. (GYM-108)
- No message when the person backs out of Apple, Google or Facebook sign in (other problems show a short plain message). (GYM-109)
- Add a Forgot password link. Confirmed on the read back of 2026-12-05, with two points recorded in the read back notes of 2026-12-05: the new password follows the Q1 password rule, and the link is added to the mockup and the wire diagram. (GYM-110)
- Confirmed by Ryan on 2026-12-05 at the read back with pictures. the read back notes of 2026-12-05 records: "Q11 confirmed: new Free user picks profile name, then Home, no ad on the very first sign in." This is the same answer as decisions.md (2026-12-04, voice while driving). The line stored under Q11 in open-questions.md is the challenges answer and does not belong to this question. (GYM-111)
- Confirmed by Ryan on 2026-12-05 at the read back with pictures. the read back notes of 2026-12-05 records: "Q12/Q13 confirmed: leave Go Pro without paying -> Home, today's ad counts as shown." (The voice note heard the last words wrongly; the meaning recorded is "counts as shown".) This is the same answer as decisions.md (2026-12-04). The line stored under Q12 in open-questions.md is the photo comparison answer and does not belong to this question. (GYM-112)
- Confirmed by Ryan on 2026-12-05 at the read back with pictures, together with Q12. the read back notes of 2026-12-05 records: "Q12/Q13 confirmed: leave Go Pro without paying -> Home, today's ad counts as shown." This is the same answer as decisions.md (2026-12-04). The line stored under Q13 in open-questions.md is the photo sharing answer and does not belong to this question. (GYM-113)
- Restore purchases link on the Go Pro page. (GYM-114)
- Manage subscription (cancel) button in the settings part of Profile. (GYM-115)
- A Pro user sees their plan and renewal date. (GYM-116)
- Pro stops at the end of the paid period, and the app tells the user when it is ending and how many days are left. (GYM-117)
- Confirmed and sharpened by Ryan on 2026-12-05 at the read back with pictures. the read back notes of 2026-12-05 records: "Q18 confirmed and sharpened: Start workout begins with exercises already picked today if the user came back to Home; if nothing picked, it starts the plan on the card." The earlier wording (decisions.md-12-04) said "the exercises I last picked". The final wording is "already picked today". The answer line under Q18 in open-questions.md is empty. (GYM-118)
- CHANGED by Ryan on 2026-12-05 at the read back with pictures. the read back notes of 2026-12-05 records: if muscle group tiles are selected and the user taps Start workout, the app asks first ("You selected Legs. Add exercises for it before you start?") with two buttons. Add exercises opens Pick exercises with those groups selected, the picks are added and nothing is lost. Start now starts with what they have. With no tiles selected, it just starts. His words: "you should be able to add something to that workout" and "Maybe it needs to be notified to the person." This replaces the 2026-12-04 answer (decisions.md), which said Start workout ignores the selected tiles. (GYM-119)
- A muscle group search result opens Pick exercises with that group selected. (GYM-120)
- Confirmed by Ryan on 2026-12-05 at the read back with pictures. the read back notes of 2026-12-05 records: "Q21 confirmed: Free user's Last session card on Home is locked with Go Pro, no numbers." This is the same answer as decisions.md (2026-12-04): "The Last session card on Home is a locked card with Go Pro on the Free plan." (GYM-121)
- The phone search box on Pick exercises works like the main search, with the same label. (GYM-122)
- Confirmed by Ryan on 2026-12-05 at the read back with pictures. the read back notes of 2026-12-05 records: "Q24 confirmed: Cardio and Stretching show Coming soon." This is the same answer as decisions.md (2026-12-04): "Cardio and Stretching show Coming soon until their lists are built." (GYM-123)
- Remove the Download for offline button (replaces his earlier request; also remove it from the mockup). (GYM-124)
- A saved workout replaces today's picks after asking. (GYM-125)
- After loading a saved workout the person lands on Your workout. (GYM-126)
- A saved workout has a Remove button that asks first. (GYM-127)
- An empty Saved workouts list shows how to save one. (GYM-128)
- Recent = every exercise done in the last 30 days, newest first. (GYM-129)
- A sheet covers the navigation until it is closed. (GYM-130)
- Confirmed on 2026-12-05, with one addition. Every row of Search all exercises has a star, in all three parts of the list (Starred, Recent, A to Z). The star makes the exercise a favorite and the rest of the row picks it. Addition: on the sketch he saw the star "is kind of covering" the name, so the star must never cover the exercise name. A long name is cut short with three dots or wraps. (GYM-131)
- The Leaderboard exercise picker is a search box and a list only. (GYM-132)
- Ask the coach starts the message with "About (exercise name): ". (GYM-133)
- All exercises opens Pick exercises on that exercise's muscle group. (GYM-134)
- Any user can add a YouTube link, shown after the app team approves it. (GYM-135)
- A reply notifies the person. (GYM-136)
- Reps up to 999 (three digits), weight up to 9,999 lb (four digits). On 2026-12-05, at the read back, he said: "reps should be 999. and weight should be 9999." This replaces the earlier answer of 3,000 lb and 100 reps. (GYM-137)
- Final answer, 2026-12-05. Weight, reps and the count of sets can each have a decimal, with one digit after the point, and it can only be typed in. Plus and minus change by whole numbers and never change the decimal digit (7.5 becomes 8.5 or 6.5). To change the decimal, or to go back to a whole number, the user types it or deletes it. Typing 4.5 sets shows 5 rows: rows 1 to 4 are full sets and row 5 is marked "half set". Stats count 4.5 sets. Only the last row can be a part set. His words: "you can only type in a decimal number and it should be only one decimal... when you press the up arrow or the down arrow, it should change by whole numbers... if you want to change the decimal number, you should have to type that in." On sets: "Can be counted as decimal, like 4.5 sets." On the row design: "Yeah, that sounds good". He also said "Make that a new ticket". This replaces the 2026-12-04 answer "sets are whole numbers". (GYM-138)
- Share still shares that one workout. (GYM-139)
- The note stays private. (GYM-140)
- Confirmed by Ryan on 2026-12-05 at the read back with pictures. the read back notes of 2026-12-05 records: "Q42 confirmed: Save as a workout saves and stays on Stats." This is the same answer as decisions.md (2026-12-04). It is the first option, whose full wording was: stay on Stats, show "Saved as [name]" and change the button to Saved. (GYM-141)
- Where you left off shows only while sets are unchecked. (GYM-142)
- Final answer, confirmed on 2026-12-05 with the wording fixed: a Favorites row shows "Not done in N days" when the exercise was not done in the last 7 days. Otherwise it shows the "Last: ..." line. (The 2026-12-04 record said "A set shows 'Not done' after 7 days"; the rule is about the exercise on the row, not a set.) (GYM-143)
- Stats from the menu opens on the last finished workout. (GYM-144)
- Done on the Free summary goes to the Leaderboard with its locked card. Confirmed on 2026-12-05 (spoken): "locked card". He was told this means a Free user ends every workout on a locked screen, and he kept the answer. (He first leaned to Home on 2026-12-04 and changed it to the Leaderboard.) (GYM-145)
- The Free summary also keeps Back to the workout. (GYM-146)
- No Report button on the Leaderboard in the first build. (GYM-147)
- Add an age group picker on the World ranking and ask year of birth in Profile. On 2026-12-05 (spoken) he named the groups: by decade ("Yeah, by decade."), with the top group at 100 and over ("Actually, 100 and over."). The ten groups are: under 20, 20 to 29, 30 to 39, 40 to 49, 50 to 59, 60 to 69, 70 to 79, 80 to 89, 90 to 99, 100 and over. This replaces his two earlier lists from the same day (top group "60 and over", then "80 and over"). (GYM-148)
- No video proof in the first build. (GYM-149)
- A Free user sees only the locked card on the Leaderboard, with no numbers. (GYM-150)
- Rows a person earned while Pro stay on the Leaderboard after they cancel, because they paid for Pro when they set them. Lifts done on Free do not show. When the person pays for Pro again, the lifts from their Free time now show up. Confirmed by voice on 2026-12-05, and the gap was filled in his words: "the free time now shows up". (His own third answer, not one of the two offered.) (GYM-151)
- A starred weight class does nothing on the Leaderboard; the star is only a saved marker on the weight class list. (GYM-152)
- Challenges are not in the first build. They wait until after the app is built and published. Confirmed by voice on 2026-12-05. New on 2026-12-05: in the first build the challenge card and the Create a challenge button are hidden completely, not shown as coming soon. His words: "This should be hidden completely". He did not pick the form or the one tap option. (GYM-153)
- Challenges are not in the first build. Confirmed by voice on 2026-12-05. In the first build the challenge card and the Create a challenge button are hidden completely ("This should be hidden completely", 2026-12-05). He did not pick what a challenge measures. (GYM-154)
- Challenges are not in the first build. Confirmed by voice on 2026-12-05. In the first build the challenge card and the Create a challenge button are hidden completely ("This should be hidden completely", 2026-12-05). He did not pick how a friend joins. (GYM-155)
- Challenges are not in the first build. Confirmed by voice on 2026-12-05. In the first build the challenge card and the Create a challenge button are hidden completely ("This should be hidden completely", 2026-12-05), for Free and Pro users alike. He did not say whether challenges are Free or Pro. (GYM-156)
- Everyone sees From Facebook, and it lets them connect their Facebook account. (GYM-157)
- Friend search, Friend requests and My friends live on the Social page: a search box at the top of the Find friends card, then the two lists below. (GYM-158)
- A friend request has Accept and Decline. (GYM-159)
- Add a "Show my QR code" button (he chose this over the recommendation), and put it in both places: in the Find friends card on Social, right under Copy an invite link, and on Profile next to the name and picture. His words on 2026-12-05 about the place: "Both places." His earlier words: "let's add that as a to do item. Make sure that's ticketed everywhere to test it and we got to find a good place to put it." It needs its own ticket and a test task. (GYM-160)
- Tapping a friend's name in Friends' activity opens their profile. (GYM-161)
- In a web browser (PC): friends and people already matched from phone contacts show the same as on the phone; From Google and From Facebook buttons work there; From your contacts stays and opens a short note saying phone contacts are read in the phone or tablet app, with Copy an invite link. (His own answer. He said people should be able to pull Facebook, Apple or Google friends lists from a PC.) Confirmed as recorded on 2026-12-05. What Google, Facebook and Apple allow must still be checked before the ticket is final. (GYM-162)
- The contacts consent screen uses the mockup wording with headings and the Profile line; the Facebook and Share screens get headings too. (GYM-163)
- A new Profile card called "Contacts" holds the contacts switch and "Delete my contact matches". (GYM-164)
- Height saves both ways. The Body section gets a Save button, and leaving the Height box or the page also saves it. Nothing is dropped. On 2026-12-05 he said: "both would be good. So you can press the save button or you can exit and it'll save it." This replaces the 2026-12-04 answer, which was a Save button only. (GYM-165)
- Height from 3 ft 0 to 8 ft 11 (91 to 272 cm). (GYM-166)
- Disconnect Facebook when it is the only sign in: the app asks for an email and password right there first, then disconnects. He stressed the email must be made before disconnecting. (GYM-167)
- Friends added from Facebook stay friends after disconnect. (GYM-168)
- A Free user's new name with their number is taken: the app gives them a new free number. (GYM-169)
- Keep the limit: name or number can change at most once every 30 days. (GYM-170)
- CHANGED on 2026-12-05 (read back with pictures). A posted comparison shows friends just the two photos. The What changed text stays private to the user. His words: "it should be just the photo, I think" and "What changed is really kind of individual to the user." This replaces the 2026-12-04 answer "the two photos and the What changed text" (decisions.md, which is now out of date). (GYM-171)
- "Posting one comparison and sharing the photo list are separate." (decisions.md-12-04). The same answer, "They are separate: posting shares only that one comparison.", is written in open-questions.md under Q13 by mistake. Confirmed by Ryan on 2026-12-05 when read back: posting one comparison and the Profile photo list switch are separate. (GYM-172)
- No pick-any-two photo compare in the first build. (GYM-173)
- A photo's date cannot be changed. (GYM-174)
- "Ask permission before the first photo comparison." (decisions.md-12-04). This matches the option "Only before the first comparison, when a photo is sent to be analysed". Confirmed by Ryan on 2026-12-05 when read back: "you have to ask". (GYM-175)
- "Side by side photos are locked on the Free plan." (decisions.md-12-04). This matches the option "No, Free sees only today's photo and the all photos list, and the side by side view is locked too". Confirmed by Ryan on 2026-12-05 when read back: the side by side view and What changed are locked on Free. (GYM-176)
- An accepted coach workout is offered at the top of the Saved workouts list inside Pick exercises; Home unchanged. (GYM-177)
- After Change it, the "Your next workout" card at the top updates to the new version. (GYM-178)
- Coach replies are text only in the first build. Confirmed by Ryan on 2026-12-05: "text only for right now". (GYM-179)
- Style is one pick; default is Full body. This stands as recorded after the 2026-12-05 read back. Linked change the same day (Q86): "maybe the style should set the numbers". A style with its own numbers (for example Pyramid 10-8-6-4-2) fills the gear's standard sets and reps. The four split styles (Push-pull-legs, Upper/lower, Full body, Bro split) have no numbers, so the standard stays as it is (10 sets of 12 reps to begin). (GYM-180)
- Changed back on 2026-12-05: "Let's match the height". Workout settings works like the height box on Profile (Q68): there is a Save button, and leaving with Back also saves the goal and style. Nothing is dropped. The "from now on" message shows whichever way the user leaves. This replaces the answer from that morning, "saved only when Save is pressed". The general rule is now a Save button plus save on leaving. (GYM-181)
- Save goes back to where the user came from (Home, Profile or the menu). (GYM-182)
- CHANGED on 2026-12-05 (read back with pictures). The style sets the standard numbers. A style with its own numbers (for example Pyramid 10/8/6/4/2) fills the gear's standard sets and reps. The four split styles (Push-pull-legs, Upper/lower, Full body, Bro split) have no numbers, so the standard stays (10 x 12 to begin). "Use what I did last time" still wins for an exercise done before. The gear can still be changed by hand. A small line at the bottom of the gear says "Change your style in Workout settings to change the standard reps." His words: "maybe the style should set the numbers", "a little message at the bottom saying change your style to change the standard reps", "yeah go with that". This replaces the 2026-12-04 answer "the gear always wins" (decisions.md, now out of date). (GYM-183)
- After Edit first, Claude's drafted description goes into the "What should happen?" box. (GYM-184)
- A developer who is not the owner sees the list of names with no Remove and no Give button. Confirmed by Ryan on 2026-12-05 (the read back notes of 2026-12-05: the 5 CHECK answers, Q88 among them, "were all confirmed as recorded"). (GYM-185)
- The "New" tag on the AI coach line goes away after the user opens the AI coach once. (GYM-186)
- A Pro user sees the same full line across the menu, the first line under the header, where a Free user sees Go Pro. For a Pro user it shows their plan (Pro) and opens the Go Pro page. Final words on 2026-12-05 (the later Q91 entry in the read back notes of 2026-12-05): "No, actually, it should be a full line. It would be more definitive and easier for the user to see." This replaces his answer a minute earlier, a small button in the upper right corner of the header. (GYM-187)
- FINAL (2026-12-05, changed twice in the walkthrough, the later entry wins): Go Pro is a full line across the menu, the first line under the header, not a corner button. His words: "No, actually, it should be a full line. It would be more definitive and easier for the user to see." For a Pro user that line shows their plan and opens the Go Pro page. This replaces his answer a minute earlier (a small button in "The upper right hand corner." of the menu header) and the older "Upper right" note recorded on 2026-12-04. (GYM-188)
- FINAL (2026-12-05, changed after seeing the picture): the Saved workouts line shows no number when nothing is saved. The count box appears once a workout is saved. His words, choosing the picture on the right: "Oh, I like the right." This replaces the earlier answer "shows the number 0". (GYM-189)
- Exercises is the first line of the phone and tablet menu, above Profile. (GYM-190)
- FINAL (2026-12-05, confirmed with a new part): the user can sort the Leaderboard by either column, weight moved or the ratio. It opens sorted by weight moved by default. Which sort it opens on is a setting in Settings. His words: "This should be a setting in the settings, but it should open as default on weight." (GYM-191)
- Finished workouts are saved only when the user taps Save as a workout. (GYM-192)
- The 100 exercise test covers the seven strength groups now; Cardio and Stretching when they are built. (GYM-193)
- One screen called Workout settings. (GYM-194)
- One goal only, shown as the focus tag on Home. Confirmed by Ryan on 2026-12-05 (the read back notes of 2026-12-05: the 5 CHECK answers, Q100 among them, "were all confirmed as recorded"). (GYM-195)
- One button called Add to today's workout. Confirmed by Ryan on 2026-12-05 in his words: "One button". (GYM-196)
- A number chosen on Pro stays with that person for good, even back on Free. A new person with the same name who wants that number is told the name and number is taken and must pick a different number. Goes on the Pro plan ticket GYM-94 with a test. (GYM-197)
- NEW on 2026-12-05 (he raised it while reading back the photo answers). A Free friend sees a Pro user's posted comparison, the two photos, the same as a Pro friend. Posting is the Pro feature. Seeing a friend's post is free. His words: "number one is the correct". (GYM-198)

## 2026-12-05 (afternoon, voice and taps: the open points in tickets GYM-101 to GYM-198; written from notes, not word for word)
- Mockup walk (all 26 changes confirmed) is recorded in tickets GYM-75, 94, 110, 119, 127, 158, 188 and 191 (commit 49dd569).
- Ryan chose no offline downloads in the first build (GYM-124). This ticket moves to a later build. Where this ticket says something different, GYM-124 wins. (GYM-53)
- The confirm your email link follows the sign-in link rules: it works for 1 hour, opens in the gymbro app when installed and in the browser when not, and a new one can be asked for after 20 seconds. (GYM-102)
- An account whose email is not confirmed within 7 days is removed, which frees the email for a real sign-up. (GYM-102)
- Sign in and Create account stay as they are, asked side by side: Sign in hides whether an email has an account; Create account says the email already has an account. The owner still gets the warning email. (GYM-103)
- After 5 wrong password tries in a row the person waits 1 minute, and each time it happens again the wait grows, up to 15 minutes. The account is never fully locked, so a stranger cannot lock the owner out. The screen says how long to wait and offers Forgot password. The same limit covers the password check on Create account. (GYM-103)
- Create account with an email that has an account waiting for confirmation sends the confirmation email again and says "Check your email to finish." No warning email goes to an address nobody has confirmed. (GYM-103)
- An account made with the emailed link has no password; it can get one through Forgot password (GYM-110). (GYM-104)
- The confirm your email link and the reset password link open the same way as the sign-in link: in the app when installed, in the browser when not. (GYM-105)
- The confirm your email link and the reset password link also work for 1 hour. (GYM-106)
- The same 20 second wait applies to the confirm your email link and the reset password link. (GYM-107)
- After 5 wrong tries in a row: a 1 minute wait, growing up to 15 minutes, never a full lock (see GYM-103). Create account keeps saying an email already has an account; Ryan kept both screens as they are. (GYM-108)
- The reset password link follows the sign-in link rules: 1 hour, opens in the app when installed, 20 second wait. (GYM-110)
- An account with no password (made with Apple, Google, Facebook or the emailed link) can set one through Forgot password. Its other ways to sign in keep working. (GYM-110)
- After saving the new password the person is signed in at once on that device, and every other device signed in to the account is signed out. (GYM-110)
- A brand new person's whole first day is ad free: no video ad and no banner ads, even if they sign in again later that day. Both start the next day. After that it is one video ad per day (GYM-74). (GYM-111)
- A Pro user's Go Pro page has a "Switch to Yearly" or "Switch to Monthly" button that opens the App Store, Google Play or web billing, where the change is made. The app never handles the money itself. (GYM-116)
- The "Pro ends on ... days left" line shows on the Go Pro page Pro view, next to Manage subscription on Profile, and on a card on Home. The Home card is its own ticket, GYM-199, and shows only in the last 14 days. The Go Pro page and Profile show the line the whole time. (GYM-117)
- Before a cancelled Pro ends, the app sends an email and a phone notification 30, 14 and 3 days before the end. This is its own ticket, GYM-200. (GYM-117)
- When a renewal payment fails, Pro turns off right away and comes back as soon as the payment goes through. Nothing is deleted. The app says why: "Your payment did not go through," with a button that opens the store. The builder must check the App Store and Google Play settings for failed payments so the store and the app agree. (GYM-117)
- Once exercises are picked for today, the Home card shows the picks, for example "Your workout today: Legs. 6 exercises.", so the words match what Start workout does. With nothing picked it shows the suggested plan as now. This needs a mockup change (second pass). (GYM-118)
- The question is only asked when a selected group has no exercises picked today. If every selected group already has picks, Start workout just starts. (GYM-119)
- When the only tiles selected are Cardio or Stretching (Coming soon), the question is skipped, the plan on the card starts, and a short line says Cardio and Stretching are coming soon. (GYM-119)
- After Stop workout the groups stay selected, and Start workout asks only if a selected group has no picks today (follows from the rule above; told to Ryan, no objection). (GYM-119)
- A muscle group tapped from search, from an exercise page link or as a tile is added to the groups already selected today. Nothing is replaced. (GYM-120)
- A group result tapped in search is added to the groups already selected today (see GYM-120). (GYM-122)
- Stretch and cardio moves already in the library show in Search all exercises and the Home search while their tiles say Coming soon. (GYM-123)
- No offline downloads in the first build. The Download for offline button comes off everywhere (Pick exercises, Favorites, My next workout), and the "Auto-download favorites on Wi-Fi" setting and the Storage list come out too. (GYM-124)
- With no signal a video cannot load, so the app shows "No connection. The video will play when you are back online." Sets still save and send later. (GYM-124)
- Loading a saved workout is blocked while a workout is in progress. The app says "Finish or stop your workout first." Checked sets are never touched. (GYM-125)
- A removed saved workout is kept for 30 days in a "Recently removed" list and can be restored. After 30 days it is deleted. This is its own ticket, GYM-201. (GYM-127)
- A shared link to a saved workout keeps working with no end date while the workout is in the list. After the workout is removed, the link keeps working for 90 more days, then stops. Friends' own saved copies always stay. Ryan wants links to keep working so friends can pass them on. The workout's contents are kept out of sight until day 90 only for the link. (GYM-127)
- The link adds that exercise's muscle group to the groups already selected today (see GYM-120). (GYM-134)
- A person sees their own link as "Waiting for review" and gets a notice inside the app when it is approved or turned down. (GYM-135)
- Up to 5 links waiting at a time per person. The same video added twice to one exercise is refused with a message. Free and Pro users can both add links. (GYM-135)
- Reply notices go inside the app and to the phone, can be switched off on Profile like the other notices, and are not sent when a person replies to their own comment. (GYM-136)
- The highest weight on kilograms is 4,500 kg. 9,999 lb is about 4,535 kg, so a weight entered in pounds near the limit must still show correctly after a switch to kilograms. (GYM-137)
- Plus from 9,995 lb goes to 9,999 lb and stops (default, told to Ryan). (GYM-137)
- On kilograms, plus and minus change the weight by 2.5 kg each tap, to match gym plates. This is the one exception to the whole number rule for plus and minus. Pounds stay at 5 lb. (GYM-138)
- The half set row adds to weight moved exactly what is typed in it, weight times the reps typed. The app does not halve anything. (GYM-138)
- The number of sets can only be a whole number or end in .5. Typing 4.3 shows "Sets can be a whole number or a half." The last row is always called "half set". Weight and reps keep any one digit decimal. (GYM-138)
- Sets and reps never go under 1. The smallest number of sets with a half is 1.5. Minus stops at the lowest: from 1.5 sets it does nothing. (GYM-138)
- Decimals are typed only, a hidden feature. No button, label or hint shows that they exist. The sets message shows only after a wrong decimal is typed. Ryan: "we need to type that in. It's kind of like a hidden feature." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word. (GYM-138)
- The Standard sets number in the gear box takes a typed half the same way (default, told to Ryan). (GYM-138)
- Switching units converts past workouts too; this is its own ticket, GYM-202. (GYM-138)
- There is no unsave from Stats. A saved workout is taken away with Remove on the Saved workouts list, which keeps it in Recently removed for 30 days (GYM-201). (GYM-141)
- A favorite that has never been done says "Not done yet" where the last numbers would show. (GYM-143)
- A person who has never finished a workout sees a friendly empty Stats screen: "No workouts yet. Finish your first workout to see your stats here." with a Start workout button. (GYM-144)
- A Free user's finish summary shows weight moved, sets done and time, with Save as a workout above Done. Done opens the Leaderboard, which shows its locked card, "Unlock with Pro to see the Leaderboard", with Go Pro. A Done button there goes to Home. No AI critique button. This keeps Ryan's earlier decision that Done on the Free summary goes to the Leaderboard. (GYM-145)
- Save as a workout sits above Done on the Free summary (see GYM-145). (GYM-146)
- The youngest age allowed to use gymbro is 13. A person confirms it by ticking a box, "I am 13 or older", when the account is created. No ID is checked. This needs a legal check before launch, because age rules for apps with photos and body data differ by country. (GYM-148)
- Year of birth on Profile stays optional. A person who leaves it empty is left out of the age groups on the World ranking and still ranks on the main World list. (GYM-148)
- Age group gets its own hide switch on Profile, the same as weight class. Turned off, the person is left out of the age groups and still ranks on the main World list. (GYM-148)
- The age group picker is on the World ranking only, not on Friends, and one age group is picked at a time. (GYM-148)
- If the person cancels a second time, the lifts from Free time go out of view again. Nothing is deleted, and they come back whenever the person is on Pro. (GYM-151)
- The privacy switches on Profile (hide my ratio, hide my weight class, hide my age group) still work on Free. (GYM-151)
- A Facebook account already tied to a different gymbro account cannot be connected; a message says so and nothing is merged (default, told to Ryan). (GYM-157)
- A declined request: the sender is not told; they can send a new request after 30 days; the declined request is not kept as a record. (GYM-159)
- Right after Decline, a bar shows "Request declined. Undo" for about 10 seconds, and the person who declined can always send their own request later. This is its own ticket, GYM-204. (GYM-159)
- The app has a "Scan a code" button next to Show my QR code, which opens the camera. The phone's own camera works too. The code never expires; it changes only with "Make a new code", which stops the old one. Needs a mockup addition (second pass). (GYM-160)
- A height that cannot be saved (out of range or empty) when the person leaves the box or page goes back to the last saved height, with the message "Height was not saved. Enter a height between 3 ft 0 and 8 ft 11." (GYM-165)
- Height may have one decimal digit, for example 5 ft 11.5 or 180.5 cm. (GYM-166)
- The new email must be confirmed, by opening the link sent to it, before Facebook is disconnected. A typo cannot lock the person out. (GYM-167)
- Defaults told to Ryan: the Email box starts filled with the email from Facebook; an email that belongs to another account is refused with a message; the form is skipped for a person who also signs in with Apple or Google. (GYM-167)
- Friend requests sent from a Facebook suggestion and not yet accepted stay pending after the person disconnects (default, told to Ryan). (GYM-168)
- Defaults told to Ryan: a Free person who chose a number on Pro and later hits a name clash gets a new number from the app; if all 9999 numbers are taken for a name, the name is refused. (GYM-169)
- The first number choice after buying Pro is free of the 30 day limit, so a person who changed their name shortly before buying Pro can choose their number at once. After that the normal limit applies. (GYM-170)
- A number the app gives on a name clash does not count toward the 30 day limit (default, told to Ryan). (GYM-170)
- Friends see the two photos with their dates, for example Oct 30 and Nov 30. Each post is one pose, and the switch turns off again after posting so nothing is posted by accident. (GYM-171)
- Posts already made stay up for friends after the poster goes back to Free. Only new comparisons need Pro. (GYM-171)
- Progress photos are kept until the person deletes them: one photo, all photos, or the account, which deletes every photo. Nothing removes them on a timer. (GYM-175)
- The AI service that compares photos is chosen by a rule: it may not keep the photos after the comparison and may not use them to train its AI. Claude owes Ryan a short comparison of services, with current terms and prices, and a recommendation. The consent wording waits on that choice. (GYM-175)
- Posting a comparison to friends needs the same photo consent as the comparison itself. (GYM-175)
- There is only ever one coach row in Saved workouts. It stays until the person removes it. Accepting a new coach workout replaces it. (GYM-177)
- If the coach changes a workout the person already accepted, the coach row updates to the changed version. (GYM-178)
- The numbers each set style writes into the standard: Pyramid 10-8-6-4-2 is 5 sets with reps 10, 8, 6, 4, 2. Reverse pyramid is 5 sets with reps 2, 4, 6, 8, 10. 5x5 is 5 sets of 5. Straight sets is 4 sets of 10. Drop sets is 3 sets of 10 with the last set marked as the drop set. Supersets is 3 sets of 10 with the exercises paired two by two in the order picked (first with second, third with fourth). (GYM-180)
- On Drop sets any set can be switched between a normal set and a drop set, so a person can have, for example, one normal set and two drop sets. The standard stays 3 sets of 10 with only the last set a drop set, because more drop sets are used less. Ryan: "it shouldn't be the standard for drop sets, but you can do it." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word. (GYM-180)
- Still open, for the second mockup pass: how the gear box shows a pyramid's different reps on each set, and which muscle group order a set style uses when no split is picked. (GYM-180)
- When Workout settings is opened from the computer side menu, Save returns to the screen that was showing before. (GYM-182)
- The standard numbers for the six set styles are in GYM-180. When the AI coach's workout is added, the coach's numbers win over the standard for that workout (GYM-196). (GYM-183)
- The computer side menu gets the Go Pro (or plan) line first in the list under the gymbro name. (GYM-187)
- The computer side menu gets the same Go Pro line, first in the list under the gymbro name. (GYM-188)
- The Saved workouts count also shows on the computer side menu once a workout is saved. (GYM-189)
- Exercises in the menu during a workout opens Pick exercises. The workout keeps running and the Resume bar stays. (GYM-190)
- Tapping the same column heading again flips the order (lowest first), with an arrow on the heading showing which way. (GYM-191)
- On the All exercises board the ratio column is hidden and the list sorts by weight moved. The ratio shows when one exercise is picked. If the opening sort setting is the ratio, All exercises still opens on weight moved. (GYM-191)
- Tapping Save as a workout twice keeps one copy. Any finished workout opened on Stats has the button, so it can be saved later. (GYM-192)
- The menu lines "Workout settings" and "Settings" keep their names for now. (GYM-194)
- A brand new person's Home focus tag shows the starting goal, Muscle size. No extra "Set your workout focus" card. (GYM-195)
- Add to today's workout brings the coach's sets, reps and starting weight with the exercises. The person can still change them. (GYM-196)
- During a workout, Add to today's workout puts the coach's exercises at the end. Checked sets are not touched, and Undo takes the new ones out. (GYM-196)
- A number chosen on Pro moves with the owner to a new profile name when that pair is free. If it is taken, they pick a different number, and the old pair is let go. (GYM-197)
- When an account is deleted, its name and number is free for others right away. (GYM-197)
- Posts stay up after the poster goes back to Free (see GYM-171). (GYM-198)
- New tickets from this walk: GYM-199 Pro ends card on Home, GYM-200 messages before Pro ends, GYM-201 Recently removed workouts, GYM-202 units convert past workouts, GYM-203 record celebration, GYM-204 declined request Undo.
- Still open: friends from Google, Facebook and Apple on a computer (waits on a platform check by Claude); which AI service looks at progress photos (Claude owes a comparison).

## 2026-12-05 (evening, voice: mockup pass 2 and the two checks; written from notes, not word for word)
- All 35 open point questions are now answered (question 4 answered after the platform check).
- Ryan removed the suggested day plan and the four day-type styles on 2026-12-05 (GYM-118, GYM-180). The app never plans which muscle groups a day is for. Where this ticket plans days or splits, GYM-118 and GYM-180 win. (GYM-09)
- The four day-type styles (Push-pull-legs, Upper/lower, Full body, Bro split) are removed, and there is no weekly focus (GYM-195). Workout settings keeps the goal and six set styles; the starting style is Straight sets, 4 sets of 10. Where this ticket says something different, GYM-180 and GYM-195 win. (GYM-38)
- The Workout in progress bar names the exercise, not the day: "Close-grip press, set 3 of 5" (was "Push day: close-grip press, set 3 of 5"). Claude's follow-on change, told to Ryan, no objection. (GYM-48)
- The standard starts at 4 sets of 10, from the starting style Straight sets (GYM-180, GYM-183). (GYM-89)
- There is no suggested day plan on Home. Ryan: "I don't really like to say if it's legs or push or whatever type of a day ... the more I get into it, I don't really like that feature." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word. (GYM-118)
- With nothing picked today, the Home card reads "Build today's workout" and "Pick your muscle groups below to build today's workout." There is no Start workout button until exercises are picked. Once picked, the card reads, for example, "Your workout today" and "Legs. 6 exercises." with Start workout. Where this ticket says Start workout starts the card's plan when nothing is picked, this line wins: with nothing picked there is no Start workout. (GYM-118)
- The desktop Home "This week" strip (a Push, Pull, Legs day for each weekday) is removed (Claude's follow-on change, told to Ryan, no objection). (GYM-118)
- In a web browser on a computer, Find friends shows From Google and From Facebook, each with a short note that it only finds people who already use gymbro. No From Apple button. Ryan chose this after the platform check. (GYM-162)
- Platform check, 2026-12-05: Facebook's friends permission works from a browser but returns only friends who also use gymbro and granted the same permission, and Facebook reviews the app before it can use it. Google Contacts can be read from a browser with the person's consent; contacts are a sensitive scope and need Google's verification (about 3 to 5 business days). Apple gives a website no contacts access; Sign in with Apple shares only a name and email. Apple users use From your contacts in the phone app. (GYM-162)
- The rule for the AI service that compares photos: it may keep photos for up to 30 days only to check for abuse, never for training, and never longer. Ryan relaxed the earlier "keep nothing" rule after the check. Ryan: "allow 30 days for abuse checks." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word. (GYM-175)
- Check, 2026-12-05: on paid plans OpenAI, Anthropic and Google say they do not train on API data. OpenAI and Anthropic keep API data up to 30 days by default; Google keeps Gemini API prompts and outputs 55 days for abuse checks, which is over the limit; Amazon Bedrock can be set to keep nothing. OpenAI keeps images flagged as possible child abuse material even under zero retention. Prices were not compared. The consent screen must say the 30 day rule plainly. (GYM-175)
- Style is one pick out of six, not ten: Straight sets, Pyramid 10-8-6-4-2, Reverse pyramid, 5x5, Drop sets, Supersets. Push-pull-legs, Upper/lower, Full body and Bro split are removed, since the app no longer plans days. Ryan chose the recommended option. (GYM-180)
- The starting style is Straight sets, 4 sets of 10 (was Full body). Under the style buttons, each style's numbers show in plain words. (GYM-180)
- The gear's standard starts at 4 sets of 10, from Straight sets (was 10 sets of 12). Claude's follow-on change, told to Ryan, confirmed with the Workout settings screen. (GYM-183)
- The tag on Home reads "Your goal: muscle size" (was "This week's focus"). Change next to it opens Workout settings. Workout settings says the goal shows on Home with a Change link. Ryan chose the recommended option. (GYM-195)

## 2026-12-05 (17:33, Approve button: the wire diagram)
- Ryan approved the wire diagram as it stands tonight: 18 screens, 613 features, every feature with its ticket. Building can start under GYM-100. Nothing ships until its check task passes. (GYM-100)
- The photo AI service and model are picked later, once the app is further along. The 30 day rule stays. (GYM-175)

## 2026-12-05 (night, taps: seven questions raised by the wire diagram sweeps)
- After a purchase the person lands back where they were: buying from a locked card opens the thing it locked; buying from the menu, Home or the ad lands on Home. (GYM-75, GYM-145, GYM-150)
- While a sheet is open everything behind it is covered, including the Resume bar and the top search box. (GYM-130)
- A posted photo comparison is taken down with a Remove button on the person's own post, on Social and on Progress photos. This is its own ticket, GYM-205. (GYM-171)
- The locked Leaderboard card reads "Unlock with Pro to see the Leaderboard", and the sample on Go Pro matches. (GYM-150)
- In the gear line, the words Workout settings are a link that opens Workout settings. (GYM-183, GYM-194)
- Pick exercises gets a Starred only switch on phone, tablet and computer. This is its own ticket, GYM-206.
- The All my photos list gets a "Delete all my photos" button that asks first. This is its own ticket, GYM-207. (GYM-175)
- The follow-up validation GYM-100.5 is done and GYM-100 is closed. Picking the photo AI service is put at the very bottom of the list, after the app is built.

## 2026-12-06 (taps: mockup pass 3, each change shown with a picture)
- Ryan confirmed all seven: Starred only on phone and tablet (GYM-206); Remove on a posted comparison on Social and Progress photos (GYM-205); the All my photos list with Delete all my photos (GYM-207); the locked card heading on the Go Pro sample (GYM-150); Keep Pro as a button that opens the store or web billing (GYM-199); the AI coach notice naming Saved workouts in Pick exercises (GYM-177); and the computer side card without the download note (GYM-124).
- Three small open points, answered by tap: Remove on a posted comparison does not ask and shows "Post removed" (GYM-205); Starred only starts off each time Pick exercises opens (GYM-206); on a phone the consent screens have no bottom bar, so the only ways forward are their two buttons (GYM-163, GYM-130).
- GYM-02, the app shell, is the first build ticket. Its text of 2026-11-30 was out of date, so it was rewritten in the three-part layout from the newer decisions (GYM-67, GYM-81, GYM-95, GYM-130, GYM-163, GYM-187 to GYM-190) and the wire diagram, and approved by Ryan before any code was written.
- GYM-02 was built on the branch gym-02-app-shell (pull request 821). After the checks Ryan decided by tap: the Workout button stays as built, Pick exercises unless a workout is in progress. It does not return to the last Workout screen.
- Ryan tried the GYM-02 app frame on his own phone, a Pixel 10 Fold (Android), closed and opened, and said it all checks out. He then asked for pull request 821 to be merged and approved it with the Approve button; it is on main. GYM-02.4 stays open until an iPhone has been checked.

## 2026-12-06 (taps: GYM-03 Sign in, after it was built)
- GYM-03, the Sign in screen, was built as a stand-in for the server (pull request 823) and Ryan tried it on his Pixel, said it looks right, and approved the merge. A separate checker passed it twice. Real sign in waits for the server project.
- Ryan decided by tap: the "I am 13 or older" box stays always visible between Sign in and Create account; the Pick a profile name step gets a Back to sign in link (pull request 824, merged after his Pixel look); the drafted wording of the profile name messages and the password rule message stays; a symbol is anything that is not a letter, a number or a space.
- The mockup now shows the 13 box on the three Sign in boards and has a new board, 1b Pick a profile name, on each size, with Back to sign in and Continue to Home.

## 2026-12-07 (taps and typed answers while the wave 1 screens were built; from the decision log, not word for word)
- Home: with only Cardio or Stretching ticked and nothing picked there is no Start workout button; fine for now. (GYM-05)
- Approvals: one tap for the batch. Every stream that passes its own checks and a separate checker is joined, one Approve opens and merges the whole batch, and the Pixel try-out comes after, on the merged app. The release gate is unchanged. (GYM-212, GYM-80)
- Workout screen: keep the eleven ranges; checking the first set starts the workout; an unpicked exercise opened from search is view only with Add. Changed: typing a smaller count of sets forgets the removed sets; Swap it in counts the swapped out exercise's checked sets in the finished workout. (GYM-88, GYM-91)
- Profile: body weight has no limit, only a warning; the X on a progress photo asks first; Add a progress photo asks which pose first. Kept: name 1 to 24 characters with no #, Free sees the last photo outline, Free has no Manage subscription but sees the sort setting, draft permission wording, the comparison switch only from Progress photos, the posted line, notification switches start on. (GYM-66, GYM-12)
- Developer panel: Edit first replaces typed text (kept) and also copies the draft's kind (changed); the kind starts on Bug and attach starts on (kept); the stand-in switches stay, test builds only. (GYM-184, GYM-77)
- AI coach: Finish and go Home just goes Home; the About text goes in front of a typed draft; the coach row reads "From your AI coach"; one short chat line after Change it; Change it stays visible after Use this next time (changed); video limits 60 seconds and 100 MB stay as placeholders; an answer with only new numbers for an exercise already picked shows "Update today's sets" (changed); Your next workout for all Pro, the critique only from Ask AI for a critique. (GYM-79, GYM-133, GYM-177, GYM-178, GYM-196, GYM-47, GYM-78)
- Stats: an older workout's slider counts back from that day ("That day"); Epley one-rep max, body weight from Profile later; Free with no workouts sees "No workouts yet" first (changed); Stats during a workout shows today's finished or the last one; Free Done reads "Done"; Where you left off today only. (GYM-65, GYM-144, GYM-145, GYM-142)
- Leaderboard: you always see your own row and ratio, also with the weight class filter; 7a on Free shows the locked card; opens on Friends with all privacy switches off; picker order current, starred, recent, A to Z, no headings. (GYM-68, GYM-150, GYM-46, GYM-132)
- Workout settings: standard rests filled in (Strength 2 to 5 minutes, Endurance 30 to 60 seconds, Fat loss 30 to 60 seconds, General 60 to 90 seconds; in the evening HIIT 15 to 30 seconds and One-rep max 3 to 5 minutes); both lines after Save; the same style keeps hand edits; the goal card notes are removed; with no signal, retry later once the server exists. (GYM-194, GYM-183, GYM-18)
- Saved workouts and Search all: keep the confirm wording; no group picked starts all checked; the coach row shows whenever one exists; Cardio and Stretching in the 4a drop-down show "Coming soon" (changed). (GYM-125, GYM-70, GYM-177, GYM-123)
- Menu (evening): a tap outside or a swipe closes the Menu; keep the desktop account chip pop-up; the Pro plan line reads "Pro, monthly" or "Pro, yearly". Built in commits ad9de44 and df84e61. (GYM-02, GYM-187)
- Social: Remove and Block ask first; a friend's picture also opens their profile; Add friends above My friends; the Facebook consent gets a fourth line about turning it off in Profile; the Google consent keeps the stand-in wording; Share with friends consent with simple headings ("What friends see", "You can change this"); empty list wording kept, add Show more; the web contacts note reads "Contacts can only be found in the phone app." (GYM-20, GYM-158, GYM-161, GYM-163, GYM-162)
- Ad and Go Pro: skip the ad during a workout at sign in (kept); Restore purchases on the web too (kept); the Pro view shows the plan and the Pro list, no comparison (kept); placeholder wording: Ryan rewrites it later. (GYM-74, GYM-114, GYM-116, GYM-75)

## 2026-12-08 (app answers after the batch 2 try-out, and the server decisions; from the decision log, not word for word)
- Finish gets "Workout finished. Undo" on Stats for a few seconds. Built in commits f1b16e1 and de94afb. (GYM-76, GYM-72)
- Standard reps can be typed, whole numbers 1 to 100 (changed); max 10 sets (kept); a never done exercise with only last time on starts with the standard (kept, wins over the older GYM-89 wording). (GYM-89)
- The 9,999 lb and 999 rep limits apply on Your workout too (kept); the half set stays last on plus and minus (kept). (GYM-137, GYM-138)
- Start workout while one runs asks "add to current or start new" (changed). (GYM-92)
- Supabase: a free dev project now (US West), a paid Pro production project before real users. (GYM-214)
- RevenueCat for billing; AdMob on phones, non-personalized; web banners stay placeholders. (GYM-42)
- Rust services from the start, not edge functions first, on Fly.io in San Jose. (GYM-215, GYM-219)
- AI coach: Claude Sonnet 5.5 (claude-sonnet-5-5), capped at 30 messages a day per Pro user. This replaces "the bigger model for everything" from earlier the same day. (GYM-19)
- Resend sends email from the app domain once the app name is chosen. (GYM-216)
- Two-factor is kept: owner and developer accounts must use it. This replaces "leave it out for now" from earlier the same day. (GYM-03, GYM-219)
- Add a Delete account ticket: a Profile button that asks twice, removes the data and signs out, with a check task. (GYM-208)
- Video form check is out of the first release. (GYM-47)
- Every piece of work must be attached to a ticket, and commits start with the ticket id. (GYM-211)
- Downloading the PostgREST and Supabase Auth binaries for a local switch-on test is approved. (GYM-222)
- Friend search by name#tag only finds people with "Let people find me" on (off by default): keep it as is. (GYM-158, GYM-20)
- Keep Pro until the end of the paid period on cancel (the 2026-12-05 decision, kept and built into the RevenueCat billing). (GYM-117)
- Pending Ryan's OK: deleting a profile picture is allowed on any plan (upload stays Pro only). Built that way in server wave 2 (migration 10020); not yet confirmed by Ryan. (GYM-94)

## 2026-12-11 (voice call, openGym comparisons)
- Approved the body picture on each workout card, built from the muscle group pictures. (#929)
- Approved saving workouts and weigh-ins to Apple Health and Health Connect, off by default, plus a home-screen widget for this week. (#930)
- Approved smaller 3D files: the clay body ships once in the app, animations are compressed, and every exercise gets a still picture; files stay on Supabase Storage. (#928 Part A)
- Keep Supabase Storage for now. Moving the model files to Cloudflare R2 (no download bandwidth charges) is the plan for when users grow; not to build yet, and it needs its own yes. (#928 Part B)
- Keep Fly.io and Rust; cheap hosting idea closed. (#921)
- AI coach runs on Ryan's own account while users are few; the scale-up plan is ticketed for later. (#924 to #927)
- Keep all 36 ready-made workouts with sets and reps (#909); more workouts across most of the library (#931); later, defaults from real averages (#932); Push, Pull, Legs tags as an off-by-default Settings option, not in workout names (#933).
- AI coach spending (for later): $100 monthly cap on Ryan's account, email alerts at $50, $80 and $95, backed by a $100 spend limit in the Anthropic Console. At $100 the coach pauses until the 1st of the month; no switch to a cheaper model. While paused, users see the coach marked as unavailable, with a notice until it comes back. (#924)
- Everyone gets Pro for now. The Free plan is not deleted: its code, limits and paywall stay, and it is turned back on later (#936). (GYM-94)
- Running the AI coach on each user's own Claude account (the hybrid coach) is a later project, kept in #926; the coach demo page is the reference.
- AI coach spending alerts at $50, $80 and $95 go to Ryan only; users get no advance warning ("No, I don't want to warn users. That's for me." "You got to warn me though."). (#924)
- Home calendar and Home order: "For the calendar, we should be able to put future days in, like Saturday and Sunday." "And it should show me the last two days." And the order: "the calendar and then muscle groups. And then after the muscle groups, it should go Friday, December 11th, shoulders, chest. And then favorites and then recents." Built on main in pull request 980. Still open for him: where a planned day is stored (device only or a server table), and whether the Today card and the other blocks that sit inside his order are all right. (GYM-280, #970)
- Exercise page, today's plan: "When you get to exercise, I think it would be best to have like today chest and back, and then right, back to muscle groups button." Built on main in pull request 981, on the Exercise page in a workout. (GYM-281, #971)
- A suggested weight on each set, said on the Workout screen for incline dumbbell press: "Can we put like a suggested weight and a suggested reps. We have reps of 10, but let's do weight." Built on main in pull request 978 from the person's own last time weight. Still open for him: what to suggest for an exercise never done (today it is a dash), and whether the goal and the style in Workout settings should move the suggestion. (GYM-282, #972)
- Exercise page order and colours: "can you make it so it goes right to sets and reps? Because that's the most important thing. That should be on top." Order: "sets and reps and then picked for today and then the 3D model. And then how to, why it works, your stats." And: "I'd like the weight and reps to be side by side on the phone. I think there's enough room. And the sets versus the weight and reps, they should be somehow different colors so they can be separated out." Built on main in pull request 977. Still open for him: on tablet and desktop the six sections are split over two columns that read left then right. (GYM-283, #973)

## 2026-12-12 (chat, answer to question 9 of the wire diagram update)
- Approved one new package, react-native-webview, so videos play inside the Exercise page on phones: "yes its ok to add playing videos inside the page needs one new package (react-native-webview)". Built as GYM-56.6 on branch gym-56-in-page-video; not yet tried on a real phone. (GYM-56)
- Menu plan wording while everyone is Pro: "yes Change it to something like 'Pro, free for now'". The Menu plan line, the Profile plan line and the Go Pro screen read "Pro, free for now", with no price, renewal date or Manage subscription, until Free comes back (#936). The paid wording ("Pro, monthly", "Pro, yearly") is kept behind the same switch. Changed again later the same day to "Everything free while we test" (GYM-289), which is what the app says now. (GYM-278.3)
- The 51 old open exercise animation issues (numbers 1 to 88) stay open for now: Ryan is having ChatGPT look at them. Do not close them.
- Every feature marked New on the wire diagram gets a ticket, and each ticket has five parts: build, test, research, test again, then Ryan verifies (voice, 2026-12-12; GYM-285 to GYM-300).
- Everyone gets every feature free for now so more people test the app; the paid plan stays behind its switch (PRO_FOR_EVERYONE) until there is a significant number of users, and is not deleted (voice, 2026-12-12; GYM-289, GYM-94, #920, #936).
- While everyone gets every feature free, the Menu plan line reads "Everything free while we test" (chat, 2026-12-12; GYM-289).
- Faster logging keeps the screen awake during a workout, with an on/off setting (chat, 2026-12-12; GYM-294, #916, PR #1000).
- Edited or added past sessions count on the leaderboards; the 20 lb hold for review still applies (chat, 2026-12-12; GYM-288, #912, PR #1003).
- Exercise models stay on Supabase Storage (not jsDelivr or GitHub), including the 2,621 not uploaded yet; shrink them to fit if possible, otherwise the Supabase Pro plan (chat, 2026-12-12).
- Year calendar on Stats: the small day squares stay; the year view is for looking, and tapping a month opens the month view where days are full size and tappable (chat, 2026-12-12; GYM-913, PR #999, #1015).
- Keep the screen awake holds for the whole workout in progress, with no time limit (chat, 2026-12-12; GYM-294, PR #1000, #1015).
- Remembering on the phone: picked muscle groups and exercises clear each new day; last time's numbers come only from checked-off sets; the made-up examples stay until his own data arrives; an "Erase everything on this phone" button goes in Settings with a confirm step (chat, 2026-12-12; GYM-257, PR #1017).
- Batch 3 approvals: Ryan approved logging upgrades (#916, #915, #917), finding exercises (#911, #907, #908) and history (#912, #913). He did not approve equipment types and My gym (#910, PR #1001), which is taken out of the batch and stays open for later (chat, 2026-12-12; PR #1015).
- Lettering on the orange is black and bold, not white (voice, 2026-12-12). He looked at both side by side and picked black for the contrast: white on the bright orange (#FF7A1A) is 2.6 to 1 and fails the readability standard, black bold is 8.0 to 1 and passes. Orange lettering on a dark background stays white, so this is only about text that sits on the orange itself. Built that way on branch gym-255-a11y, in this batch. (GYM-255)

## 2026-12-19 (voice, the app name)
- The app is named **MusclePicker**. Ryan: "Yeah, sounds like a great idea. Let's use Muscle Picker." Picked after 906 candidate names were checked across four sweeps. musclepicker.com was free in the .com registry and no Apple App Store title starts with MusclePicker. He asked for a .com and for every name to be checked before it was offered: "before you give me a name, you have to check them." Ryan registered musclepicker.com the same day (active to 2027-12-19, auto-renewal, privacy protection and domain lock on). Names thrown out along the way: RepRig (stores clear but reprig.com held since 2005), LiftLens, Repwise, FormLab and SetSmith (all taken in the App Store), and RepTracker (three App Store apps, domain taken). This closes the open question "App name (not chosen yet)". (GYM-313, issue 1033)
- Renamed in the app the same day: the name under the phone icon, the deep link scheme (now musclepicker://), the package name, README.md and CLAUDE.md. Left alone on purpose: the `gymbro/` folder and the EAS slug (renaming it needs the project renamed in the Expo dashboard first). Ryan renamed the repo himself the same morning, from TheBigOso/gym to **TheBigOso/MusclePicker**; GitHub redirects the old address, so existing clones and remotes keep working and the issue numbers are unchanged. (GYM-313)

## 2026-12-19 (voice, how the project is run)
- Usage and pace: "it's one running too many agents at one time when it doesn't need to be. And number two, it just eats up all the usage instantly because it's so all over the place." Ryan asked for five rules to be written in: approvals cover one task only, size the work before starting, no open-ended work while he is away, test light while building and heavy before the merge, and small batches of three or four tickets. At most three helper agents at a time. Written into CLAUDE.md under "Cost and pace".
- Stale rules: "I'm almost tempted to make a new project so you don't hold these ghost settings that I may or may have approved." The saved preference to use 20 parallel helpers on every big batch was removed on his yes. A rule meant for one night is deleted when that night is over, and a standing rule is checked with him before it is used again.

## 2026-12-20 (voice, lighter checking)
- Ryan asked why batches A and B took about ten hours. The honest split: about five hours of work (2h29m and 2h42m) and about three and a half hours of waiting for him. Most of the working time went on checking: rebuilding the web export for every browser check, one shared test browser, ten runs per size at the end of each batch, and roughly 25 check scripts in batch A alone. He answered "lighter checking". So the rule below is now the project's default, and he accepted that more will reach him unchecked in exchange for faster batches. (GYM-312)

## 2026-12-20 (chat, the app name again)
- The app is named **Lift On Record** (liftonrecord.com). Ryan: "im going to go with `liftonrecord.com` what do you think is there anything out there with this name", then "ok i made the change an got the domain LiftOnRecord.com". He asked for the change because his wife did not like MusclePicker. MusclePicker lasted one day: chosen on 2026-12-19 under GYM-313, replaced on 2026-12-20 under GYM-324. The domain was registered the same day he asked. (GYM-324, issue 1050)
- How it is written: **Lift On Record** when it is written for people, **LiftOnRecord** where one word is needed, **liftonrecord** only in addresses, schemes and package names. Never all lowercase in prose or on screen, because "liftonrecord" misreads as "Lifton Record". The name under the phone icon is **LiftOnRecord**, one word: "Lift On Record" is 14 characters and about a tenth wider than MusclePicker, which was already at the practical limit for an iOS home screen label, so it would be cut short. (GYM-324)
- Renamed the same day: the name under the phone icon, the deep link scheme (now liftonrecord://), the package name, the wordmark on the Sign in screen and in the side menu, the confirmation landing page and its address (https://liftonrecord.com/confirmed), the four email templates, README.md, CLAUDE.md, frontend-tickets.md and the wire diagram. Left alone on purpose: the `gymbro/` folder, the EAS slug, RepRig, and the repo name **TheBigOso/MusclePicker**, which is Ryan's call; GitHub redirects the old address after a rename, so a rename would not break clones. (GYM-324)

## 2026-12-20 (the repo name, and what stays out of it)
- The repo is renamed from TheBigOso/MusclePicker to **TheBigOso/LiftOnRecord**, to match the app (GYM-324). GitHub redirects the old address, so clones, remotes and issue numbers are unchanged. Ryan: "we need to change git".
- `/videos/` and `/_handoff/` are ignored. GitHub Desktop was offering 3,625 files for a commit, which were those two folders counted file by file. The videos are the Lyfta reference files whose pages say "© 2026 Lyfta. All Rights Reserved", so they stay on Ryan's PC and never enter this public repo; research/reference-videos/ holds an index instead. `_handoff/` is only how bundles move between the cloud session and his PC. (GYM-325)

## 2026-12-20 (the two dead ends on the way in)
- **A wrong address is fixable, and nothing is deleted (GYM-318).** Check your email gained a **Change the
  address** link that reopens Create account with the address filled in and the cursor in the Email box. The
  account made at the mistyped address is left exactly as it is: deleting an unconfirmed user needs the secret
  key, which never goes in the app, and a mistyped address may belong to a real person. How long an unconfirmed
  account should live before a clean-up is still open, and is server work.
- **A dead link names both ways forward and never says which happened (GYM-320).** "That link has expired or
  was already used. Sign in, or ask for a new one.", with the resend button under it. Supabase returns
  `otp_expired` for an expired link, a used link and an expired password-reset link alike, so the app cannot
  tell them apart, and asking the server would let anyone learn which addresses have confirmed accounts, which
  GYM-97 forbids. The person knows which one they did, so the message names both and they pick. A resend to an
  address that is already confirmed is answered exactly as a sent one, so that answer leaks nothing either.

## 2026-12-21 (chat, the last of the old name)
- The app folder is renamed from `gymbro/` to `liftonrecord/`, and the lines in the app that still said gymbro say **Lift On Record**. Ryan: "ok can we change the name from gymbro to liftonrecord", then "Yeah, go ahead and do that." to the plan. This replaces the 2026-12-20 line that left the folder alone. Also changed: the sign-in link and sender name in `supabase/config.toml` (the file only, not the live project), and "liftonrecord" is a reserved profile name in the app. Left as gymbro on purpose: the storage names on phones, the server, database login and subscription product names, the EAS slug, and old dated notes. (follow-up to GYM-324)

## 2026-12-21 (voice, one page fewer before a workout)
- The **Your workout** page comes out of the app. Ryan: "Between setting the like selecting the muscle groups and setting the reps, like brought me to another page like confirming my workout. Which I don't think we need", then "I want that removed." and "Save it for another time if we want it." The path is now muscle groups, exercises, the Workout page. This replaces the end of the GYM-309 path and the Your workout parts of GYM-51 and GYM-90. The page is kept in the code behind one switch, and bringing it back is backlog ticket GYM-326 (issue 1056). (GYM-327)

## 2026-12-21 (chat, a simpler home page)
- Favorites comes off Home, and Saved workouts goes above Recent workouts. Ryan: "remove the favorites and keep recent workouts and saved workouts. save workouts shoul be above recentwokouts. it also shouldnt say start workout it should say build a workout." Told that stars keep working elsewhere and that only the Home button is renamed, he said "yes build it". This replaces the list order of GYM-305 and the button words of GYM-97. (GYM-328)

## 2026-12-21 (chat with a screenshot, Pick exercises)
- Ryan: "there needs to be a search box ablge the serch alll excerisese and we need a dubble arrow in white that shows the user you are going to go back". Built as a search box right above Search all exercises, and a white double arrow pointing left on Back to muscle groups. (GYM-329)

## 2026-12-21 (chat with screenshots, a shorter Exercise page)
- Five parts come off the Exercise page: the jump buttons; Easier, harder, similar; Watch it done; Something wrong with this exercise?; and Comments. Ryan: "ok remove these items for now. make each of them as a ticket and put them in the backlog for later review or use". They are hidden in the slim switch with their code kept, and each has a backlog ticket, GYM-330 to GYM-334 (issues 1061 to 1065). This replaces, for now, the lower half of the GYM-60 page order.

## 2026-12-21 (chat with screenshots, a shorter page after Finish)
- Five parts come off the page after Finish: Records, the note, Share this workout, Where you left off, and Not trained lately. Ryan: "ok remove these items for now. make each of them as a ticket and put them in the backlog for later review or use, we should keep save as a workout". They are hidden in the slim switch with their code kept, and each has a backlog ticket, GYM-335 to GYM-339 (issues 1066 to 1070).
- Ryan: "we also need a button to re open the workout before pressing done." Built as Reopen workout, beside Done.
- Ryan, with a drawing on the "Nothing logged yet" page: "we need a done button". Built as a full-width Done under that card. It goes Home and does not count the empty workout, the same as Close without saving, which is hidden as a duplicate (Claude's call, not Ryan's words; easy to bring back).
- Ryan, asked about "15 sets not checked off were left out": "lets put back to the worklout 15 sets unfisinshed". The bar now reads "15 sets unfinished" with Back to the workout in place of Undo.
- Ryan: "we also need a cancle do not save workout button". Built as Cancel, don't save workout, on the page after Finish. It asks once, because checked sets are lost.

## 2026-12-22 (voice, trying the app on the Pixel)
- The two day cards under the Home calendar are Yesterday, then Today. Ryan: "I should have yesterday and today. Right now it has Sunday. Rest day. It should be yesterday and then today." With no workout logged, the Today card says "Nothing yet" (our wording) instead of Rest day. (GYM-340)

## 2026-12-22 (voice, going through Start workout on the Pixel: Pick exercises)
- Ryan: "for whatever reason, there was two that was already selected: the barbell bench press and the pull up. Nothing should be selected there." "There's too much clutter up top." "No, remove groups and exercises. That whole line up there." "it should say chest and back or whatever today is. And then change should be in the middle. And then another button to the right that brings me back to the muscles." "have a button that will collapse this filter." "I want to be able to see my starred items up top." Starred only "could just be like a button. Just like picked only." (GYM-341)

## 2026-12-23 (voice, trying the app on a phone, a more compact Exercise page)
- Ryan wants the Exercise page "more squished up": today's muscles and the way back to them on one row, and the sets more compact. "The set one, it should be opened." "The plus and minus buttons should be on the same line as the numbers, and they should be kind of big and easy to choose from and definitive." The gear's settings are good as they are. To make room for the big buttons, weight and reps are one under the other on a phone, which replaces the side by side part of GYM-283 there (Claude's call). (GYM-343)

## 2026-12-22 and 2026-12-23 (voice on the Pixel, then a tap: naming workouts)
- Ryan likes the names under Saved workouts ("push day", "leg back glutes day"). At Recent workouts: "we're gonna have to have a way to name our workouts." Asked where, he chose "Build it, name at the finish": an optional name box after Finish, and Recent workouts lists whole workouts. This replaces single exercises in that list (GYM-14, GYM-87, GYM-305). (GYM-344)

## 2026-12-23 (merging what he tried in Expo Go)
- After trying the Expo Go build, Ryan: "ok that was some good updates". Offered to finish the tablet and computer checks and get them ready to merge, he said "Let's merge them, okay?" This covers GYM-327 to GYM-344 and the Android half of GYM-248.3, not PR 1054 (folder rename) or PR 1055 (Coaches).

## 2026-12-23 (voice, walking through build 1.1 on the Pixel: the Workout page)
- Ryan wants to swipe between today's exercises: "right to left, and I go to the next workout", with "the jerk like you can't do it" at the end, and "you can press those buttons and you can swipe." (GYM-349)
- The Exercises button at the top says "add more exercises" in orange, "With the back arrow." The word Workout moves down "because it's not a button and it looks like a button." (GYM-350) Claude's call: the button is there for every workout, also one opened from Home, because the list has no other way in.
- "Today: Shoulders" goes "above picked for today" (GYM-351). "Let's remove that finish from the button from the exercises. It should just say previous and next." (GYM-352) The star must show as on (GYM-353). "The check mark that once I do a set that's done needs to be green." (GYM-354)
- "I want to get rid of all four set done and next button, it should just show you finish workout", in white. (GYM-355) The next exercise's button "should only show up after I've check marked all the sets." (GYM-356) "let's remove the pick for today because it gets kind of confusing." (GYM-357) This replaces the Picked for today part of GYM-283's order and the pinned logger.
- Your stats: all eleven ranges stay, "It's just the default is 7 days." "If it doesn't have any data, it should just show a blank." "I've done 10 times, and it should show up 10 different little bars, and it should show me my progression." This replaces GYM-61's 90 days and its week, month and year bars on this page. (GYM-358)
- "We don't want to remove anything yet." What comes off is hidden with its code kept.

## 2026-12-25 (chat, then a tap: the exercises are his own work)
- Ryan: "The examples I gave you were from a website and you attached the website to the examples. Since we created them from a motion and put them in 3d these are mine and not something we barrowee because we build them one by one from scratch". Asked whether to take the GymVisual name and links out of the exercise library, he tapped "Yes, take them out". They come out of the exercise records, their source files and the scripts that build them. The list in `visual-catalog/` is not part of this. Later the same day, on the call: "we have a spreadsheet and we want to make sure that the links to the models are saved. They're just just for reference for the names." The names and links are kept in a spreadsheet in the project files, outside this public repo. (GYM-365)
- Voice, looking through the 3D demo at names that start with "Lever": "Let's change them to machine." So "Lever Seated Fly" is now "Machine Seated Fly", in 154 names. This is his one exception to "never rename library exercises". Ids stay the same, and the original names stay in his reference spreadsheet. (GYM-367)
- Voice, asked whether to fix the other eight exercises with the timing fault found on the sled hack squat: "Yeah, there's yes." (GYM-366)
- Voice, on when the new 3D models go into the phone app: "Once they're fixed, we're probably gonna have to fix some more. When you do the 200 or the 2000. So let's just group them up." So they go in together, later. Then a tap: build the next 200 first and let him look.
- Chat, then a tap, after asking how a software factory could work for this app: he approved building only the core loop gate first, as one pull request with no helpers (GYM-368). Nothing merges without him.

## 2026-12-25 (chat: the rename finished, and the fonts)
- Ryan: "ok can we change the name from gymbro to liftonrecord", then "Yeah, go ahead and do that." The app folder is now `liftonrecord/` (PR 1054). Asked whether to prepare the leftover wording in the server messages, the AI coach's instructions and the mockups as a pull request, he said "Yes" (PR 1099). The mockups' logo, "gym" with "bro" in an orange box, became the plain white Lift On Record the app shows. (GYM-324)
- Asked whether to merge PR 1099 and whether to change the notes from Space Grotesk and Inter to the Barlow font the app and mockups already use, he said "Yeah sounds good". Headings are Barlow Condensed and body text is Barlow. (GYM-22)

## 2026-12-25 (a tap: the star)
- Asked whether to fill the star in solid orange when an exercise is starred: "Yes, fill it everywhere". Claude's call: starred muscle groups match. (GYM-353)
- 2026-12-26 (voice), his answers on the Workout page (pull request 1103):
  - The top button says "Add more exercises" also when the workout was opened from Home: yes (GYM-350).
  - Your stats: the reps go under the date when a day is blank, and the bars show no numbers past 8 workouts: fine for now (GYM-358).
  - Finish workout hides while the keyboard is open: fine (GYM-355).
  - "Finish: see your stats" waits until every set is checked: good (GYM-356).
  - The mockups are updated to the new Workout page before the merge.

## 2026-12-26 (chat: the Android download)
- Ryan, trying the Android test download on his phone: "After I press let's go to the workout, the app shuts down and closes." Fixed in the Android build settings; no screen changed. (GYM-370, PR 1104)
- After getting the fixed download: "Ok perfect let's post this to git". Claude's call: finish the checks, then ask him before merging.

## 2026-12-27 (voice, then a tap: misspelled exercise names)
- Ryan, by voice: "there's some misspelled words like dumbbell", "look through all of them and make sure that the spelling is correct and accurate". All 2,871 names were read and 28 were wrong. Asked whether to fix them, he tapped "Fix all, hide the double": the 28 are corrected with ids unchanged, and the misspelled copy of Dumbbell Reverse grip Biceps Curl is hidden from the lists. (GYM-399, issue 1134)

## 2026-12-27 (a card, answered by voice: doubled exercises)
- Asked what to do with two exercises that are in the library twice and two that share the name Frog Crunch, Ryan said by voice: "Okay. Whatever your recommendation is." The recommendation was: keep Dumbbell One Arm Lunge and Side Lying External Rotation and hide their copies (Dumbbell Contralateral Forward Lunge, Bodyweight Side Lying Shoulder External Rotation), and rename the second Frog Crunch to Frog Tuck Crunch. Ids stay and nothing is deleted. (GYM-39, issues 989 and 993)

## 2026-12-27 (voice, text and a card: machine exercises)
- Ryan by voice: "we might be missing some workouts, especially some machine style workouts." 47 machine and Smith exercises from GYM-400 (issue 1135) were built in three steps, each on his go. He wrote "Looks great" about them.
- Asked "Write up all 47 for the library now?", he picked "Yes, write up all 47" and said by voice: "Yes, right, all 47." They reach the phone with the one big model update, not before.

## 2026-12-29 (voice: small workout problems)
- Asked on 2026-12-23 whether to fix three small workout problems, and reminded of "this week's workout app changes" on a call, Ryan said: "let's do the rename. And the workout app changes." Claude's reading: a yes to those three (the rename he named first is the gymbro folder rename, already merged). One was already fixed (GYM-355). The empty exercise list is fixed in PR 1091 (GYM-372), which is not merged yet. The third is that renaming a workout after saving it now renames the saved copy. (GYM-416)

## 2026-12-29 (voice, then a tap: every exercise in the app)
- Ryan, by voice: "I'd like everything added to the app. All the exercises added to the app and make sure they're searchable." On the card "Start adding all 12,034 exercises to the app and GitHub?" he tapped "Yes, download each when opened": the app stays small, and a model needs internet the first time it is opened. (GYM-417, issue 1166)
- The models download from the project's public GitHub folder `new-models/`, because the server is paused. If many people use the app, GitHub may slow the downloads down; `EXPO_PUBLIC_MODELS_URL` moves them to another place without other changes.
- Nothing older is deleted. The older models are only no longer packed into the app.
## 2026-12-26 (chat, trying build 1.3 on his Pixel: the Workout page)
- "Finish see stats should change to add workout we already have a finish button." The orange button after the last set says Add workout and opens the exercise list for the same workout. (GYM-373)
- "The finish button should be shown at the last workout". Our reading: the white Finish workout button shows on the last exercise only. This replaces the part of GYM-355 that kept it on every exercise. (GYM-374)
- "When you select the lower set the button and sets get covered". The open set and its button move above the keyboard. (GYM-375)
- "It should remember my lift weights and number of reps". Each set starts with its own weight and reps from last time. With no last time, Ryan: "it should take the weight of the first set and add 5 and it should copy the number or reps from the previous rep unless they have data set on the workout". Our reading: the set just done, plus 5 lb. (GYM-376, GYM-392)
- "When I click away from the expansed set it should collapse and when I click it again it will expand". (GYM-377) So there is no Close set button: "there should be a closed set button just clock away", read as "shouldn't". (GYM-382)
- "When I pick a set it should put me on the weight with the key board opened ready to type in a weight". The keyboard stays closed when the page opens. (GYM-378)
- "When I tape the 3d rendering it should start playing. There should be a setting to turn this off this is two separate tickets". Claude's call: a second tap pauses, and the switch is in Workout settings, on to begin with. (GYM-379, GYM-380)
- "Sometimes I try to swipe and nothing happens. I need to swipe a few times to get it to work. It should be more sensitive". (GYM-381)
- "I might want to add another set can we add a button to the bottom set indicating to add a set". The plus at the top stays. (GYM-383)
- "i need some separation or indicator to tell me that's set and not rep". The words, the box and the round white buttons are our proposal. (GYM-384)
- "when I hit set done it should close the keyboard and set and move me to the next set", then "When I close a set it should bring me to the next set with the keyboard up asking what is my desired weight". After the last set the keyboard closes: our reading. (GYM-388)
- "I typed in 230 and I got 30 on display": every digit counts. (GYM-390)
- "after changing the weight I want to increase the reps by 1 but I need to click on the + button twice". "It should just add a rep and close the keyboard". (GYM-391)
- About "Workouts that day" on the calendar: "we should give the user the ability to press save workout". Claude's call: the same button on the day card in Workout history. (GYM-395)
- "Make all these into tickets", with the GitHub number shown to him, then "Start working on these tickets I'm giving you".

## 2026-12-27 (chat, trying Pixel build 1.4)
- "On the 3D model I can't pitch up and down". Claude's call: any drag on the model moves the model, and the page scrolls from beside it. (GYM-398)

## 2026-12-30 (chat, trying Pixel build 1.5)
- About Save for offline on the Workout page: "I think this should be a button that has a down arrow. And not its own section. Since this has been downloaded the button should be gray". (GYM-434)

## 2026-12-30 (voice, exercise list sizes)
- A setting for the exercise bars: "a thin bar where there's no tiles", "a small bar, which it's currently at", medium and large with larger pictures, and "a tile version, where it's just tiles", "with the name on the tile". "When I favorite something, that the favorite shows up first." It sits in Workout settings and starts on Small: our reading. (GYM-448)
## 2026-12-27 and 2026-12-30 (chat, then voice: the All tile)
- "One of the muscle group tiles needs to be in select all", then on his phone: "when you click on the muscle groups, in the upper left tile should be an all button" and "It says no muscle groups picked yet. It should say all muscle groups are selected." So All is the first tile and is on until a group is picked. (GYM-396, #1131)
- All has a star, on from the start: "I want the all button to stay in the upper left hand corner no matter what", "you can unselect it if you want, right? And it will stay in the upper left hand corner. But if you press the star will move that all the way down to the very end." A selected tile keeps its thin orange outline. (GYM-445, #1195)
## 2026-12-30 (chat, at the gym on Pixel build 1.5)
- "There is no way to remove a set". Claude's call: a Remove link inside the open set, for any set, with Undo in its place instead of a question. Minus beside Number of sets stays. (GYM-441, issue 1191)
## 2026-12-30 (chat, on Pixel build 1.5: the number keyboard)
- "When I add another set and have the number keyboard up it should not minimize". Claude's reading: Set done, Add a set, and plus beside Number of sets. The cursor stays where it is, or goes to the weight of the set that opens. It replaces GYM-391 for that plus only. (GYM-440)
## 2026-12-31 (voice: workout dates)
- "I forgot to close my workout yesterday": after finishing, the date can be changed. (GYM-461, issue 1212)
- A workout left open for longer than 8 hours closes by itself. It ends at the last entry "plus 15 minutes". Counting the 8 hours from the last set was Claude's suggestion, and he said yes. (GYM-462, issue 1213)
## 2026-12-31 (voice, then a tap: change an exercise)
- A friend told him his machine has another name, "but I already have all these reps and sets and everything attached to it": change the exercise to the right one and keep its sets, during a workout and on finished ones. Claude's calls: where the buttons are, asking before joining two exercises, and one workout at a time. (GYM-463, issue 1214)
- The button is an arrow going round backwards, so it doesn't take up room from the workout. (GYM-463)
## 2026-12-31 (chat, at the gym on Pixel build 1.6, then a tap: last time's numbers)
- "It would be nice to remember what I did last time by remembering what I did and leave the number or reps sets and weight the same as last time". Tapped "Build it for 1.7": a saved workout opens with last time's sets, weight and reps for exercises done before, and with the saved numbers for the others. (GYM-470, issue 1221)
## 2026-12-31 (chat: turning downloads off, and the data warning)
- "We need a setting where we can turn on and off the image download", read as the 3D animation, since the pictures are inside the app. Then: "We also need warning to the user about the data being used", read as mobile data. Then: "Let's start these 4 tickets". Claude's calls: a third choice, Wi-Fi only; the warning shows once to everybody, not only on mobile data; the down arrow always downloads the one exercise. (GYM-464, issue 1215, and GYM-465, issue 1216)
## 2026-12-31 (chat, at the gym on Pixel build 1.6, then a tap: swimming and cardio by time)
- "Swimming doesn't have the right scale. There is no sets and reps there is only time you went swimming". He tapped "Swimming only", then wrote "No we need to do other workouts", read as swimming and other cardio. Claude's calls: the list of 54 exercises, starting at 30 minutes, steps of 5, and time training is never less than the times logged. (GYM-471, issue 1223)

## 2026-12-31 (chat: unchecking a set)
- "I want to be able to press the green check mark" and the set is not done again. Keeping the weight and reps, and opening the set, were Claude's choices. (GYM-468, issue 1219)

## 2026-12-31 (chat: the keyboard's check mark key)
- "I should be able to press the check mark button to go to the number of reps and then you press it one more time and you move to the next set at the bottom nothing would happen other then the green check mark showing". Claude's choices: a done set stays done, the next set is the one below, and the keyboard closes after the bottom set. (GYM-469, issue 1220)
## 2026-12-31 (chat: terms of service)
- "when I Install a program it usually tells are you ok with our terms and service", "Ticket make a terms and service", then "Let's start these 4 tickets". The app asks once, before anything else. Claude's calls: one I agree button, asking again when the terms change in a way that matters, and everything the text says. The text is a draft until Ryan fills the blanks and a lawyer has read it. (GYM-466, GYM-467, issues 1217 and 1218)
## 2026-12-31 (voice: workout timer)
- "I should have a timer", "at the very top, right next to my icon". Then: "the timer should be your full workout. And it should just be up top", and "why can't we include it with 1.7?". Still no rest timer (GYM-85). Counting seconds, and nothing to tap or pause, were Claude's choices. (GYM-473, issue 1224)
## 2027-01-01 (chat: the ten older features, one by one)
- Past workouts, the smaller version: yes. Fix the sets of a finished workout and add a missed one, both on the day tapped in the calendar. No page of their own and no typing a workout as text. (GYM-912, issue 912)
- Search that forgives typos and knows gym shorthand: yes, on Pick exercises and in Change exercise, over the whole library. Home's hidden box is left alone. (GYM-911, issue 911)
## 2027-01-01 (chat: Cursor's review)
- Yes to five fixes: made-up workouts out, no flash after Finish, different menu icons, README and project report up to date, security updates. (GYM-474 to GYM-478, issues 1225 to 1229)
- "ok is there a 3d modle for all 4", then "Yeah, let's build them.": Sauna, Steam Room, Hot Tub and Cold Plunge get 3D models in place of the drawn pictures, with no muscles in red. (GYM-472, issue 1222)
- "I STILL DONT WANT TO HAVE TO LOGIN BECAUSE WE ARE STILL WORKING ON THE APP": builds keep opening without a login.
- Catch wrong numbers: yes. A typed weight more than 15 percent off last time is asked about, and a decimal comma is read as a point. (GYM-917, issue 917)
- Up to 20 sets for one exercise: yes, only the limit. The standard number of sets stays at most 10. (GYM-915, issue 915)

## 2027-01-01 (chat: three more of the ten older features, for the build after 1.8)
- After Finish, say the workout is saved on this phone only: yes ("Okay, sounds good."). Ryan asked for it on 2026-12-27: "A message needs to Tell the user after finishing a workout. That the data is saved on the phone and not on the cloud", then "Make it a ticket". Claude's call: the wording, that it stays on the page, that it shows after every workout, and that it steps aside while saving fails. (GYM-397, issue 1132)
- One-tap sets, plus and minus for weight and reps on every set, and the screen staying on in a workout: yes, the full version ("lets get both add everything"). Claude's call: after one tap the next set opens without the keyboard, and no setting for the screen. (GYM-916, issue 916)
- Fresh ideas on Home and a Never tried filter on Pick exercises: yes, both ("lets get both add everything"). Claude's call: the card is the last thing on Home, and its Equipment choice is its own. (GYM-908, issue 908)

## 2027-01-01 and 2027-01-02 (chat: picking exercises)
- "I should be able to select this workout after pressing the details." Claude's call: the details page keeps a bar at the bottom with Pick this exercise, then "Picked for today", Remove and Add exercise. (GYM-480, issue 1232)
- "Keep the order and my last search, and clear the search only after I've selected a workout." Claude's call: selected means Add exercise is pressed, not the first pick; the filters stay then; Finish, Stop, a saved workout and Not trained lately start the list over; nothing is kept when the app closes. (GYM-481, issue 1231)
- "When I pick multiple excerise it should list them and show me I'm adding two or more". Claude's call: two names and "+3 more", a tap shows all with a cross to remove each, and the button says "Add 3 exercises". (GYM-482, issue 1233)
- "I would like to number the workouts example #12001 or #2". Read as every exercise in the library. Claude's call: the 250 most common first, the rest A to Z, new ones after the last number. (GYM-483, issue 1234)
- "Just be complete. All the open tickets that we created last night": read as the go to build these four and the workout time tickets.

## 2027-01-02 (chat: the gear on Pick exercises)
- "Let's move the word filters over to the right. And on the left-hand side, can we have a gearbox that would basically be the settings for the muscles?" Claude's call: a sheet called List settings, with a button to all workout settings at the end, and the app's gear drawing got teeth, in the menu too, because it looked like a sun. (GYM-493, issue 1244)
- "We also have where the settings of the icons where they currently are. I think that's a good spot. But there needs to be a second location". One setting in two places. (GYM-494, issue 1245)
- "setting default muscle groups and being able to uncheck all as the default and set something else as the default". Claude's call, not answered by Ryan: with None the list still shows every exercise. Also Claude's call: a new default shows at once when nothing was chosen for today, and applies again after Finish and Stop; with All, the groups of the last workout stay selected after Finish, as before. (GYM-495, issue 1246)
- "Yes build out the gear ticket": the go for these three.
