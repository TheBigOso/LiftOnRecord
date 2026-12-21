# CLAUDE.md: Lift On Record (gym app)

Read this before doing anything in this repo. It records what Ryan (TheBigOso, the owner) wants, the decisions already made, and the rules every build run follows. If a request conflicts with this file, ask Ryan before acting.

## Where the plan lives
- **Project report:** `docs/project-report.md` (the overview of everything below, for people and new chats).
- **Tickets:** `frontend-tickets.md` (layers, tickets GYM-00 to GYM-38, 191 skill-tagged sub-tasks).
- **Decisions log:** `docs/decisions.md`, everything Ryan has said he wants, dated (Steve's source of truth).
- **Steve, the project manager:** `.claude/agents/steve-l1/l2/l3.md`. Import them with `bash create-issues.sh`.
- **Research:** `research/` (competitor matrix, ideas, what users hate, 12 idea tickets waiting for approval).
- **Storyboard and ticket table:** https://claude.ai/artifact/Twsrp2JE8y8xZVzdYgzkHC
- **Clickable mockups of every screen:** https://claude.ai/artifact/Ch5f4PkAY4xZsDX1di8zpT
- **Animation library lessons:** `skills.md`, `memory.md` (from building the exercise library).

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

## Guardrails
- **Privacy first.** Nothing is shared with friends until the user turns it on. Consent screens use the exact short copy in GYM-20: three lines at most, two equal-sized buttons. Contacts are hashed on the phone and never uploaded. Enforce privacy in the database, not just the UI.
- **Honest pricing (before launch).** Plain free-tier limits, a reminder before any trial charges, one-tap cancel. Surprise charges are the top complaint about competitors.
- **Secure logins.** Social sign-in only through OAuth (PKCE); never store social passwords. Admin accounts must use two-factor authentication.
- **AI calls only from server-side edge functions.** No API keys in the app. Per-user daily limits.
- **Nothing joins the library or a layer without Ryan's approval** (AI drafts, research ideas labelled `needs-approval`).
- **Design before build.** Changes to screens are made in the mockups first, then built.

## How work is done
**Ticket rules (GYM-100):** every ticket has three parts: what Ryan said, how to build it, and how it is tested. Use `docs/tickets/TEMPLATE.md`; a ticket missing a part is sent back. While building, every function and every screen's layout is checked once per size (phone, tablet, computer). The full 10 runs per function and per size are done once, right before the Approve that merges the work, and the counts go in the change note (see "Cost and pace" below). Nothing ships until its check task passes.

**Wire diagram approved:** Ryan approved the wire diagram on 2026-12-05 (GYM-100), so building has started. The start sequence below is done.

**Start sequence (in this order, before any building):** 1. GYM-30 update Claude and all Claude plugins → 2. GYM-00 create the GitHub issues → 3. GYM-31 update the tickets → 4. GYM-38 design: Workout settings and the weekly focus switch, and every mockup screen at phone, tablet and desktop sizes → 5. GYM-32 Ryan reviews and approves the storyboard flow and mockups. Building starts only after Ryan's sign-off is in `docs/decisions.md`.

1. **Layers, most important first.** 0 Foundation → 1 Browse and play → 2 Train and track → 3 Quality loop → 4 Social and AI → 5 Future. Finish and ship a layer before starting the next.
2. **One skill lane per run.** Every sub-task (GYM-xx.n) has one `skill:` label. Pick sub-tasks with one label, load only that lane's skills (table below), finish them, then move to the next lane.
3. **Granular and specific.** Each sub-task is small enough for one run and has a clear done condition. Check the parent ticket's acceptance boxes when done.
4. **New ideas** become issues from the "Gym app ticket" template with the `needs-approval` label.
5. **Dispatch:** every ticket has a ready-to-paste prompt in `dispatch-prompts.md`, so Ryan can start work from his phone.
6. **Big batch jobs** (e.g. exercise animation batches): at most three helper agents at a time (see "Cost and pace" below). Render videos on Ryan's PC, not the sandbox.

### Proof of every change
Every edit, however small, ships with evidence Ryan can look at without running anything.
- **Screenshots** of every screen the change touches, always at all three sizes: phone (390 px), tablet (1024 px) and desktop (1440 px). Show before and after side by side when something existing changed.
- **Visual diff:** for changed screens, a third image with the changed areas highlighted (Playwright screenshot comparison), plus a plain-words summary of the code diff.
- **A short screen recording** (10 to 30 seconds, MP4 or GIF) for anything that moves or flows: animations, navigation, forms, offline/sync behaviour. Web: Playwright `recordVideo`; phones: Maestro `startRecording`.
- **Backend-only changes** (database, edge functions, scripts): a screenshot or pasted output of the tests passing and of a sample query or API response.
- **A change document** at `docs/changes/<sub-task id>.md` (e.g. `docs/changes/GYM-07.2.md`) using `docs/changes/TEMPLATE.md`: what changed and why, files touched, how it was tested, the screenshots and recording embedded, anything left undone, and how to undo it.
- Save screenshots and recordings under `docs/changes/media/<sub-task id>/`, link them in the change document, and embed them in the pull request description (which uses `.github/pull_request_template.md`).
- A pull request without its proof isn't ready for review.

### Independent validation (before Ryan sees anything)
- Builders test their own work, but nothing reaches Ryan until a **separate validation run** has checked it. The validator starts fresh (it didn't write the code), loads only the `qa` skill, and physically goes through the changed parts of the app on web, iPhone and Android: every button, link, video, selection, form and document the change touches, plus obvious wrong inputs.
- It writes `docs/validation/<sub-task id>.md` and adds the `validated` label only when everything passes. Failures go back to the builder, not to Ryan.
- **Release gate (GYM-80):** nothing goes to production until the check task of its ticket (the `skill:qa` sub-task, normally the last one) is closed and `validated`. Every new ticket must end with a check task. Each release writes `docs/reviews/release-<date>.md` and is rechecked in production afterwards.
- **Daily full-app walkthrough** (GYM-28): every morning the whole app is checked on web, iPhone and Android: all screens, buttons and links; every video (full library weekly); the AI coach chat; comments; the suggestion box; every selection; search; offline; sign-in; docs links. Ryan gets a daily report, and each new failure becomes a `bug` issue.

### Steve, the project manager
- Steve (`.claude/agents/steve-l1/l2/l3.md`) represents Ryan's intent. His source of truth is `docs/decisions.md` (everything Ryan has said, dated; newest wins), then this file, the tickets and the mockups.
- **Review order for every pull request:** builder → independent validation (`validated`) → Steve (`steve-approved`) → Ryan approves → merge. Only Ryan merges.
- Builders ask Steve "does Ryan want X?" instead of guessing. If the sources don't answer it, Steve asks Ryan with a `Steve asks:` GitHub issue (push notification via a mention, one-tap checkboxes), logs Ryan's answer in `docs/decisions.md`, and tells the builder.
- When Ryan adds or changes a want anywhere, it goes into `docs/decisions.md` the same day.

### The team: one named specialist per lane
Each specialist does only their own job and loads only their own skills. Names are short and easy to spell; refer to them as "Title / Name".

| Specialist | Lane | Job | File |
|---|---|---|---|
| Project Manager / Steve | — | Checks every change against what Ryan asked for, asks Ryan when something isn't decided, keeps GitHub in sync. | `.claude/agents/steve-l1/l2/l3.md` |
| Designer / Jane | `skill:design` | Storyboard, mockups, design tokens and screen layouts; design only, Amy builds it | `.claude/agents/jane-l1/l2/l3.md` |
| Note Taker / Nancy | — | Captures every idea Ryan gives (voice or chat) as a dated entry in docs/decisions.md and a draft ticket, then hands it to Steve to confirm. Only takes notes; never builds. | `.claude/agents/nancy-l1/l2/l3.md` |
| Database / Dave | `skill:postgres` | Supabase Postgres: tables, migrations, row-level security, indexes, SQL views, RPCs, storage buckets, cron. | `.claude/agents/dave-l1/l2/l3.md` |
| App Screens / Amy | `skill:expo-app` | Builds the screens: Expo Router navigation, tab bar, responsive layouts, design tokens from the mockups, black/orange/white look. | `.claude/agents/amy-l1/l2/l3.md` |
| Sign-in and Security / Sam | `skill:auth` | Email, magic link, OAuth (Apple, Facebook, Google), two-factor, account linking, profile name#tag rules on the auth side. | `.claude/agents/sam-l1/l2/l3.md` |
| Builds and Releases / Mike | `skill:devops` | GitHub labels and board, CI, EAS builds, app store releases, schedules, plugin and skill installs. | `.claude/agents/mike-l1/l2/l3.md` |
| 3D Animation / Tom | `skill:3d-player` | Studio clay GLB models, animation playback, muscle highlights, camera angles, looping previews, frame rate on old phones. | `.claude/agents/tom-l1/l2/l3.md` |
| Exercise Expert / Kate | `skill:gym-domain` | Exercise names, the seven everyday muscle groups, muscle mapping, push/pull classification, exercise science. | `.claude/agents/kate-l1/l2/l3.md` |
| Offline and Sync / Ben | `skill:offline-sync` | Exercise catalog versions, media cache, offline downloads, local storage, sync queue without duplicates. | `.claude/agents/ben-l1/l2/l3.md` |
| Phone Features / Lisa | `skill:device` | Contacts hashing, camera and photos, video upload, share sheet, deep links, notifications, voice input. | `.claude/agents/lisa-l1/l2/l3.md` |
| Charts and Stats / Emma | `skill:charts` | Stats charts and numbers: weight moved, strength ÷ body weight, every time range from 30 days to all time. | `.claude/agents/emma-l1/l2/l3.md` |
| AI Coach / Max | `skill:ai` | Claude API in edge functions: the AI coach, the daily feedback report, prompts, safety, limits. | `.claude/agents/max-l1/l2/l3.md` |
| Tester / Jill | `skill:qa` | Writes and runs the tests while building: unit, Playwright on Chrome and Edge, Maestro on phones, visual diffs, proof of every change. | `.claude/agents/jill-l1/l2/l3.md` |
| Validator / Rachel | — | The independent second check. Didn't build the change; physically tries every button, link, video, selection, form and document it touches on web, iPhone and Android, then writes the validation report. Also runs the daily walkthrough. | `.claude/agents/rachel-l1/l2/l3.md` |
| Researcher / Rob | `skill:research` | Competitor research (including the stats other apps track), web crawling, feasibility studies, writing new skills. | `.claude/agents/rob-l1/l2/l3.md` |

### Levels: every specialist has an L1, L2 and L3
| Level | Model | Used for |
|---|---|---|
| **L1** | Haiku (the base model), low effort | Quick, simple, fully-specified tasks: small edits, routine tests, renames, filling in data. Unclear or failed twice → hand up to L2. |
| **L2** | Sonnet (one model up), **high effort** | The main builder for most sub-tasks. Design questions → hand up to L3. |
| **L3** | Fable (Mythos is not publicly available) | Designs the approach and lays the groundwork for the lane, makes sure the lane's tickets are correct, specific and complete before L1 and L2 start, reviews the hard parts, and **works with Steve so every worker always has a ready ticket and no one sits idle.** |

Each run starts with the lane's L3 checking the tickets, then L2 builds (L1 takes the simple pieces). Files are named `<name>-l1.md`, `<name>-l2.md`, `<name>-l3.md` in `.claude/agents/`.

**Daily meetup (GYM-37):** every morning Steve (L3) runs a meetup with each lane's L3, Rob brings research that goes a little deeper each day (other apps, the web, forums; `docs/research-backlog.md`), Jane sketches the best ideas, Nancy writes `docs/meetings/YYYY-MM-DD.md`, and ideas become `needs-approval` issues. Ryan gets one short summary a day.

How work flows: **Nancy** writes down what Ryan says → **Steve** turns it into tickets → **Jane** designs any screen changes in the mockups for Ryan's OK → Steve hands each sub-task to the lane's specialist → the specialist builds it with **Jill**'s tests and proof → **Rachel** validates it independently → **Steve** checks it against Ryan's decisions → **Ryan** approves.

### Skill routing table
| Label | Load these skills | Ignore |
|---|---|---|
| `skill:postgres` | Supabase plugin (supabase, supabase-postgres-best-practices, MCP on a test project), pg-aiguide | Expo, 3D |
| `skill:expo-app` | Expo plugin (expo-router, expo-design-system, expo-native-ui, expo-ui, expo-animation, expo-data-fetching), frontend-design, vercel-react-native-skills, web-design-guidelines, mobile-accessibility | Postgres internals, 3D |
| `skill:auth` | supabase (auth), auth-notes (Apple 4.8, Meta review) | 3D, charts |
| `skill:devops` | Expo plugin (eas-workflows, eas-app-stores, eas-update, eas-observe), GitHub plugin, Sentry | 3D |
| `skill:3d-player` | gym-3d-player (plus reviewed threejs / native-three-r3f references) | Postgres, auth |
| `skill:gym-domain` | gym-domain (from skills.md, memory.md), exercise-science, acsm-references | everything else |
| `skill:offline-sync` | offline-sync, expo-data-fetching | 3D |
| `skill:device` | device | 3D, Postgres internals |
| `skill:charts` | charts | 3D, auth |
| `skill:ai` | claude-api, ai-features, exercise-science, acsm-references | 3D, device |
| `skill:qa` | qa, Playwright CLI and MCP, Maestro MCP, supabase (security audit), supabase-pentest-skills (test project only) | 3D |
| `skill:research` | Firecrawl, Exa, deep-research, skill-creator, acsm-references | — |

Skills that don't exist yet are created in GYM-24 under `.claude/skills/`. Researched picks, sources and licence notes are in `docs/skills-shortlist.md`. Every lane also runs Anthropic's security-guidance plugin. Steve uses the official GitHub, code-review and pr-review-toolkit plugins and his own project-management skill (no non-commercial collections). The skills list was approved by Ryan on 2026-11-29 (round 2).

## How Ryan likes to work
- Never use the section symbol; write "section".
- When Ryan's approval is needed (e.g. a diff preview), end with a clickable Approve button instead of asking him to type "approve".
- Tickets must be very specific so a build run can follow them exactly.
- Wants to see every edit: screenshots and/or a video, a visual diff of what changed, and a document describing each change.
- Calls the project manager agent **Steve**; Steve checks every push against what Ryan said and asks him via push notification when something isn't decided.
- Wants an independent validation layer on every change and a daily walkthrough of the whole app, so what he sees is already proven solid.
- He often adds ideas mid-conversation by voice; capture each one as a ticket or sub-task and update the storyboard.
- Watches usage closely: he would rather wait for a smaller, finished batch than have ten things running at once. See "Cost and pace".

## Cost and pace (Ryan, 2026-12-19)
Usage ran out twice in December because too much ran at once and the same runs were paid for twice after restarts. These five rules come first when they clash with anything above.

1. **An approval covers one task only.** Ryan's yes applies to the thing in front of him, not to later work that looks like it. It carries forward only when he says "from now on" or "always". Anything written down as a standing rule is checked with him before it is used again, and a rule meant for one night is deleted when that night is over.
2. **Size it before starting.** Anything bigger than a single small change gets a plain estimate first (roughly how many hours, how many helpers, how many test runs). Nothing starts until Ryan says go.
3. **No open-ended work while Ryan is away.** "Do as much as you can" is not a plan. Agree a short named list of jobs, and stop at the end of it rather than finding more.
4. **Test light while building, heavy before the merge.** Ryan chose this on 2026-12-20, knowing it lets more reach him unchecked, because the checking was most of a batch's cost. While building: ONE run per check, at phone size only, and proof screenshots at phone size only. Only when a batch is about to be merged: the other two sizes, the full 10 runs, and proof at all three. Rebuild the web export as few times as possible and run several checks against one build. Runs that are owed are named in the change note, never skipped quietly, and a check is never deleted or weakened to make a batch pass.
5. **Small batches.** Three or four tickets at a time, built, checked and merged, then the next batch. Do not open a new batch while an earlier one is waiting for Ryan's Approve.

Also: keep a batch small enough that a surprise shows up within the hour, since batch A spent two hours before anyone learned that eight check scripts were already broken. At most three helper agents at a time; they share one slow test machine, so more helpers means queueing, timeouts and paying twice. A helper that stops is resumed, not restarted from the beginning.

## Open questions
- Pricing and free-tier limits.
- Which of the 12 research ideas to approve (`research/idea-tickets.md`).
- Whether to support phones older than iOS 16 / Android 8 (would need lighter animations).
- Optional sign-in with GitHub, ChatGPT or Claude to avoid storing user data (parked; revisit later).
