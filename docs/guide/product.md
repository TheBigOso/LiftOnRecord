# What the app is: flow, navigation and every feature asked for

Moved word for word out of CLAUDE.md on 2026-12-21 to keep sessions small. Where this file and `docs/decisions-summary.md` differ, the summary wins. Open this file only when the job needs it.

Social, Leaderboard, AI coach, Pro and ads, progress photos and the Developer panel are hidden and in the backlog.

## What we're building
**Lift On Record** (liftonrecord.com), a gym and fitness app built around Ryan's own library of **2,871+ custom 3D exercise animations** on the light-gray **Studio clay** character, with the working muscles highlighted. The library is the main thing that sets this app apart; competitors claim 400 to 1,600 exercises and none show working muscles on a 3D body.

### The flow (storyboard steps)
1. **Sign in:** email and password, magic link, and OAuth sign-in with Apple, Facebook and Google. Optional two-factor authentication (authenticator app, phone backup); required for admin accounts.
2. **Workout settings (not asked at sign-in):** in Profile and the ☰ menu. "What are you looking for?" Strength, Endurance, HIIT, One-rep max, Muscle size; then a style: push-pull-legs, upper/lower, full body, bro split, pyramid 10-8-6-4-2, reverse pyramid, 5x5, straight sets, drop sets, supersets. A **This week's focus** switch at the top of the Workout tab changes the goal week to week. Goal and style decide what comes next and the reps per set.
3. **Home (one endless scroll):** ☰ menu and search bar at the top, then the seven muscle group tiles (★ favorites first), ★ favorite exercises, recent workouts, and a last-session stats card. Everything is tappable.
4. **Muscle group list:** every exercise in the group, each with a small looping animated preview. Tap one to open the player.
5. **Exercise page** (opens the exercise you picked; formerly the "RepRig player"): Studio clay animation with muscle highlights, sets and reps from the routine, quick weight and reps entry prefilled with last time's numbers; below it the forum (comments), the suggestion box, and a Your stats card.
6. **Next exercise:** the routine picks it and the app flows straight into the player.
7. **Stats:** per exercise, Week · Month · Quarter · Year views (top weight, weight moved, strength ÷ body weight, sessions, change, chart), plus this session vs last and where you left off. An overall weight score for 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time, the same ranges as the leaderboards.

### Navigation (on every screen, no exceptions)
- **☰ menu:** Exercises, Profile, Workout settings, Saved workouts, AI coach, Friends & challenges, Settings, Privacy.
- **Bottom tab bar:** Home · Social · Workout (the workout in progress, or Start workout) · Leaderboard · AI coach. Leaderboard replaced Exercises on 2026-12-02 (GYM-67): picking exercises is reached from the Workout page ("Pick today's exercises"), the Home muscle group tiles and the Exercises line in the menu.
- **Removed 2026-12-02 (GYM-81):** the Workout tab page, the separate muscle group page and Repeat a recent workout. The Workout button opens Pick exercises, or the workout in progress. Where the line above or older tickets mention those pages, GYM-81 wins.

### Features Ryan has asked for
- **Muscle groups** are everyday names, not scientific: Chest, Back, Shoulders, Arms, Legs, Glutes, Core. Scientific muscle names stay only in the player's highlights.
- **Search** at the top of Home finds muscle groups first, then exercises, and understands nicknames (pecs, lats, abs).
- **Favorites:** star exercises and muscle groups; starred ones go to the top everywhere.
- **Profile:** a profile name with a #tag number (e.g. TheBigOso#7777; names can repeat, name + number is unique; users can pick their number), which is what others see, first and last name (private), login email, optional phone, custom profile picture, height, body weight logged over time with a trend chart, and a private progress photo timeline with side-by-side compare.
- **Open comments** on every exercise that all users see. Comments are never hidden automatically. Reports notify Ryan, and Ryan replies with an "App team" badge.
- **Suggestion box** on every exercise ("Something wrong with this exercise?"), private to Ryan. Ryan is notified, replies to the user (shown under My suggestions), and marks it fixed or dismissed.
- **Daily AI feedback report:** each morning AI groups new suggestions by exercise, researches them, gives a verdict, a recommended fix, a paste-ready prompt and a drafted reply. No report on days with nothing new.
- **AI coach:** talk or type; suggests exercises, sets and reps from the user's own logs and routine; "Apply to workout" fills the player. Only suggests exercises in the library. If someone mentions pain, it says to stop and see a professional.
- **Friends:** add by name, email, invite link, QR code, Facebook friends who use the app, or phone contacts. **Sharing is off by default**; each user chooses what friends see.
- **Competitions:** friend leaderboards (volume, streaks, most improved, records), leaderboard columns for **total weight moved** (weight × reps × sets) and **strength ÷ body weight**, an opt-in **world ranking** (per exercise and overall, weight-class and age filters, profile name#tag only), and challenges. Every board offers 30 days to all time and **opens on the last 90 days**. Opted-in users only. No cheating: any lift more than 20 lb over the user's previous best is held from leaderboards until reviewed (a video can clear it faster).
- **Sharing workouts, routines and rep schemes** by link or QR; others save an editable copy. Weights stay private unless included.
- **Form videos:** users add a YouTube link or a 60-second video of themselves on any exercise.
- **Exercise guide:** numbered step-by-step instructions tied to the animation, common mistakes and safety cues, and "Why it works" summaries backed by real, checked research (PubMed, Cochrane, ACSM, NSCA), reviewed by a kinesiologist or physical therapist. Never invent a study.
- **Stretching:** a Stretching tile with every stretch by body area, hold timers with left/right sides, warm-up and cool-down routines, and "Stretch what you trained" after workouts.
- **Cardio (built last):** timed runs (quarter mile, mile, 5K), treadmill, StairMaster, stationary and outdoor bikes, rower, elliptical; easy logging, optional GPS, best times, cardio leaderboards with pace-based cheat checks.
- **Future:** a 360° walkaround video of someone doing a new exercise becomes a draft Studio clay animation for Ryan to review.

## Decisions already made (don't reopen without asking)
- **App name: Lift On Record** (liftonrecord.com, registered 2026-12-20; GYM-324). Written **Lift On Record** for people, **LiftOnRecord** where one word is needed (the name under the phone icon, the package name), **liftonrecord** only in addresses and schemes. Never all lowercase in prose or on screen: "liftonrecord" misreads as "Lifton Record". This replaces MusclePicker, which lasted one day (GYM-313, 2026-12-19). The player screen is called the **Exercise** page; don't use "RepRig" for it. RepRig stays the name of the 3D rig and player inside the project. The repo is still **TheBigOso/MusclePicker** (renamed from TheBigOso/gym on 2026-12-19); renaming it again is Ryan's call, and GitHub redirects the old address after a rename. The Expo app lives in the `liftonrecord/` folder (renamed from `gymbro/` on 2026-12-21). Left as gymbro on purpose: the storage names on phones (renaming them would hide saved workouts), the server, database login and subscription product names, and the EAS slug (it has to be renamed in the Expo dashboard first).
- **Stack (Ryan, 2026-12-03, GYM-100):** Rust for backend services, React Native + Expo for the app, TypeScript for the app and edge functions, Postgres on Supabase for data.
- **Backend:** Postgres on Supabase (Auth, Storage, edge functions, cron). Row-level security on every table. JSONB only for genuinely loose fields.
- **App:** one codebase with React Native + Expo (Expo Router), exported to the web. The Expo app lives in the `liftonrecord/` folder; Rust services go in `services/` when the first one is built.
- **Platforms:** Chrome and Edge on Windows and Mac; iPhone (iOS 16+); Android (8.0+); iPad and Android tablets. Responsive: phone, tablet (two panes), desktop.
- **Content:** exercises and animations come from Ryan's server (Supabase Storage + CDN), not bundled. The app stays under a 50 MB install budget. Fixes reach users without an app update.
- **Offline:** no offline downloads in the first build (Ryan, 2026-12-05, GYM-124). Logging works offline and syncs later without duplicates. With no signal, videos show "No connection. The video will play when you are back online."
- **References:** look at the American College of Sports Medicine (ACSM, https://acsm.org/) first whenever it covers the topic, then other peer-reviewed sources, then reputable websites. Recommended by a physical therapist. ACSM is preferred, not required: if it has nothing on the exact exercise, say so and use the next source. Rules are in `.claude/skills/acsm-references/SKILL.md`; the later review is GYM-64.
- **Character:** Studio clay, male only for now; leave a hook for a male/female switch. Never rename library exercises.
- **Look (from the mockups):** black, orange and white. Black is the main background (#0A0A0A); lettering is white (#FFFFFF) on dark backgrounds, and black and bold where it sits on the orange (Ryan, 2026-12-12: white on the bright orange is 2.6 to 1 and fails the readability standard, black bold is 8.0 to 1 and passes); bright orange (#FF7A1A) sits behind the lettering on buttons, selected chips, tabs and badges, and is used for icons and accent text on black (Ryan chose the bright orange over a deeper, higher-contrast one); neutral greys for secondary text. Space Grotesk headings, Inter body text.

## Open questions
- Pricing and free-tier limits.
- Which of the 12 research ideas to approve (`research/idea-tickets.md`).
- Whether to support phones older than iOS 16 / Android 8 (would need lighter animations).
- Optional sign-in with GitHub, ChatGPT or Claude to avoid storing user data (parked; revisit later).
