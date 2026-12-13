# Gym app front end: GitHub tickets

These tickets follow the storyboard (steps 1 to 8). They are grouped into layers, most important first. Finish a layer, ship it, then start the next; within a layer, build in the order listed. Each one is scoped so one agent run can finish it and check it against the acceptance criteria.

Shared rules for every ticket:
- Platforms: every feature must work on **Chrome and Edge on Windows and Mac**, on **iPhone**, on **Android phones**, and on **tablets** (iPad and Android), from one codebase (see GYM-22). The layout is responsive: it adapts from a phone to a tablet to a desktop window.
- Backend: **Postgres on Supabase**. Use Supabase Auth for sign-in, Supabase Storage for profile and progress photos, and plain SQL (with views for stats). Use JSONB only for genuinely loose fields.
- The player screen is called the **Exercise** page and always opens the exercise the user selected.
- Use the Studio clay character (male only for now). Leave a hook for a male/female switch later.
- Exercise data and animations are served from your server, not bundled in the app (see GYM-18). Do not rename exercises.
- Mobile first, but every screen must also work with a mouse and keyboard on desktop. Every tappable card goes somewhere; there are no dead ends.
- A ticket is done only when every acceptance box is checked and the screen has been opened and looked at.
- **Proof of every change.** Every change comes with proof: screenshots at all three sizes, phone 390 px, tablet 1024 px and desktop 1440 px, and/or a short screen recording, plus a change document in `docs/changes/` describing it. See "Proof of every change" in CLAUDE.md.
- **Independent validation before you see it.** A separate validation run that didn't write the code re-tests every change (every button, link, video, selection and document it touches), adds a visual diff, and writes a validation report. Only changes marked `validated` reach Ryan. See GYM-28 and CLAUDE.md.
- **Steve checks it against what Ryan asked for.** After validation, Steve (the project manager, `.claude/agents/steve.md`) checks every change against `docs/decisions.md`, CLAUDE.md and the ticket. Anything Ryan hasn't decided becomes a one-tap question to Ryan. Only `steve-approved` changes reach Ryan. See GYM-29.
- **Named specialists, three levels each.** Each skill lane has one named specialist who does only that work (e.g. Database / Dave for `skill:postgres`), in three levels: L1 (Haiku) for simple tasks, L2 (Sonnet, high effort) for most building, L3 (Fable) for design, groundwork and checking the tickets with Steve so no one sits idle. See the team table in CLAUDE.md and `.claude/agents/`.
- **Dispatch.** Each ticket has a ready-to-paste prompt in `dispatch-prompts.md` for running it from Ryan's phone.
- **One skill lane per run.** Each sub-task (GYM-xx.n) carries one `skill:` label. A build run picks sub-tasks with one label, loads only that lane's skills (see the routing table in CLAUDE.md), finishes them, then moves to the next lane.

---

## Build order at a glance

| Layer | Goal | Tickets |
|---|---|---|
| 0 | Foundation | **Start here, in order:** GYM-30 (update Claude plugins) → GYM-00 (GitHub issues) → GYM-31 (update tickets) → GYM-38 design (workout settings, all three sizes) → GYM-32 (approve the flow and mockups). **Then build:** GYM-24, GYM-29, GYM-37 (daily meetup), GYM-01, GYM-22, GYM-28, GYM-23 |
| 1 | Browse and play | GYM-02, GYM-18, GYM-05, GYM-06, GYM-07, GYM-35, GYM-40, GYM-39, GYM-13 |
| 2 | Train and track | GYM-03, GYM-11, GYM-08, GYM-09, GYM-10, GYM-33, GYM-14, GYM-42 |
| 3 | Quality loop | GYM-16, GYM-17, GYM-15, GYM-41 (future) |
| 4 | Social and AI | GYM-12, GYM-20, GYM-21, GYM-19, GYM-25, GYM-26, then GYM-36 (stretching) and GYM-34 (cardio) last |
| 5 | Future | GYM-27 |

## Skill lanes

Every sub-task belongs to exactly one lane. A build run works one lane at a time, with only that lane's skills loaded.

| Label | Covers | Where the skill comes from | Status |
|---|---|---|---|
| `skill:postgres` | Supabase Postgres: schema, migrations, row-level security, indexes, SQL views, RPCs, storage buckets, cron | Official Supabase plugin (both Postgres skills + MCP) and Timescale pg-aiguide (migration safety) | Pull in |
| `skill:design` | Storyboard, mockups canvas, design tokens, screen layouts (design only, no code) | Anthropic Frontend Design, Expo design-system, web-design-guidelines, mobile-accessibility | Pull in |
| `skill:expo-app` | Screens, Expo Router navigation, tab bar, responsive layouts, design tokens from the mockups | Expo plugin, Anthropic Frontend Design, Vercel React Native and web-design skills, mobile-accessibility, Callstack performance | Pull in + review |
| `skill:auth` | Email, magic link, Sign in with Apple, Facebook Login, account linking, Meta review | Supabase skill (auth) plus a short custom note on Apple and Meta rules | Pull in + write |
| `skill:devops` | GitHub labels and Project board, CI, EAS builds, store submission | Expo plugin (eas-workflows, eas-app-stores) | Pull in |
| `skill:3d-player` | Studio clay GLB models, animation playback, muscle highlights, camera angles, previews, frame rate | Write `gym-3d-player` from the library's lessons; reviewed CloudAI-X threejs-skills and native-three-r3f as reference | Research + write |
| `skill:gym-domain` | Exercise names, seven everyday groups, muscle mapping, push/pull classification, exercise science | Repo's skills.md and memory.md, plus our own `exercise-science` skill (NSCA/ACSM-based, reviewed by a kinesiologist or physical therapist) | Have most + write |
| `skill:offline-sync` | Catalog versioning, media cache, downloads, local SQLite, sync queue | Write custom | Research + write |
| `skill:device` | Contacts hashing, camera and photos, video, share sheet, deep links, notifications, voice | Write custom from Expo module docs | Research + write |
| `skill:charts` | Stats and trend charts | Write custom (react-native-svg) | Write |
| `skill:ai` | Claude API from edge functions, coach prompts, safety, limits, daily feedback report | Anthropic claude-api skill (built in) plus our own `ai-features` and `exercise-science` | Have + write |
| `skill:qa` | Unit tests, Maestro end-to-end on phones, Playwright on Chrome and Edge, visual diffs, independent validation, daily walkthrough, login and data-security checks | Microsoft Playwright CLI and MCP, Maestro MCP, security-guidance, supabase-pentest-skills (test project only), our own `qa` skill | Pull in + write |
| `skill:research` | Competitor research, web crawling, feasibility studies, writing new skills | Firecrawl and Exa plugins, Anthropic deep research and Skill Creator | Pull in |

---

# Layer 0: Foundation
Nothing works without these.

## GYM-30 Step 1: update Claude and every Claude plugin
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`
**Storyboard step:** before anything else
**Build**
- Update Claude Code and the Claude desktop app to the latest versions.
- Refresh every plugin marketplace and update every installed Claude plugin to its latest version (in Claude Code, the `/plugin` menu, or the CLI equivalent).
- Remove plugins that aren't used for this project, so build runs don't load them.
- Record what's installed, with versions before and after, in `docs/tooling.md`.
**Acceptance**
- [ ] Claude Code, the desktop app and every installed plugin are on their latest versions.
- [ ] `docs/tooling.md` lists each plugin with its old and new version and why it's kept.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-30.1 `skill:devops` Update Claude Code and the Claude desktop app; note the versions
- [ ] GYM-30.2 `skill:devops` Refresh all plugin marketplaces and update every installed plugin; remove ones this project doesn't use
- [ ] GYM-30.3 `skill:devops` Write `docs/tooling.md` with each plugin, old and new version, and why it's kept

---

## GYM-00 Step 2: create the GitHub issues
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`
**Storyboard step:** before anything else
**Build**
- On your PC, open a terminal in the gym repo folder, with this file and `create-issues.sh` in it.
- Make sure the GitHub CLI is installed and signed in (`gh auth status`).
- Run `bash create-issues.sh`.
**Acceptance**
- [ ] Every ticket and every sub-task (GYM-xx.n) exists in TheBigOso/gym with its layer and `skill:` labels.
- [ ] Close GYM-00 once the rest are created.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-00.1 `skill:devops` Run create-issues.sh: create the layer and skill labels, milestones, and every ticket and sub-task issue
- [ ] GYM-00.2 `skill:devops` Create a GitHub Project board with columns Backlog, Ready, In progress, Review, Done, grouped by skill label

---

## GYM-31 Step 3: update the tickets
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:research`
**Storyboard step:** after the GitHub issues exist
**Build**
- Compare `frontend-tickets.md`, CLAUDE.md, `docs/decisions.md` and the GitHub issues. Anything Ryan has said that isn't in a ticket gets added; anything in a ticket he never asked for gets flagged for him.
- Every ticket is granular and specific: each sub-task has one skill lane, a clear deliverable and a done condition.
- Make GitHub match the file: missing issues created, changed ones updated, labels and milestones correct.
**Acceptance**
- [ ] Every want in `docs/decisions.md` maps to at least one ticket, and every ticket maps back to a want.
- [ ] GitHub issues match `frontend-tickets.md` exactly (count, titles, labels, milestones).
- [ ] Ryan has approved the updated ticket list.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-31.1 `skill:research` Cross-check the tickets against `docs/decisions.md` and CLAUDE.md; list gaps and extras for Ryan
- [ ] GYM-31.2 `skill:research` Tighten any sub-task that isn't specific enough to build from: one lane, one deliverable, one done condition
- [ ] GYM-31.3 `skill:devops` Sync GitHub issues, labels and milestones to the updated file, and report the differences

---

## GYM-38 Workout settings and weekly focus switch
**Layer:** 0 (Foundation): the design tasks are done **before GYM-32** (Ryan's flow and mockup review); the build tasks run after his sign-off, alongside Layer 2
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** Profile → Workout settings, ☰ menu → Workout settings, and the Workout tab
**Why:** Ryan's goal changes week to week, so it shouldn't be asked at sign-in. It lives in settings, with a quick switch where he trains.
**Build**
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the four day-type styles (Push-pull-legs, Upper/lower, Full body, Bro split) are removed, and there is no weekly focus (GYM-195). Workout settings keeps the goal and six set styles; the starting style is Straight sets, 4 sets of 10. Where this ticket says something different, GYM-180 and GYM-195 win.
- Changed by Ryan on 2026-12-05, see GYM-180: Style is one pick out of ten and starts on Full body. Full body has no numbers of its own, so your standard reps stay. Where this ticket says something different, GYM-180 wins.
- Changed by Ryan on 2026-12-05, see GYM-195: There is one goal only. You pick it in Workout settings, and Home shows it as the focus tag. No separate weekly focus. Where this ticket says something different, GYM-195 wins.
- **Not at sign-in.** Remove the "What is your workout style routine?" question from the sign-in flow entirely (GYM-03).
- **Workout settings** in Profile, also reachable from the ☰ menu:
  - Goal question: **"What are you looking for?"** with options: Strength, Endurance, HIIT (high-intensity interval training), One-rep max, Muscle size.
  - Style options under it: push-pull-legs, upper/lower, full body, bro split, pyramid 10-8-6-4-2, reverse pyramid, 5x5, straight sets, drop sets, supersets.
  - Until a user picks, the app uses a balanced default (Muscle size, full body, straight sets) and Home shows a small "Set your workout focus" card.
- **This week's focus** switch at the top of the Workout tab: one tap changes the goal for this week without opening settings. It stays until changed; the style stays as set in Workout settings.
- Goal and style feed the sequencer and rep targets (GYM-09), the AI coach (GYM-19) and stats.
- Designed and checked at all three sizes: phone 390 px, tablet 1024 px, desktop 1440 px.
**Acceptance**
- [ ] Sign-in never asks about workout goal or routine.
- [ ] Workout settings is in Profile and in the ☰ menu, with exactly the goals and styles listed above.
- [ ] The Workout tab's focus switch changes the week's goal in one tap, and the suggestions update.
- [ ] Mockups show Workout settings and the Workout tab at phone, tablet and desktop sizes before Ryan's review (GYM-32).
- [ ] Proof screenshots show all three sizes.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-38.1 `skill:design` Mock up Workout settings and the Workout tab focus switch at phone, tablet and desktop; remove the routine step from the sign-in flow (before GYM-32)
- [ ] GYM-38.2 `skill:design` Update the storyboard flow, menu and ticket table to match (before GYM-32)
- [ ] GYM-38.3 `skill:postgres` `workout_settings` table (goal, style, weekly focus, when it was set), row-level security, update RPC, default values; replaces the old routine preference
- [ ] GYM-38.4 `skill:expo-app` Workout settings screen in Profile and the ☰ menu, with the goal and style choices
- [ ] GYM-38.5 `skill:expo-app` This week's focus switch at the top of the Workout tab, and the "Set your workout focus" card on Home
- [ ] GYM-38.6 `skill:qa` Tests at 390, 1024 and 1440 px: no routine question at sign-in, settings save and sync, the weekly switch updates suggestions

---

## GYM-32 Step 5: review and approve the flow and mockups before building
**Layer:** 0 (Foundation)
**Skills:** `skill:design`, `skill:research`
**Storyboard step:** all (the storyboard and the mockups canvas linked in CLAUDE.md)
**Why:** nothing gets built until Ryan has looked over the flow and every screen, moved things around, and signed off.
**Build**
- Before the review, the mockups must include every screen at phone (390 px), tablet (1024 px) and desktop (1440 px) sizes, plus GYM-38's Workout settings and weekly focus switch.
- Walk Ryan through the storyboard (the flow) and the mockups (every screen, all three sizes), and list the open questions for him to decide (app name, look, anything unclear).
- Make the changes he asks for on the storyboard and in the mockups, not in code.
- When he approves, log the sign-off in `docs/decisions.md` with the date. Building (GYM-24 skills setup onwards) starts only after this.
**Acceptance**
- [ ] Every mockup screen exists at phone, tablet and desktop sizes, including GYM-38's screens, before the review starts.
- [ ] Ryan has reviewed the storyboard and every mockup screen.
- [ ] All his requested changes are made on the storyboard and mockups.
- [ ] His sign-off is recorded in `docs/decisions.md`, and Steve won't approve any build pull request before that date.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-32.1 `skill:research` Write a one-page walkthrough of the storyboard and mockups with the open questions for Ryan
- [ ] GYM-32.2 `skill:design` Apply Ryan's changes to the mockups canvas and storyboard
- [ ] GYM-32.3 `skill:research` Record Ryan's sign-off in `docs/decisions.md` and tell Steve building is unlocked

---

## GYM-24 Set up the skills before any build work
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:research`
**Storyboard step:** all (do right after GYM-00, before any other ticket)
**Why:** each build run loads only the skills for its ticket's `skill:` label, so it stays focused on one area (e.g. only Postgres for database tickets), then moves on.
**Build**
- One skill per lane in the Skill lanes table at the top of this file, saved under `.claude/skills/` in the repo.
- Use `docs/skills-shortlist.md` (researched picks for UI, Postgres, exercise science, project management, validation, research and more). Pull in the official ones; vet every community skill before installing; write the rest, starting from the lessons already in the repo's skills.md and memory.md.
- Each skill says when to use it, the rules that matter, commands to run, and how to check the work.
- CLAUDE.md gets a routing table: label → skills to load.
**Acceptance**
- [ ] Every skill lane has a skill in `.claude/skills/` (or an installed plugin), and each ticket's sub-tasks name one lane.
- [ ] CLAUDE.md routing table lists every `skill:` label.
- [ ] A test run on one sub-task per lane loads only that lane's skills.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-24.1 `skill:devops` Install the official Supabase plugin (`claude plugin install supabase@claude-plugins-official`: both Supabase Postgres skills plus the Supabase MCP server, scoped to a test project with read-only on) and Timescale's pg-aiguide for migration safety
- [ ] GYM-24.2 `skill:devops` Install Expo's official Claude Code plugin (`/plugin install expo@claude-plugins-official`), which includes the expo-router, design-system, data-fetching, EAS workflow and app-store skills
- [ ] GYM-24.3 `skill:research` Evaluate community React Three Fiber / three.js skills; keep the best as reference and write `gym-3d-player` from the animation library's lessons (skills.md, memory.md)
- [ ] GYM-24.4 `skill:research` Write the `gym-domain` skill: exercise naming rules, the seven everyday groups, muscle mapping, push/pull classification, taken from the library's existing skills.md
- [ ] GYM-24.5 `skill:research` Write the `offline-sync` skill: content versioning, media cache limits, local SQLite, sync queue and conflict rules
- [ ] GYM-24.6 `skill:research` Write the `ai-features` skill: Claude API calls only from Supabase edge functions, prompt files, safety rules, per-user limits, cost logging
- [ ] GYM-24.7 `skill:research` Write the `qa` skill: unit tests, Maestro mobile end-to-end, Playwright for Chrome and Edge, the device test matrix
- [ ] GYM-24.8 `skill:research` Write the `charts` and `device` skills (react-native-svg charts; contacts, camera, share sheet, notifications, voice)
- [ ] GYM-24.9 `skill:devops` Add a skill routing table to CLAUDE.md: for each `skill:` label, which skills to load and which to ignore
- [ ] GYM-24.10 `skill:devops` Install the UI skills from `docs/skills-shortlist.md`: Anthropic Frontend Design, Vercel `vercel-react-native-skills` and `web-design-guidelines`; review and add Community-Access `mobile-accessibility` and Callstack `react-native-best-practices`
- [ ] GYM-24.11 `skill:devops` Install the validation and security tools: Microsoft Playwright CLI skill and Playwright MCP, the Maestro MCP, and Anthropic security-guidance (with our row-level security and API-key rules in `.claude/claude-security-guidance.md`); review supabase-pentest-skills for a test project only
- [ ] GYM-24.12 `skill:devops` Install the research plugins: Firecrawl and Exa (both official), plus Anthropic's built-in deep research; competitor app research uses Apple's official search/RSS and manual review, never bulk App Store scraping
- [ ] GYM-24.13 `skill:research` Write our own `exercise-science` skill grounded in data: free-exercise-db (public domain) to check names and muscles, Uberon for standard muscle names and IDs, ACSM 2026 resistance training guidelines for set and rep defaults, guardrails borrowed from the community exercise-science skill (MIT); then have a qualified kinesiologist or physical therapist review it
- [ ] GYM-24.14 `skill:devops` Set Steve up: install the official GitHub, code-review and pr-review-toolkit plugins; review CCPM (requirements to issues), gh-pms (board sync and PR gates) and cc-sdd (spec format); write Steve's own project-management skill, using only MIT or Apache PM collections (phuryn or product-on-purpose)
- [ ] GYM-24.15 `skill:devops` Install Sentry (plugin and `sentry-react-native-sdk` skill) and Anthropic's doc-coauthoring skill; confirm the built-in claude-api skill is available
- [ ] GYM-24.16 `skill:research` Review CloudAI-X threejs-skills (animation, loaders, react-three-fiber, asset-pipeline, performance only) and native-three-r3f for the 3D player
- [ ] GYM-24.18 `skill:devops` Finalise the named specialist agents in `.claude/agents/` (one per lane, plus Steve, Nancy, Jane and Rachel), each with an L1 (Haiku, low effort), L2 (Sonnet, high effort) and L3 (Fable) version; check each loads only its own lane's skills and that L3s and Steve keep every worker supplied with ready tickets
- [ ] GYM-24.17 `skill:research` Review the app-store-compliance skill for Apple privacy labels and Google Play data safety; a privacy lawyer still reviews fitness and photo data

---

## GYM-29 Steve, the project manager
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:qa`, `skill:research`
**Storyboard step:** all (set up right after GYM-24, before build work starts)
**Why:** Ryan wants one place that knows everything he has said, checks every push against it, and asks him only when something hasn't been decided.
**Build**
- **Steve** is a Claude Code subagent at `.claude/agents/steve.md` (drafted). He doesn't write app code.
- **Source of truth:** `docs/decisions.md` (seeded with everything Ryan said on 2026-11-29), plus CLAUDE.md, the tickets and the mockups. Newest decision wins.
- **Review order for every pull request:** builder → independent validation (`validated`) → Steve (`steve-approved`) → Ryan (GitHub's Approve button) → merge. Only Ryan merges.
- **Steve's review:** does the change do what the ticket asks, match Ryan's decisions, add nothing he didn't ask for, follow the guardrails, and include its proof? Clear problems go back to the builder with the ticket line quoted. Things Ryan hasn't decided go to Ryan.
- **Asking Ryan:** Steve opens a `Steve asks:` GitHub issue labelled `ask-ryan` that mentions Ryan, so the GitHub mobile app sends a push notification. It has one or two lines of context, Steve's recommendation, and clickable checkboxes (Approve / Approve with changes / No). Several questions are batched into one issue.
- **After Ryan answers:** Steve adds a dated entry to `docs/decisions.md`, updates CLAUDE.md or the ticket if the plan changed, tells the builder exactly what to do, and removes the hold.
- **Builders ask Steve first:** any "does Ryan want X?" question goes to Steve, who answers from the sources or asks Ryan. Builders never guess.
**Acceptance**
- [ ] `docs/decisions.md` covers every want in CLAUDE.md and the tickets, each with a date and source.
- [ ] A pull request that matches the plan gets `steve-approved` with a three-line summary for Ryan.
- [ ] A pull request that adds something Ryan never asked for is held, and Ryan gets a push notification with a one-tap question.
- [ ] After Ryan ticks Approve, the decision is logged, the builder is told, and the hold is lifted without Ryan doing anything else.
- [ ] Nothing can be merged without both `validated` and `steve-approved`.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-29.1 `skill:research` Review `docs/decisions.md` against CLAUDE.md, the tickets and the research files; add anything missing with date and source
- [ ] GYM-29.2 `skill:devops` Finalise `.claude/agents/steve.md` and add Steve to the CLAUDE.md routing and review order
- [ ] GYM-29.3 `skill:devops` Add Steve's review step to the pull request flow: runs on every `validated` pull request, adds `steve-approved`, `ask-ryan` or change requests
- [ ] GYM-29.4 `skill:devops` The ask-Ryan flow: `Steve asks:` issue template with checkboxes, mention for push notifications, batching, and a watcher that acts on Ryan's answer
- [ ] GYM-29.5 `skill:devops` Branch protection: merging needs `validated`, `steve-approved` and Ryan's approval
- [ ] GYM-29.6 `skill:qa` Test Steve with three pull requests: one on plan, one off plan, one with a guardrail broken, and confirm each is handled right

---

## GYM-01 Postgres data model (Supabase)
**Layer:** 0 (Foundation)
**Skills:** `skill:postgres`
**Storyboard step:** foundation for all steps
**Build**
- Changed by Ryan on 2026-12-05, see GYM-153: Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built. Where this ticket says something different, GYM-153 wins.
- Changed by Ryan on 2026-12-05, see GYM-154: What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-154 wins.
- Changed by Ryan on 2026-12-05, see GYM-155: How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-155 wins.
- Changed by Ryan on 2026-12-05, see GYM-156: Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown. Where this ticket says something different, GYM-156 wins.
- Changed by Ryan on 2026-12-05, see GYM-195: There is one goal only. You pick it in Workout settings, and Home shows it as the focus tag. No separate weekly focus. Where this ticket says something different, GYM-195 wins.
- Create a Supabase project. All tables live in Postgres, created with SQL migration files checked into the repo (`supabase/migrations`).
- Use proper foreign keys, `timestamptz` for times, and indexes on (user_id, exercise_id, created_at) for history and stats queries.
- Turn on row-level security: users read and write only their own rows. Exceptions: comments are readable by everyone, and admin-only access to feedback.
- Tables: `User` (profile_name, tag_number (4 digits; profile_name + tag_number unique together, ignoring capitals), first_name, last_name, email used to log in, phone (optional), profile_photo_url, height, discoverable), `BodyWeightLog` (user, date, weight, unit), `ProgressPhoto` (user, date, image_url, body_weight_at_time, note), `ExerciseComment` (user, exercise_id, text, likes, reported_count, parent_comment_id, is_admin_reply, created_at, updated_at), `ExerciseFeedback` (user, exercise_id, category, details, video_timestamp, status: `new` | `in_report` | `fixed` | `dismissed`, admin_reply, replied_at, created_at), `Notification` (user, type, link, read, created_at), `CoachMessage` (user, role, text, suggested_plan JSONB, created_at), `Friendship` (requester, addressee, status: `pending` | `accepted` | `blocked`), `SharingSettings` (user, share_workouts, share_stats, share_body_weight, share_progress_photos, join_leaderboards; all default false), `Challenge` (creator, type, metric, start, end), `ChallengeEntry` (challenge, user, score), `Favorite` (user, kind: `exercise` | `muscle_group`, target_id, starred_at), `WorkoutSettings` (user, goal: `strength` | `endurance` | `hiit` | `one_rep_max` | `muscle_size`, style: one of push-pull-legs, upper/lower, full body, bro split, pyramid 10-8-6-4-2, reverse pyramid, 5x5, straight sets, drop sets, supersets, weekly_focus (a goal, or null to use the default goal), focus_set_at), `WorkoutSession` (user, started_at, finished_at, goal and style used), `SetLog` (session, exercise_id, set_number, target_reps, reps_done, weight, unit).
- A function to read a user's last session for a given exercise.
**Acceptance**
- [ ] Migrations run cleanly on a fresh Supabase project and create every table above.
- [ ] Row-level security tests pass: user A can't read user B's sets, photos or suggestions, but can read B's public comments.
- [ ] `getLastSession(userId, exerciseId)` returns the previous session's sets, or empty.
- [ ] Unit tests cover create, read, and last-session lookup.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-01.1 `skill:postgres` Create the Supabase project, `supabase/migrations` folder and local dev setup (`supabase start`)
- [ ] GYM-01.2 `skill:postgres` Migration: core tables `users`, `workout_settings`, `workout_sessions`, `set_logs`
- [ ] GYM-01.3 `skill:postgres` Migration: profile tables `body_weight_logs`, `progress_photos`
- [ ] GYM-01.4 `skill:postgres` Migration: social and feedback tables `friendships`, `sharing_settings`, `challenges`, `challenge_entries`, `exercise_comments`, `exercise_feedback`, `favorites`, `notifications`, `coach_messages`
- [ ] GYM-01.5 `skill:postgres` Row-level security policies for every table, with pgTAP tests for own-rows, public comments and admin-only feedback
- [ ] GYM-01.6 `skill:postgres` Indexes on (user_id, exercise_id, created_at) and SQL views for stats
- [ ] GYM-01.7 `skill:postgres` Seed script that imports the exercise catalog from the library into an `exercises` table
- [ ] GYM-01.8 `skill:qa` Follow-up validation: check every function in this ticket (Postgres data model (Supabase)) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-22 One app on every device (do right after GYM-01)
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:expo-app`, `skill:qa`
**Storyboard step:** all
**Build**
- Changed by Ryan on 2026-12-05, see GYM-162: In a PC browser, From your contacts stays and opens a note with Copy an invite link, and From Google and From Facebook work there. Where this ticket says something different, GYM-162 wins.
- One codebase that ships to:
  - **Web:** Chrome and Edge, latest two versions, on Windows 10/11 and macOS.
  - **iPhone:** App Store app, iOS 16 and newer.
  - **Android:** Play Store app, Android 8.0 (API 26) and newer, across phone screen sizes from small to large.
  - **Tablets:** iPad (iPadOS 16 and newer) and Android tablets, in portrait and landscape.
- Stack, decided by Ryan on 2026-12-03 (GYM-100): React Native with Expo (Expo Router), exporting the same app to the web, with TypeScript; Rust for backend services; Postgres on Supabase. Recorded in the README and CLAUDE.md on 2026-12-05.
- Responsive layout with three breakpoints, recalculated live when the window resizes or the device rotates:
  - **Phone** (under 600 px wide): single column, bottom tab bar.
  - **Tablet** (600 to 1024 px): two panes where it helps, e.g. the muscle group list on the left and the player on the right, and stats with the graph beside the set list. Muscle group tiles grow to 3 or 4 per row. Bottom tab bar.
  - **Desktop** (over 1024 px): wider content area, centred to a readable maximum width; the tab bar can become a left sidebar with the same four tabs.
- Touch targets at least 44 px on every size; text and the player animation scale with the screen instead of staying phone-sized on a tablet.
- Desktop input: every action works with mouse and keyboard; hover states; Enter submits forms; the search bar focuses with "/".
- Features that differ by platform (each must degrade cleanly, never crash):
  - Phone contacts (GYM-20): iPhone and Android apps only. On desktop browsers, hide the button and show invite links instead.
  - Offline downloads (GYM-18): full in the phone apps; on desktop browsers, cache through a service worker within the browser's storage limits, with the size shown.
  - Camera for photos (GYM-11/12): camera or file picker on phones; file picker on desktop.
  - Push notifications: phone apps, plus browser notifications on desktop if the user allows them.
  - Sign in with Apple and Facebook (GYM-03): available on all platforms.
- CI builds all three targets on every pull request (web, iOS, Android).
**Acceptance**
- [ ] The app builds and runs on Chrome and Edge (Windows and Mac), an iPhone on the oldest supported iOS, and an Android phone on the oldest supported version.
- [ ] A test matrix in the repo lists every screen × every platform (including iPad and Android tablet), and each cell is checked before release.
- [ ] Layout has no horizontal scrolling or cut-off buttons from a small phone (360 px wide) through tablets up to a 1920 px desktop window.
- [ ] On an iPad and an Android tablet, in both portrait and landscape, the two-pane layouts appear and rotating keeps your place.
- [ ] Platform-only features hide or fall back cleanly where unsupported.
- [ ] CI produces a web build, an iOS build and an Android build on every pull request.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-22.1 `skill:expo-app` Create the Expo app (TypeScript, Expo Router) with web export enabled; record the stack choice in README
- [ ] GYM-22.2 `skill:design` Design tokens from the mockups: colours (black, white, bright orange), Space Grotesk and Inter type scale, spacing, radii
- [ ] GYM-22.3 `skill:expo-app` Responsive layout hook with phone, tablet and desktop breakpoints, plus two-pane layout primitive
- [ ] GYM-22.4 `skill:devops` CI: EAS builds for iOS and Android plus a web build on every pull request
- [ ] GYM-22.5 `skill:qa` Device test matrix file and a Playwright smoke test on Chrome and Edge

---

## GYM-28 Independent validation and a daily full-app walkthrough
**Layer:** 0 (Foundation)
**Skills:** `skill:ai`, `skill:devops`, `skill:qa`
**Storyboard step:** all (set up right after GYM-22, then grows with every feature)
**Why:** builders test their own work, but Ryan wants a second, independent check before he sees anything, and a daily check that the whole app still works.
**Build**
- **Visual diffs on every change:** for every screen a change touches, capture before and after at phone, tablet and desktop sizes, plus a diff image with the changed areas highlighted (Playwright screenshot comparison). Code changes get a plain-words summary of the diff.
- **Independent validation of every pull request:** a separate run with fresh context (not the one that built it) loads only the `qa` skill, reads the ticket, and physically goes through the changed parts of the app on web, iPhone and Android: taps every button, follows every link, plays every video, changes every selection, checks every document and link it touches, and tries the obvious wrong inputs. It writes `docs/validation/<sub-task id>.md` (pass/fail per check, screenshots of anything wrong) and adds the `validated` label only if everything passes. Anything that fails goes back to the builder, not to Ryan.
- **Daily full-app walkthrough** (every morning, e.g. 5 AM Pacific), on web (Chrome and Edge), an iPhone simulator and an Android emulator, with a test account:
  - Every screen opens and every button and link works (no errors, no dead ends, no broken links).
  - Every exercise preview and player video loads and plays: the full library checked for loading, a rotating sample played in the app each day so all of it is played at least once a week.
  - AI coach chat: scripted questions get valid answers (library exercises only, sensible sets and reps, the safety response when pain is mentioned).
  - Comments (the exercise forum): post, like, report, admin reply and notification all work; test posts cleaned up afterwards.
  - Suggestion box: submit, admin notified, reply reaches the user.
  - Every selection works and saves: filter chips, stars, routine choice, sets and reps picker, privacy switches, tab bar.
  - Search, offline download and sync, sign-in methods.
  - Documentation: every link in `docs/` and in-app help resolves.
- **Daily report** to Ryan: pass/fail summary, screenshots or recordings of every failure, and a GitHub issue opened for each new failure (labels `bug`, `found-by-walkthrough`). No duplicate issues for a failure already open.
**Acceptance**
- [ ] A test pull request shows before, after and diff images at all three sizes.
- [ ] A pull request can't be shown to Ryan or merged without the `validated` label and a validation report.
- [ ] A deliberately broken button, link, video or selection is caught by both the validator and the daily walkthrough.
- [ ] The daily walkthrough runs on schedule on web, iPhone and Android, sends the report, and opens one issue per new failure.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-28.1 `skill:qa` Visual diff setup: Playwright screenshot comparison producing before, after and highlighted diff images per screen at 390, 1024 and 1440 px; baselines stored in the repo
- [ ] GYM-28.2 `skill:qa` Write `docs/validation-checklist.md` (what the validator must try for buttons, links, videos, selections, forms, docs) and the validation report template
- [ ] GYM-28.3 `skill:devops` Require the `validated` label and a passing validation check before review or merge (branch protection plus a status check)
- [ ] GYM-28.4 `skill:qa` Web walkthrough crawler: visits every route, clicks every button and link, fails on errors, 404s and dead ends
- [ ] GYM-28.5 `skill:qa` Phone walkthrough flows in Maestro for iPhone and Android: sign in, browse, player, log sets, comment, suggestion, coach, settings
- [ ] GYM-28.6 `skill:qa` Media check: every preview and player video loads; a rotating daily sample plays in the app so the full library is played weekly
- [ ] GYM-28.7 `skill:qa` Documentation check: every link in docs/ and in-app help resolves
- [ ] GYM-28.8 `skill:ai` Daily AI coach check with scripted questions and checks on library-only answers, sets and reps, and the safety response
- [ ] GYM-28.9 `skill:qa` Daily comments and suggestion-box check with a test account, including admin reply notifications and clean-up
- [ ] GYM-28.10 `skill:qa` Selections check: every chip, star, switch, picker and filter changes state and stays changed after reload
- [ ] GYM-28.11 `skill:devops` Schedule the daily run (GitHub Actions cron plus phone simulators), send the daily report, and open de-duplicated bug issues

---

## GYM-23 Research other fitness apps and bring back ideas
**Layer:** 0 (Foundation)
**Skills:** `skill:research`
**Status:** round 1 done November 29 2026. Files are in `research/`: competitor-matrix.md, ideas.md, what-users-hate.md, and idea-tickets.md (12 ideas; create them with `bash research/create-idea-issues.sh`). Next round: end of February 2027.
**Storyboard step:** all (do before layer 1 starts, then repeat every quarter)
**Build**
- Study at least 8 apps across the categories this app touches:
  - Workout logging: Hevy, Strong, JEFIT
  - AI-planned training: Fitbod
  - Exercise libraries and animations: MuscleWiki, plus one more with animated demos
  - Social and competition: Strava (for its friends, leaderboards and challenges)
  - Guided workouts: Nike Training Club or Apple Fitness+
- For each app record: core features, how browsing and the player work, how logging and stats work, social features, offline support, pricing, and the top praise and top complaints from App Store and Google Play reviews.
- Deliverables, checked into the repo under `research/`:
  1. `competitor-matrix.md`: a feature-by-app comparison table, with a column for this app.
  2. `ideas.md`: every feature worth borrowing or improving on, each with which app does it, why it matters, effort (S/M/L) and the suggested layer.
  3. Each idea that's worth doing becomes a GitHub issue using the "Gym app ticket" template, labelled `idea` and `needs-approval`, so you decide what goes in. Nothing is added to a layer without your approval.
  4. A short "what users hate" list (top complaints across the apps) to avoid repeating.
- Repeat quarterly and add only what's new since the last pass.
**Acceptance**
- [ ] At least 8 apps covered, each with every field above filled in and sources linked.
- [ ] The matrix and ideas list exist in `research/` and every idea names its source app.
- [ ] Idea tickets are created with the template and the `needs-approval` label, and none are assigned to a layer yet.
- [ ] Ideas that duplicate an existing ticket are folded into that ticket's comments instead of creating new ones.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-23.1 `skill:research` Round 2 of competitor research at the end of February 2027, adding one more animated exercise library app

---

## GYM-37 Daily team meetup: ideas, storyboards and deeper research
**Layer:** 0 (Foundation), starts once the team (GYM-24) and Steve (GYM-29) are set up, then runs every day
**Skills:** `skill:design`, `skill:devops`, `skill:research`
**Storyboard step:** all
**Why:** Ryan wants the specialists to meet every day, talk to each other, research other apps, the web and forums, go a little deeper each day, and come up with ideas for the app.
**Build**
- **A scheduled daily meetup** (e.g. 7 AM Pacific). Steve (L3) runs it; Nancy (Note Taker) writes it up; Rob (Researcher) brings the day's research; each lane's L3 brings one idea or problem from their area; Jane (Designer) sketches the most promising ideas.
- **Research that goes deeper every day:** Rob keeps a research backlog (`docs/research-backlog.md`) of topics and sources, picks up where yesterday stopped, and records what's been covered so nothing is repeated: other fitness apps (features, stats, reviews), fitness and physical therapy research, and forums and communities (e.g. Reddit fitness groups), following each site's rules and never scraping the App Store.
- **Agenda:** what got built yesterday and what's blocked; new findings; ideas (each with who it helps, effort and the source that inspired it); storyboard sketches for the best ideas; and a check that every worker has a ready ticket for today.
- **Outputs:** meeting notes at `docs/meetings/YYYY-MM-DD.md`; idea sketches added to an "Ideas" area on the storyboard; each worthwhile idea becomes a GitHub issue labelled `idea` and `needs-approval` (duplicates folded into existing tickets); a short daily summary sent to Ryan with the top ideas to approve. Nothing is built from an idea until Ryan approves it.
**Acceptance**
- [ ] The meetup runs on schedule every day and produces dated notes.
- [ ] The research backlog shows each day's topic, sources and what's next, with no topic repeated.
- [ ] Ideas arrive as `needs-approval` issues with a source and effort, and the best ones have storyboard sketches.
- [ ] Ryan gets one short summary a day; no idea is built without his approval.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-37.1 `skill:devops` Schedule the daily meetup and the daily summary to Ryan
- [ ] GYM-37.2 `skill:research` Set up `docs/research-backlog.md` (topics, sources covered, what's next) and the site-rules list for forums and app stores
- [ ] GYM-37.3 `skill:research` Meeting notes template (`docs/meetings/`) and idea format: who it helps, effort, source, suggested layer
- [ ] GYM-37.4 `skill:design` An "Ideas" area on the storyboard for daily sketches
- [ ] GYM-37.5 `skill:devops` Turn ideas into `needs-approval` issues automatically, folding duplicates into existing tickets

## GYM-59 Missed-ticket review as part of the build
**Layer:** 0 (Foundation)
**Skills:** `skill:research`, `skill:devops`, `skill:qa`
**Storyboard step:** all
**Build**
- Asked for by Ryan on 2026-12-01: review what we talked about and make sure no tickets were missed, and make that a part of building once we start. Right now the project is in the mockup phase; this check becomes a regular step of the build. It works with GYM-29 (Steve checks changes against Ryan's decisions).
- What the review does: go through everything Ryan said since the last review (the chats, voice calls and `docs/decisions.md`) and check that every decision and request is covered by a ticket in `frontend-tickets.md` and has a GitHub issue. Anything not covered becomes a proposed ticket or a proposed addition to a ticket, shown to Ryan for approval before it is pushed.
- When it runs: once before building starts, then at every daily meetup (GYM-37), and any time Ryan asks.
- Every line in `docs/decisions.md` ends with the ticket it belongs to, or says "no ticket needed" with the reason. A script checks this and fails if a line has neither, or names a ticket that does not exist.
- The review writes a short report in `docs/reviews/` with the date, how many decisions were checked, what was already covered, what was missing, and what was proposed.
- First review, done 2026-12-01 in the mockup phase: 62 decisions from 2026-11-30 and 2026-12-01 checked, all covered. Six lines in the decisions log had no ticket written next to them; five belong to GYM-21 and GYM-48 and one needs no ticket. New tickets from that day: GYM-52 to GYM-59.
**Acceptance**
- [ ] A review has run before building starts, and its report is in `docs/reviews/`.
- [ ] The decisions check script passes: every line names an existing ticket or says no ticket is needed.
- [ ] The daily meetup includes the review, and anything missing reaches Ryan as a proposal with an Approve button.
- [ ] A decision added to the log without a ticket is caught by the next review.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-59.1 `skill:research` Review method and report template: what to read, how to match a decision to a ticket, and how to propose a missing one
- [ ] GYM-59.2 `skill:devops` Script that checks every decisions line names an existing ticket or "no ticket needed", run in CI and at the daily meetup
- [ ] GYM-59.3 `skill:research` Run the review before building starts and add the missing ticket references to the decisions log
- [ ] GYM-59.4 `skill:qa` Follow-up validation: add a test decision with no ticket and confirm the next review catches it and proposes a ticket

## GYM-99 Ticket clean-up: fix older ticket text that newer tickets and decisions have overtaken
**Layer:** 0 (Foundation)
**Skills:** `skill:research`, `skill:devops`, `skill:qa`
**Storyboard step:** all
**Build**
- Changed by Ryan on 2026-12-05, see GYM-193: The 100 exercise model test covers the seven strength groups now, and Cardio and Stretching get tested when they are built. Correct? Where this ticket says something different, GYM-193 wins.
- Asked for by Ryan on 2026-12-04: look at each and every ticket and make sure all the tickets are there. The ticket check found older tickets that still say things a newer ticket or one of Ryan's dated decisions has changed. A builder who opens the older ticket first would build the wrong thing.
- The list is in docs/tickets/GYM-99-cleanup.md. Part 1 has 128 exact changes, each with the current text, the corrected text and what settles it. Part 2 has 112 more items reported by the screen checks, many of them repeats.
- The main groups: nine muscle groups where tickets say seven; two-factor sign-in taken out of the first build; the removed Workout tab, muscle group page and Repeat a recent workout still being pointed at; the bottom bar and screen numbering; eleven time range stops where tickets say ten; the ad showing after sign-in, not before the first workout; the stack decision; and Free versus Pro, now settled by GYM-94.
- Only settled items are changed. Where a newer ticket or a dated decision does not settle it, the item is a question for Ryan in docs/reviews/open-questions-2026-12-04.md and the old text is left alone until he answers.
- A changed line keeps a short note of which ticket or decision changed it, so the history can be followed.
- GitHub issues whose title or body repeats changed text are updated to match, and the three tasks that are no longer built have their issues closed with a note.
**Function review** (each is checked before release, per GYM-80)
- Every Part 1 item is applied, and its OLD text no longer appears in frontend-tickets.md.
- Every Part 2 item is applied, already covered by Part 1, or listed as waiting on a question.
- No ticket says seven muscle groups, builds two-factor sign-in, or points at a removed page.
- Issue titles and bodies match the changed tickets.
**Acceptance**
- [ ] All settled items in docs/tickets/GYM-99-cleanup.md are applied.
- [ ] A search of frontend-tickets.md for the old wording of each group finds nothing.
- [ ] The repeat ticket check (GYM-100.3) reports no older ticket that disagrees with a newer one.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-99.1 `skill:research` Apply the Part 1 changes to frontend-tickets.md, each found by its exact OLD text
- [ ] GYM-99.2 `skill:research` Go through Part 2: apply what Part 1 does not cover, and list anything waiting on a question
- [ ] GYM-99.3 `skill:devops` Update the GitHub issues to match: changed titles and bodies, and close the issues for the three tasks no longer built
- [ ] GYM-99.4 `skill:qa` Follow-up validation: confirm every settled item is applied, search for the old wording of each group, and confirm the issues match

## GYM-100 Foundation: the stack, how every ticket is written and tested, and the wire diagram
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:research`, `skill:design`, `skill:qa`
**Storyboard step:** all
**Build**
- Done on 2026-12-05 after Ryan said "we're ready": the stack is in the README and CLAUDE.md and GYM-22 no longer says pick one (GYM-100.1; the Expo app is in gymbro/, Rust services go in services/ when the first one is built); the ticket template is docs/tickets/TEMPLATE.md and the 10 times rule is in CLAUDE.md and docs/validation/TEMPLATE.md (GYM-100.2); the repeat ticket check is docs/reviews/ticket-check-2026-12-05.md, 613 controls on 18 screens, 0 without a ticket, 0 pointing at a missing ticket (GYM-100.3). GYM-100.5 is left for a separate check.
- GYM-100.5 done on 2026-12-05 (evening). Fresh checkers ran the follow-up validation four times. Each found a few places where the wire diagram was out of step with the newest tickets, so Ryan asked for every button to be checked: three full sweeps of 20 checkers each (171, 118 and 93 findings, all applied). The last fresh check passed the stack, the rules, the repeat ticket check and the structure, and found one wrong line (Close on the QR code sheet on Profile), which is fixed. The diagram now has 685 controls on 18 screens, 0 without a ticket, 0 pointing at a missing ticket. The counts of 613 above and in docs/reviews/ticket-check-2026-12-05.md are from before the sweeps.
- Approved by Ryan on 2026-12-05 at 17:33 with the Approve button: the wire diagram (https://claude.ai/artifact/Hxcr4YzGjHgSUWe2BCJZsC, version 1796520489-e058) as it stands after the open points walk and mockup pass 2. 18 screens, 613 features, each with a repo ticket. Building can start. The release gate stands: nothing ships until its check task passes. GYM-100.5 (follow-up validation) is still open.
- Asked for by Ryan on 2026-12-03 while driving home (written up from notes, not word for word) and on 2026-12-04 by voice: the mockup is good enough, so start building the app foundation and stop perfecting the mockup, so nothing is built and tested twice. Set the foundation, draw it out and connect all the dots. Look at each and every ticket and make sure all the tickets are there. Once all the tickets are there, draw up a wire diagram of how everything flows, with a ticket for every button.
- The mockup phase is closed. The 18 mockup screens (1 Sign in to 13 Menu) are the reference for the build. This completes the review step in GYM-32. Mockup changes from here on are made only when Ryan asks for one.
- Stack, decided by Ryan on 2026-12-03: Rust for backend services, React Native with Expo for the app (phone, tablet and web from one codebase), TypeScript for the app and for edge functions, and Postgres on Supabase for data. Layouts are standard responsive layouts. This settles "pick one" in GYM-22.
- Every ticket has three parts: what Ryan said, how to build it (with code or the exact files and functions where it helps), and how it is tested. New tickets are written this way from now on, and older tickets are brought up to it as they are picked up for building.
- Testing rule: every function is tested 10 times, and the layout of every screen is checked 10 times at phone, tablet and computer sizes, before the ticket's check task can pass. This adds to the release gate in GYM-80 and the validation in GYM-28.
- Ticket check: the check of 2026-12-04 compared every control on the 18 screens and every line of docs/decisions.md with the tickets. Its report is kept at docs/reviews/ticket-check-2026-12-04.md. The gaps it found are closed by GYM-94 to GYM-99. The check is run again after those tickets are in, and must find no control without a ticket.
- Wire diagram: one diagram of the whole app showing every screen, every button and control on it, where each one leads, and the ticket number that covers it. It is drawn only after the repeat ticket check is clean. Ryan reviews and approves it before any app code is written.
**Function review** (each is checked before release, per GYM-80)
- The stack is recorded in the README and CLAUDE.md, and no ticket still says the stack is undecided.
- The ticket template has the three parts, and a new ticket missing one is sent back.
- The 10-times rule is in the check task wording used for new tickets and in the validation instructions.
- The repeat ticket check lists zero controls without a ticket.
- Every button on the wire diagram carries a ticket number, and every ticket with a control appears on the diagram.
**Acceptance**
- [x] The stack decision is written in the repo and GYM-22 no longer says "pick one".
- [x] The ticket template and the 10-times testing rule are written in the repo and used by new tickets.
- [x] A repeat ticket check finds no control on any of the 18 screens without a ticket.
- [x] The wire diagram exists, shows every button with its ticket, and Ryan has approved it.
- [x] No app code is written before Ryan approves the wire diagram.
**Skill tasks** (each becomes its own issue)
- [x] GYM-100.1 `skill:devops` Record the stack (Rust services, React Native with Expo, TypeScript, Postgres on Supabase) in the README and CLAUDE.md, and lay out the repo folders for it
- [x] GYM-100.2 `skill:devops` Ticket template with the three parts, and the 10-times testing rule added to the check task wording, the validation instructions and CLAUDE.md
- [x] GYM-100.3 `skill:research` Run the ticket check again after GYM-94 to GYM-99 are in, and list any control still without a ticket
- [x] GYM-100.4 `skill:design` Wire diagram of the whole app: every screen, every button, where it leads and its ticket number, for Ryan to approve
- [x] GYM-100.5 `skill:qa` Follow-up validation: confirm the stack and rules are in the repo, the repeat check is clean, and every button on the wire diagram has a ticket and leads where its ticket says

---

## GYM-211 Ticket audit: every merged pull request and commit is attached to a ticket
**Layer:** 0 (Foundation)
**Skills:** `skill:research`, `skill:qa`
**Storyboard step:** none (project upkeep)
**Build**
- Decided 2026-12-08: every piece of work must be attached to a ticket, and commit messages start with the ticket id.
- Asked for by Ryan on 2026-12-08 (chat): "make sure everything we previously did was attached to a ticket."
- List every merged pull request and every commit on main (origin/main 2e28978, pull requests 821 to 835 and the commits made straight on main), and find the ticket each one delivered: from the commit message, the change document's name or contents, or by matching what it changed against ticket text.
- Write the result in `docs/reviews/ticket-audit-2026-12-08.md`: one row per pull request or commit with what it did, its tickets and a status (covered, partly covered, no ticket), with the counts.
- Work with no ticket gets a new ticket in this file, in the usual three-part layout, with the next free GYM numbers, each pointing at its change document and pull request. GYM-209 and GYM-210 are skipped because the Developer panel tests use them as made-up ticket numbers.
- A change document with no ticket in its name gets a "Ticket:" line at its top instead of a new name, so links keep working.
- The reverse check: tickets marked done here with no delivered work are listed in the audit, and their status is not changed.
- The new numbers for the wave 3 work in progress are listed at the end of the audit so the wave 3 builders use them.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every commit on main appears once in the audit table, and the counts add up to the number of rows.
- Every new ticket number is free: no heading, sub-task or other file on main used it before (test fixtures included).
- Every "Ticket:" line names a ticket that has a heading in this file.
- Formatting: the audit and the new tickets have no section symbol and no long dashes.
**Function review** (each is checked before release, per GYM-80)
- Every pull request and commit on main up to 2e28978 names a ticket that exists in this file.
**Acceptance**
- [ ] Every merged pull request and commit on main is in the audit with a ticket or a new ticket. Right?
- [ ] The wave 3 builders have their ticket numbers.
- [ ] Nothing in this ticket ships to production until GYM-211.1 has passed.
**Skill tasks**
- [ ] GYM-211.1 skill:qa: Follow-up validation, run separately with fresh context: pick 20 commits at random from main and confirm each row in the audit, and confirm every new number is free.
- [ ] GYM-211.2 Function review: go through each function review line and record the result.

---

## GYM-212 Parallel build process: twelve app screens built side by side, one tap approves the batch
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:qa`
**Storyboard step:** none (how the team builds)
**Build**
- Asked for by Ryan on 2026-12-07 (voice): run builders in parallel like Steve's plan; he chose "Approve, run all 12", then "One tap for the batch". Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 831, commits 13d5d31 and 1b8d5d6): `docs/plans/wave-1-parallel.md`, the plan for 12 streams, each owning its own folders, with an integrator for shared files, a separate checker per stream, and one Approve that opens and merges the whole batch; the Pixel try-out comes after, on the merged app. The same commit added the shared today's workout record (`gymbro/src/state/today-workout.ts`) that every stream reads, and gave each check script its own port so streams can test at the same time.
- The same process ran the server waves (`/home/claude/wt/SERVER-BRIEF.md`, `SERVER2-PLAN.md`, outside the repo) and wave 3. Briefs outside the repo are not part of this ticket.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done in practice: batch 1 (PR 831, 832) and batch 2 (PR 833, nine screens) were built this way, checked separately and merged with one Approve each.
**Function review** (each is checked before release, per GYM-80)
- Parallel streams never write the same file, and a batch reaches Ryan only after every stream and the joined whole passed a separate check.
**Acceptance**
- [x] The plan is in the repo and was used for batch 1 and batch 2.
- [ ] Nothing in this ticket ships to production until GYM-212.1 has passed.
**Skill tasks**
- [ ] GYM-212.1 skill:qa: Follow-up validation, run separately with fresh context: confirm the plan matches how batches 1 and 2 were merged.
- [ ] GYM-212.2 Function review: go through each function review line and record the result.

---

## GYM-213 Joining pass: the wave 1 screens talk to each other, and the final validation fixes
**Layer:** 0 (Foundation)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** all screens (the frame and the calls between screens)
**Build**
- Planned in `docs/plans/wave-1-parallel.md` (GYM-212) and the integration notes: after the streams merge, one joining pass connects every "Shared:" hookup, then one separate validation of the whole. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 833): the frame (Resume bar, top-bar search on more screens, Back to where the person came from, 44 px side menu lines, last screen for the Developer panel, `?proEnds=0`), workout data (startedAt for Stats, one gear panel, Ask the coach, swap stays out on reopen), cross-screen calls (critique, Leaderboard after Stats, coach row, Save as a workout, one removed list, Menu count, privacy and opening sort from Profile, Go Pro and Workout settings `?from=`), coach lows, Social hookups, and `gymbro/scripts/check-joining.py`. Commits c0b7e35, 6483519, 8192e39, 548c670, 2398f3a, ea9aa5a, c191df8. Change note: `docs/changes/wave-2-joining.md` (named "Wave 2" because it was the second step of app wave 1).
- Final validation fixes (PR 833, commits 0393bf7 and c4a3d84): release builds ignore address switches, the Next label wraps at 320 px, the Search all sheet keeps focus and closes on Escape from the search box.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: check-joining.py and every screen check at phone, tablet and desktop with 0 failed (results in `docs/changes/wave-2-joining.md`); three final validators on the served build.
**Function review** (each is checked before release, per GYM-80)
- Every call between screens listed in the change note leads where the wire diagram says.
**Acceptance**
- [x] Every shared hookup is connected and the joined app passed a separate validation (merged as PR 833).
- [ ] Nothing in this ticket ships to production until GYM-213.1 has passed.
**Skill tasks**
- [ ] GYM-213.1 skill:qa: Follow-up validation, run separately with fresh context, against the list in the change note.
- [ ] GYM-213.2 Function review: go through each function review line and record the result.

---

## GYM-214 Server base and the wave 1 database join, pushed to gymbro-dev
**Layer:** 0 (Foundation)
**Skills:** `skill:postgres`, `skill:qa`
**Storyboard step:** none (server)
**Build**
- Decided 2026-12-08: Supabase: a free dev project now (US West, gymbro-dev), a paid Pro production project before real users.
- Asked for by Ryan on 2026-12-08: he approved server wave 1, creating the free dev project gymbro-dev and pushing the tables to it. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 834): the server base (commit b1bbb49: `supabase/` with migration ranges, the local test harness `supabase/scripts/db-test.sh` and auth stand-in, the Rust workspace, `docs/plans/server-plan.md`); the join of the four database streams with migrations 9000 to 9050 and tests (commits 736c403, 4391c8d: Delete account registration of training tables, foreign keys to exercises and set_logs, friend reads, friend search, library search on real tables); and migrations 9100 to 9120 (commits 7814b99, 75d3504, 1cc5133: search_path fix, coach message usage columns, `body_weight_logs`).
- Change notes: `docs/changes/server-wave-1-database.md` and the 9100 to 9120 part of `docs/changes/server-wave-1.md`. Ryan pushed every migration to gymbro-dev from his PC on 2026-12-08 (catalog 2871 exercises, version 1).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: `db-test.sh` three runs with 0 failed (26 test files after the join, 32 after 9100 to 9120); security advisor after the push shows only by-design items.
**Function review** (each is checked before release, per GYM-80)
- Every table has row level security with a test, and Delete account reaches every table that holds a person's rows.
**Acceptance**
- [x] The joined schema is on gymbro-dev and its tests pass.
- [ ] Nothing in this ticket ships to production until GYM-214.1 has passed.
**Skill tasks**
- [ ] GYM-214.1 skill:qa: Follow-up validation, run separately with fresh context: run db-test.sh three times and the advisors on gymbro-dev.
- [ ] GYM-214.2 Function review: go through each function review line and record the result.

---

## GYM-215 Rust api core: token checks, database access as the user, /health, /v1/me, Delete account route
**Layer:** 0 (Foundation)
**Skills:** `skill:rust-service`, `skill:qa`
**Storyboard step:** none (server)
**Build**
- Decided by Ryan on 2026-12-08: Rust services from the start, on Fly.io in San Jose. GYM-100.1 recorded the stack but no ticket asked for the api itself. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed (its change note names GYM-100 and parts of GYM-42.3 and GYM-208).
- Built (PR 834, commits 53f1f53 and 12b5fbe, validation fix 935c961): crates `common`, `auth` (Supabase tokens checked against the project's keys; forged, expired and wrong-issuer tokens refused), `db` (transactions as the signed-in user so row level security applies), `api` (`/health`, `/v1/me`, `DELETE /v1/account`); Dockerfile and `fly.toml` drafts for San Jose, not deployed; `services/.env.example`. Change note: `docs/changes/GYM-100-rust-core.md`.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: 39 tests at first, clippy and fmt clean; joined workspace 78 tests passed (`docs/changes/server-wave-1.md`).
**Function review** (each is checked before release, per GYM-80)
- Every route refuses a forged or expired token, and every database read runs as the signed-in user.
**Acceptance**
- [x] The api builds and its tests pass (merged as PR 834).
- [ ] Nothing in this ticket ships to production until GYM-215.1 has passed.
**Skill tasks**
- [ ] GYM-215.1 skill:qa: Follow-up validation, run separately with fresh context: cargo test and a forged token test against a running api.
- [ ] GYM-215.2 Function review: go through each function review line and record the result.

---

## GYM-216 Rust worker and outside clients: scheduled jobs, Claude, GitHub, RevenueCat, Resend, Expo push
**Layer:** 0 (Foundation)
**Skills:** `skill:rust-service`, `skill:qa`
**Storyboard step:** none (server)
**Build**
- Decided 2026-12-08: Resend sends email from the app domain, once the app name is chosen (later).
- Part of server wave 1, approved by Ryan on 2026-12-08. Each job serves an existing ticket (GYM-151 stamping, GYM-68.1 ranks, GYM-117 expiry, GYM-200 notices, GYM-102 unconfirmed accounts, GYM-201 removed workouts, GYM-43.3 and GYM-77.3 tickets, GYM-19.1 coach, GYM-42.3 webhook), but no ticket asked for the worker service and the clients crate themselves. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 834, commits 538f214, a1aa00d, 4314a05, validation fix bf4664e): `services/crates/worker` (stamp, ranks, expire, notices, hashes, cleanup on a schedule; one stamp run at a time) and `services/crates/clients` (Claude, GitHub, RevenueCat webhook parsing, Resend, Expo push), tested with recorded fixtures and on local Postgres. Change note: `docs/changes/GYM-151-rust-jobs.md`.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: 39 tests, then a smoke run of every job on the joined database (`docs/changes/server-wave-1.md`).
**Function review** (each is checked before release, per GYM-80)
- Each job does its work once per run and never judges the same new sets twice.
**Acceptance**
- [x] The worker and clients build and their tests pass (merged as PR 834).
- [ ] Nothing in this ticket ships to production until GYM-216.1 has passed.
**Skill tasks**
- [ ] GYM-216.1 skill:qa: Follow-up validation, run separately with fresh context: run each job once on a fresh test database and compare with the change note.
- [ ] GYM-216.2 Function review: go through each function review line and record the result.

---

## GYM-217 Server wave 1 full join: one Rust workspace, secrets kept out of git, server CI on main
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:qa`
**Storyboard step:** none (server)
**Build**
- Part of server wave 1, approved by Ryan on 2026-12-08. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 834): one workspace dependency list and lock file for the core and jobs crates (40e8045); `gymbro/.env` and `services/.env` files kept out of git (96deb43, 55ae036); cargo fmt so the CI format check passes (4ba3139); the change note, push order and shapes for the full join (548d234); server CI also runs on pushes to main and runs the sync checks (df13fd2). Change note: `docs/changes/server-wave-1.md`.
- The app sync and release gate streams joined here are covered by their own tickets (GYM-18.6 and GYM-93.3, GYM-80.1, GYM-80.2, GYM-82.3, GYM-22.4).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: the checks listed in `docs/changes/server-wave-1.md` (database, cargo, app sync, browser checks, release check), all 0 failed.
**Function review** (each is checked before release, per GYM-80)
- No key or password file can be committed, and CI runs the server checks on every pull request and every push to main.
**Acceptance**
- [x] The joined server wave 1 passed every check (merged as PR 834).
- [ ] Nothing in this ticket ships to production until GYM-217.1 has passed.
**Skill tasks**
- [ ] GYM-217.1 skill:qa: Follow-up validation, run separately with fresh context: confirm CI runs on a push to main and that a test .env file is ignored.
- [ ] GYM-217.2 Function review: go through each function review line and record the result.

---

## GYM-218 Server wave 2 Phase 0: the contracts every stream builds against
**Layer:** 0 (Foundation)
**Skills:** `skill:rust-service`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** none (server and app)
**Build**
- Part of server wave 2, approved by Ryan on 2026-12-08. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 835, commit 5850574): Rust routes split by area with the new paths answering 501 until their stream filled them, optional clients in the app state (503 when not set up), the error codes every stream shares, a two-step developer check stub; in the app, `gymbro/src/server/gate.ts`, `api.ts`, `contracts.ts` and an auth stub, sync rules for the new tables, the server switch inlined in every bundle, and new checks in `check-sync.py`. There is no separate change note; the commit message and `docs/changes/server-wave-2.md` describe it.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: the 12 streams built on it and the joined result passed (`docs/changes/server-wave-2.md`).
**Function review** (each is checked before release, per GYM-80)
- With the switch off, no bundle carries server code.
**Acceptance**
- [x] Every wave 2 stream built against these contracts (merged as PR 835).
- [ ] Nothing in this ticket ships to production until GYM-218.1 has passed.
**Skill tasks**
- [ ] GYM-218.1 skill:qa: Follow-up validation, run separately with fresh context: check-sync step 4 on a switch-off export.
- [ ] GYM-218.2 Function review: go through each function review line and record the result.

---

## GYM-219 Deploy prep for the Rust services (no deploy): two-step developer check, images, worker config, key check
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:rust-service`, `skill:qa`
**Storyboard step:** none (server)
**Build**
- Decided by Ryan on 2026-12-08: Fly.io in San Jose; owner and developer accounts must use two-factor. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed (server wave 2 stream s2, named "SERVER2" in its change note).
- Built (PR 835, commits 16a3084 and bdcbf97): `RequireAal2` and `TwoFactorDeveloper` (developer routes need a two-factor token and `dev_whoami`), clients built from the environment, a project key set with no ES256 or RS256 key reported as a setup problem; Dockerfile with a `BIN` choice for api or worker, `.dockerignore`, `fly.toml` and new `fly.worker.toml`, `services/scripts/check-jwks.sh` with a self-test, CI image builds, services README. Change note: `docs/changes/SERVER2-server2-deploy.md`.
- Still to do (Ryan): turn on ES256 signing keys and run check-jwks.sh; the Fly go-ahead.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: cargo fmt, clippy, test and the JWKS self-test (11 cases), listed in the change note.
**Function review** (each is checked before release, per GYM-80)
- A developer route refuses a token without two-factor, and both images build and run as the gymbro user.
**Acceptance**
- [x] Deploy prep is in the repo and nothing was deployed (merged as PR 835).
- [ ] Nothing in this ticket ships to production until GYM-219.1 has passed.
**Skill tasks**
- [ ] GYM-219.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list in the change note.
- [ ] GYM-219.2 Function review: go through each function review line and record the result.

---

## GYM-220 push.sh: migrations pushed in the right order, each with its version record
**Layer:** 0 (Foundation)
**Skills:** `skill:postgres`, `skill:qa`
**Storyboard step:** none (server)
**Build**
- Found in server wave 1 (2026-12-08): migrations 9100 to 9120 sort before the applied 9990, and the Supabase CLI sorts 10000 before 9990 as text, so `supabase db push` would apply files in the wrong order. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 835, commit 2876bc4, server wave 2 stream s1): `supabase/scripts/push.sh` applies missing migrations in number order, one transaction per file with its version record, with `--dry-run` and `--baseline <version>`; `supabase/scripts/test-push.sh`; push order and shapes updated. Change note: `docs/changes/GYM-94-server2-db.md`.
- Still to do (Ryan): push 10000 to 10300 to gymbro-dev with push.sh, dry run first.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: test-push.sh 5 of 5 (10000 after 9990, a second run applies nothing).
**Function review** (each is checked before release, per GYM-80)
- push.sh applies every missing file once, in number order, and a failed file leaves no version record.
**Acceptance**
- [x] push.sh and its test are in the repo (merged as PR 835).
- [ ] Nothing in this ticket ships to production until GYM-220.1 has passed.
**Skill tasks**
- [ ] GYM-220.1 skill:qa: Follow-up validation, run separately with fresh context: test-push.sh and a dry run against a copy of gymbro-dev.
- [ ] GYM-220.2 Function review: go through each function review line and record the result.

---

## GYM-221 Server wave 2 integration and validator fixes
**Layer:** 0 (Foundation)
**Skills:** `skill:offline-sync`, `skill:rust-service`, `skill:qa`
**Storyboard step:** none (server and app)
**Build**
- Part of server wave 2, approved by Ryan on 2026-12-08. Written as a ticket by the ticket audit (GYM-211) on 2026-12-08; the work was done before the ticket existed.
- Built (PR 835): the inline server switch test named in gate.ts and saved_workout_exercises syncing deleted_at (a57b9e7); pulls of private tables bring down only the signed-in person's rows (a250c12); subscribeSession, Sign out through signOut(), settings load after sign in, plan facts that do not fight, photo posts and leaderboard choices reaching the server (36c4f1b); the coach route 60 second timeout, api re-exports, time parsing, the rate_limited code, env examples (581e824); the Phase 0 not_ready helper dropped (1ee60a5); the change note (85d89dc). Validator fixes: forget the last person's coach chat, profile, saved list and stats when another person signs in (493aa6c); Sign out clears the device store before dropping the session (7db9333). Change note: `docs/changes/server-wave-2.md`.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Done: the checks table in `docs/changes/server-wave-2.md`, all 0 failed.
**Function review** (each is checked before release, per GYM-80)
- A friend's rows never land in the person's device copy, and nothing of one person is left on the device when another signs in.
**Acceptance**
- [x] The joined wave 2 passed every check (merged as PR 835).
- [ ] Nothing in this ticket ships to production until GYM-221.1 has passed.
**Skill tasks**
- [ ] GYM-221.1 skill:qa: Follow-up validation, run separately with fresh context: sign in as two people in turn on one device and confirm nothing of the first is shown or kept.
- [ ] GYM-221.2 Function review: go through each function review line and record the result.

---

## GYM-222 Local switch-on end to end: the app, the Rust api and Postgres running together on one machine
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:qa`
**Storyboard step:** all screens with the server switch on
**Build**
- Decided 2026-12-08: Ryan approved downloading the PostgREST and Supabase Auth binaries from GitHub releases for the local switch-on test.
- Wave 3 work started on 2026-12-08 (called "GYM-NEW-e2e" until this number was given by the ticket audit, GYM-211). So far every server check has run with the switch off or against fakes; nobody has used the app with the switch on against a real api and database.
- A local stack: Postgres with every migration and the catalog seed, a local auth stand-in that signs test people in with real signed tokens (ES256), the Rust api and worker, and a switch-on web export of the app pointed at them (`scripts/e2e/` and its own change note in `docs/changes/GYM-222-*.md`).
- A browser run that signs in, picks exercises, logs sets, finishes, opens Stats and the Leaderboard, and signs out, then checks the rows in the database.
- No outside service is called: Claude, GitHub, RevenueCat and Resend stay faked or unset.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: the full run above, with the database checked after each run.
- Edge cases: the api stopped mid-workout (sets wait in the outbox and send later), two people on one browser in turn, the switch off (behaves as before).
- Formatting checked 10 times at phone, tablet and desktop.
**Function review** (each is checked before release, per GYM-80)
- With the switch on, a workout logged in the app is in the database with the right rows, and nothing of another person shows.
**Acceptance**
- [ ] The app works end to end with the switch on, on one machine. Right?
- [ ] It holds on phone, tablet and web sizes.
- [ ] Nothing in this ticket ships to production until GYM-222.1 has passed.
**Skill tasks**
- [ ] GYM-222.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-222.2 Function review: go through each function review line and record the result.

---

# Layer 1: Browse and play
First goal: show off your exercise library. Someone can open the app on any device, find an exercise and watch it.

## GYM-02 App shell: the bottom bar, the tablet rail, the computer side menu, the Menu and the routes
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:design`, `skill:qa`
**Storyboard step:** every screen (the frame around screens 1 to 13)
**Build**
- Decided 2026-12-07: a tap outside or a swipe closes the Menu (swipe added, also with a mouse or pen on the web; commits ad9de44, df84e61). The desktop account chip pop-up stays. These answer the open points below.
- Built on 2026-12-06: tasks GYM-02.1, GYM-02.2 and GYM-02.3 are done and merged to main (pull request 821). They were checked on the web 10 times at phone, tablet and computer sizes, passed a separate validation run on the web, and were tried by Ryan on his own Android phone, a Pixel 10 Fold, closed (bottom bar) and opened (rail). GYM-02.4 stays open until an iPhone has been checked, so the Acceptance boxes below are left unticked. The change note is docs/changes/GYM-02.md.
- Decided by Ryan on 2026-12-06 (by tap, after the first build was checked): the Workout button stays as built. It opens Pick exercises unless a workout is in progress, and then it opens the Workout screen. It does not go back to whichever Workout screen was last showing. Asked "Keep it as it is, or change it so Workout returns to whatever Workout screen you were last on", he chose to keep it. Where this ticket said each main place remembers where the person was, this line wins.
- Rewritten on 2026-12-06 in the three-part layout, as GYM-100 asks when an older ticket is picked up for building. Ryan asked for the rewrite by tap and approved it before any code was written. The text of 2026-11-30 (four tabs, a Workout tab page, a "This week's focus" switch, "the bar never hides") is replaced. It stays in the git history before this change.
- Asked for by Ryan, in his own decisions over time. On 2026-11-30: a three-bar menu at the top to go anywhere, a bottom bar on every screen that stays pinned while scrolling, and the AI coach as a button at the bottom. On 2026-12-02: Leaderboard takes the place of Exercises in the bar (GYM-67), and the Workout tab page is removed (GYM-81). On 2026-12-05: the menu order is header, Go Pro, Exercises, Profile (GYM-188, GYM-190); the Social line reads "Friends" (GYM-188); a sheet covers everything behind it (GYM-130). On 2026-12-06: on a phone the consent screens have no bottom bar (GYM-163). Where an older ticket says something different about the frame, the tickets named here win.
- What this ticket builds: the frame only. Every screen opens as a plain placeholder that shows its number and name (for example "7 Leaderboard") until its own ticket is built. No data is read except what the frame needs to draw itself.
- Three sizes, worked out live when the window changes or the device turns (GYM-22): phone, under 600 wide, has the bottom bar. Tablet, 600 to 1024 wide, has the rail down the left side. Computer, over 1024 wide, has the side menu, always open. These widths come from GYM-22 and the mockup boards (390, 1024 and 1440 wide); Ryan has not been asked about the exact numbers.
- The five main buttons, in this order on all three sizes: Home, Social, Workout, Leaderboard, AI coach (GYM-67, GYM-81). Each has an icon and its name. The button for the place the person is in is highlighted. While picking muscle groups, picking exercises or on the Workout screen, Workout is the one highlighted (GYM-67).
- Where the five lead: Home opens 3 Home. Social opens 8 Social. Workout opens 4 Pick exercises, or 5 Workout when a workout is in progress (GYM-81). Leaderboard opens 7 Leaderboard. AI coach opens 10 AI coach. Leaderboard and AI coach show for everyone; a Free user gets the locked card there (GYM-94, built by those screens' tickets).
- Phone: the bottom bar is pinned to the bottom and the page scrolls under it. The top bar has the three-bar menu button on the left and the round profile button on the right, which opens 9 Profile (GYM-95). The word Leaderboard fits under its icon at 360 wide with nothing cut off (GYM-67).
- Tablet: the rail shows the five main buttons, the menu button and the profile button (GYM-95). The top bar holds the screen title and the search box (the box is built by GYM-96; this ticket leaves its place).
- Computer: the side menu shows the gymbro name at the top, which opens Home, then the five main buttons, then the menu lines, then the account chip at the bottom, which opens the Menu (GYM-95).
- The Menu (screen 13) on phone and tablet slides in from the three-bar button and closes with its Close button. Its lines, in order: the identity header, which opens Profile; Go Pro for a Free account, or the plan line for a Pro account, both open 2a Go Pro (GYM-187, GYM-188); Exercises opens 4 Pick exercises (GYM-190); Profile; Workout settings opens 11; Saved workouts opens 4 Pick exercises at the Saved workouts list; AI coach; Friends opens 8 Social; Stats opens 6; Settings opens 9 Profile; Privacy opens the Privacy part of 9 Profile; Developer panel opens 12 and shows only for developer accounts (GYM-43, GYM-77); Sign out opens 1 Sign in (GYM-95). The computer side menu lists the same lines in the same order.
- In this ticket the menu lines only go to the right place. What they show beside the name (the goal on Workout settings, the Saved workouts count, the New tag on AI coach, the plan wording) is built by GYM-195, GYM-189, GYM-79 and GYM-187.
- When the bar, rail and side menu are covered or hidden: while a sheet is open (4a Search all exercises, 7a Weight class, the Leaderboard exercise picker) nothing behind it can be used, on any size, including the Resume bar and the top search (GYM-130). The 8a consent screens are a pop-up on tablet and computer with everything behind covered, and a full screen with no bottom bar on a phone (GYM-163). 1 Sign in and 2 Free plan ad have no bar, rail, side menu or Menu. The frame gives screens one way to ask for this, so each sheet does not build its own cover.
- The Resume bar ("Workout in progress") has a place in the frame above the bottom bar on every screen but Home (GYM-92, GYM-48). This ticket leaves the place and shows nothing in it; the bar itself is built with the Workout screen.
- Back: every screen that is opened from another has a back button that says where it goes (GYM-48). The phone back swipe and the Android back button go to the same place. Tapping the highlighted main button again goes to the first screen of that place. The Workout button always follows its own rule: Pick exercises, or the workout in progress (see the decision line of 2026-12-06 above).
- Routes, one for each screen on the wire diagram: 1 Sign in, 2 Free plan ad, 2a Go Pro, 3 Home, 4 Pick exercises, 4a Search all exercises, 5 Workout, 6 Stats, 7 Leaderboard, 7a Weight class, 8 Social, 8a Consent, 9 Profile, 9a Progress photos, 10 AI coach, 11 Workout settings, 12 Developer panel, 13 Menu. On the web each has its own address, so a page can be reloaded or linked to.
- How to build it: in the Expo app in `gymbro/`, with Expo Router (file routes under `gymbro/src/app/`). The starter's two sample tabs (`index`, `explore`, and `gymbro/src/components/app-tabs.tsx`) are replaced. One shell component picks the bottom bar, the rail or the side menu from a single size hook (the hook is GYM-22.3; if it is not built yet, build it here and GYM-22 reuses it). The list of main buttons and the list of menu lines are each written once and drawn by all three sizes, so they cannot drift apart. Colours, type and spacing come from the theme file (`gymbro/src/constants/theme.ts`), set to the mockup: black background, white text, bright orange for the highlight. Follow `gymbro/AGENTS.md`: read the Expo docs for the installed version before using any Expo part.
- Data: none stored. The frame reads three things, each from a stub in this ticket and from the real source when its ticket lands: whether the account is Free or Pro (GYM-75, GYM-94), whether it is a developer account (GYM-77), and whether a workout is in progress (GYM-92).
- Open point: tapping outside the Menu, or swiping it, to close it. No ticket says. This draft closes it on a tap outside.
- Open point: on the computer the account chip "opens the Menu" (GYM-95), and the mockup draws a small account pop-up above the chip with the name, Go Pro, Profile, Workout settings, Settings, Privacy and Sign out. Ryan has not said this pop-up is what he wants there.
- Open point: what the plan line reads for a Pro account (GYM-187 leaves the words open). The placeholder reads "Pro".
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: each of the five main buttons opens its place from every one of the 18 screens that shows them; Workout opens Pick exercises with no workout in progress and the Workout screen with one; the highlighted button is right on every screen.
- Every Menu line opens its place, on phone, tablet and computer; the Free account sees Go Pro and the Pro account sees the plan line; Developer panel shows only for a developer account; Sign out lands on Sign in.
- The menu opens and closes from every screen that has it. The profile button opens Profile. The gymbro name opens Home. The account chip opens the Menu.
- Back from every screen goes where its button says, with the button, the swipe and the Android back button. Tapping the highlighted main button goes to the top of that place.
- Covered and hidden: with each sheet open, nothing behind it responds; the phone consent screen has no bottom bar; Sign in and the ad have no frame.
- Edge cases: turn the phone and resize the window across 600 and 1024 wide while on each screen, and the frame changes with nothing lost; reload each web address and land on the same screen; open a web address while signed out and land on Sign in; a very long profile name in the header and the chip; the largest text size the phone allows.
- Formatting checked 10 times at phone, tablet and desktop: from 360 to 1920 wide nothing is cut off, no sideways scrolling, the bar stays pinned on a long page at the top, middle and bottom, every button is at least 44 high, and the frame matches the mockup boards.
**Function review** (each is checked before release, per GYM-80)
- The five main buttons are Home, Social, Workout, Leaderboard, AI coach, on every size, and each opens its place.
- Workout opens Pick exercises, or the workout in progress.
- The Menu lists its lines in the decided order and each opens its place; Go Pro is first under the header and Exercises comes next.
- Phone has the bottom bar, tablet the rail, computer the side menu, and they change live with the width.
- A sheet covers everything behind it; the phone consent screens have no bottom bar; Sign in and the ad have no frame.
- Back works from every screen, and every screen has its own web address.
**Acceptance**
- [ ] On a phone, the bottom bar shows Home, Social, Workout, Leaderboard and AI coach on every screen that should have it, stays pinned while scrolling, and each button works. Right?
- [ ] On a tablet the same five are in the rail, and on a computer in the side menu, with the menu lines under them.
- [ ] The Menu opens from the three-bar button and its lines are in this order: header, Go Pro, Exercises, Profile, Workout settings, Saved workouts, AI coach, Friends, Stats, Settings, Privacy, Developer panel, Sign out.
- [ ] Every screen opens as a placeholder with its number and name, and back works from each.
- [ ] With a sheet open nothing behind it can be tapped.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-02.4 has passed.
**Skill tasks** (GYM-02.1 to GYM-02.4 each have their own GitHub issue from 2026-11-30; their wording is brought up to this ticket)
- [x] GYM-02.1 `skill:expo-app` Top bar with the three-bar button and the profile button, and the slide-in Menu with every line in the decided order
- [x] GYM-02.2 `skill:expo-app` The five main buttons (Home, Social, Workout, Leaderboard, AI coach) as the phone bottom bar, the tablet rail and the computer side menu
- [x] GYM-02.3 `skill:expo-app` Routes and placeholder screens for all 18 screens, back buttons that say where they go, and one way for a sheet or a consent screen to cover or hide the frame. (The muscle group tiles and the pick for the day that this task used to describe are built by the Pick exercises tickets, GYM-86 and GYM-51.)
- [ ] GYM-02.4 `skill:qa` Follow-up validation, run separately with fresh context, against the testing list above: every screen, every main button, every menu line and back, 10 times each, at phone, tablet and desktop
- [ ] GYM-02.5 Function review: go through each function review line above and record the result.

---

## GYM-18 Exercises from your server, with offline downloads
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:offline-sync`, `skill:postgres`, `skill:qa`
**Storyboard step:** every screen that shows an exercise (3 to 7)
**Build**
- Decided 2026-12-07: with no signal, settings that were not sent retry by themselves later, once the server exists.
- Changed by Ryan on 2026-12-05, see GYM-124: The Download for offline button comes off Pick exercises and off the mockup, and picked exercises still download by themselves. Correct? Where this ticket says something different, GYM-124 wins.
- **Keep the app small.** The install includes only the app code, icons, and the seven muscle group tile images. No exercise animations are bundled.
- **Pull exercises from your server.**
  - Exercise catalog (names, groups, muscles, instructions) comes from Postgres via an API, with a version number.
  - Animations (looping previews and full player videos) are files in Supabase Storage behind a CDN, in two sizes: a small preview (under 300 KB) and the player version.
  - On launch the app checks the catalog version and downloads only what changed, so fixes from the daily feedback report reach users without an app update.
  - Anything viewed is cached on the device (up to a cache limit, e.g. 500 MB, oldest removed first).
- **Pre-download for the gym** (no reception behind concrete walls):
  - A "Download for offline" button on each muscle group, on Favorites, and on "My next workout" (the exercises your routine will pick next).
  - Settings option: "Auto-download favorites on Wi-Fi."
  - Each download shows its size first and a progress bar while it runs. A downloaded item shows a check mark.
  - Settings → Storage lists downloads with their sizes and lets you remove them.
- **Work fully offline once downloaded:**
  - The player, set logging, comments drafts and suggestions work with no signal.
  - Logs, comments and suggestions are saved to a local queue and sync to Postgres automatically when the connection returns, with no duplicates.
  - A small "Offline" badge shows in the top bar. Exercises that aren't downloaded are greyed out with a "Needs connection" label.
**Acceptance**
- [ ] The install size stays under a set budget (e.g. 50 MB) and contains no exercise animations.
- [ ] Changing an exercise on the server updates it in the app on next launch, with no app update.
- [ ] With airplane mode on, a downloaded muscle group plays every exercise and logs sets.
- [ ] Sets logged offline appear in Postgres once back online, with no duplicates.
- [ ] The download size shown matches what is actually downloaded, and removing downloads frees the space.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-18.1 `skill:postgres` Versioned exercise catalog RPC that returns only changes since a given version
- [ ] GYM-18.2 `skill:offline-sync` Upload pipeline: each animation exported in preview (<300 KB) and player sizes to Supabase Storage behind the CDN
- [ ] GYM-18.3 `skill:offline-sync` Launch-time catalog version check and delta download
- [ ] GYM-18.4 `skill:offline-sync` Media cache with a size limit (default 500 MB), oldest removed first
- [ ] GYM-18.5 `skill:offline-sync` Download manager for a muscle group, favorites and My next workout, with size shown first and progress
- [ ] GYM-18.6 `skill:offline-sync` Offline write queue for sets, comments and suggestions that syncs without duplicates
- [ ] GYM-18.7 `skill:expo-app` Offline badge, greyed-out undownloaded exercises, and Settings → Storage screen
- [ ] GYM-18.8 `skill:qa` Airplane-mode end-to-end test: downloaded group plays and logs, then syncs

---

## GYM-05 Home endless scroll
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`
**Layer note:** in layer 1, Home shows the search bar and muscle group tiles. The recent workouts and stats sections switch on when layer 2 (sign-in and logging) lands.
**Storyboard step:** 3
**Build**
- Decided 2026-12-07: with only Cardio or Stretching ticked and nothing picked, Home shows no Start workout button; fine for now (Ryan, after Home slice 1).
- One vertical scroll, top to bottom:
  0. Search bar pinned at the top (built in GYM-13).
  1. Muscle group tiles: seven everyday groups, not scientific muscle names: **Chest, Back, Shoulders, Arms, Legs, Glutes, Core**.
  2. Recent workouts (the user's last sessions).
  3. Stats snapshot (a short summary of the last session).
**Acceptance**
- [ ] Tapping a tile opens that group's list (GYM-06).
- [ ] Tapping a recent workout opens the player (GYM-07) on that exercise.
- [ ] Tapping the stats snapshot opens Stats (GYM-10).
- [ ] A new user with no history sees tiles plus a friendly empty state instead of the last two sections.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-05.1 `skill:expo-app` Home scroll layout: search bar, muscle group tiles, favorites, recent workouts, last-session card
- [ ] GYM-05.2 `skill:expo-app` Seven muscle group tiles in a responsive grid (2 per row on phones, 3 to 4 on tablets)
- [ ] GYM-05.3 `skill:postgres` Queries for recent workouts and the last-session snapshot (switch on in layer 2)
- [ ] GYM-05.4 `skill:expo-app` Recent workout and stats cards linking to the player and Stats
- [ ] GYM-05.5 `skill:qa` Follow-up validation: check every function in this ticket (Home endless scroll) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-06 Muscle group exercise list
**Layer:** 1 (Browse and play)
**Skills:** `skill:3d-player`, `skill:expo-app`, `skill:gym-domain`
**Storyboard step:** 4
**Build**
- Picks are kept (2026-11-30): adding exercises, or changing today's muscle groups, never drops what is already picked for today. Picks only go away with Remove, Clear, or the next day.
- Picked for today (2026-11-30): starred exercises sort to the top of the list. Each exercise has "Add to today"; the ones picked for today show a thin orange outline with a "Picked for today" band and a Remove button.
- Group for the day (2026-11-30): the list is tailored to the one or two groups picked on the Exercises tab for today, with a Both / first group / second group switch and a Today bar with Change. The pick stays until it is cleared and starts fresh the next day.
- Every exercise in the chosen group, from the library.
- Groups are everyday body areas, not scientific names: Chest, Back, Shoulders, Arms, Legs, Glutes, Core.
- Add a mapping file (e.g. `muscle-groups.json`) that assigns every library exercise to exactly one group by its main working muscle (e.g. pectorals → Chest, lats/rhomboids/traps → Back, deltoids → Shoulders, biceps/triceps/forearms → Arms, quads/hamstrings/calves → Legs, glutes → Glutes, abs/obliques/lower back → Core). Stretches go in the group for the body area they stretch.
- The scientific muscle names stay in the player's muscle highlights; only the browsing groups are simplified.
- Each row shows a small looping animated preview (GIF/WebP) of the Studio clay character doing the exercise, plus its name.
- Previews lazy-load as you scroll.
**Acceptance**
- [ ] Every library exercise appears in exactly one of the seven groups; a test fails if any exercise is unmapped.
- [ ] The count on each tile matches the number of exercises in that group.
- [ ] Previews animate and only load near the viewport.
- [ ] Tapping an exercise opens the player (GYM-07).
**Skill tasks** (each becomes its own issue)
- [ ] GYM-06.1 `skill:gym-domain` `muscle-groups.json` mapping every library exercise to exactly one of the seven groups, plus a test that fails on any unmapped exercise
- [ ] GYM-06.2 `skill:expo-app` Muscle group list screen with equipment filter chips and lazy-loaded rows
- [ ] GYM-06.3 `skill:3d-player` Generate a looping WebP preview for every exercise from its animation
- [ ] GYM-06.4 `skill:qa` Follow-up validation: check every function in this ticket (Muscle group exercise list) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-07 Exercise page (the player)
**Layer:** 1 (Browse and play)
**Skills:** `skill:3d-player`, `skill:expo-app`, `skill:qa`
**Layer note:** in layer 1, the player shows the animation and muscle highlights with a default sets and reps picker (3 × 10). Prefilling from your routine and the Start/logging button come with layer 2.
**Storyboard step:** 5
**Build**
- Add more (2026-11-30): the Picked for today strip ends with an "Add more exercises" card that goes back to the list to select more; existing picks stay.
- Picked for today (2026-11-30): right above the sets and reps, an orange-outlined "Picked for today" strip shows today's exercises with the current one marked Now and an Edit link back to the list. The Working muscles section has a Change button that goes back to the Exercises tab to change today's muscle groups.
- The Exercise page layout, using the Studio clay character from Athlete Options instead of the old figure.
- A sets and reps picker, prefilled from the routine (e.g. a pyramid prefills 5 sets: 10/8/6/4/2).
- Muscle-group highlights for the muscles that fire.
- At the bottom of the page: Easier and harder versions (one step down and one step up, same muscles) and Similar exercises (same muscles or same equipment). Tapping one opens that exercise.
**Acceptance**
- [ ] The animation plays for the selected exercise with the Studio clay model.
- [ ] Easier, harder and similar exercises show at the bottom of the page and open the tapped exercise.
- [ ] Sets and reps are prefilled correctly for each routine type and can be edited.
- [ ] A "Start" control opens set logging (GYM-08).
**Skill tasks** (each becomes its own issue)
- [ ] GYM-07.1 `skill:3d-player` Load the Studio clay GLB model and play an exercise animation on iOS, Android and web
- [ ] GYM-07.2 `skill:3d-player` Muscle highlight materials driven by each exercise's muscle data
- [ ] GYM-07.3 `skill:3d-player` Front, Side and Back camera buttons and 0.5×/1× speed
- [ ] GYM-07.4 `skill:expo-app` Player screen layout per the mockup, top to bottom: model panel, muscle chips, last note, sets and reps with logging, then the forum (comments, GYM-15), the suggestion box (GYM-16), a Your stats card (GYM-33), then Easier and harder versions and Similar exercises at the bottom
- [ ] GYM-07.5 `skill:qa` Frame-rate check: 30+ fps on the oldest supported iPhone and Android

---

## GYM-13 Search bar on Home
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:offline-sync`, `skill:postgres`
**Storyboard step:** 3 (top of the Home screen)
**Build**
- Changed by Ryan on 2026-12-05, see GYM-120: Tapping a muscle group in the Home search opens Pick exercises with that muscle group already selected. Where this ticket says something different, GYM-120 wins.
- A search bar at the very top of Home, under the ☰ bar. It stays visible while you scroll.
- One box searches both muscle groups and exercises. Results show in two sections, **Muscle groups** first, then **Exercises** (each with its small looping preview).
- Results update as you type and match partial words, ignoring case (e.g. "pec" finds Chest and pec-deck exercises; "row" finds every row). Common nicknames map to groups (pecs → Chest, lats → Back, abs → Core, quads → Legs, delts → Shoulders, bi/tri → Arms).
- Tapping a muscle group opens its list (GYM-06). Tapping an exercise opens the player (GYM-07).
- An empty state says "No matches" and suggests the seven groups.
**Acceptance**
- [ ] The search bar is visible at the top of Home and stays pinned while scrolling.
- [ ] Typing shows muscle-group results above exercise results within 200 ms on the full library.
- [ ] Nickname and partial matches work for the examples above.
- [ ] Tapping each kind of result goes to the right screen.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-13.1 `skill:postgres` Search RPC using trigram matching plus a nicknames table (pecs → Chest, lats → Back, …)
- [ ] GYM-13.2 `skill:expo-app` Pinned search bar with Muscle groups and Exercises result sections
- [ ] GYM-13.3 `skill:offline-sync` Offline search over the cached catalog
- [ ] GYM-13.4 `skill:qa` Follow-up validation: check every function in this ticket (Search bar on Home) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-35 Exercise guide: step-by-step instructions and the science behind it
**Layer:** 1 (Browse and play)
**Skills:** `skill:ai`, `skill:expo-app`, `skill:gym-domain`, `skill:postgres`, `skill:qa`, `skill:research`
**Storyboard step:** 5 (Exercise page, right under the animation)
**Build**
- **How to do it, step by step:** numbered steps for every exercise (setup, the movement, breathing, the finish), each tied to a moment in the animation. Tapping a step jumps the animation to that point; the current step highlights as it plays. Plus common mistakes and a safety cue.
- **Why it works (the science):** a short plain-words summary of what the exercise trains and why it's beneficial, backed by real research: peer-reviewed kinesiology, sports science and physical therapy studies (PubMed, Cochrane reviews, ACSM and NSCA position stands). Each claim shows its source with a link. If no good study exists for an exercise, it says so rather than inventing one.
- **Every citation is checked:** each source must be found and opened (title, authors, year, link); nothing goes live without that check, and a qualified kinesiologist or physical therapist reviews the summaries. No medical claims: it describes benefits, not treatment.
- **Big job, done in batches:** start with the most-used exercises, then work through all 2,871 with the full set of 20 parallel helpers end to end, as Ryan prefers for big batches.
- Content lives in the database with the exercise, so fixes ship without an app update and the daily feedback report can flag wrong steps.
**Acceptance**
- [ ] Every exercise has numbered steps tied to its animation; tapping a step jumps there.
- [ ] Each "Why it works" claim has at least one real, openable source; a random sample of 50 citations is checked by hand and all are real and relevant.
- [ ] Exercises with no good evidence say so plainly.
- [ ] A kinesiologist or physical therapist has signed off on the first batch.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-35.1 `skill:postgres` Tables for exercise steps (with animation timestamps), mistakes, safety cues, evidence summaries and citations
- [ ] GYM-35.2 `skill:gym-domain` Write step-by-step instructions, mistakes and safety cues, batch by batch, matched to each animation
- [ ] GYM-35.3 `skill:research` Find peer-reviewed sources per exercise (PubMed, Cochrane, ACSM, NSCA) and record title, authors, year and link
- [ ] GYM-35.4 `skill:ai` Draft plain-words "Why it works" summaries strictly from the found sources, flagging any exercise without good evidence
- [ ] GYM-35.5 `skill:qa` Citation check: every link opens and matches the claim; hand-check a random sample of 50 per batch
- [ ] GYM-35.6 `skill:expo-app` "How to do it" steps synced to the animation, and the "Why it works" section with tappable sources on the Exercise page

---

## GYM-39 Research links for every exercise: studies, journals and websites
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`, `skill:research`
**Storyboard step:** 5 (Exercise page, "Why it works", below the videos)
**Build**
- For every exercise in the library, look it up and find scholarly studies, journal articles and good websites that talk about that exercise and show why it is beneficial.
- Two kinds of source, shown as two lists under "Why it works" on the Exercise page, below the "Watch it done" videos (GYM-40): **Studies and journals** (peer-reviewed: PubMed, Cochrane reviews, ACSM and NSCA position stands, sports science and physical therapy journals) and **Articles and websites** (reputable sites such as university, hospital, ACE, NASM and ExRx pages).
- Each source is saved with its title, authors or site name, year, journal or website, link, which kind it is, and one line on what it says about this exercise. Tapping a source opens it.
- Search by the exercise's standard name and its common other names. If nothing good exists for the exact exercise, use sources for the closest movement and say so; if there is still nothing, the section says "No good research found yet" instead of padding it.
- Every link is opened and checked before it goes live: it loads, it is about this exercise or movement, and it says what we say it says. Nothing invented, no dead links, no medical claims.
- Big job, done in batches: the most-used exercises first, then all 2,871, with the full set of 20 parallel helpers end to end, and a timing log. This ticket does the finding; GYM-35 writes the plain-words summary from what is found.
**Acceptance**
- [ ] Every exercise has been searched, and each one either has at least one checked source or is marked "No good research found yet".
- [ ] Each source has a title, who wrote or published it, a year where known, and a working link; a random sample of 50 per batch is opened by hand and all are real and relevant.
- [ ] The Exercise page shows the two lists below the videos at phone, tablet and desktop sizes, and tapping a source opens it.
- [ ] A weekly re-check finds dead links and flags them for replacement.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-39.1 `skill:postgres` `exercise_sources` table: exercise, kind (study or website), title, authors or site, year, journal or website, link, note, checked date and status
- [ ] GYM-39.2 `skill:research` Search method and quality rules: which databases and sites to search, name and alias matching, what counts as a good source, and the batch order
- [ ] GYM-39.3 `skill:research` Find studies and journal articles for every exercise, batch by batch with 20 helpers, and record them
- [ ] GYM-39.4 `skill:research` Find articles and websites on the benefits of every exercise, batch by batch with 20 helpers, and record them
- [ ] GYM-39.5 `skill:qa` Open and check every link, hand-check 50 per batch, and add a weekly dead-link check
- [ ] GYM-39.6 `skill:expo-app` "Why it works" section with the Studies and journals and Articles and websites lists, per the mockup, below the videos

---

## GYM-40 YouTube videos for every exercise: find and match
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:gym-domain`, `skill:postgres`, `skill:qa`, `skill:research`
**Storyboard step:** 5 (Exercise page, "Watch it done", near the bottom, above "Why it works")
**Build**
- Changed by Ryan on 2026-12-05, see GYM-135: Any user can add a YouTube link, and it only shows on the exercise after the app team approves it. Where this ticket says something different, GYM-135 wins.
- For every exercise in the library, search YouTube and collect every video that could show how that exercise is performed, then match the right ones to the exercise.
- A "Watch it done" section near the bottom of the Exercise page shows one or several linked videos for that exercise. Tapping one plays it right there in the app, using YouTube's own embedded player; videos are linked, never downloaded or re-hosted.
- Ryan can add a video himself: an "Add a YouTube link" box on the Exercise page (and an admin list per exercise to add, reorder and remove videos).
- Each video is saved with its link, title, channel, length, the moment the demonstration starts, and a match rating: exact match, variation, or not a match. Only exact matches and clearly labelled variations are shown.
- Matching must check the movement, not only the title: same equipment, same body position, same motion as our animation. A helper that cannot watch the video marks it "needs a look" for a person to confirm.
- Prefer clear demonstrations from qualified coaches and physical therapists. Skip videos that are mostly talk, ads or a different exercise. Exercises with no good video are listed so we know where the gaps are.
- Big job, done in batches with the full set of 20 parallel helpers end to end, most-used exercises first, with a timing log. User-submitted videos stay in GYM-26.
**Acceptance**
- [ ] Every exercise has been searched on YouTube, and each one has at least one matched video or is on the "no video found" list.
- [ ] Every shown video plays inside the app on iPhone, Android and the web without leaving the Exercise page.
- [ ] A random sample of 50 matched videos per batch is watched by a person and each shows the right exercise.
- [ ] Ryan can paste a YouTube link on an exercise and it appears in "Watch it done"; he can remove or reorder videos.
- [ ] A weekly check finds videos that were removed or made private and hides them.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-40.1 `skill:postgres` `exercise_youtube_videos` table: exercise, link, title, channel, length, start time, match rating, order, added by, checked date and status
- [ ] GYM-40.2 `skill:research` YouTube search method: the YouTube Data API, search by standard name and other names, how many results to keep per exercise, and the batch order
- [ ] GYM-40.3 `skill:research` Search YouTube for every exercise, batch by batch with 20 helpers, and record every candidate video
- [ ] GYM-40.4 `skill:gym-domain` Match candidates to each exercise (exact, variation, not a match) by equipment, position and motion, and flag the ones that need a person to look
- [ ] GYM-40.5 `skill:expo-app` "Watch it done" section per the mockup: one large player and a list of more videos, playing in the app with the YouTube embedded player
- [ ] GYM-40.6 `skill:expo-app` "Add a YouTube link" box and the admin list to add, reorder and remove videos per exercise
- [ ] GYM-40.7 `skill:qa` Hand-check 50 matched videos per batch, test playback on iPhone, Android and web, and add the weekly removed-video check

---
## GYM-45 Easier, harder and similar exercises
**Layer:** 1 (Browse and play)
**Skills:** `skill:gym-domain`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 5
**Build**
- Changed by Ryan on 2026-12-05, see GYM-134: All exercises, next to Similar exercises, opens Pick exercises showing the muscle group of the exercise you are on. Where this ticket says something different, GYM-134 wins.
- At the bottom of the Exercise page (GYM-07): Easier and harder versions (one step down and one step up, same muscles), then Similar exercises (same muscles or same equipment), with a link to the whole muscle group.
- The pairings are data, not guesses in the app: every exercise in the library gets its easier version, harder version and up to four similar exercises, or an explicit "none" where there is no sensible step.
- Tapping a suggestion opens that exercise. If a workout is in progress, the workout stays as it is.
**Acceptance**
- [ ] Every library exercise has an easier, a harder and a similar list, or is marked as having none.
- [ ] Easier and harder versions work the same main muscles as the exercise they belong to.
- [ ] The section shows on phone, tablet and desktop and each suggestion opens the right exercise.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-45.1 `skill:gym-domain` Rules and data file for easier, harder and similar exercises across the whole library, built in batches with a hand-check of 50 per batch
- [ ] GYM-45.2 `skill:expo-app` Easier and harder versions and Similar exercises sections on the Exercise page per the mockup
- [ ] GYM-45.3 `skill:qa` Follow-up validation: check a sample from every muscle group that the easier one is really easier, the harder one harder, the muscles match, and every suggestion opens

## GYM-53 Download 3D models ahead of time for favorites and today's picks
**Layer:** 1 (Browse and play)
**Skills:** `skill:offline-sync`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 to 7
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): Ryan chose no offline downloads in the first build (GYM-124). This ticket moves to a later build. Where this ticket says something different, GYM-124 wins.
- Asked for by Ryan on 2026-12-01: start downloading the 3D models onto the phone once the user has favorited an exercise or picked it for the workout, and do it without slowing the whole process down. This builds on GYM-18 (offline downloads, the download manager and the media cache); it adds the automatic start and the no-slowdown rules.
- When it starts: the moment an exercise is starred as a favorite, picked for today's workout, or loaded through Repeat a recent workout, its 3D model is added to a background download list. The user does not press anything.
- Order: the exercise on screen right now always goes first, then today's picks in workout order, then favorites.
- It must not slow the app down: downloads run in the background at low priority, at most two at a time, and never hold up a tap, a scroll, a screen change or the model that is playing. If the phone is busy, downloads wait. Picking, starring and Start workout respond straight away whether or not anything has downloaded.
- Mobile data: today's picks download on any connection, because the user needs them in the gym. Favorites wait for Wi-Fi unless the user allows mobile data in Settings (uses the "Auto-download favorites on Wi-Fi" setting from GYM-18). This default is a proposal for Ryan to confirm.
- A download that is cut off carries on where it stopped, and nothing is downloaded twice. Downloaded models count toward the cache limit in GYM-18.4, and favorites and today's picks are the last things removed when space is needed.
- A downloaded exercise shows the same check mark as GYM-18. Next and Previous on the Exercise page switch to a downloaded model at once, with no loading message.
**Acceptance**
- [ ] Starring an exercise or picking it for today starts its model downloading with no extra tap.
- [ ] While models download, picking exercises, scrolling and playing a model stay smooth, with no pause that can be seen.
- [ ] After picking a workout on a normal connection and waiting a short time, turning on airplane mode still plays every picked exercise.
- [ ] Favorites do not download on mobile data unless the setting allows it.
- [ ] A download interrupted by closing the app finishes after reopening, with no duplicate files.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-53.1 `skill:offline-sync` Background download list fed by favorites, today's picks and repeated workouts, in the order on-screen first, then today's picks, then favorites
- [ ] GYM-53.2 `skill:offline-sync` Low-priority downloading, at most two at a time, that resumes after a break, never downloads twice, and follows the Wi-Fi and mobile data rules
- [ ] GYM-53.3 `skill:expo-app` Check mark on downloaded exercises and instant Next and Previous on the Exercise page when the model is already on the phone
- [ ] GYM-53.4 `skill:qa` Follow-up validation: measure that picking, scrolling and playback do not slow down while downloads run, on the oldest supported iPhone and Android; airplane-mode test after picking a workout; mobile data test for favorites

## GYM-54 Bring in all the 3D models
**Layer:** 1 (Browse and play)
**Skills:** `skill:3d-player`, `skill:offline-sync`, `skill:postgres`, `skill:gym-domain`, `skill:qa`
**Storyboard step:** every screen that shows an exercise (3 to 7)
**Build**
- Asked for by Ryan on 2026-12-01. The Exercise page mockup plays four test models. This ticket brings in all of them, so the Exercise page plays whichever exercise the user selected.
- The library has 2,871 3D models in `exports/`, about 1.4 MB each, about 4 GB in all. None are bundled in the app; they are served from the server (GYM-18).
- Make them smaller first: the character is the same in every file, so test sending the character once and only the movement per exercise, and test standard model compression. Pick the option that keeps the movement looking right, and record the size per exercise before and after.
- Upload all of them to Supabase Storage behind the CDN, as a batch job (20 parallel helpers). The exercise catalog gets, for each exercise, its model file, its length in seconds, a still image and a version number. Exercise names are not changed.
- Check every model automatically: it loads, has one animation, plays, loops without a jump, and the whole body stays in view from Front, Side and Back. Anything that fails goes on a list for fixing; it is not left out silently.
- Make a still image for each model, to show before Play is pressed and in lists.
- The Exercise page then loads the model for the selected exercise, replacing the four-model test.
- Depends on GYM-18.1 (catalog), GYM-18.2 (upload pipeline) and GYM-07.1 (model playback).
**Acceptance**
- [ ] Every exercise in the catalog has a model file, a length, a still image and a version, or is on the fix list with a reason.
- [ ] Opening any exercise plays its own model, not a test model.
- [ ] The size per exercise after compression is recorded, and the movement looks the same as before.
- [ ] The automatic check report covers all 2,871 models.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-54.1 `skill:3d-player` Size test: shared character plus per-exercise movement versus compressing each file, with a recommendation and sizes
- [ ] GYM-54.2 `skill:offline-sync` Batch upload of all models to Supabase Storage behind the CDN, safe to rerun
- [ ] GYM-54.3 `skill:postgres` Catalog columns for model file, length, still image and version, filled for every exercise
- [ ] GYM-54.4 `skill:3d-player` Automatic check of every model (loads, one animation, clean loop, in view from three angles) and a still image for each
- [ ] GYM-54.5 `skill:gym-domain` Match every model to its exercise by the existing names, with a list of any that do not match
- [ ] GYM-54.6 `skill:qa` Follow-up validation: open a sample of 100 exercises across all seven groups on iPhone, Android and web, confirm each plays its own model, and review the fix list

## GYM-56 YouTube built into the Exercise page, with thumbnails and two creators per exercise
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:research`, `skill:qa`
**Storyboard step:** 5 (Exercise page, "Watch it done")
**Build**
- Asked for by Ryan on 2026-12-01. Builds on GYM-40 (find and match YouTube videos for every exercise); where the two differ, this ticket is the newer decision. Mockup board: "Exercise page", section "Watch it done".
- YouTube is built in: each video plays inside the Exercise page with YouTube's own embedded player. Videos are linked, never downloaded or re-hosted.
- Thumbnails: every video card shows that video's own YouTube thumbnail photo, with a play button over it, its title and its channel name. The thumbnail is loaded from YouTube by the video's id and cached on the device; if it cannot load, the card shows a plain play-button card instead of an empty box.
- Two different people: each exercise shows at least two videos, and they come from two different YouTube channels, so the user sees the movement done by different people. One is the large card and the rest are in a list under it.
- The videos belong to the exercise: switching exercise with Next, Previous or a tap in Picked for today changes the "Watch it done" section to that exercise's videos, the same way the 3D model (GYM-52) and the sets and reps (GYM-55) change. The section shows the exercise's name.
- The video table from GYM-40.1 also stores the YouTube video id and the thumbnail link for each video.
- Test set in the mockup, eight videos from eight different channels. These were chosen by title and description and still need a person to watch them (GYM-40 matching rules apply):
  - Close-grip dumbbell press: "How To: Close Grip Dumbbell Press | Save Your Shoulders!" by HybridFitness (zZX5AGyg3VQ); "How To Do The Close Grip Bench Press With Dumbbells" by Body Factory Bali (hUZ85OKtuDQ)
  - Dumbbell floor fly: "How To Properly Do Dumbbell Floor Flys (No More Shoulder Pain)" by Coach Nick Fitness (Z2plyYaToHQ); "How to Dumbbell Floor Fly" by Total Body Training (fUWA_KAXKyQ)
  - Dumbbell gorilla row: "How to Do Gorilla Rows (Kettlebell & Dumbbell)" by Syracuse Fitness Center (sIfC9QsjHys); "Gorilla Rows" by The Barbell Physio (B1AUuOzWG5U)
  - Dumbbell Pendlay row: "DB Pendlay Row" by Coach Kayne (SePa6ADv1gM); "Dumbbell Pendlay Row. Strengthen Your Mid Back" by Chris Borel (fFdEw3f6WaA)
- In the mockup a tap opens the video on YouTube, because the mockup canvas cannot play YouTube inside the page. The app plays it in the page.
**Acceptance**
- [ ] Every video card shows the correct YouTube thumbnail for its video, with the title and channel name.
- [ ] Tapping a video plays it inside the Exercise page on iPhone, Android and the web, without leaving the app.
- [ ] Each exercise with videos shows at least two, from two different channels, or is on the "needs a second video" list.
- [ ] Switching exercise changes the videos to that exercise's videos.
- [ ] A thumbnail that fails to load shows the plain play-button card, and a removed or private video is hidden (GYM-40 weekly check).
- [ ] A person has watched all eight test videos and confirmed each shows the right exercise, or replaced it.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-56.1 `skill:expo-app` "Watch it done" cards with the YouTube thumbnail, play button, title and channel, the plain fallback card, and playback inside the page with the YouTube embedded player
- [ ] GYM-56.2 `skill:expo-app` Videos change with the exercise on Next, Previous and a tap in Picked for today
- [ ] GYM-56.3 `skill:postgres` Add the YouTube video id and thumbnail link to the exercise video table, and a rule or check for two different channels per exercise
- [ ] GYM-56.4 `skill:research` Watch the eight test videos, confirm or replace each, and apply the two-different-creators rule in the GYM-40 search
- [ ] GYM-56.5 `skill:qa` Follow-up validation: on iPhone, Android and web, check every test video's thumbnail is the right one, each plays in the page, the videos change with the exercise, and the fallback card shows with no connection
- [ ] GYM-56.6 `skill:expo-app` Videos play inside the Exercise page on iPhone and Android, in a web view that loads only YouTube's player (built on branch `gym-56-in-page-video`, waiting for a try on a real phone)

**GYM-56.6 Videos play inside the page on phones (sub-task of GYM-56, written 2026-12-12)**
**Build**
- Asked for by Ryan on 2026-12-12 (chat, answering question 9 of `docs/reviews/wire-diagram-update-2026-12-12.md`): "yes its ok to add playing videos inside the page needs one new package (react-native-webview)". GYM-56 already says "Tapping a video plays it inside the Exercise page on iPhone, Android and the web, without leaving the app"; after GYM-56.1 phones still opened the in-app browser sheet, because the package was not approved yet.
- How to build it: add `react-native-webview` with `npx expo install` so the version matches the Expo SDK (14.0.1 for SDK 58; it is part of Expo Go, so no new app build is needed to try it). No other package.
- On iPhone and Android (`gymbro/src/workout/youtube-player.tsx`) a tap on a video card puts a web view in the card's place, 16:9, inside "Watch it done". The web view shows one small page made by the app (`embedPageHtml` in `youtube-embed.ts`) that holds a single frame: YouTube's embedded player from the privacy-enhanced address `www.youtube-nocookie.com/embed/<id>`, with `playsinline=1`, no autoplay (the user taps play in the player) and the app's own address (`https://` plus the app id, Expo Go's id until the app has store ids) so YouTube knows which app is asking. Without that address YouTube shows "error 153" instead of the video.
- Only YouTube loads in the box (`decideNavigation`, `decideNewWindow`): the page itself and frames on youtube-nocookie.com and youtube.com load; a tap on a YouTube link (the logo, the title) opens YouTube outside the app; every other address, scheme or new window is stopped. The page's own rules (Content Security Policy) also allow nothing but the YouTube frame.
- No bridge from the page to the app: no `onMessage`, no injected script, no file or location access. Scripts stay on inside the web view because the player is YouTube's script.
- On the web the iframe stays (`youtube-player.web.tsx`); it now says "Loading the video..." until the player has loaded.
- States, in plain words: "Loading the video..." while it loads; "The video could not load. Try again, or open it in YouTube." with a Try again button when the web view reports an error or is still loading after 20 seconds; with no signal the existing "No connection. The video will play when you are back online." and nothing plays.
- The way out is kept: "Open in YouTube" under the player opens the video's YouTube page in the in-app browser sheet (expo-web-browser), as phones did before.
- Open point: the app cannot see errors YouTube shows inside its own player (a removed video, "error 153", "Sign in to confirm you're not a bot"), because there is no bridge. "Open in YouTube" is the answer for those. Whether autoplay after the tap is wanted on phones (it is off, as asked) is Ryan's call after he tries it.
- Open point: the app has no store ids yet (`app.json` has no bundle identifier or Android package). When they are chosen the player address picks them up by itself; nothing to change.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times (`python3 scripts/check-youtube.py 10`, unit tests in `youtube-embed.test.ts`): the app address, the player address (privacy-enhanced, inline, no autoplay), the page (one frame, no script, title cannot break out), the address rule for the page, for frames and for new windows, the loading and error words, and a read of the phone player's source for the no-bridge rule.
- The page in a real browser, 10 times at each box size (`python3 scripts/check-video-page.py 10`): one player frame for the right video, YouTube is told the app address, the player fills the box with no scrolling, and a picture, script, frame or request to any other site is stopped.
- Edge cases: no signal (No connection message, nothing plays), signal back (plays), a thumbnail that cannot load (plain card), a title with quotes and angle brackets, addresses made to look like YouTube (`youtube.com.evil.example`, `youtube.com@evil.example`), `intent:`, `tel:`, `javascript:` and `file:` addresses.
- Formatting checked 10 times at phone, tablet and desktop on the web build (`scripts/check-watch-it-done.py <size> 10`): the player sits in the card's place, the Loading words show and go, Stop video, Next and Previous still work, nothing overlaps.
- On a real phone (cannot be done on the build computer; steps are in `docs/changes/GYM-56-in-page-video.md`): Ryan's Pixel in Expo Go, then an iPhone.
**Function review** (each is checked before release, per GYM-80)
- A tap on a video card on a phone shows YouTube's player inside the Exercise page; the page behind it does not change and the app is not left.
- The video does not start by itself; it plays in the box after a tap on the player's play button, and full screen works from the player's own button.
- A tap on the YouTube logo or the title opens YouTube outside the app; no other link or pop-up opens anything.
- Loading, could not load (with Try again) and No connection show the words above.
- Open in YouTube opens the video's YouTube page in the in-app browser sheet, and closing it comes back to the exercise.
- Stop video, Next, Previous and a tap in Picked for today stop the video.
**Acceptance**
- [ ] On Ryan's Pixel in Expo Go, does a tapped video play inside the Exercise page for all eight test videos?
- [ ] Does the same hold on an iPhone, and does the web still play in the page?
- [ ] With no signal, does it say "No connection. The video will play when you are back online."?
- [ ] Nothing in this sub-task ships to production until GYM-56.5 has passed on iPhone, Android and web.

## GYM-57 How to do it, collapsed, under the exercise tiles
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 (Exercise page)
**Build**
- Asked for by Ryan on 2026-12-01. Builds on GYM-35 (the step-by-step instructions); this ticket changes where the section sits and how it opens. Mockup board: "Exercise page".
- Place: "How to do it" sits right below the Picked for today tiles (the pictures where the user selects the exercise) and right above Sets and reps. On tablet and desktop it sits in the same column as the tiles and Sets and reps, in the same order.
- Collapsed: it starts closed, as one bar that shows "How to do it", the exercise name and the number of steps. Pressing the bar expands it to show the numbered steps, the common mistake and the safety note. Pressing it again closes it. It is closed every time the Exercise page opens.
- It belongs to the exercise: switching exercise with Next, Previous or a tap on a tile changes the steps to that exercise (same as GYM-52, GYM-55 and GYM-56).
- The "How to" jump chip scrolls to the bar and opens it.
- Mockup test wording exists for the four test exercises (close-grip dumbbell press, dumbbell floor fly, dumbbell gorilla row, dumbbell Pendlay row). It is sample wording until GYM-35 writes the reviewed steps.
**Acceptance**
- [ ] "How to do it" shows directly under the exercise tiles and above Sets and reps, on phone, tablet and desktop.
- [ ] It is closed when the page opens, opens when pressed, and closes when pressed again.
- [ ] Switching exercise shows that exercise's steps.
- [ ] The "How to" jump chip scrolls to it and opens it.
- [ ] It can be opened and closed with a keyboard and is announced correctly by a screen reader.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-57.1 `skill:expo-app` Collapsed "How to do it" bar under the exercise tiles and above Sets and reps, that expands and closes on press, at all three sizes
- [ ] GYM-57.2 `skill:expo-app` Steps change with the exercise, and the "How to" jump chip scrolls to the bar and opens it
- [ ] GYM-57.3 `skill:qa` Follow-up validation: on a small phone, a large phone, tablet and web, check the place, closed at first, open and close, per-exercise steps, keyboard and screen reader

## GYM-58 Cited references for the four demo exercises
**Layer:** 1 (Browse and play)
**Skills:** `skill:research`, `skill:gym-domain`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 (Exercise page, "Why it works")
**Build**
- Asked for by Ryan on 2026-12-01: build the cited references for the four exercises preloaded for the demo. This is the first small batch of GYM-39 (find the sources) and GYM-35 (write the summary); the same rules apply. Mockup board: "Exercise page", section "Why it works".
- Each of the four exercises shows a short plain-words summary, a line saying how close the research is to the exact exercise, and two lists: Studies and journals, and Articles and websites. Tapping a source opens it. The section changes with the exercise.
- Honest about the match: where no study tested the exact exercise, the section says so and names the closest movement that was studied. Nothing is padded.
- Sources found and opened on 2026-12-01, now in the mockup:
  - Close-grip dumbbell press: Lehman, 2005, Journal of Strength and Conditioning Research, "The influence of grip width and forearm pronation/supination on upper-body myoelectric activity during the flat bench press" (https://pubmed.ncbi.nlm.nih.gov/16095407/); Saeterbakken and others, 2011, Journal of Sports Sciences, "A comparison of muscle activity and 1-RM strength of three chest-press exercises with different stability requirements" (https://read.qxmd.com/read/21225489/a-comparison-of-muscle-activity-and-1-rm-strength-of-three-chest-press-exercises-with-different-stability-requirements); American Council on Exercise, 2012, "ACE-Sponsored Research: Top 3 Most Effective Chest Exercises" (https://www.acefitness.org/certifiednewsarticle/2884/ace-sponsored-research-top-3-most-effective-chest-exercises/). Closest movements: barbell bench press grip width, dumbbell chest press.
  - Dumbbell floor fly: Solstad and others, 2020, Journal of Sports Science and Medicine, "A Comparison of Muscle Activation between Barbell Bench Press and Dumbbell Flyes in Resistance-Trained Males" (https://pubmed.ncbi.nlm.nih.gov/33239937/); the ACE chest article above. Closest movement: dumbbell fly on a bench.
  - Dumbbell gorilla row and dumbbell Pendlay row: Fenwick, Brown and McGill, 2009, Journal of Strength and Conditioning Research, "Comparison of different rowing exercises: trunk muscle activation and lumbar spine motion, load, and stiffness" (https://pubmed.ncbi.nlm.nih.gov/19197209/); American Council on Exercise, 2018, "ACE-Sponsored Research: What Is the Best Back Exercise?" (https://www.acefitness.org/continuing-education/certified/april-2018/6959/ace-sponsored-research-what-is-the-best-back-exercise/). Closest movement: standing bent-over row. No study of the gorilla row or the Pendlay row itself was found yet.
- Update 2026-12-01, asked for by Ryan: each demo exercise has its own different studies and articles, so no source is shared between two exercises. The list above changes as follows. Dumbbell floor fly keeps Solstad 2020 and replaces the ACE chest article with: Welsch, Bird and Mayhew, 2005, Journal of Strength and Conditioning Research, "Electromyographic activity of the pectoralis major and anterior deltoid muscles during three upper-body lifts" (https://www.bisp-surf.de/Record/PU201204002593); American Council on Exercise exercise library, "Lying Chest Fly" (https://www.acefitness.org/exercise-library-details/8/21/); Healthline, dumbbell chest fly guide (https://www.healthline.com/health/exercise-fitness/dumbbell-chest-fly). Dumbbell gorilla row now uses: Saeterbakken and others, 2015, International Journal of Sports Medicine, "The Effect of Performing Bi- and Unilateral Row Exercises on Core Muscle Activation" (https://www.thieme-connect.com/products/ejournals/pdf/10.1055/s-0034-1398646.pdf); National Academy of Sports Medicine, 2015, "Three Awesome Row Exercise Variations" (https://blog.nasm.org/three-awesome-row-exercise-variations); PureGym exercise guide, gorilla rows (https://puregym.com/exercises/back/rows/gorilla-rows). Dumbbell Pendlay row keeps Fenwick 2009 and the ACE back article. The PureGym page is a gym chain's guide, the weakest source here, and should be replaced if a better one about the gorilla row is found.
- Still to do: read each source in full (only the abstracts and summaries were read), look again for studies of the exact exercises, and have a kinesiologist or physical therapist review the four summaries before they are shown as reviewed. No medical claims.
**Acceptance**
- [ ] Each of the four exercises shows its summary, the how-close line and at least one study and one website, and every link opens the right source.
- [ ] Each summary says only what its sources say, checked line by line against the full text.
- [ ] A kinesiologist or physical therapist has reviewed the four summaries, or they are marked "not yet reviewed".
- [ ] The section changes when the user switches exercise.
- [ ] The sources are stored in the database with the fields from GYM-39, not typed into the screen.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-58.1 `skill:research` Read the six sources in full, search again for studies of the four exact exercises, and correct or extend the list
- [ ] GYM-58.2 `skill:gym-domain` Check each plain-words summary line by line against its sources and arrange the expert review
- [ ] GYM-58.3 `skill:postgres` Store the sources and summaries for the four exercises using the GYM-39 fields
- [ ] GYM-58.4 `skill:expo-app` "Why it works" with the summary, the how-close line and the two source lists, changing with the exercise
- [ ] GYM-58.5 `skill:qa` Follow-up validation: open every link on iPhone, Android and web, confirm each goes to the named source, and confirm the section changes with the exercise

## GYM-60 Exercise page order: why it works under sets and reps, comments at the very bottom
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:design`, `skill:qa`
**Storyboard step:** 5 (Exercise page)
**Build**
- Asked for by Ryan on 2026-12-01. This is the order of the Exercise page from top to bottom. Where it differs from GYM-07.4, GYM-35, GYM-39 or GYM-40, this ticket is the newer decision. Mockup board: "Exercise page".
- Phone order: the workout strip (Previous, Next, Finish), the jump chips, the 3D model, Working muscles, Your last note, the Picked for today tiles, How to do it (collapsed, GYM-57), Sets and reps, Why it works, Your stats, Easier and harder versions, Similar exercises, Watch it done (videos), the suggestion box, and Comments at the very bottom. Nothing sits below Comments except the bottom bar.
- Why it works sits right under Sets and reps. Your stats sits right under Why it works. Easier and harder versions sit right under Your stats. Similar exercises sit right under those.
- Tablet and desktop: two columns. The left column has the 3D model, Working muscles, Why it works and the videos. The right column has Your last note, the Picked for today tiles, How to do it, Sets and reps and Your stats. Easier, harder and similar exercises run across the full width under both columns, and Comments are last, at the very bottom.
- The jump chips follow the same order: How to, Log sets, Why it works, Your stats, Easier, harder, similar, Videos, Comments.
- Every section belongs to the exercise on screen and changes with Next, Previous and a tap on a tile.
**Acceptance**
- [ ] On a phone the sections appear in exactly the order above, and Comments is the last section on the page.
- [ ] Why it works is directly under Sets and reps, Your stats directly under that, then Easier and harder versions, then Similar exercises.
- [ ] On tablet and desktop, Comments is still the last section on the page.
- [ ] Each jump chip scrolls to its section, in the same order as the page.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-60.1 `skill:design` Update the Exercise page mockups and the storyboard notes to this order at all three sizes
- [ ] GYM-60.2 `skill:expo-app` Build the Exercise page sections in this order on phone, tablet and desktop, with the jump chips in the same order
- [ ] GYM-60.3 `skill:qa` Follow-up validation: check the order section by section on a small phone, a large phone, tablet and web, and that Comments is last on each

## GYM-62 Easier, harder and similar exercises that can be selected
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:gym-domain`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 (Exercise page)
**Build**
- Asked for by Ryan on 2026-12-01: make sure the easier and harder versions work and can be selected, and the similar exercises work and can be selected. Builds on GYM-45 (the rules for what is easier, harder and similar). Mockup board: "Exercise page".
- Each exercise shows its own easier version, harder version and similar exercises. They change when the user switches exercise.
- Selecting: tapping one marks it Selected with an orange outline. Only one can be selected at a time; tapping it again clears it.
- Once one is selected, a bar shows its name and two choices: "Swap it in for this exercise", which replaces the current exercise in today's workout and keeps its place in the order, and "Add it to today's workout", which adds it to the end. A short message confirms what happened.
- After a swap, the Exercise page shows the new exercise: its 3D model, sets and reps, how-to, why it works, stats, videos and comments. Sets already logged on the exercise that was swapped out are kept in the workout history, not lost.
- After an add, the Picked for today strip and the count on the workout strip go up by one.
- In the mockup the confirmation message shows but the page keeps the four test exercises.
**Acceptance**
- [ ] Every exercise shows an easier version, a harder version and similar exercises, or says none is available.
- [ ] Tapping one selects it, tapping another moves the selection, and tapping the selected one clears it.
- [ ] Swap replaces the current exercise in today's workout in the same position, and the whole page changes to the new exercise.
- [ ] Add puts it at the end of today's workout, and the Picked for today strip and the count update.
- [ ] Sets logged before a swap are still in the workout summary.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-62.1 `skill:expo-app` Selectable easier, harder and similar cards, one selected at a time, with the Swap and Add bar and its confirmation message
- [ ] GYM-62.2 `skill:expo-app` Swap and Add change today's workout, the Picked for today strip, the count and the Exercise page
- [ ] GYM-62.3 `skill:postgres` Record swaps and adds in the workout so logged sets are kept and the summary is right
- [ ] GYM-62.4 `skill:gym-domain` Easier, harder and similar lists for the four demo exercises, checked against the GYM-45 rules
- [ ] GYM-62.5 `skill:qa` Follow-up validation: select, swap and add on each of the four demo exercises on phone, tablet and web, and confirm the workout, the page and the summary are right

## GYM-66 Profile page: every control works, with a function review
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:auth`, `skill:device`, `skill:qa`
**Storyboard step:** Profile (from the menu)
**Build**
- Decided 2026-12-07: body weight has no limit, only a gentle warning outside 50 to 1000 lb. Kept as built: profile name 1 to 24 characters with no #, Free sees the last photo outline, Free has no Manage subscription but sees the Leaderboard sort setting, draft permission wording, the comparison switch turns on only from Progress photos, the posted line wording, notification switches start on (docs/changes/GYM-201-profile.md).
- Changed by Ryan on 2026-12-05, see GYM-169: A Free user picks a new name, and that name with their number is taken, so the app gives them a new free number. Where this ticket says something different, GYM-169 wins.
- Changed by Ryan on 2026-12-05, see GYM-172: Posting one comparison shares only that comparison. The Progress photos switch on Profile shares the photo list. The two are separate. Is that right? Where this ticket says something different, GYM-172 wins.
- Asked for by Ryan on 2026-12-02 while reviewing the My profile page: he could not edit or use most of it. This ticket makes every control on the page work, and it requires a review of every function on the page before the page is called done. It builds on the profile tickets (GYM-12 and the privacy rules in GYM-46). Mockup board: "Profile and privacy".
- Profile name and tag number: both can be edited. The name and number at the top of the page and the "is yours" line change as the user types. Save checks the name and number together are free, and says so if they are taken.
- Tag number rules: the tag is a whole number from 1 to 9999, so #1, #12, #777 and #7777 are all allowed and 9999 is the highest. Only digits can be typed, at most four, with no leading zeros (0042 becomes #42). The profile name and tag number together must be unique: no two people can have the same name and number. The check runs as the user types and again on Save, on the server, so two people saving the same one at the same moment cannot both get it. If it is taken, the page says so, suggests picking another number, and does not save.
- Private details: first name, last name, email address and phone number can each be edited and saved. Only the user sees them. Changing the email used to sign in asks the user to confirm the new address.
- Body: height can be edited, the units switch (lb and ft, or kg and cm) works, and body weight is a box the user types in. Log weight saves a weigh-in with today's date, shows it as the latest weigh-in, adds it to the list and the trend chart, and refuses an empty or impossible number.
- Progress photos: Add opens the camera or the photo library and the new photo appears with today's date. Each photo has a remove button. Photos stay private unless the user turns on Progress photos under What friends can see.
- What friends can see: every switch can be turned on and off, and each one is saved. Everything is off until the user turns it on.
- Preview what friends see: opens a preview showing exactly what a friend would see with the current switches, and what is hidden. It updates when a switch changes. First name, last name, email, phone and the body weight number are never shown in it.
- What the world can see: the three switches work and stay in step with the same three switches under the leaderboard (GYM-46).
- Sign-in: Sign out works and returns to the sign-in screen. Disconnect Facebook works when another way to sign in exists. Two-factor sign-in is not set up yet and is taken off the page for now; it comes back later as its own ticket.
- My suggestions: the section is fully visible on every phone size. Nothing at the bottom of the page is cut off or hidden behind the bottom bar.
- Function review: before this ticket is closed, every control on the Profile page is listed (each box, button, switch and link) and each one is checked: it does what its label says, it saves, the saved value is still there after closing and reopening the app, and it shows a clear message when something goes wrong. The list and the result of each check are written in `docs/reviews/`.
**Acceptance**
- [ ] Profile name, tag number, first name, last name, email, phone, height and body weight can each be edited and saved, and are still there after reopening the app.
- [ ] The tag number accepts 1 to 9999 only (1, 12, 777, 7777 and 9999 work; 0, 10000, letters and symbols do not), and a name and number already in use cannot be saved, including when two people try at the same moment.
- [ ] Log weight saves a dated weigh-in and refuses an empty or impossible number.
- [ ] A progress photo can be added from the camera and from the library, and removed.
- [ ] Every switch under What friends can see and What the world can see turns on and off and is saved.
- [ ] Preview what friends see matches the switches exactly, and never shows the private details.
- [ ] Sign out returns to the sign-in screen, and two-factor sign-in is not on the page.
- [ ] My suggestions is fully visible, with nothing cut off, on a small phone and a large phone.
- [ ] The function review is written, lists every control on the page, and every control passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-66.1 `skill:expo-app` Editable profile name, tag number, private details, height, units and body weight with Save, messages and the Log weight flow
- [ ] GYM-66.2 `skill:postgres` Save and load the profile fields and weigh-ins with the right access rules, including a database rule that the name and tag number (1 to 9999) together are unique
- [ ] GYM-66.3 `skill:device` Add a progress photo from the camera or library, and remove one
- [ ] GYM-66.4 `skill:expo-app` Working friend and world switches, and the Preview what friends see panel
- [ ] GYM-66.5 `skill:auth` Sign out, Disconnect Facebook, email change confirmation, and two-factor sign-in removed from the page for now
- [ ] GYM-66.6 `skill:expo-app` Page bottom spacing so My suggestions and the last section are never cut off
- [ ] GYM-66.7 `skill:qa` Function review and follow-up validation: list every control on the Profile page, check each one on a small phone, a large phone, tablet and web, and write the result in `docs/reviews/`

## GYM-67 Bottom bar: Leaderboard replaces Exercises
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:design`, `skill:qa`
**Storyboard step:** every screen (the bottom bar and the side menu)
**Build**
- Changed by Ryan on 2026-12-05, see GYM-130: While a sheet is open, the bottom bar, rail and side menu are covered and cannot be used until you close it. Correct? Where this ticket says something different, GYM-130 wins.
- Changed by Ryan on 2026-12-05, see GYM-153: Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built. Where this ticket says something different, GYM-153 wins.
- Changed by Ryan on 2026-12-05, see GYM-154: What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-154 wins.
- Changed by Ryan on 2026-12-05, see GYM-155: How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-155 wins.
- Changed by Ryan on 2026-12-05, see GYM-156: Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown. Where this ticket says something different, GYM-156 wins.
- Asked for by Ryan on 2026-12-02: he could not find the leaderboard from the flow, so the Exercises button in the bottom bar is replaced with Leaderboard. This changes the navigation decision in CLAUDE.md and GYM-02; this ticket is the newer decision.
- The bottom bar, on every screen, is now: Home, Social, Workout, Leaderboard, Coach. On tablet and desktop the side menu shows the same five in the same order.
- Leaderboard is its own page. The Leaderboard button opens it directly: Friends or World, the exercise to compare on (with "Pick an exercise", which opens the exercise picker), the time slider (GYM-65), the rankings, the three "Who sees you here" switches and the weight classes (GYM-21, GYM-46). The exercise picker and the weight class sheet open over the Leaderboard page.
- The Social page no longer holds the leaderboard. It keeps friends' activity, challenges and find friends, and has one clear Leaderboard card at the top that opens the Leaderboard page.
- Picking exercises is still easy to reach without its own button: the Workout page has a "Pick today's exercises" button at the top, Home keeps its muscle group tiles, signing in still lands on picking muscle groups, and the menu has an Exercises line.
- While the user is picking muscle groups, picking exercises or on the Exercise page, the Workout button is the one highlighted in the bar.
- The word Leaderboard must fit under its icon on the smallest supported phone without being cut off.
- If the leaderboard is a Pro feature (GYM-49), the button still shows for everyone and opens the page with the Pro notice.
**Acceptance**
- [ ] Every screen shows Home, Social, Workout, Leaderboard, Coach in the bottom bar, and none shows Exercises there.
- [ ] Leaderboard opens the Leaderboard page from any screen in one tap.
- [ ] "Pick an exercise" on the Leaderboard page opens the picker, and choosing one re-ranks the leaderboard.
- [ ] The Social page has no leaderboard of its own and has a card that opens the Leaderboard page.
- [ ] Picking exercises can be reached from the Workout page, from Home and from the menu.
- [ ] The Leaderboard label is fully readable on a small phone, and the tablet and desktop side menus match.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-67.1 `skill:design` Update the mockups, storyboard notes and navigation notes: five buttons with Leaderboard, the Leaderboard page, the Social page without it
- [ ] GYM-67.2 `skill:expo-app` Bottom bar and side menu with Home, Social, Workout, Leaderboard, Coach, and the Workout button highlighted during the exercise flow
- [ ] GYM-67.3 `skill:expo-app` Leaderboard as its own page with the picker and weight class sheets, and the Leaderboard card on Social
- [ ] GYM-67.4 `skill:expo-app` "Pick today's exercises" on the Workout page and an Exercises line in the menu
- [ ] GYM-67.5 `skill:qa` Follow-up validation: on a small phone, a large phone, tablet and web, check the bar on every screen, reach the leaderboard and the exercise picker from each, and confirm picking exercises is still reachable three ways

## GYM-69 Screen order: the ten main screens are numbered 1 to 10
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** All main screens
**Build**
- Changed by Ryan on 2026-12-05, see GYM-194: Screen 11 is one screen, and it is called Workout settings everywhere. Correct? Where this ticket says something different, GYM-194 wins.
- Asked for by Ryan on 2026-12-02 while looking at the screen list in the mockup canvas. The main screens are numbered in this order, and the mockup, the storyboard and the tickets use the same numbers and names:
  1. Sign in
  2. Free plan ad (once a day after sign-in, gone with Pro, GYM-74)
  2a. Go Pro: choose your subscription (opens from the ad, GYM-75)
  3. Home
  4. Pick exercises
  4a. Search all exercises (opens from Pick exercises, GYM-70)
  5. Workout (the exercise page; this replaces the old "5 to 7 Exercise page" name)
  6. Stats for that workout
  7. Leaderboard (its own page, opened from the bottom bar)
  7a. Weight class (opens from the Leaderboard, GYM-71)
  8. Social
  8a. Consent: find friends from contacts (opens from Social)
  9. Profile
  9a. Progress photos (opens from Profile)
  10. AI coach
  11. Settings
  12. Developer panel (only for people with developer status, GYM-77)
  13. Menu
- Every screen in the mockup now has a number. The Workout tab, the separate muscle group page and Repeat a recent workout were removed on 2026-12-02 (GYM-81).
- Renumbered by Ryan later on 2026-12-02: the free plan ad became step 2 and Home step 3, so every screen after sign-in moved down one number. The first version of this list ran 1 to 10 with Home as 2.
- Ryan did not name a screen for the slot after the Leaderboard (number 7 at the time, now 8). Social was put there because it is the one bottom-bar screen not otherwise in the list. Ryan can change it.
- The mockup canvas already shows this order on phone, tablet and desktop: the ten screens sit left to right in the first row with these names, and every other board (sheets, Go Pro, ad, summary, developer panel, photos, repeat, Workout tab, menu, consent) follows unnumbered.
- When the app is built, the route list and the storyboard use the same order and names, so a screen number means the same thing everywhere.
**Acceptance**
- [ ] The mockup screen list shows the ten screens with these numbers and names, in this order, on phone, tablet and desktop.
- [ ] The storyboard and any ticket that names a storyboard step by number use the same numbers.
- [ ] Ryan has confirmed which screen is number 8 (Social holds it now).
**Skill tasks** (each becomes its own issue)
- [ ] GYM-69.1 `skill:expo-app` Use the 1 to 10 order and names for the app's routes and in the storyboard, and update any ticket that names a step by an old number
- [ ] GYM-69.2 `skill:qa` Follow-up validation: check the mockup list, the storyboard and the tickets all show the same ten numbers and names, and that Ryan has confirmed number 8

## GYM-70 Pick exercises: a "Search all exercises" button that opens the whole library
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Decided 2026-12-07: Search all exercises opened with no muscle group picked starts with every group checked (kept).
- Changed by Ryan on 2026-12-05, see GYM-124: The Download for offline button comes off Pick exercises and off the mockup, and picked exercises still download by themselves. Correct? Where this ticket says something different, GYM-124 wins.
- Changed by Ryan on 2026-12-05, see GYM-132: The Leaderboard exercise picker is only a search box and a list, with no chips and no muscle group drop-down. Correct? Where this ticket says something different, GYM-132 wins.
- Asked for by Ryan on 2026-12-02 while reviewing Pick exercises and the old "Pick an exercise" board. That board was no longer reachable from the flow. Ryan does not want it deleted: it becomes part of the Pick exercises step. Mockup boards: "4 Pick exercises" and "4a Search all exercises" (3 and 3a before the ad became step 2).
- On Pick exercises, right under the Muscle group and Equipment drop-downs, there is a button named "Search all exercises" (Ryan left the name to us), next to Picked only.
- Tapping it opens a sheet with a search bar over the whole exercise library, not only today's muscle groups. Under the search bar is a Muscle groups drop-down with a checkbox for each group (All muscle groups, Chest, Back, Shoulders, Arms, Legs, Glutes, Core), so nothing is cut off on a small screen. Under it is one long scrolling list: Starred first, then Recent, then every exercise A to Z.
- The muscle groups picked on the previous page start checked, and the list starts with those groups only. Any group can be checked or unchecked. Checking All muscle groups checks every group and shows the whole library; unchecking one group unchecks All. The drop-down shows what is checked. (Changed by Ryan on 2026-12-02: this was a row of buttons that got cut off.)
- Typing narrows the list as you type, within the checked muscle groups. If nothing matches, the sheet says so.
- Tapping an exercise adds it to today's picks, and tapping it again removes it. Picked exercises are marked, and a bar at the bottom shows how many are picked for today.
- Close, or "Done, back to my picks", returns to Pick exercises with the picks from the sheet shown there and counted in the bar at the bottom. (In the mockup the picks do not carry back, because each board keeps its own state. The real app must carry them.)
- The Leaderboard keeps its own "Pick an exercise" sheet (GYM-68). Both use the same search and list so they look and behave alike.
- Download for offline moves below the ad on the Pick exercises page.
**Acceptance**
- [ ] "Search all exercises" sits under Muscle group and Equipment on Pick exercises, on phone, tablet and web.
- [ ] The sheet lists the whole library in one long list, with Starred and Recent first.
- [ ] The muscle groups are a drop-down with checkboxes, the groups picked on the previous page start checked, and All muscle groups can be checked.
- [ ] Search and the checked muscle groups narrow the list, and an empty result shows a clear message.
- [ ] Tapping an exercise adds or removes it, and the picked count is right.
- [ ] After closing the sheet, the picks show on Pick exercises and carry into the workout.
- [ ] Download for offline is below the ad.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-70.1 `skill:postgres` Library search by name and muscle group, with the user's starred and recent exercises first
- [ ] GYM-70.2 `skill:expo-app` "Search all exercises" button and the search sheet: search bar, muscle group drop-down with checkboxes (today's groups checked first), long list, add and remove, picked count, picks carried back to Pick exercises
- [ ] GYM-70.3 `skill:expo-app` Move Download for offline below the ad on Pick exercises
- [ ] GYM-70.4 `skill:qa` Follow-up validation: on phone, tablet and web, open the sheet from Pick exercises, search, filter, pick and remove, close, and confirm the picks reach the workout and Download for offline is below the ad

## GYM-74 Free plan ad is step 2: right after sign-in, once a day, gone when you pay
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2 Free plan ad (between 1 Sign in and 3 Home)
**Build**
- Decided 2026-12-07: the ad is skipped at sign in when a workout is in progress (kept).
- Asked for by Ryan on 2026-12-02: the free plan ad should come right after sign-in, be shown just once a day, and be removed if the user pays. The ad becomes step 2 and Home becomes step 3, so every later screen moves down one number (see GYM-69). This changes the earlier rule in the ads and Pro tickets that the video played before picking the first workout of the day. Mockup board: "2 Free plan ad".
- On the free plan, after signing in (or the first time the app is opened that day while already signed in), one short video ad plays before Home.
- It is shown once per day per account. After it has been shown, no video ad plays again until the next day, however many times the user signs in or opens the app. The day changes at midnight in the user's own time zone.
- The ad never plays in the middle of a workout.
- The ad screen has a skip button that goes to Home when the ad allows skipping, a "Go Pro, no ads" button that opens the Go Pro page, and a short "Why am I seeing this?" explanation.
- Paying users never see it: with Pro the app goes from sign-in straight to Home, and the banner ads are gone too.
- If the ad cannot load (no connection, no ad available), the app goes straight to Home and does not block the user.
- Whether today's ad has been shown is kept on the server, so signing in on a second device the same day does not show it again.
**Acceptance**
- [ ] On the free plan, the first sign-in or first open of the day shows the video ad, then Home.
- [ ] A second sign-in or open on the same day goes straight to Home, on the same device and on another device.
- [ ] The next day the ad shows once again.
- [ ] A Pro account never sees the video ad.
- [ ] If the ad fails to load, the user reaches Home without delay.
- [ ] The ad never appears during a workout.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-74.1 `skill:postgres` Record per account and day that the video ad was shown, using the user's time zone, and expose whether the account is on Pro
- [ ] GYM-74.2 `skill:expo-app` Show the video ad between sign-in and Home on the free plan, once a day, with skip, Go Pro and the explanation, and go straight to Home for Pro or when the ad cannot load
- [ ] GYM-74.3 `skill:qa` Follow-up validation: on phone, tablet and web, check the ad shows once on the first sign-in of the day, not again that day (including on a second device), again the next day, never for a Pro account, and that a failed ad does not block Home

## GYM-75 Go Pro page is step 2a: opens from the ad, and you choose your subscription
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro (opens from 2 Free plan ad)
**Build**
- Decided 2026-12-07: the placeholder wording stays for now; Ryan will rewrite it himself (docs/changes/GYM-75-plan.md).
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): after a purchase the person lands back where they were. Buying from a locked card opens the thing that card locked: the full Leaderboard, the AI coach, Stats, or the Progress photos comparison. Buying from the menu, Home or the Free plan ad lands on Home. Where this ticket says every purchase opens Home, this line wins.
- Changed by Ryan on the mockup walk of 2026-12-05: the Go Pro page opens with Monthly chosen, not Yearly. His words: "It should open on monthly." Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where this ticket says Yearly is chosen first, this line wins. Testing: open the Go Pro page 10 times at phone, tablet and desktop and confirm Monthly is the chosen plan each time.
- Updated by GYM-94 (2026-12-04): the prices are 10 dollars a month and 100 dollars a year, and the Pro list is the one in GYM-94.
- Asked for by Ryan on 2026-12-02: clicking the Go Pro button should send you to the Go Pro page where you can choose your subscription, and the page should be listed as 2a, right under the ad. It builds on GYM-74 (the ad) and the earlier ads and Pro tickets. Mockup board: "2a Go Pro: choose your subscription".
- "Go Pro, no ads" on the free plan ad opens the Go Pro page. Every other Go Pro button in the app (locked Stats and Leaderboards, Remove ads on a banner, the menu) opens the same page.
- The page shows Free and Pro side by side in plain words, as it does now.
- On the Pro card the user chooses a subscription: Yearly or Monthly. One is always chosen. Each shows its price and how often it is billed. In the mockup Yearly is chosen first and marked "Best value", and the prices are placeholders: the real monthly and yearly prices are still Ryan's decision.
- The button under the choices reads "Go Pro with this plan" and starts the purchase for the chosen subscription through the App Store, Google Play or the web.
- After a successful purchase the account is Pro at once: the video ad and banners stop (GYM-74), the locked screens open, and the user lands on Home.
- "Stay on Free" and Back leave without buying. If the purchase fails or is cancelled, the user stays on the page with a clear message and nothing is charged.
**Acceptance**
- [ ] The Go Pro button on the ad opens the Go Pro page, and the page is listed as 2a between the ad and Home.
- [ ] Yearly and Monthly can each be chosen, exactly one at a time, and each shows its real price and billing period.
- [ ] "Go Pro with this plan" starts the purchase for the chosen subscription.
- [ ] After paying, ads stop and Pro screens unlock without signing in again.
- [ ] A cancelled or failed purchase leaves the account on Free with a clear message.
- [ ] Ryan has set the monthly and yearly prices, and whether Yearly is chosen first.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-75.1 `skill:postgres` Store the account's plan (Free, Pro monthly, Pro yearly), when it renews, and where it was bought
- [ ] GYM-75.2 `skill:expo-app` Go Pro page with the Yearly or Monthly choice, purchase through the App Store, Google Play and the web, and unlocking Pro straight after
- [ ] GYM-75.3 `skill:qa` Follow-up validation: on phone, tablet and web, open the page from the ad, choose each subscription, complete and cancel a test purchase, and check ads stop and Pro screens unlock only after a successful one

## GYM-81 Fewer screens: Workout tab, separate muscle group page and Repeat a recent workout removed
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 3 Home to 4 Pick exercises; all screens for the numbering
**Build**
- Changed by Ryan on 2026-12-05, see GYM-141: Save as a workout saves the workout and stays on Stats. Where this ticket says something different, GYM-141 wins.
- Changed by Ryan on 2026-12-05, see GYM-194: Screen 11 is one screen, and it is called Workout settings everywhere. Correct? Where this ticket says something different, GYM-194 wins.
- Asked for by Ryan on 2026-12-02 after reviewing a picture sheet of every screen in order: the three pages proposed as 3a, 3b and 3c should be removed, and he chose to delete them from the mockup, not just leave them unnumbered. He approved numbering Consent as 8a, Progress photos as 9a and the Menu as 13, and removing the three "Options" comparison boards. Every screen in the mockup now has a number (GYM-69).
- Removed: the Workout tab page ("This week's focus", the weekly plan and "Pick today's exercises"), the separate muscle group page (the board named "After sign-in: tap muscle groups"), and the Repeat a recent workout page.
- The bottom bar keeps five buttons: Home, Social, Workout, Leaderboard, AI coach. The Workout button now opens Pick exercises (step 4). With a workout in progress it opens that workout (step 5).
- Everything that used to open one of the removed pages opens Pick exercises: Start workout on Home, the muscle group tiles on Home, and the Exercises line in the menu.
- Picking muscle groups is still possible: it is the first step inside Pick exercises, reached with the "Muscle groups" back button there.
- This changes earlier tickets: the Workout tab and weekly focus switch (GYM-38), repeat a recent workout and the pick flow (GYM-51), and the bottom bar (GYM-02, GYM-67). Where they describe the removed pages, this ticket wins.
- Answered by Ryan on 2026-12-04 (the three open questions): (1) Home is perfect how it is. "This week's focus" stays as the tag on the Home card with Change, which opens Settings where the goal and style are picked. There is no weekly row of days. (2) Repeat a recent workout stays out. (3) "Saved workouts" in the menu and "Save as a workout" on Stats both open Pick exercises, which gets a Saved workouts list at the top; picking one loads its exercises and numbers.
- The three "Options A, B, C" boards (plus and minus on sets) are removed from the mockup. The Workout screen uses "tap a set to open it".
**Acceptance**
- [ ] The app has no Workout tab page, no separate muscle group page and no Repeat a recent workout page.
- [ ] The Workout button in the bottom bar opens Pick exercises, or the workout in progress.
- [ ] No button or link in the app leads to a removed page.
- [ ] Muscle groups can still be changed from inside Pick exercises.
- [ ] Ryan answered the three open questions on 2026-12-04; the tickets they touch are updated to match.
- [ ] Pick exercises has a Saved workouts list at the top, and the menu's "Saved workouts" and "Save as a workout" on Stats both lead to it.
- [ ] The mockup, the storyboard and GYM-69 show the same 1 to 13 order.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-81.1 `skill:expo-app` Remove the three pages from the routes and point the Workout button, Home and the menu at Pick exercises
- [ ] GYM-81.2 `skill:expo-app` Apply Ryan's answers on weekly focus, repeat a recent workout and saved workouts
- [ ] GYM-81.3 `skill:qa` Follow-up validation: on phone, tablet and web, tap every button on every screen and confirm none leads to a removed page, the Workout button opens Pick exercises or the workout in progress, and muscle groups can still be changed
- [ ] GYM-81.4 `skill:expo-app` Saved workouts list at the top of Pick exercises: load a saved workout's exercises and numbers, and point the menu's "Saved workouts" and "Save as a workout" on Stats at it
- [ ] GYM-81.5 `skill:qa` Follow-up validation: on phone, tablet and web, save a workout from Stats, open it from the menu and from Pick exercises, and confirm Home has the focus tag and no weekly row of days

## GYM-82 Free plan ad: 12 second countdown placeholder and a test-only Skip button
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:devops`, `skill:qa`
**Storyboard step:** 2 Free plan ad
**Build**
- Asked for by Ryan on 2026-12-02 by voice: for the free plan ad, show a quick 12 second countdown saying this would be an ad, and put a button there for now to skip it while testing. That button will have to be removed later. It builds on GYM-74 (the ad is step 2, once a day, gone with Pro). Mockup board: "2 Free plan ad".
- Until a real ad network is connected, the ad screen is a placeholder: it says "This would be an ad" and shows a number counting down from 12 to 0, one per second, with a progress bar and a line saying when Home opens.
- When the countdown reaches 0, Home opens by itself. (In the mockup the user taps "Continue to Home", and "Play the countdown again" reruns it.)
- A "Skip (test only)" button on the screen goes straight to Home, so testers do not wait 12 seconds on every sign-in. The screen says it is for testing only.
- The Skip button must not reach users. It is shown only in test and developer builds, and it is removed (not just hidden) before the app goes live. The release gate (GYM-80) blocks a production release while the test Skip is still in the build.
- When the real ad network replaces the placeholder, any skip follows that network's own rules, and the once-a-day and Pro rules in GYM-74 stay as they are.
- "Go Pro, no ads" stays on the screen and opens the Go Pro page (GYM-75).
**Acceptance**
- [ ] The placeholder shows "This would be an ad" and counts down from 12 to 0 in 12 seconds.
- [ ] At 0, Home opens without a tap.
- [ ] In a test build, "Skip (test only)" goes straight to Home.
- [ ] In a production build, the Skip button does not exist, and a release that still contains it is stopped.
- [ ] The once-a-day and Pro rules from GYM-74 still hold with the placeholder.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-82.1 `skill:expo-app` Ad placeholder: "This would be an ad", 12 second countdown with progress bar, Home opens at 0, Go Pro button
- [ ] GYM-82.2 `skill:expo-app` "Skip (test only)" button, built only into test and developer builds
- [ ] GYM-82.3 `skill:devops` Before go-live: remove the test Skip button, and make the release step fail if it is still in a production build
- [ ] GYM-82.4 `skill:qa` Follow-up validation: time the countdown, check Home opens at 0, check Skip works in a test build and is absent from a production build, and check the ad still shows once a day and never for Pro

## GYM-86 Home: tapping a muscle group selects it, and Next opens Pick exercises
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 3 Home to 4 Pick exercises
**Build**
- Asked for by Ryan on 2026-12-03: on Home, after the ad, tapping a muscle group immediately changed the screen and pushed him to another part of the app. It should just let him select. He asked for a walkthrough on phone, tablet and computer and for the fix on all platforms. Mockup board: "3 Home".
- On Home, tapping a muscle group tile only selects it: the tile gets an orange border and a check mark. Nothing opens and the page does not jump.
- Several muscle groups can be selected. Tapping a selected tile unselects it.
- The star on a tile still only stars the group. It does not select the tile and does not open anything.
- When at least one group is selected, a bar appears above the bottom bar showing how many are picked and their names, with Clear and a "Next: pick your exercises" button. With nothing selected, the bar is not shown.
- Next opens Pick exercises (step 4) with exactly those muscle groups selected. Exercises already picked for today, and their sets, reps and weight, are kept (GYM-83).
- Clear unselects every group.
- The bar never sits under another floating bar. A walkthrough on 2026-12-03 found the Next button hidden behind the "Workout in progress, Resume" bar on the phone; the bar must sit above it, and both must be fully tappable at every scroll position.
- A line under the Muscle groups heading says: tap one muscle group or several, nothing opens until you press Next.
- Favorites and Recent workouts on Home are exercises, not muscle groups: one tap still opens that exercise on the Workout screen.
**Acceptance**
- [ ] Tapping any of the muscle group tiles on Home never navigates and never moves the scroll position.
- [ ] Several groups can be selected and unselected, and the bar shows the right count and names after every tap.
- [ ] The star does not select the tile.
- [ ] Next opens Pick exercises with the selected groups, and earlier picks and numbers are kept.
- [ ] Next and Clear are fully tappable at every scroll position, with a workout in progress and without one.
- [ ] All of the above hold on phone, tablet and web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-86.1 `skill:expo-app` Selectable muscle group tiles on Home, the picked bar with Clear and Next, and passing the selected groups to Pick exercises
- [ ] GYM-86.2 `skill:expo-app` Stack the floating bars on Home so none covers another (picked bar, workout in progress, bottom bar)
- [ ] GYM-86.3 `skill:qa` Follow-up validation: on phone, tablet and web, tap every muscle group on and off, confirm nothing navigates, confirm Next and Clear can be tapped at the top, middle and bottom of the page with a workout in progress, and confirm Pick exercises opens with the same groups

## GYM-87 Every button does something: wire up the buttons the walkthrough found dead
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:device`, `skill:qa`
**Storyboard step:** all screens (3 Home, 5 Workout, 6 Stats, 8 Social, 9 Profile, 9a Progress photos, 11 Settings, 13 Menu)
**Build**
- Changed by Ryan on 2026-12-05, see GYM-153: Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built. Where this ticket says something different, GYM-153 wins.
- Changed by Ryan on 2026-12-05, see GYM-154: What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-154 wins.
- Changed by Ryan on 2026-12-05, see GYM-155: How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-155 wins.
- Changed by Ryan on 2026-12-05, see GYM-156: Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown. Where this ticket says something different, GYM-156 wins.
- Changed by Ryan on 2026-12-05, see GYM-194: Screen 11 is one screen, and it is called Workout settings everywhere. Correct? Where this ticket says something different, GYM-194 wins.
- Asked for by Ryan on 2026-12-03: a walkthrough of the mockup on phone, tablet and computer found 258 buttons that did nothing when tapped. He said: make them all work. Mockup: all 18 boards.
- Rule for the whole app: no button may be silent. Every tap changes something on screen or shows a short message saying what happened.
- Stars (Home, Stats, Menu): tapping a star turns the favorite on or off and the star changes color. It never opens anything.
- Settings: the goal cards ("What are you looking for?") and the Style choices pick one at a time, and the choice is saved.
- Progress photos: Front, Side and Back switch the angle. "Take today's photo" opens the camera or photo picker. "Delete today's photo" removes it. "See all my photos" opens the full list, visible only to the owner.
- Profile: "Change photo" opens the photo picker and shows the new photo.
- Social: kudos adds one and a second tap takes it back. "Copy an invite link" copies a link. "Create a challenge" creates one. "From Facebook" asks for permission first.
- Leaderboard: "Create a challenge" works the same as on Social.
- Workout comments: the sort buttons re-sort the list, Reply starts a reply to that person, Report sends a report to the app team.
- Workout suggestion: the type chips pick one, "Mark the moment" saves the current video time, "Send suggestion" sends it and will not send an empty one.
- Workout videos: the time stamps jump the 3D model to that time. "Add" accepts a YouTube link and will not accept an empty box.
**Function review** (each is checked before release, per GYM-80)
- Favorite on and off: saved per user, same result on Home, Stats and Menu.
- Single choice groups: exactly one selected at all times, saved to Settings.
- Photo angle switch, take, delete, see all: photos stay private to the owner.
- Change profile photo: new photo shows everywhere the profile photo is used.
- Kudos toggle: count is right after one tap and after two.
- Invite link, challenge, Facebook friends: each gives a clear result or a clear error.
- Comment sort, reply, report: sort order is right, reply is addressed, report reaches the team.
- Suggestion type, mark the moment, send: empty text is refused, a sent one shows under My suggestions in Profile.
- Time stamp jump and YouTube add: model jumps to the right time, an empty or bad link is refused.
**Acceptance**
- [ ] On every screen, on phone, tablet and web, no button is silent when tapped.
- [ ] Each function in the function review does what its line says.
- [ ] Empty input is refused with a plain message for Send suggestion and Add.
- [ ] Nothing in this ticket ships to production until GYM-87.4 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-87.1 `skill:expo-app` Favorites, single choice groups, kudos, comment sort, reply and report, suggestion chips and send, time stamps and YouTube add
- [ ] GYM-87.2 `skill:expo-app` Invite link, create a challenge and Facebook friends on Social and Leaderboard
- [ ] GYM-87.3 `skill:device` Camera and photo picker for Change photo and Take today's photo, plus delete and see all
- [ ] GYM-87.4 `skill:qa` Follow-up validation: on phone, tablet and web, tap every button on every screen, confirm none is silent, and check each line of the function review

## GYM-95 Navigation on every screen: the gymbro name, the profile button, the account chip, and where Settings, Privacy and Sign out lead
**Layer:** 1 (Browse and play)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** every screen (top bar, tablet rail, computer side menu, and 13 Menu)
**Build**
- Changed by Ryan on 2026-12-05, see GYM-194: Screen 11 is one screen, and it is called Workout settings everywhere. Correct? Where this ticket says something different, GYM-194 wins.
- Asked for by Ryan on 2026-12-04: look at each and every ticket and make sure all the tickets are there, with a ticket for every button. The ticket check that day found these navigation controls on almost every mockup screen with no ticket saying what they do. Their behavior below is taken from the mockup, which Ryan said is good enough to build from.
- The "gymbro" name at the top of the computer side menu opens Home.
- The round profile button (the user's picture or initial) at the top right on phone, and on the tablet rail, opens Profile.
- The account chip at the bottom of the computer side menu shows the profile picture or initial, the username with its number (for example TheBigOso#7777) and "Focus:" with the current goal. Tapping it opens the Menu.
- The identity header at the top of the Menu on phone and tablet shows the same three things and opens Profile.
- On a computer the side menu is always open and lists every menu line. On tablet the rail shows the five main buttons, the menu button and the profile button. On phone the bottom bar shows the five main buttons (GYM-67).
- Menu lines and where they lead: Profile opens Profile. Workout settings opens Settings (screen 11) and shows the current goal on the line. Saved workouts opens Pick exercises at the Saved workouts list (GYM-81) and shows how many are saved. AI coach opens the AI coach. Friends and challenges opens Social. Stats opens Stats. Settings opens Profile. Privacy opens the Privacy part of Profile. Developer panel opens the Developer panel and is shown only to developers (GYM-43, GYM-77). Sign out signs the user out and opens Sign in.
- This settles the older tickets that disagreed about Settings and Privacy (GYM-20 said Settings then Privacy; GYM-46 said Profile): both live in Profile.
- Sign out is in the Menu, in the computer side menu, and on Profile (GYM-66). It asks nothing and loses nothing: a workout in progress is kept for the next sign-in (GYM-92).
- Pro features in the menu (Stats, AI coach, Leaderboard) stay visible to Free users and open the locked card (GYM-94).
**Function review** (each is checked before release, per GYM-80, and each function is tested 10 times)
- The gymbro name opens Home from every screen on a computer.
- The profile button opens Profile from every screen on phone and tablet.
- The account chip shows the right name, number and goal, and opens the Menu.
- Every menu line opens the place listed above, at all three sizes.
- Settings and Privacy both land in Profile, Privacy at its Privacy part.
- Sign out works from the Menu, the side menu and Profile, and a workout in progress is still there after signing back in.
**Acceptance**
- [ ] Every control named in this ticket is on every screen where the mockup shows it, and does what this ticket says.
- [ ] No menu line leads to a removed page.
- [ ] All of the above hold on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-95.3 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-95.1 `skill:design` The top bar, tablet rail and computer side menu with the gymbro name, profile button, account chip and identity header, at all three sizes
- [ ] GYM-95.2 `skill:expo-app` Wire the gymbro name, profile button, account chip and every menu line to the places listed, including Sign out
- [ ] GYM-95.3 `skill:qa` Follow-up validation: on phone, tablet and web, from every one of the 18 screens, use each navigation control and menu line 10 times and confirm where it lands

## GYM-96 Search on every screen: the top search box on tablet and computer, and where each result opens
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** every screen on tablet and computer (top bar); 3 Home on phone
**Build**
- Asked for by Ryan on 2026-12-04: look at each and every ticket and make sure all the tickets are there, with a ticket for every button. The ticket check found the "Search muscle groups and exercises" box in the top bar of every tablet and computer screen in the mockup, while GYM-13 describes search on Home only and sends muscle group results to a page that GYM-81 removed.
- On phone the search box is on Home, as GYM-13 says. On tablet and computer the same search box is in the top bar of every screen.
- It searches muscle groups and exercises, with the same matching rules as GYM-13.
- Picking an exercise result opens that exercise on the Workout screen, the same as tapping a favorite on Home.
- Picking a muscle group result opens Pick exercises at the exercise step with that muscle group selected. This replaces the group list page in GYM-13, following GYM-81: everything that used to open a removed page opens Pick exercises.
- There are nine muscle groups: Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Cardio and Stretching (Ryan, 2026-12-04). GYM-13 said seven.
- Searching never ends or changes a workout in progress. Exercises already picked for today and their sets are kept (GYM-83).
- Nothing found shows a plain message saying so, with the words that were searched.
**Function review** (each is checked before release, per GYM-80, and each function is tested 10 times)
- The search box is on Home on phone and in the top bar of all 18 screens on tablet and computer.
- An exercise result opens that exercise.
- A muscle group result opens Pick exercises with that group selected, for each of the nine groups.
- Searching in the middle of a workout keeps the workout and the checked sets.
- A search with no match shows the nothing-found message.
**Acceptance**
- [ ] Search works the same from every screen where it is shown.
- [ ] No search result opens a removed page.
- [ ] All nine muscle groups can be found.
- [ ] Nothing in this ticket ships to production until GYM-96.3 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-96.1 `skill:expo-app` Search box in the shared top bar on tablet and computer, with the two kinds of result opening the Workout screen or Pick exercises
- [ ] GYM-96.2 `skill:postgres` Search over all nine muscle groups and the full exercise library, fast enough to answer as the user types
- [ ] GYM-96.3 `skill:qa` Follow-up validation: on phone, tablet and web, search from every screen 10 times for an exercise, a muscle group and a word with no match, including during a workout

## GYM-98 Every button the ticket check found without a clear ticket, screen by screen
**Layer:** 1 (Browse and play)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 2 Free plan ad through 13 Menu (17 screens; 1 Sign in is GYM-97)
**Build**
- Changed by Ryan on 2026-12-05, see GYM-124: The Download for offline button comes off Pick exercises and off the mockup, and picked exercises still download by themselves. Correct? Where this ticket says something different, GYM-124 wins.
- Changed by Ryan on 2026-12-05, see GYM-141: Save as a workout saves the workout and stays on Stats. Where this ticket says something different, GYM-141 wins.
- Changed by Ryan on 2026-12-05, see GYM-153: Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built. Where this ticket says something different, GYM-153 wins.
- Changed by Ryan on 2026-12-05, see GYM-154: What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-154 wins.
- Changed by Ryan on 2026-12-05, see GYM-155: How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-155 wins.
- Changed by Ryan on 2026-12-05, see GYM-156: Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown. Where this ticket says something different, GYM-156 wins.
- Changed by Ryan on 2026-12-05, see GYM-159: Every incoming friend request shows two buttons, Accept and Decline. Where this ticket says something different, GYM-159 wins.
- Changed by Ryan on 2026-12-05, see GYM-162: In a PC browser, From your contacts stays and opens a note with Copy an invite link, and From Google and From Facebook work there. Where this ticket says something different, GYM-162 wins.
- Changed by Ryan on 2026-12-05, see GYM-163: The contacts consent screen ships with the mockup wording, three headings plus the Profile line, and the Facebook and Share screens get headings too. Where this ticket says something different, GYM-163 wins.
- Changed by Ryan on 2026-12-05, see GYM-176: On Free, the side by side photos are locked too. Free sees only today's photo and the all photos list. Is that right? Where this ticket says something different, GYM-176 wins.
- Changed by Ryan on 2026-12-05, see GYM-178: After you ask the coach to change it, the Your next workout card at the top updates to the new version. Where this ticket says something different, GYM-178 wins.
- Changed by Ryan on 2026-12-05, see GYM-187: A Pro user sees a full menu line, first under the header, that shows their plan, Pro, and opens the Go Pro page. Where this ticket says something different, GYM-187 wins.
- Changed by Ryan on 2026-12-05, see GYM-194: Screen 11 is one screen, and it is called Workout settings everywhere. Correct? Where this ticket says something different, GYM-194 wins.
- Asked for by Ryan on 2026-12-04: look at each and every ticket and make sure all the tickets are there, with a ticket for every button. The ticket check that day went through every control on the 18 mockup screens. It found 67 controls that a ticket mentions without saying what happens when they are used, and 16 with no ticket. This ticket says what each one does.
- The text is too long for one ticket, so it is kept in 17 files, one per screen, in docs/tickets/GYM-98/. Those files are part of this ticket and carry the same weight as text written here. Together they hold 249 build lines, each with its own function review.
- How each line was decided: the newest ticket that speaks about the control comes first. Where no ticket settles it, the line follows what the mockup does, because Ryan said the mockup is good enough to build from. Each line names its source.
- Where neither a ticket nor the mockup settles a point, nothing was guessed. The point is a question for Ryan in docs/reviews/open-questions-2026-12-04.md, and it is not built until he answers.
- These files follow Ryan's decisions of 2026-12-04: nine muscle groups, two-factor sign-in not in the first build, Home stays as the mockup shows it, the Pro plan in GYM-94, and the short summary a Free user sees after finishing a workout.
- Navigation controls are in GYM-95, the top search box is in GYM-96, and the Sign in screen is in GYM-97.
**Function review** (each is checked before release, per GYM-80, and each function is tested 10 times)
- Every control listed in the 17 files does what its line says, on phone, tablet and web.
- Every Pro feature shows the locked card to a Free user and opens for a Pro user (GYM-94).
- A Free user who finishes a workout sees the short summary, and a Pro user sees the full Stats page.
- No point marked as a question was built before Ryan answered it.
**Acceptance**
- [ ] A repeat ticket check (GYM-100.3) finds no control on these 17 screens without a clear ticket line.
- [ ] Every build line in the 17 files is built, or is waiting on a listed question.
- [ ] Every function review line in the 17 files has passed 10 times at all three sizes.
- [ ] Nothing in this ticket ships to production until GYM-98.19 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-98.1 `skill:expo-app` Screen 2 Free plan ad: build every line in docs/tickets/GYM-98/02-free-plan-ad.md (10 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.2 `skill:expo-app` Screen 2a Go Pro: build every line in docs/tickets/GYM-98/02a-go-pro.md (12 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.3 `skill:expo-app` Screen 3 Home: build every line in docs/tickets/GYM-98/03-home.md (9 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.4 `skill:expo-app` Screen 4 Pick exercises: build every line in docs/tickets/GYM-98/04-pick-exercises.md (16 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.5 `skill:expo-app` Screen 4a Search all exercises: build every line in docs/tickets/GYM-98/04a-search-all-exercises.md (16 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.6 `skill:expo-app` Screen 5 Workout: build every line in docs/tickets/GYM-98/05-workout.md (16 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.7 `skill:expo-app` Screen 6 Stats: build every line in docs/tickets/GYM-98/06-stats.md (28 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.8 `skill:expo-app` Screen 7 Leaderboard: build every line in docs/tickets/GYM-98/07-leaderboard.md (16 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.9 `skill:expo-app` Screen 7a Weight class: build every line in docs/tickets/GYM-98/07a-weight-class.md (10 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.10 `skill:expo-app` Screen 8 Social: build every line in docs/tickets/GYM-98/08-social.md (22 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.11 `skill:expo-app` Screen 8a Consent: build every line in docs/tickets/GYM-98/08a-consent.md (19 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.12 `skill:expo-app` Screen 9 Profile: build every line in docs/tickets/GYM-98/09-profile.md (21 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.13 `skill:expo-app` Screen 9a Progress photos: build every line in docs/tickets/GYM-98/09a-progress-photos.md (14 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.14 `skill:expo-app` Screen 10 AI coach: build every line in docs/tickets/GYM-98/10-ai-coach.md (8 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.15 `skill:expo-app` Screen 11 Settings: build every line in docs/tickets/GYM-98/11-settings.md (10 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.16 `skill:expo-app` Screen 12 Developer panel: build every line in docs/tickets/GYM-98/12-developer-panel.md (11 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.17 `skill:expo-app` Screen 13 Menu: build every line in docs/tickets/GYM-98/13-menu.md (11 lines), leaving out any point still under QUESTIONS
- [ ] GYM-98.18 `skill:design` Add to the designs the things these files call for that the mockup does not show (for example the Saved workouts list, the locked cards, the Free finish summary, the friend search and requests), at all three sizes
- [ ] GYM-98.19 `skill:qa` Follow-up validation: on phone, tablet and web, check every function review line in the 17 files 10 times, and confirm no control on any screen is silent or undefined

---
# Layer 2: Train and track
Second goal: a reason to come back every session. Accounts, routines, logging, stats.

## GYM-03 Sign in
**Layer:** 2 (Train and track)
**Skills:** `skill:auth`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 1
**Build**
- Decided 2026-12-08: two-factor is kept for the owner and developer accounts, which must use it (this replaced "leave it out for now" the same day; see GYM-219). Two-factor for everyone else stays out of the first build (GYM-97).
- Updated by GYM-94 (2026-12-04): a new user picks a profile name; the #tag number is assigned. Choosing the number needs Pro.
- Sign up and log in with Supabase Auth:
  - Email + password, with an email magic link as an option.
  - **Continue with Facebook** (optional). Request only `public_profile`, `email` and `user_friends` (the last one powers friend suggestions in GYM-20).
  - **Sign in with Apple.** Required on iOS: Apple's App Store guideline 4.8 requires an equivalent private login option whenever a social login like Facebook is offered.
- **OAuth for every social login:** Apple, Facebook and Google sign-in all use OAuth 2.0 through Supabase Auth, with the PKCE flow on phones and the web. The app never sees or stores a social password.
- **Two-factor authentication (2FA):** users can turn on 2FA in Profile → Security with an authenticator app (time-based codes, via Supabase Auth MFA), with a phone text code as a backup option. 2FA is **required** for admin accounts (Ryan and the app team: moderation, suggestions, admin view).
- If someone signs in with Facebook using an email that already has an account, link the two instead of creating a duplicate.
- Facebook login needs a Meta developer app, and Meta must approve the `user_friends` permission in its app review before release.
- After login, a new user picks a profile name and #tag number, then goes straight to Home (GYM-05). **No workout or routine question at sign-in:** goal and style live in Workout settings (GYM-38). Returning users go straight to Home.
**Acceptance**
- [ ] A new user picks a name#tag and then lands on Home; nothing about workout goal or routine is asked during sign-in.
- [ ] A returning user lands on Home.
- [ ] Sign out returns to the sign-in screen.
- [ ] Facebook and Apple sign-in both work, and a matching email links to the existing account instead of creating a second one.
- [ ] Apple, Facebook and Google sign-in run through OAuth with PKCE on iPhone, Android and the web.
- [ ] A user can turn on 2FA with an authenticator app, sign in with a code, add a backup phone, and turn it off again; admin accounts can't reach the admin view without 2FA.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-03.1 `skill:auth` Supabase email and password sign-in plus magic link
- [ ] GYM-03.2 `skill:auth` Sign in with Apple on iOS, Android and web
- [ ] GYM-03.3 `skill:auth` Facebook Login: Meta developer app, `public_profile`, `email`, `user_friends`, and the Meta review submission
- [ ] GYM-03.4 `skill:auth` Link accounts that share an email instead of creating duplicates
- [ ] GYM-03.5 `skill:expo-app` Sign-in screen per the mockup
- [ ] GYM-03.6 `skill:expo-app` First-login flow: pick a profile name and #tag number, then straight to Home (no routine question); returning users go to Home
- [ ] GYM-03.7 `skill:auth` OAuth 2.0 with PKCE for Apple, Facebook and Google through Supabase Auth, including the redirect setup for each platform
- [ ] GYM-03.8 `skill:auth` Two-factor authentication: authenticator-app codes (Supabase Auth MFA) with a phone backup, required for admin accounts
- [ ] GYM-03.9 `skill:expo-app` Security screen in Profile: turn 2FA on or off, scan the QR code, enter a code, manage backup phone
- [ ] GYM-03.10 `skill:qa` Login security tests: OAuth flows, 2FA challenge, admin without 2FA blocked, sign-out on all devices

---

## GYM-11 Profile screen
**Layer:** 2 (Train and track)
**Skills:** `skill:charts`, `skill:device`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** ☰ menu → Profile
**Build**
- Updated by GYM-94 (2026-12-04): choosing the #tag number and uploading a profile picture need Pro. A chosen number is kept on Free; the picture shows the default on Free.
- **Profile name + #tag number:** every user has a profile name followed by a 4-digit tag, shown as `TheBigOso#7777`. Two people can share a profile name as long as their tag numbers differ; the name and number together are unique (ignoring capitals). Users can **pick their own tag number** (0001 to 9999) if it's free for that name; otherwise the app suggests free numbers, or assigns a random one. Profile names are 2 to 24 characters (letters, numbers, spaces, underscores); offensive and reserved names (admin, support, the app's name) are blocked. Chosen at sign-up; the name or number can be changed later, at most once every 30 days.
- The profile name and tag are what other people see: on comments, leaderboards, challenges, shared workouts and friend search (search by name, or by exact `name#tag`). First and last name stay private unless the user chooses to show them.
- Fields: profile name, first name, last name, the email address you log in with, a profile picture, height, and body weight.
- Body weight is a tracker: each new entry is saved with its date to `BodyWeightLog`, and a small trend chart shows it over time. Height is a single editable value. Units are selectable (lb/kg, ft-in/cm).
- The profile picture is the user's own custom photo: upload from the camera roll or take one with the camera. Crop to a circle, with a default avatar until one is set.
- Changes save to `User` (GYM-01). The photo shows in the menu drawer header.
**Acceptance**
- [ ] Two users can have the same profile name with different tag numbers, but never the same name and number (ignoring capitals); the database enforces it.
- [ ] A user can pick a free tag number (e.g. 7777); a taken one shows as taken while typing, with free numbers suggested.
- [ ] Comments, leaderboards, challenges and friend search show the profile name and tag, not the real name.
- [ ] All fields show and can be edited. Changing the email updates the login email after confirmation.
- [ ] Upload a photo, crop it, save it; it shows on Profile and in the drawer after a restart.
- [ ] Removing the photo falls back to the default avatar.
- [ ] Logging body weight adds a dated entry; the trend chart shows every entry in order; unit switching converts correctly.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-11.1 `skill:expo-app` Profile form: profile name and #tag number picker (live availability check for the pair), first and last name, email, phone, height, units
- [ ] GYM-11.6 `skill:postgres` `profile_name` (citext) + `tag_number` with a unique index on the pair, format checks, reserved and offensive name list, an availability RPC, and free-number suggestions or random assignment
- [ ] GYM-11.2 `skill:device` Profile photo from camera or library with circular crop
- [ ] GYM-11.3 `skill:postgres` Avatar storage bucket and policies
- [ ] GYM-11.4 `skill:postgres` Body weight log table writes and an RPC for the trend
- [ ] GYM-11.5 `skill:charts` Body weight trend chart
- [ ] GYM-11.7 `skill:qa` Follow-up validation: check every function in this ticket (Profile screen) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-08 Set logging
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:offline-sync`, `skill:postgres`
**Storyboard step:** 6
**Build**
- Changed by Ryan on 2026-12-05, see GYM-138: Weight, reps and sets take one typed decimal; plus and minus move by whole numbers; 4.5 sets shows five rows, the last a half set. Where this ticket says something different, GYM-138 wins.
- For each set: weight input, reps-done input, and a done check.
- Beside each set, last session's weight and reps for that exercise (from GYM-01).
- **Tap a set to open it (mockup Option A).** Only the set the user is on is open: it shows big minus and plus buttons on each side of the weight and of the reps, and a full-width "Set N done" button. Every other set is a single line (weight x reps, last time, done tick); tapping one opens it. Marking a set done opens the next one.
- **Plus and minus steps:** weight changes by 5 lb (2.5 kg) and reps by 1 per tap, so weight can be added without typing. Tapping the number still opens the number pad.
- Saves a `SetLog` per set to the active `WorkoutSession`.
**Acceptance**
- [ ] Every completed set is saved and survives an app restart.
- [ ] Last session's numbers show when they exist.
- [ ] One set is open at a time with minus and plus buttons at least 44 px; plus adds 5 lb (2.5 kg) or 1 rep, minus removes the same, never below zero; tapping another set opens it; "Set N done" marks it and opens the next set.
- [ ] Finishing the last set triggers the next exercise (GYM-09).
**Skill tasks** (each becomes its own issue)
- [ ] GYM-08.1 `skill:expo-app` Set logging rows: weight and reps prefilled from last session (the app remembers previous weights), quick +/− steppers (5 lb / 2.5 kg, 1 rep) and a number pad, done tick, last-time column
- [ ] GYM-08.2 `skill:postgres` Write `set_logs` and a `get_last_session(user, exercise)` RPC
- [ ] GYM-08.3 `skill:offline-sync` Queue sets logged offline
- [ ] GYM-08.4 `skill:qa` Follow-up validation: check every function in this ticket (Set logging) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-09 Routine sequencer (next exercise)
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:gym-domain`
**Storyboard step:** 7
**Build**
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): Ryan removed the suggested day plan and the four day-type styles on 2026-12-05 (GYM-118, GYM-180). The app never plans which muscle groups a day is for. Where this ticket plans days or splits, GYM-118 and GYM-180 win.
- Changed by Ryan on 2026-12-05, see GYM-195: There is one goal only. You pick it in Workout settings, and Home shows it as the focus tag. No separate weekly focus. Where this ticket says something different, GYM-195 wins.
- Decides the next exercise and rep targets from the user's **workout settings** (GYM-38): this week's focus (or default goal) sets the rep and rest ranges, and the style sets the order and set scheme:
  - Goals: Strength (heavy, about 3-6 reps), Endurance (lighter, 15+ reps), HIIT (timed intervals, short rests), One-rep max (work up to a heavy single), Muscle size (about 8-12 reps).
  - Styles: push-pull-legs, upper/lower and full body choose which muscle groups come next; bro split keeps one group per day; pyramid and reverse pyramid, 5x5, straight sets, drop sets and supersets set the reps per set.
- Moves straight into the player for the next exercise. The user can also skip or end the workout.
**Acceptance**
- [ ] Push-pull-legs never puts two pushes or two pulls in a row unless the user overrides it.
- [ ] Changing this week's focus changes the next suggestions and rep targets immediately.
- [ ] Rep targets match the pyramid or reverse pyramid exactly.
- [ ] "End workout" closes the session and opens Stats (GYM-10).
**Skill tasks** (each becomes its own issue)
- [ ] GYM-09.1 `skill:gym-domain` Classify every exercise as push, pull, legs or core
- [ ] GYM-09.2 `skill:expo-app` Sequencer module with unit tests: every goal and style, push-pull-legs alternation, pyramid and reverse pyramid, 5x5, drop sets and supersets
- [ ] GYM-09.3 `skill:expo-app` Smooth transition from finishing an exercise to the next one in the player
- [ ] GYM-09.4 `skill:qa` Follow-up validation: check every function in this ticket (Routine sequencer (next exercise)) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-10 Stats and progress
**Layer:** 2 (Train and track)
**Skills:** `skill:charts`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** 8
**Build**
- Per exercise: weight per set, reps done, and where the user left off.
- A graph comparing this session against the previous one.
**Acceptance**
- [ ] The numbers match the saved `SetLog` rows.
- [ ] The graph shows both sessions with a clear legend.
- [ ] The screen is reachable from Home, from the menu, and after ending a workout.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-10.1 `skill:postgres` Stats views: per-set comparison with the previous session and personal records
- [ ] GYM-10.2 `skill:charts` Grouped bar chart: today vs last session per set
- [ ] GYM-10.3 `skill:expo-app` Stats screen with exercise chips, set table and Where you left off
- [ ] GYM-10.4 `skill:qa` Follow-up validation: check every function in this ticket (Stats and progress) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-33 Exercise stats by week, month, quarter and year
**Layer:** 2 (Train and track)
**Skills:** `skill:charts`, `skill:expo-app`, `skill:postgres`, `skill:research`
**Storyboard step:** 5 (Your stats card at the bottom of the player) and 8 (Stats page)
**Build**
- **In the player,** below the forum and the suggestion box: a Your stats card for that exercise with best set, estimated 1-rep max, sessions this quarter, and a small chart of the top set per week for the last 8 weeks. Tapping it opens the Stats page on that exercise.
- **Overall weight score** on the Stats page and in the profile: total weight moved across all exercises for 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time, with the strength ratio beside it. The same ranges as the leaderboard, so your stats and the board always match.
- **Stats page:** Week · Month · Quarter · Year tabs for each exercise. Each shows top weight, total weight moved (weight × reps × sets), strength-to-body-weight ratio, number of sessions, change over the period, and a bar chart (sessions in a week, weeks in a month, months in a quarter or year). The existing this-session-vs-last chart and set table stay below.
- Weight and reps entered in the player are remembered and prefilled next time (GYM-08), so the history builds itself.
**Acceptance**
- [ ] Each period's numbers match the logged sets for that week, month, quarter or year.
- [ ] Switching tabs updates the numbers and chart immediately, and works offline from cached data.
- [ ] The overall weight score shows for 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time and matches the leaderboard's numbers for the same user and range.
- [ ] The player's Your stats card matches the Stats page for the same exercise.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-33.1 `skill:postgres` SQL views for per-exercise totals by week, month, quarter and year (top weight, sessions, volume, change)
- [ ] GYM-33.2 `skill:charts` Period bar chart with labels and the latest period highlighted in orange
- [ ] GYM-33.3 `skill:expo-app` Week · Month · Quarter · Year tabs on the Stats page
- [ ] GYM-33.4 `skill:expo-app` Your stats card at the bottom of the player, linking to the Stats page
- [ ] GYM-33.5 `skill:postgres` Overall weight score views for 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time (shared with the leaderboard so the numbers match)
- [ ] GYM-33.6 `skill:charts` Overall weight score panel with a range picker (30 days to all time)
- [ ] GYM-33.7 `skill:research` Stats benchmark: list every stat Hevy, Strong, Fitbod, JEFIT, MuscleWiki and Strava show (starting from `research/stats-benchmark.md`), and propose which to add, as `needs-approval` idea tickets
- [ ] GYM-33.8 `skill:qa` Follow-up validation: check every function in this ticket (Exercise stats by week, month, quarter and year) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-14 Favorites (stars)
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:postgres`
**Storyboard step:** 3 (Home) and 4 (muscle group list)
**Build**
- A star toggle on every exercise (in recent workouts, muscle group lists, search results and the player) and on every muscle group tile.
- Starred items save to `Favorite` (GYM-01) and stay starred across devices and restarts.
- Home order:
  - Starred muscle groups come first in the tile row (the groups you're focusing on), then the rest in the default order.
  - Recent workouts: starred exercises are pinned at the top under a "★ Favorites" heading, then the rest of the recent list, newest first.
- In a muscle group list and in search results, starred exercises come first.
- Tapping the star again removes it, and the item goes back to its normal place.
**Acceptance**
- [ ] Starring an exercise or a group moves it to the top immediately, with no reload.
- [ ] Stars persist after sign out and sign in.
- [ ] Unstarring returns the item to its normal order.
- [ ] A starred exercise that hasn't been done recently still shows under "★ Favorites" on Home.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-14.1 `skill:postgres` `favorites` table and ordering queries
- [ ] GYM-14.2 `skill:expo-app` Star toggles on tiles, rows, search results and the player, reordering immediately
- [ ] GYM-14.3 `skill:qa` Follow-up validation: check every function in this ticket (Favorites (stars)) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-42 Free plan with ads, and the paid Pro plan
**Layer:** 2 (Train and track)
**Skills:** `skill:auth`, `skill:devops`, `skill:expo-app`, `skill:postgres`, `skill:qa`, `skill:research`
**Storyboard step:** Go Pro screen, the video ad before a workout, banner spots on Home, the exercise list and the Exercise page
**Build**
- Decided 2026-12-08: RevenueCat for billing; AdMob on phones, non-personalized; web banners stay placeholders.
- Updated by GYM-94 (2026-12-04): Pro is 10 dollars a month or 100 a year, and Pro unlocks stats, leaderboards, progress photo comparison, profile picture upload, the custom username number and the AI coach. Where this ticket differs, GYM-94 wins.
- The app is close to free. **Free:** browse every muscle group and every exercise, create and save your own workouts, see how many sets and reps to do, and log sets. **Pro (paid):** statistics, leaderboards and the advanced features, with no ads at all. Which advanced features are Pro (for example AI coach, offline downloads, challenges) is Ryan's call before build.
- **Two kinds of ad, free plan only:**
  - **Video ad:** one short video, shown when a free user is about to start: they cannot pick or start their first workout of the day until it has played. At most once a day per user. It never plays in the middle of a workout.
  - **Banner ads:** a small bar in the scroll on Home (after the muscle groups), in the exercise list, and low on the Exercise page (below Why it works). Never inside the set logger, never over the tab bar.
- Every ad is labelled "Ad", and each banner has a "Remove ads" link to the Go Pro screen. The video screen says why the user is seeing it and offers "Go Pro, no ads".
- **Go Pro screen** per the mockup: Free and Pro side by side, price, and what a locked screen looks like. On Free, Stats and Leaderboards keep their tab and menu entries but show a locked card with "Go Pro" in place of the charts and rankings.
- Payments through the App Store, Google Play and the web, with restore purchases and cancel anytime. Pro status is stored on the account and checked on the server, so it follows the user across phone, tablet and desktop.
- Research first: ad networks that work in an Expo app on iPhone, Android and the web, what they pay, and the store and privacy rules (tracking permission, child-safety settings, health-app ad limits), plus what similar fitness apps put behind their paywall and what they charge.
**Acceptance**
- [ ] A free user can browse all groups and exercises, build and save a workout, see set and rep targets, and log sets without paying.
- [ ] A free user sees the video ad before their first workout of the day and not again that day; it never interrupts a workout in progress.
- [ ] Banner ads appear only in the agreed spots, are labelled "Ad", and never cover the tab bar or the set logger.
- [ ] A Pro user sees no ads anywhere, and Stats and Leaderboards are unlocked on every device they sign in on.
- [ ] Buying, restoring and cancelling Pro work on iPhone, Android and the web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-42.1 `skill:research` Compare ad networks for Expo (iPhone, Android, web), store and privacy rules for ads in a fitness app, and competitor pricing and paywalls; recommend one setup
- [ ] GYM-42.2 `skill:postgres` Plan and entitlement tables (free or Pro, source store, renewal date) and the once-a-day video ad record per user
- [ ] GYM-42.3 `skill:auth` Server-side check of Pro status and purchase receipts, so the plan cannot be faked on the device
- [ ] GYM-42.4 `skill:devops` Store products, subscription setup for App Store, Google Play and web checkout, and the ad network accounts and keys
- [ ] GYM-42.5 `skill:expo-app` Banner ad component and its three spots (Home, exercise list, Exercise page), hidden for Pro
- [ ] GYM-42.6 `skill:expo-app` The once-a-day video ad screen before the first workout, with the skip countdown and "Go Pro, no ads"
- [ ] GYM-42.7 `skill:expo-app` Go Pro screen, purchase and restore flow, and the locked cards on Stats and Leaderboards
- [ ] GYM-42.8 `skill:qa` Test free and Pro on iPhone, Android and web: ad frequency, no ads mid-workout, purchase, restore, cancel and the locked screens

---
## GYM-44 Group for the day and Picked for today
**Layer:** 2 (Train and track)
**Skills:** `skill:postgres`, `skill:offline-sync`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 to 7
**Build**
- Changed by Ryan on 2026-12-05, see GYM-125: Picking a saved workout when exercises are already picked asks first, then replaces today's picks. It does not add to them. Correct? Where this ticket says something different, GYM-125 wins.
- Added 2026-12-01 after walking through the mockup:
  - Stars: tapping the star on a muscle group or an exercise makes it a favorite and moves it to the top straight away; tapping again removes it. Starring does not pick it for today, and Clear does not remove favorites.
  - Filters: on the exercise pick screen, Muscle group and Equipment are two drop-downs (not rows of buttons), so they cope with any number of options, with a Picked only button under them and a message when nothing matches. No scroll bars show, and no button is cut off at the edge.
  - Sets, reps and weight: on Your workout each is a big number tile. Tapping a tile opens a row under it with a big minus and plus (sets and reps by 1, weight by 5 lb; sets and reps stop at 1, weight at 0). One tile is open at a time.
  - Repeat a recent workout: under the muscle group tiles, a list of the last 10 workouts (groups, date, number of exercises, time). Picking one opens Your workout with the same exercises already picked and the same sets, reps and weight filled in, marked "Loaded from" that day, for the user to review, edit, add to, or start.
- Sets and reps step (2026-11-30, evening): "Let's go to the workout" opens the next step, "Your workout", which lists exactly the exercises that were picked. Each has Sets, Reps and Weight, starting from what the user did last time, changed with plus and minus (weight by 5 lb, reps and sets by 1, as in GYM-08) or by typing. "Add more" goes back to picking and keeps every pick and every number already entered. "Start workout" opens the first exercise with those numbers filled in.
- Picks held across groups (2026-11-30, evening): the exercise pick screen has a row of buttons for today's muscle groups (All, then each picked group, then Picked only). Switching between groups, or going back to change the groups, never drops an exercise that is already picked; the bar keeps the total count across all groups. Picked only shows everything picked so far.
- Pick bar (2026-11-30, evening): both pick screens work the same way. Tapping a muscle group or an exercise picks it (orange outline, check mark, and on exercises a "Picked for today" band); tapping again removes it. As soon as one thing is picked, a bar appears at the bottom, above the home buttons, showing how many are picked, a Clear button and the next step: "Next: pick your exercises" on the muscle group screen and "Let's go to the workout" on the exercise screen. The bar stays in that spot on small phones and on long lists while the list scrolls behind it. This replaces the separate "Add to today" button; "How to do it" on each row opens the exercise without picking it.
- After sign-in (changed 2026-11-30, evening): the first screen after signing in each day is "What are you training today?". The user taps as many muscle groups as they want (not limited to two), sees how many are picked, can Clear, and presses "Next: pick your exercises" to go to the list for those groups. Where this ticket says one or two groups, read it as any number.
- Exercises tab: all nine muscle group tiles with search. The user picks one group for the day, or two that go together (Chest and Back, Arms, Legs and Glutes). A "Today" bar shows the pick with a Clear button; tapping a tile again unselects it.
- The exercise list is tailored to today's groups, with a Both / first / second switch. Starred exercises sort to the top.
- Each exercise has "Add to today". Picked exercises show a thin orange outline with a "Picked for today" band and a Remove button.
- Exercise page: an orange "Picked for today" strip sits right above the sets and reps, with the current exercise marked Now, an Edit link, and an "Add more exercises" card that goes back to the list. Working muscles has a Change button back to the Exercises tab.
- Picks are never lost by adding exercises or changing groups. They only go with Remove, Clear, or the next day, when everything starts fresh.
**Acceptance**
- [ ] One or two groups can be picked and unpicked, and the list shows only those groups.
- [ ] Picks survive adding exercises, changing groups, closing the app and losing reception.
- [ ] The next day the groups and picks are empty and yesterday's are kept in history.
- [ ] Starred exercises are always above unstarred ones.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-44.1 `skill:postgres` Tables for today's groups and today's picked exercises per user per day, with the day rollover in the user's time zone
- [ ] GYM-44.2 `skill:offline-sync` Keep today's groups and picks on the device and sync them, so they survive no reception and a restart
- [ ] GYM-44.3 `skill:expo-app` Exercises tab tiles with one or two selections, the Today bar with Clear, and the tailored list with starred first, Add to today and the Picked for today band
- [ ] GYM-44.4 `skill:expo-app` Picked for today strip on the Exercise page with Now, Edit and Add more exercises, and the Change button on Working muscles
- [ ] GYM-44.5 `skill:qa` Follow-up validation: pick, unpick, add more, change groups, restart, go offline and roll over to the next day on iPhone, Android and web, checking nothing picked is lost

---

## GYM-48 Workout flow fixes from the 2026-11-30 review
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 to 8
**Build**
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the Workout in progress bar names the exercise, not the day: "Close-grip press, set 3 of 5" (was "Push day: close-grip press, set 3 of 5"). Claude's follow-on change, told to Ryan, no objection.
- Workout strip at the top of the Exercise page during a workout: the workout name, "Exercise 1 of 4" with progress dots, and Previous, Skip and Finish.
- Finish opens a Workout done summary: time, sets, weight moved, records, a note, and one Done button back to Home.
- Resume bar: while a workout is in progress, every other screen shows a bar with the current exercise, set and rest time, and a Resume button.
- Back buttons say where they go (for example "Exercises" or "Today"), and the Exercise page has jump chips to its parts (Log sets, How to, Videos, Why it works, Comments, Your stats, Easier, harder, similar).
**Acceptance**
- [ ] From any screen during a workout, one tap on Resume returns to the current exercise and set.
- [ ] Finish always reaches the summary, and Done always reaches Home.
- [ ] Every back button returns to the screen the user came from and is labelled with its name.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-48.1 `skill:expo-app` Workout strip with Previous, Skip and Finish, and the Workout done summary screen
- [ ] GYM-48.2 `skill:expo-app` Resume bar on every screen while a workout is in progress
- [ ] GYM-48.3 `skill:expo-app` Labelled back buttons that return to the screen the user came from, and jump chips on the Exercise page
- [ ] GYM-48.4 `skill:qa` Follow-up validation: walk the five reviewer journeys from docs/reviews/2026-11-30-flow-review.md and confirm each stuck point is fixed

---
## GYM-51 Workout pick flow improvements (2026-12-01 walkthrough)
**Layer:** 2 (Train and track)
**Skills:** `skill:postgres`, `skill:offline-sync`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 to 7
**Build**
- Changed by Ryan on 2026-12-05, see GYM-192: A finished workout goes into Saved workouts only when the user taps Save as a workout. Nothing is saved there by itself. Where this ticket says something different, GYM-192 wins.
- The improvements Ryan asked for while walking through the mockup on 2026-12-01. They build on GYM-44 (group for the day and picked for today); where the two differ, this ticket is the newer decision. Mockup boards: "After sign-in", "Pick exercises" and "Repeat a recent workout".
- Stars: tapping the star on a muscle group or an exercise makes it a favorite and moves it to the top straight away. Tapping again removes it and it drops back. Starring does not pick it for today, and Clear does not remove favorites. Favorites are saved to the account.
- Filters: on the exercise pick screen, Muscle group and Equipment are two drop-downs, not rows of buttons, so they cope with any number of options. A Picked only button sits under them, and a message shows when nothing matches. No scroll bars show on these screens and no button is cut off at the edge, on any phone size.
- Sets, reps and weight: on Your workout, each is a big number tile. Tapping a tile opens a row under it with a big minus and plus (sets and reps by 1, weight by 5 lb; sets and reps stop at 1, weight at 0). Only one minus and plus row is open at a time across the whole workout: tapping a number on another exercise closes the row that was open, keeps the numbers that were set there, and opens the new one, so the user can flip between exercises freely. There is no OK or close button; Start workout is the only confirm. Numbers survive going back to add more exercises.
- Repeat a recent workout: under the muscle group tiles, a list of the last 10 workouts with their muscle groups, date, number of exercises and time. Picking one opens Your workout with the same exercises already picked and the same sets, reps and weight filled in, marked "Loaded from" that day. The user reviews it, edits anything, adds or removes exercises, then starts.
- Tap the exercise: tapping an exercise's tile on Your workout (its picture or name), not only one of its numbers, opens that exercise's minus and plus on Sets, closes the row open on any other exercise, and scrolls the exercise into view. If that exercise already has a number open, it stays on that number.
- One flow, back goes one step: muscle groups, pick exercises and Your workout are one flow. The back button on Your workout goes to pick exercises, and from there to muscle groups; it never jumps all the way out. Going back, forward, or changing muscle groups never loses the picked groups, the picked exercises or the numbers already set. The exercise list shows only the muscle groups picked. Clear on the muscle group screen clears only groups; Clear on the exercise screen clears only exercises.
- Workout name: an optional name box at the top of Your workout. If it is left blank, the workout is saved and listed as its muscle groups and the date (for example "Chest and Back, Tue Dec 1"). A named workout shows its name in the last 10 list, with the groups and date under it.
- Every finished workout is saved as a plan (its name if given, its muscle groups, exercises in order, and sets, reps and weight) so it can appear in that list.
**Acceptance**
- [ ] Tapping a star moves the item to the top at once, and the favorite is still there after closing and reopening the app.
- [ ] Both drop-downs filter the list, picks are kept when either changes, and no scroll bar or cut-off button appears on a small phone.
- [ ] Minus and plus change the numbers by the right step, respect the lowest values, and the numbers carry to the Exercise page.
- [ ] Opening a number on one exercise closes the row open on any other exercise, and both keep their numbers.
- [ ] Tapping an exercise's tile opens its minus and plus on Sets and closes any other.
- [ ] Going back one or two steps and forward again keeps every picked group, picked exercise and number.
- [ ] A workout saved with no name is listed by its muscle groups and date; a named one is listed by its name.
- [ ] The last 10 workouts are listed newest first, and picking one loads exactly that plan, which can then be edited before starting.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-51.1 `skill:expo-app` Stars that favorite a muscle group or exercise and move it to the top at once, kept separate from picking for today
- [ ] GYM-51.2 `skill:expo-app` Muscle group and Equipment drop-downs with Picked only and the no-matches message; no scroll bars and no cut-off buttons on any phone size
- [ ] GYM-51.3 `skill:expo-app` Big number tiles for sets, reps and weight with a tap-to-open minus and plus row, one open at a time across all exercises, numbers kept when flipping between them, and the optional workout name box
- [ ] GYM-51.4 `skill:expo-app` Repeat a recent workout: the last 10 workouts under the muscle group tiles, and the loaded plan on Your workout with the "Loaded from" banner
- [ ] GYM-51.5 `skill:postgres` Save every finished workout as a plan (groups, exercises in order, sets, reps, weight), save favorites, and a query for the last 10 plans; `skill:offline-sync` keeps them on the device
- [ ] GYM-51.6 `skill:qa` Follow-up validation: test all four improvements on a small phone, a large phone, tablet and web, including restart and no reception, and confirm a repeated workout matches the original

## GYM-52 Exercise page: moving 3D model, Previous and Next (2026-12-01 walkthrough)
**Layer:** 2 (Train and track)
**Skills:** `skill:3d-player`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 to 7
**Build**
- The changes Ryan asked for on the Exercise page while walking through the mockup on 2026-12-01. They build on GYM-07 (the player) and GYM-48 (workout strip); where they differ, this ticket is the newer decision. Mockup board: "Exercise page".
- The model moves: pressing Play on the model panel starts the 3D model doing the exercise on repeat. The user can drag to turn it all the way around (360), use Front, Side and Back, switch between 0.5× and 1×, and pause. A progress bar shows the time. A still image shows until Play is pressed, a short message shows while the model loads, and if it cannot load there is a message and a way to try again. Dragging up and down over the model still scrolls the page.
- No workout type on the strip: the "Push day" label is removed. The strip shows only the count, for example "Exercise 1 of 4", and the dots.
- Previous and Next: the buttons are Previous and Next (not Previous and Skip). They go in a circle: Previous on the first exercise goes to the last, and Next on the last goes to the first.
- Previous and Next change the exercise: the name, the 3D model, the working muscles, the Now marker in Picked for today, and that exercise's sets, reps and weight, how-to and the rest of the page all change to the new exercise. The model keeps the camera angle, the speed and whether it was playing.
- Finish stays, and opens the overall workout summary and stats.
- Back to the workout: the Workout done screen has a Back to workout button at the top and a Back to the workout button under Done. Either one returns to the Exercise page on the exercise the user was on, with every logged set kept, so they can continue the workout. Pressing Finish again brings the summary back with the new numbers.
- Phone full-screen (Fill) view: no white bar at the bottom or sides; the page is black to the edges.
- Mockup test build: four sample models load (close-grip dumbbell press, dumbbell floor fly, dumbbell gorilla row, dumbbell Pendlay row) no matter what was selected, and Previous and Next switch between them. Bringing in every model is GYM-54. The muscle glow on the moving model is GYM-07.2.
**Acceptance**
- [ ] Play starts the model, it repeats without stopping, and it can be turned all the way around by dragging.
- [ ] Front, Side, Back, 0.5×, 1× and pause all work while it plays.
- [ ] The strip shows no workout type, only the exercise count.
- [ ] Next on the last exercise goes to the first, and Previous on the first goes to the last.
- [ ] Next and Previous change the name, model, working muscles and the logging section to the new exercise, and numbers already logged on the other exercises are kept.
- [ ] Finish opens the workout summary and stats.
- [ ] From Workout done, Back to the workout returns to the same exercise with all logged sets kept, and the workout can be continued and finished again.
- [ ] No white bar shows on a phone in full-screen view.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-52.1 `skill:3d-player` Play, pause, repeat, drag to turn 360, with the still image, loading message and try-again message
- [ ] GYM-52.2 `skill:expo-app` Workout strip with the count only, Previous and Next in a circle, Finish to the workout summary and stats, and Back to the workout from the summary
- [ ] GYM-52.3 `skill:expo-app` Previous and Next change the whole Exercise page to the new exercise and keep the camera angle, speed and play state
- [ ] GYM-52.4 `skill:expo-app` Black page to the edges in phone full-screen view, on iPhone and Android
- [ ] GYM-52.5 `skill:qa` Follow-up validation: test every item above on a small phone, a large phone, tablet and web, including a slow connection and no connection

## GYM-55 Sets and reps tailored to each exercise in the workout
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** 5 to 7
**Build**
- Changed by Ryan on 2026-12-05, see GYM-183: The style sets your standard sets and reps. Split styles leave it alone. Last time still wins. The gear says where to change it. Right? Where this ticket says something different, GYM-183 wins.
- Asked for by Ryan on 2026-12-01: sets and reps are tailored to each exercise in the workout, and when the user switches between exercises the sets and reps change. Builds on GYM-08 (logging), GYM-51 (the numbers set on Your workout) and GYM-52 (Previous and Next). Mockup board: "Exercise page".
- Every exercise in today's workout has its own sets, reps and weight, its own last-time numbers, its own rest timer, its own "Your last note" and its own "Note for next time". None of these are shared between exercises.
- Switching exercise changes the whole Sets and reps section to that exercise. The three ways to switch are Next, Previous, and tapping an exercise in the Picked for today strip. The section shows the exercise's name so it is clear whose numbers they are.
- Where the numbers come from, in this order: what the user set for that exercise on Your workout (GYM-51); otherwise the numbers from the last time they did that exercise; otherwise a starting suggestion from the workout focus (for example muscle size: 3 sets of 8 to 12).
- Tap a set to change it: every set row is a box the user can tap, including sets already checked off, so they can go back and change the weight or reps. Tapping a set opens it with a big minus and plus for weight (by 5 lb) and reps (by 1) and a Set done button. No set is open until the user taps one. Only one set is open at a time; tapping another set, tapping the open set's title, or pressing Set done closes it and keeps the numbers.
- Nothing is lost when switching: sets already checked off, numbers changed and notes typed stay with their exercise, and are there when the user comes back to it, including after going to Workout done and back (GYM-52).
- The button at the bottom of the section names the next exercise ("Next: Dumbbell floor fly"). On the last exercise it says Finish and opens the workout summary and stats.
- The workout summary adds up what was logged for each exercise separately.
**Acceptance**
- [ ] Each exercise in a workout shows its own number of sets, reps, weight, last-time numbers and notes.
- [ ] Next, Previous and tapping an exercise in Picked for today each change the Sets and reps section to that exercise.
- [ ] Numbers set on Your workout show on the Exercise page for the right exercise.
- [ ] After logging two sets on one exercise, switching away and back shows those two sets still checked with the same numbers.
- [ ] No set is open when the Exercise page opens; tapping any set, done or not, opens its minus and plus, only one is open at a time, and changed numbers show on the closed row.
- [ ] The bottom button names the next exercise, and on the last exercise it finishes the workout.
- [ ] Logged sets are kept with no reception and after closing and reopening the app.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-55.1 `skill:expo-app` Sets and reps section that belongs to the exercise on screen and changes with Next, Previous and a tap in Picked for today; every set opens its minus and plus on tap, none open at first, one open at a time
- [ ] GYM-55.2 `skill:expo-app` Starting numbers per exercise from Your workout, then last time, then the workout focus; bottom button that names the next exercise or finishes
- [ ] GYM-55.3 `skill:postgres` Store planned and logged sets, rest and notes per exercise per workout, and a query for last-time numbers per exercise
- [ ] GYM-55.4 `skill:offline-sync` Keep each exercise's in-progress sets and notes on the device while switching, offline and across a restart
- [ ] GYM-55.5 `skill:qa` Follow-up validation: a four-exercise workout with different sets for each; switch every way, log on each, leave and come back, go offline, restart, and confirm every number stays with its exercise and the summary matches

## GYM-61 Live stats for the current exercise, with the time slider
**Layer:** 2 (Train and track)
**Skills:** `skill:charts`, `skill:postgres`, `skill:expo-app`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** 5 to 8
**Build**
- Asked for by Ryan on 2026-12-01: make sure the stats are live and working correctly. When I do a current workout, they show the progress of where I am compared to the rest of the weeks I have been doing it. Builds on GYM-33 (Your stats card). Mockup board: "Exercise page", section "Your stats".
- Exercise focused: on the Exercise page the stats are for the exercise on screen only. They change when the user switches exercise with Next, Previous or a tap on a tile.
- Live: the stats include the workout in progress. As soon as a set is checked off, the numbers and the chart update. A line at the top says in plain words where today stands, for example "Today you are 10 lb above where this range started."
- Time range slider, the same eleven stops everywhere (changed 2026-12-02, see GYM-65): 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 3 years, 4 years and 5 years. The user slides it or taps a range. It opens on 90 days.
- What shows for the chosen range: the best set, the estimated one-rep max, the number of sessions, and a bar chart of the top set in each part of the range (each set for 1 day; days, weeks, months, quarters or years for longer ranges). Today's bar is orange.
- Not enough history: a new exercise shows today's sets and says "Do this exercise again to see your progress" instead of an empty chart.
- After the workout: the same per-exercise stats show on the Workout done screen for each exercise in the workout.
- Works offline: sets logged with no reception still update the stats on the device, and match the server after syncing.
**Acceptance**
- [ ] Checking off a set updates the best set, one-rep max, sessions and chart without leaving the page.
- [ ] Switching exercise changes the stats to that exercise.
- [ ] All eleven ranges work by sliding and by tapping, and the chart and numbers match the logged sets for that range.
- [ ] The comparison line is correct against the first part of the chosen range.
- [ ] The Workout done screen shows the same numbers for each exercise as its Exercise page did.
- [ ] A hand check of 20 logged workouts matches the stats exactly, including sets logged offline.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-61.1 `skill:postgres` Per-exercise stats query for any of the eleven ranges: best set, estimated one-rep max, sessions and the top set per part of the range, including the workout in progress
- [ ] GYM-61.2 `skill:charts` Bar chart with today's bar highlighted and labels that fit each range, plus the not-enough-history state
- [ ] GYM-61.3 `skill:expo-app` Your stats section with the comparison line, the time slider (slide or tap) and the three numbers, changing with the exercise and updating as sets are logged
- [ ] GYM-61.4 `skill:expo-app` The same per-exercise stats on the Workout done screen
- [ ] GYM-61.5 `skill:offline-sync` Stats computed on the device from local sets when offline, matching the server after sync
- [ ] GYM-61.6 `skill:qa` Follow-up validation: log a workout across the four demo exercises, check every range against hand-calculated numbers, switch exercises, go offline, finish the workout and compare with the Workout done screen

## GYM-65 Stats page: total workout or one exercise from a drop-down, with the time slider
**Layer:** 2 (Train and track)
**Skills:** `skill:charts`, `skill:postgres`, `skill:expo-app`, `skill:design`, `skill:qa`
**Storyboard step:** 8 (Stats)
**Build**
- Decided 2026-12-07: the time slider for an older workout counts back from that day, its first stop reads "That day"; estimated one-rep max uses the Epley formula, with body weight from Profile later (docs/changes/GYM-144-stats.md).
- Changed by Ryan on 2026-12-05, see GYM-144: When you open Stats from the menu on a day with no workout, it shows your last finished workout. Where this ticket says something different, GYM-144 wins.
- Asked for by Ryan on 2026-12-02. This changes the top of the Stats page from GYM-10 and GYM-33; where they differ, this ticket is the newer decision. Mockup board: "8, Stats".
- Total workout first: the Stats page opens on the total workout, for today. It shows the whole workout added together: weight moved, workouts, sets done and time training, a chart, and a table of the exercises chosen for today with sets, top set and how each compares with last time.
- A drop-down, not a scrolling row: the row of exercise chips that scrolled sideways is removed. A drop-down labelled "Show stats for" lists "Total workout" first and then each exercise chosen for today's workout. Picking one changes every number, chart and table on the page to that choice.
- One exercise: shows top weight, change in the range, sessions and estimated one-rep max, a chart of the top weight over the range, and the sets done today against last time.
- The time range is the slider, the same one everywhere: the Week, Month, Quarter and Year buttons are removed. The slider has eleven stops: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 3 years, 4 years and 5 years. The user slides it or taps a stop. On the Stats page it opens on 1 day (today).
- The same eleven stops are used on the Exercise page stats (GYM-61) and the leaderboard (GYM-21), so the three sliders match. This adds 3 years and 4 years and removes "All time".
- The Overall weight score card no longer has its own slider. It follows the slider at the top.
- The choice in the drop-down and the stop on the slider are remembered while the app is open.
- Later, the drop-down can also list past workouts and any exercise in the library; for now it is the total workout and today's exercises.
**Acceptance**
- [ ] The Stats page opens on Total workout for today.
- [ ] The drop-down lists Total workout and each exercise chosen for today, and there is no sideways-scrolling row of exercises.
- [ ] Picking Total workout or an exercise changes every number, chart and table to match.
- [ ] The slider has exactly the eleven stops above, works by sliding and by tapping, and every number matches the logged data for that range.
- [ ] The sliders on the Stats page, the Exercise page and the leaderboard have the same eleven stops.
- [ ] Total workout numbers equal the sum of the exercises for the same range.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-65.1 `skill:design` Update the Stats mockups and storyboard notes: drop-down, slider, total workout first, at all three sizes
- [ ] GYM-65.2 `skill:postgres` Total-workout stats query (weight moved, workouts, sets, time, per-part chart) for any of the eleven ranges, matching the per-exercise query in GYM-61
- [ ] GYM-65.3 `skill:expo-app` "Show stats for" drop-down and the shared time slider at the top of the Stats page, driving every card on the page
- [ ] GYM-65.4 `skill:charts` Charts for total workout and for one exercise at each of the eleven ranges, with labels that fit
- [ ] GYM-65.5 `skill:expo-app` Use the same eleven-stop slider on the Exercise page stats and the leaderboard
- [ ] GYM-65.6 `skill:qa` Follow-up validation: check Total workout and each exercise at all eleven ranges against hand-calculated numbers, and that the three sliders match, on phone, tablet and web

## GYM-72 Workout screen: a big floating "Finish workout" button that is always ready
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided 2026-12-08: the floating Finish offers Undo on Stats (see GYM-76) (commit f1b16e1).
- Changed by Ryan later on 2026-12-02 (GYM-76): the Workout done screen is merged into Stats (step 6). Where this ticket says Workout done or workout summary, read Stats for that workout.
- Asked for by Ryan on 2026-12-02: on the Workout screen he wants a big Finish workout button right above the bottom bar (Home, Social, Workout, Leaderboard, Coach) that always stays there, floating and ready to press, because he may finish a workout early and wants a quick way to end it. Mockup board: "5 Workout".
- A large "Finish workout" button floats just above the bottom bar on the Workout screen. It stays in the same place while the page scrolls and on every exercise of the workout, so it never has to be looked for.
- One tap ends the workout and opens the workout summary and stats. There is no extra "are you sure" step, because the summary already has the way back to continue the workout (the earlier ticket for the Workout done screen), and that covers an accidental tap.
- Ending early is allowed at any point: sets that were logged are saved, sets that were not done are left out, and the summary and stats count only what was done.
- On tablet and web the same button floats at the bottom right of the page.
- The button never covers the last thing on the page: the page has enough space at the bottom to scroll everything clear of it.
- The existing Finish in the workout strip and at the end of the last exercise stay.
**Acceptance**
- [ ] The Finish workout button is visible on the Workout screen at all times, above the bottom bar, at every scroll position and on every exercise.
- [ ] One tap opens the workout summary.
- [ ] Finishing early saves what was logged and counts only that in the summary and stats.
- [ ] From the summary the user can go back and continue the same workout.
- [ ] Nothing on the page is hidden behind the button when scrolled to the end.
- [ ] It works on phone, tablet and web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-72.1 `skill:expo-app` Floating Finish workout button on the Workout screen, pinned above the bottom bar on phone and bottom right on tablet and web, with bottom space so nothing is covered
- [ ] GYM-72.2 `skill:expo-app` Finishing early: save logged sets, leave out the rest, open the summary, and allow going back to continue
- [ ] GYM-72.3 `skill:qa` Follow-up validation: on phone, tablet and web, check the button is always visible while scrolling and on every exercise, finish a workout early, check the summary counts only what was done, and go back and continue

## GYM-73 Workout done: a floating Done button that opens the Leaderboard
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 6 Stats for that workout (was Workout done), leading to 7 Leaderboard
**Build**
- Changed by Ryan later on 2026-12-02 (GYM-76): the Workout done screen is merged into Stats (step 6). Where this ticket says Workout done or workout summary, read Stats for that workout.
- Asked for by Ryan on 2026-12-02 while reviewing the Workout done screen on his phone: after pressing Done he should be brought to the Leaderboard to review and compare, and the button should float like Finish workout does (GYM-72). Mockup board: "Workout done: the summary after Finish".
- Done on the Workout done screen opens the Leaderboard (step 7). It is the same Leaderboard already built (GYM-21, GYM-67, GYM-68), with nothing added to it for this. It used to go to Home.
- The button reads "Done: see how you compare", with a short line under it saying it opens the Leaderboard.
- The button floats just above the bottom bar and stays there while the page scrolls, the same way as Finish workout on the Workout screen. On tablet and web it floats at the bottom right.
- The page itself ends with Back to the workout, Save as a workout and See all your stats. Nothing on the page is hidden behind the floating button when scrolled to the end.
- The note and the share switch on the page are saved before leaving for the Leaderboard.
**Acceptance**
- [ ] Done is visible on the Workout done screen at all times, above the bottom bar, at every scroll position.
- [ ] One tap on Done opens the Leaderboard, not Home.
- [ ] The note and the share choice are saved when Done is pressed.
- [ ] Back to the workout, Save as a workout and See all your stats still work and are not covered.
- [ ] It works on phone, tablet and web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-73.1 `skill:expo-app` Floating "Done: see how you compare" button on Workout done, pinned above the bottom bar on phone and bottom right on tablet and web, that saves the note and share choice and opens the Leaderboard
- [ ] GYM-73.2 `skill:qa` Follow-up validation: on phone, tablet and web, finish a workout, check Done stays visible while scrolling, press it, and check the Leaderboard opens and the note and share choice were saved

## GYM-76 Workout done is merged into Stats (6): Finish lands on Stats
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 6 Stats for that workout (after 5 Workout, leading to 7 Leaderboard)
**Build**
- Decided 2026-12-08: every Finish lands on Stats with "Workout finished. Undo" for a few seconds, Free and Pro; Undo reopens the workout as it was (commits f1b16e1, de94afb; docs/changes/GYM-144-stats.md).
- Asked for by Ryan on 2026-12-02: he asked what the difference was between "Stats for that workout" and "Workout done" because they look the same, then chose to keep number 6 and merge Workout done into it. There is no separate Workout done screen any more. This changes GYM-72 (Finish workout) and GYM-73 (floating Done), which were written for the Workout done screen, and the earlier Workout done ticket. Mockup board: "6 Stats for that workout".
- Every Finish on the Workout screen (the floating Finish workout button, the one in the workout strip, and the one after the last exercise) opens Stats, showing the workout just finished.
- When Stats is opened from Finish, it also shows a "Finish up this workout" card with: a note about the workout, the Share to friends' activity switch (off unless turned on), Back to the workout, and Save as a workout.
- When Stats is opened from Finish, the "Done: see how you compare" button floats above the bottom bar (bottom right on tablet and web) and opens the Leaderboard (GYM-73). The note and share choice are saved when Done is pressed.
- When Stats is opened any other way (the menu, Home), the finish-up card and the floating Done are not shown. (The mockup always shows them, because it cannot tell how the screen was opened.)
- The four summary tiles and the "What you did" list from Workout done are dropped: Stats already shows those numbers for the total workout and for each exercise through its drop-down.
- Back to the workout returns to the same workout with nothing lost, as before.
**Acceptance**
- [ ] No separate Workout done screen exists; every Finish opens Stats for the workout just done.
- [ ] Opened from Finish, Stats shows the finish-up card and the floating Done; opened from the menu or Home, it shows neither.
- [ ] The note and share choice are saved when Done is pressed, and Done opens the Leaderboard.
- [ ] Back to the workout continues the same workout, and Save as a workout still works.
- [ ] Nothing on the page is hidden behind the floating Done when scrolled to the end.
- [ ] It works on phone, tablet and web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-76.1 `skill:expo-app` Remove the Workout done screen and point every Finish at Stats for the workout just done
- [ ] GYM-76.2 `skill:expo-app` Finish-up card (note, share, Back to the workout, Save as a workout) and the floating Done on Stats, shown only when arriving from Finish
- [ ] GYM-76.3 `skill:qa` Follow-up validation: on phone, tablet and web, finish a workout from each Finish button, check Stats opens with the card and floating Done, check they are absent when Stats is opened from the menu, and check the note and share choice are saved

## GYM-83 Picks and numbers are remembered, back button says Exercises, every muscle group lists its exercises
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises and 5 Workout
**Build**
- Changed by Ryan on 2026-12-05, see GYM-123: Until cardio and stretching are built, picking either one and pressing Next shows a Coming soon message. Where this ticket says something different, GYM-123 wins.
- Changed by Ryan on 2026-12-05, see GYM-125: Picking a saved workout when exercises are already picked asks first, then replaces today's picks. It does not add to them. Correct? Where this ticket says something different, GYM-125 wins.
- Asked for by Ryan on 2026-12-02 by voice while walking through the mockup. Three things: on the Workout screen he pressed Change by the working muscles and the app did not remember which exercises he had picked or how many reps he had set; the back button on the Workout screen says "Today" and should say "Exercises"; and picking Legs and Glutes showed no exercises in the mockup, which is fine for now but must work when the app goes live. Mockup boards: "4 Pick exercises" and "5 Workout".
- Remembered picks: the exercises picked for today, and the sets, reps and weight set for each, are kept when the user leaves Pick exercises and comes back by any route: Change on the Workout screen, the back button, "Add more exercises", the bottom bar, or closing and reopening the app the same day.
- Change on the Workout screen still opens the muscle group step. Changing muscle groups keeps the exercises already picked and their numbers. An exercise is only removed when the user unpicks it.
- The picks and numbers are saved to the user's account as they are made, so they also survive a lost connection or a second device. They start fresh the next day, as today's picks already do (GYM-44).
- The Workout screen shows the exercises the user actually picked, in the order picked, with the sets, reps and weight they set. (In the mockup the Workout screen still shows four fixed sample exercises.)
- The back button in the top left of the Workout screen reads "Exercises" and returns to Pick exercises.
- Every muscle group lists its exercises: when the user picks any muscle groups (Legs, Glutes, Core and the rest, not only Chest, Back, Shoulders and Arms), Pick exercises lists the exercises for every group picked. The mockup has sample exercises for four groups only. A picked group with no exercises in the library shows a clear message and is reported as a bug.
**Acceptance**
- [ ] Picked exercises and their sets, reps and weight are still there after pressing Change, the back button, Add more exercises, the bottom bar, and after reopening the app the same day.
- [ ] Changing muscle groups does not remove picked exercises or reset their numbers.
- [ ] The Workout screen shows the picked exercises with the numbers the user set.
- [ ] The Workout back button reads "Exercises".
- [ ] Every muscle group in the library lists exercises on Pick exercises; none shows an empty list.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-83.1 `skill:postgres` Save today's picked exercises and their sets, reps and weight to the account as they change
- [ ] GYM-83.2 `skill:expo-app` Restore picks and numbers on every route back to Pick exercises, keep them when muscle groups change, and show them on the Workout screen
- [ ] GYM-83.3 `skill:expo-app` Workout back button reads "Exercises"
- [ ] GYM-83.4 `skill:expo-app` Pick exercises lists the exercises for every muscle group picked, with a clear message if a group has none
- [ ] GYM-83.5 `skill:qa` Follow-up validation: pick exercises and change their numbers, leave by each route and come back, and confirm nothing is lost; pick every muscle group one at a time and confirm each lists exercises; check the back button label

## GYM-84 Your stats chart: bars for pounds with a line for reps on top
**Layer:** 2 (Train and track)
**Skills:** `skill:charts`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Workout (Your stats)
**Build**
- Asked for by Ryan on 2026-12-02 by voice while looking at Your stats on the Workout screen: the chart shows pounds but not the number of reps. He wants a bar graph for the pounds, as it is now, and the reps as a line graph on top of the bars. It builds on GYM-61 (live stats with the time slider). Mockup board: "5 Workout".
- The Your stats chart for each exercise shows two things at once: a bar per point for pounds (the top set), with the number above the bar, and a line across the same points for reps, with a dot and the rep count at each point.
- The reps line is a different colour from the bars (teal against the orange and grey bars) and sits in its own band above the tallest bar, so rep numbers and pound numbers never overlap. A legend under the chart says "Pounds (bars)" and "Reps (line)".
- The reps line uses its own scale, from the lowest to the highest rep count shown, so a change of one or two reps is visible.
- It follows the time slider: on 1 day there is one bar and one point per set done today; on longer ranges there is one per part of the range, showing the top set there.
- It updates as sets are checked off, the same as the bars do: today's bar and today's reps point move together.
- The reps count for a point is the reps of the set whose pounds the bar shows, so bar and point always describe the same set.
- Screen readers get the same information as text: each point is read as pounds and reps together.
**Acceptance**
- [ ] Every point on the chart shows a pounds bar and a reps point, joined by a line.
- [ ] Rep numbers and pound numbers do not overlap at any range or screen size.
- [ ] The legend names both series.
- [ ] Moving the time slider redraws both the bars and the line for that range.
- [ ] Checking off a set updates today's bar and today's reps point at once.
- [ ] Each bar's reps match the set the bar shows, checked against logged sets.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-84.1 `skill:charts` Combined chart: pounds bars with a reps line on its own scale in a band above the bars, legend, and text for screen readers
- [ ] GYM-84.2 `skill:expo-app` Feed the chart pounds and reps for the same set at every range, and update both as sets are checked off
- [ ] GYM-84.3 `skill:qa` Follow-up validation: on phone, tablet and web, check the bars and the line against logged sets at 1 day, 30 days and 1 year, check nothing overlaps, and check both move when a set is checked off

## GYM-85 Workout screen: rest timer and per-exercise notes removed
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Asked for by Ryan on 2026-12-02 while looking at Log sets on the Workout screen: remove the rest timer and the "Go up 5 lb next time" note box. Asked about the related leftovers, he chose to remove both of those too. Mockup board: "5 Workout".
- Removed from the Workout screen: the Rest timer row under the sets, and the "Note for next time" box under it.
- Removed with it: the "Your last note" line near the top of the Workout screen, since nothing writes a per-exercise note any more.
- Removed from the workout-in-progress bar (shown on Home and other screens while a workout is running): the rest time. The bar still names the workout and the current set and still has Resume.
- After the last set of an exercise, the page goes straight to the "Next" exercise button.
- The app does not build a rest timer, and does not store or show per-exercise "note for next time" text. A scan of the tickets on 2026-12-02 found one earlier ticket that mentions a rest timer or a note for next time: GYM-55 (sets and reps tailored to each exercise). Where it or any other ticket mentions either, this ticket wins.
- Not affected: the note about the whole workout on Stats after Finish (GYM-76), and the AI coach's critique and next-workout proposal (GYM-78), which is now where "go up next time" advice comes from.
- The sample "rest timer sound" ticket text in the Developer panel mockup is only example chat text and can be swapped for any other example.
**Acceptance**
- [ ] The Workout screen has no rest timer and no per-exercise note box.
- [ ] No "Your last note" line appears on the Workout screen.
- [ ] The workout-in-progress bar shows no rest time.
- [ ] No table or field stores a per-exercise note for next time; existing designs for one are dropped.
- [ ] The whole-workout note on Stats and the AI coach proposal still work.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-85.1 `skill:expo-app` Leave the rest timer, the per-exercise note box and the "Your last note" line out of the Workout screen, and the rest time out of the workout-in-progress bar
- [ ] GYM-85.2 `skill:postgres` Drop the per-exercise note and rest timer fields from the data model, keeping the whole-workout note
- [ ] GYM-85.3 `skill:qa` Follow-up validation: on phone, tablet and web, run a workout and confirm there is no rest timer, no per-exercise note and no last-note line, the in-progress bar shows no rest time, and the whole-workout note and the AI coach proposal still work

## GYM-88 Workout: every set starts unchecked when you first start
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided 2026-12-07: kept as built: the eleven time ranges, checking the first set starts the workout, and an unpicked exercise opened from search is view only with Add it to today's workout. Changed: Swap it in counts the swapped out exercise's checked sets in the finished workout (docs/changes/GYM-88-workout.md).
- Asked for by Ryan on 2026-12-03, looking at the Sets and reps card on the Workout screen: these buttons should be unchecked as you are first starting out. The mockup showed sets 1 and 2 already checked. Mockup board: "5 Workout".
- When a workout starts, no set is checked on any exercise. A set is checked only when the user checks it off.
- The first set of each exercise is marked "up next". After a set is checked, the next unchecked set is marked "up next".
- Weights and reps are still filled in from last time, and each row still shows "Last time".
- The stats line for the exercise says no sets are done yet until the first set is checked.
- Coming back to a workout in progress keeps the sets the user already checked (GYM-83). Only a new workout starts with everything unchecked.
**Function review** (checked before release, per GYM-80)
- Start a new workout: zero sets checked on every exercise, set 1 up next.
- Check a set: only that set is checked, and "up next" moves to the next unchecked set.
- Leave and resume the same workout: checked sets are still checked.
- Finish, then start another workout: everything is unchecked again.
**Acceptance**
- [ ] A new workout opens with no set checked on any exercise, on phone, tablet and web.
- [ ] Set 1 is marked up next at the start, and the mark follows the next unchecked set.
- [ ] Last time values are still shown and filled in.
- [ ] Resuming a workout in progress keeps its checked sets.
- [ ] Nothing in this ticket ships to production until GYM-88.2 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-88.1 `skill:expo-app` Start every new workout with all sets unchecked and set 1 up next, keeping last time values and resume behavior
- [ ] GYM-88.2 `skill:qa` Follow-up validation: on phone, tablet and web, start a new workout and confirm no set is checked, check sets and confirm up next moves, resume and confirm checks are kept, then start another workout and confirm all are unchecked again

## GYM-89 Standard sets and reps (gear on "Your workout"), up to 10 sets, and per-set weights remembered
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** 4 Pick exercises ("Your workout" step) and 5 Workout
**Build**
- Decided 2026-12-08: standard reps can be typed, whole numbers 1 to 100 (changed); max 10 sets (kept); a never done exercise with only "last time" on starts with the standard (kept, this wins over the older wording here) (commits f1b16e1, de94afb).
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the standard starts at 4 sets of 10, from the starting style Straight sets (GYM-180, GYM-183).
- Changed by Ryan on 2026-12-05, see GYM-138: Weight, reps and sets take one typed decimal; plus and minus move by whole numbers; 4.5 sets shows five rows, the last a half set. Where this ticket says something different, GYM-138 wins.
- Asked for by Ryan on 2026-12-03 in four messages. (1) A settings gear in the right corner of "Your workout" to set the user's standard sets and reps, plus a setting to save the sets, reps and weights used the previous time; a first-time user might want the standard to be 10 sets and 12 reps. (2) Both options can be checked: the standard is for an exercise never done before, and if there is data from last time, that is used. (3) He selected 10 sets and the Workout screen showed only 5; selecting 10 must show all 10 and not cut them off. (4) It must remember the pounds used per set the previous round (for example 40, 45, 50, 50, 50), and another exercise may be different (for example 10, 15, 20, 25, 25, 25). Mockup boards: "4 Pick exercises" and "5 Workout".
- Gear: an orange gear button at the right of the "Your workout" heading opens a "Standard sets and reps" panel. Done closes it.
- Two check boxes, both on by default, and both can be on together:
  - "Use what I did last time": an exercise done before starts with the sets, reps and weight from the previous time. When on, it wins over the standard.
  - "Use my standard": an exercise never done before starts at the standard sets and reps. If "last time" is off, every exercise starts at the standard.
- With only "last time" on, an exercise never done before starts empty and the user fills it in.
- The two cannot both be off. Trying to turn the last one off keeps it on and says why.
- Standard sets and standard reps each have minus and plus. Starting standard: 10 sets and 12 reps. Limits: 1 to 10 sets, 1 to 30 reps.
- "Set today's exercises to my standard" sets sets and reps on every exercise in today's workout in one tap. Weights do not change.
- The choices and the standard are saved per user and are the same on every device.
- Workout screen: the number of sets shown for each exercise is the number picked on "Your workout". Up to 10 sets per exercise (was 8). No set is cut off or hidden.
- Per-set memory: every set of every exercise remembers its own weight and reps from the previous time that exercise was done, and each exercise has its own pattern.
- When more sets are picked than last time, the extra sets start like the last set from last time.
- Replaced by GYM-90: "Your workout" no longer has one reps box per exercise. Every set is edited on its own.
- Replaced by GYM-90: "Your workout" no longer has one weight box per exercise. Every set is edited on its own.
- When a workout is finished, each set's weight and reps are saved as that exercise's "last time".
- No set starts checked (GYM-88).
**Function review** (each is checked before release, per GYM-80)
- Gear opens and closes the panel on phone, tablet and web.
- Each of the three check box combinations gives the starting numbers its line says, for an exercise with history and for one without.
- Both check boxes cannot be off at once.
- Standard minus and plus stay inside 1 to 10 sets and 1 to 30 reps, and the values are saved.
- "Set today's exercises to my standard" changes sets and reps on every exercise and leaves weights alone.
- Picking N sets shows exactly N sets on the Workout screen, for N from 1 to 10.
- Per-set weights and reps from the previous time load per exercise, and extra sets copy the last set.
- Replaced by GYM-90: per-set editing on "Your workout" is checked there.
- Finishing a workout saves each set as "last time" for the next workout, also when done offline and synced later.
**Acceptance**
- [ ] The gear is at the right of "Your workout" and opens the panel on phone, tablet and web.
- [ ] Both options can be on together: history wins when it exists, the standard is used when it does not.
- [ ] Picking 10 sets shows 10 sets on the Workout screen with none cut off.
- [ ] Two exercises with different per-set weights last time each load their own weights.
- [ ] After finishing a workout, the next workout shows those per-set weights and reps as last time.
- [ ] Nothing in this ticket ships to production until GYM-89.6 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-89.1 `skill:design` Gear button and "Standard sets and reps" panel on all three sizes, and the Workout screen with 10 sets
- [ ] GYM-89.2 `skill:expo-app` Panel logic: two check boxes, standard minus and plus, set today's exercises to my standard
- [ ] GYM-89.3 `skill:expo-app` Workout screen uses the picked number of sets (up to 10) and the per-set starting rules for weight and reps
- [ ] GYM-89.4 `skill:postgres` Store the user's standard and the two choices, and per-set weight and reps for each exercise from the last workout
- [ ] GYM-89.5 `skill:offline-sync` Save per-set results and the standard offline and sync them later
- [ ] GYM-89.6 `skill:qa` Follow-up validation: on phone, tablet and web, check every line of the function review, including 10 sets showing in full and per-set weights loading for two different exercises

## GYM-90 Edit every set on "Your workout", and the same standard settings gear on the Workout screen
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 Pick exercises ("Your workout" step) and 5 Workout
**Build**
- Asked for by Ryan on 2026-12-03: both screens should have the same settings. Once the number of sets is set, he can go in and edit all the sets. On "Your workout" the sets should be shown expanded like on the Workout screen, and collapse when he clicks on the next exercise so it does not take up the whole screen. On the Workout screen, the "Muscle size" button on the Sets and reps card becomes the gear, and it opens the same settings as the previous screen. Mockup boards: "4 Pick exercises" and "5 Workout".
- This replaces part of GYM-89: the single Reps and Weight boxes per exercise on "Your workout" are removed, and so are the two GYM-89 rules about a reps or weight change on that step applying to all sets.
- "Your workout": each exercise is a card. One card is open at a time. The first card starts open. Opening another card closes the open one and keeps its numbers.
- A closed card shows a one-line summary of its sets, for example "5 sets: 40 x 10, 45 x 8, 50 x 8, 50 x 6, 50 x 6".
- An open card shows minus and plus for the number of sets (1 to 10) and one row per set with its weight, reps and "Last time".
- Tapping a set row opens its editor: weight minus and plus (5 lb at a time) and reps minus and plus (1 at a time). Only one set editor is open at a time.
- A set added with plus starts like the set before it. A set removed with minus and added back keeps the numbers it had.
- The Workout screen shows exactly the sets set up on "Your workout": the same count, and the same weight and reps for every set.
- Workout screen: the "Muscle size" label on the Sets and reps card is replaced by the gear. It opens the same "Standard sets and reps" panel as GYM-89, with the same saved values. A change on either screen shows on the other.
- On the Workout screen, "Set today's exercises to my standard" changes the number of sets and the reps of sets not yet checked off. Checked sets and all weights are left alone.
**Function review** (each is checked before release, per GYM-80)
- Open and close exercise cards: only one open, numbers kept.
- Summary line always matches the sets inside the card.
- Sets minus and plus stay inside 1 to 10 and add or remove rows.
- Set editor changes weight and reps for that set only.
- Workout screen loads the same sets, weights and reps as "Your workout".
- Gear on the Workout screen opens the panel, and its values match the panel on "Your workout" in both directions.
- "Set today's exercises to my standard" on the Workout screen never changes a checked set.
**Acceptance**
- [ ] On "Your workout", every set of every picked exercise can be seen and edited, with one exercise open at a time.
- [ ] 10 sets with two edited sets on "Your workout" appear identical on the Workout screen.
- [ ] The gear replaces "Muscle size" on the Sets and reps card and opens the shared settings.
- [ ] All of the above hold on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-90.4 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-90.1 `skill:design` Exercise cards with the per-set list and set editor on "Your workout", and the gear on the Sets and reps card, on all three sizes
- [ ] GYM-90.2 `skill:expo-app` Per-set editor on "Your workout": open one card at a time, summary line, sets minus and plus, set editor, and passing the exact sets to the Workout screen
- [ ] GYM-90.3 `skill:expo-app` Gear on the Workout screen opening the shared "Standard sets and reps" panel, with checked sets protected
- [ ] GYM-90.4 `skill:qa` Follow-up validation: on phone, tablet and web, check every line of the function review

## GYM-91 Workout: add or remove a set, and a removed set comes back with its lift
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided 2026-12-07: typing a smaller count of sets forgets the removed sets; a bigger count adds fresh sets copied from the last one. Where this ticket says a removed set comes back with its lift, this line wins for a typed count (docs/changes/GYM-88-workout.md).
- Asked for by Ryan on 2026-12-03: when he pressed add or remove a set, nothing happened. Then: if he accidentally removes a set, it removes his previous lift. Mockup board: "5 Workout".
- The minus and plus next to the set count on the Sets and reps card add and remove sets for that exercise only. The count shows the new number at once.
- Limits: at least 1 set and at most 10 sets per exercise (was 8, raised by GYM-89).
- A new set starts like the last set.
- Removing a set never deletes what was logged. If the removed set is added back during the same workout, it returns exactly as it was: same weight, same reps, and still checked if it was checked.
- After a remove, a short message says which set was removed and that plus brings it back exactly as it was. After a set comes back, a message says so.
- A removed set does not count in today's stats while it is removed.
**Function review** (each is checked before release, per GYM-80)
- Plus adds one set up to 10, minus removes one down to 1.
- Remove then add back: weight, reps and check mark are unchanged.
- Stats count only the sets currently shown.
- Changes apply to the current exercise only.
**Acceptance**
- [ ] Plus and minus change the number of sets on phone, tablet and web.
- [ ] A checked set that is removed and added back is still checked with the same weight and reps.
- [ ] The set count never goes below 1 or above 10.
- [ ] Nothing in this ticket ships to production until GYM-91.2 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-91.1 `skill:expo-app` Add and remove sets on the Workout screen, keeping a removed set's logged lift so it returns exactly as it was
- [ ] GYM-91.2 `skill:qa` Follow-up validation: on phone, tablet and web, add up to 10 sets, remove down to 1, remove and bring back a checked set, and confirm stats and the other exercises are right

## GYM-92 Home with a workout in progress: Resume, Stop workout, groups already selected
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Decided 2026-12-08: Start workout while a workout is going asks "Add these to it, or start a new one?" with Add to my workout, Start new and Cancel (commits f1b16e1, de94afb; docs/changes/GYM-90-your-workout.md).
- Asked for by Ryan on 2026-12-03: when he logs back into the app and a workout is in progress, Home needs a button that says Stop workout, and after that it should show the Start workout button. The muscle groups should already be selected, because he selected them for the current workout. He then added: the Resume button at the top and Stop workout are all Home needs, so the Resume bar at the bottom of Home is not needed; it is still needed on the following pages because the workout is still going. And if he presses "Next: pick your exercises", it should pop up asking whether to resume the workout or stop it. Mockup board: "3 Home".
- When a workout is in progress, the card at the top of Home says "Workout in progress" and has two buttons: Resume workout and Stop workout. It does not show Start workout.
- Home does not show the "Workout in progress, Resume" bar at the bottom. Every other screen keeps that bar while a workout is in progress.
- When Home opens with a workout in progress, the muscle groups of that workout are already selected, and the bar with "Next: pick your exercises" is showing.
- Stop workout ends the workout. The card turns back into today's plan with Start workout, the sets already checked off are saved to stats, and a message says the workout was stopped. After a stop, no screen shows the Resume bar.
- After stopping, the muscle groups stay selected on Home until the user leaves it. Opening Home later with no workout in progress starts with nothing selected.
- Pressing "Next: pick your exercises" with a workout in progress does not open Pick exercises. It asks: "You have a workout in progress. Do you want to resume your workout, or stop it and pick new exercises?" with three choices: Resume my workout (opens the Workout screen), Stop it and pick new exercises (stops the workout and opens Pick exercises with the selected groups), and Cancel (closes the question, nothing changes).
- With no workout in progress, Next opens Pick exercises directly (GYM-86).
- Start workout, on Home or on "Your workout", starts a workout in progress.
- A workout in progress survives closing the app and logging back in, on any of the user's devices.
**Function review** (each is checked before release, per GYM-80)
- Log out and back in with a workout in progress: Home shows Resume workout and Stop workout, and the right groups are selected.
- Resume workout opens the Workout screen where the user left off, with checked sets kept (GYM-88).
- Stop workout: checked sets are saved, the card shows Start workout, and no screen shows the Resume bar.
- Home never shows the bottom Resume bar; the other screens do while a workout is in progress.
- Next with a workout in progress shows the question, and each of the three choices does what it says.
- Next with no workout in progress opens Pick exercises directly.
**Acceptance**
- [ ] With a workout in progress, Home shows Resume workout and Stop workout in the top card and no bottom Resume bar.
- [ ] The current workout's muscle groups are already selected when Home opens.
- [ ] After Stop workout, Start workout is shown and the checked sets are in stats.
- [ ] Next asks resume or stop when a workout is in progress, and never loses the workout without the user choosing to stop.
- [ ] All of the above hold on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-92.4 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-92.1 `skill:design` Home top card in its two states, and the resume-or-stop question, on all three sizes
- [ ] GYM-92.2 `skill:expo-app` Workout in progress on Home: Resume, Stop workout, groups already selected, no bottom bar on Home, and the question on Next
- [ ] GYM-92.3 `skill:offline-sync` Keep the workout in progress across app restarts, logins and devices, and save checked sets when it is stopped
- [ ] GYM-92.4 `skill:qa` Follow-up validation: on phone, tablet and web, check every line of the function review, including logging out and back in mid-workout

## GYM-93 Test-only sign-in buttons (new session, current session), and an unfinished workout from an earlier day
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:auth`, `skill:devops`, `skill:qa`
**Storyboard step:** 1 Sign in and 3 Home
**Build**
- Asked for by Ryan on 2026-12-03: for testing, the sign-in screen gets a button to sign in as a new session or use the current session. A new session removes the user from the current workout, and the current session brings the user into the current workout. He also noted that a user who leaves the old session on from a previous workout without completing it would still see the selection and would need to finish that workout before starting a new one. He asked whether real users need the new session button; decision: no. Mockup boards: "1 Sign in" and "3 Home".
- Real users get no session choice. Signing in always returns the user to where they were, and an unfinished workout is resumed or closed from Home (GYM-92).
- Test builds only: the sign-in screen shows a box marked "Test only: removed before release" with two buttons.
  - "Sign in, new session (test only)": signs in with no workout in progress and no exercises or sets picked. Home shows Start workout with no muscle groups selected.
  - "Sign in, current session (test only)": signs in and keeps the workout in progress. Home shows Resume workout and Stop workout with the muscle groups selected.
- Both test buttons skip the ad and open Home.
- The test box and both buttons must not exist in a production build. This is the same rule as the ad's "Skip (test only)" button.
- Unfinished workout from an earlier day: when the workout in progress was started on an earlier day, the Home card reads "You left [day]'s workout unfinished" and says it must be closed before a new workout can start. The buttons are Resume workout and Finish it now. Finish it now saves the sets already checked off and brings back Start workout.
- The app works out the earlier-day state on its own from when the workout was started. There is no button for it.
- Pressing "Next: pick your exercises" with an earlier-day workout open asks the GYM-92 question, worded for the old workout: resume it, or finish it and pick new exercises.
**Function review** (each is checked before release, per GYM-80)
- New session test button: no workout in progress, nothing picked, nothing selected on Home.
- Current session test button: workout in progress kept, groups selected on Home.
- Production build: the test box and both buttons are absent.
- Normal sign-in with an unfinished workout: Home shows it, same as the current session button.
- Workout started on an earlier day: Home shows the earlier-day wording with the right day name.
- Finish it now: checked sets are in stats, Start workout is shown, no Resume bar on any screen.
**Acceptance**
- [ ] The two test buttons work in test builds on phone, tablet and web.
- [ ] A production build has no test box and no test buttons.
- [ ] A workout left from an earlier day shows the unfinished wording, and a new workout cannot start until it is resumed or finished.
- [ ] Nothing in this ticket ships to production until GYM-93.4 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-93.1 `skill:expo-app` Test-only box on Sign in with the two buttons, and the earlier-day wording on the Home card and on the Next question
- [ ] GYM-93.2 `skill:auth` New session and current session test sign-ins: clear or keep the workout in progress for the signed-in test user
- [ ] GYM-93.3 `skill:devops` Build flag that removes the test box and buttons from production builds, with a check that fails the release if they are present
- [ ] GYM-93.4 `skill:qa` Follow-up validation: on phone, tablet and web, check every line of the function review, including a production build without the test buttons and a workout left overnight

## GYM-94 Pro plan: 10 dollars a month or 100 a year, and exactly what Pro unlocks
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:auth`, `skill:qa`
**Storyboard step:** 2a Go Pro, 6 Stats, 7 Leaderboard, 9 Profile, 9a Progress photos, 10 AI coach
**Build**
- Decided 2026-12-08: PENDING Ryan's OK: deleting a profile picture is allowed on any plan, so someone no longer on Pro can still take it down; upload stays Pro only. Built that way in migration 10020 (docs/changes/GYM-94-server2-db.md); one line to change if Ryan wants delete only while Pro.
- Changed by Ryan on the mockup walk of 2026-12-05: the Go Pro page opens with Monthly chosen, not Yearly. His words: "It should open on monthly." Words in quotation marks come from the notes of what he said aloud and may not be word for word. See the same note on GYM-75.
- Changed by Ryan on 2026-12-05, see GYM-146: The Free summary shows sets done, Save as a workout, Done, and Back to the workout. No note and no Share switch. Where this ticket says something different, GYM-146 wins.
- Changed by Ryan on 2026-12-05, see GYM-151: Lifts logged on Pro stay on the Leaderboard after you cancel. Lifts logged on Free stay hidden, then show once you pay for Pro again. Where this ticket says something different, GYM-151 wins.
- Changed by Ryan on 2026-12-05, see GYM-169: A Free user picks a new name, and that name with their number is taken, so the app gives them a new free number. Where this ticket says something different, GYM-169 wins.
- Asked for by Ryan on 2026-12-04 by voice: make the Pro subscription ten dollars. Stats and leaderboards are part of the Pro plan. Picture comparison and the profile picture are part of the Pro plan. Making a custom number extension for your username is part of the Pro plan. If someone paid for Pro and changed their ID and username, it stays, even if they go back to the Free plan. Make it a ticket so all of this can be followed up. He then chose: 10 dollars a month and 100 dollars a year; the profile picture is Pro only and goes back to the default on Free; and a returning Pro user gets their old profile picture back.
- This ticket settles the prices GYM-75 left open and the "advanced features" GYM-42 left open. Where GYM-42, GYM-75, GYM-03, GYM-11 or GYM-12 say something different about what is Free or Pro, this ticket wins.
- Prices: Monthly is 10 dollars a month. Yearly is 100 dollars a year. The Go Pro screen shows both, with Yearly marked as two months free.
- Free plan (with ads, GYM-42 and GYM-74): muscle groups, picking exercises, sets, reps and weight, every 3D model, and adding workouts.
- Pro plan, no ads, unlocks:
  - Stats (screen 6 and the stats sections elsewhere).
  - Leaderboards (screen 7 and 7a).
  - Progress photo comparison (screen 9a). Taking and keeping private photos stays as GYM-12 says; comparing them is Pro.
  - Uploading a profile picture.
  - Choosing a custom number on the end of the username (the #tag in `name#tag`).
  - The AI coach (screen 10).
- A Free user who opens a Pro feature sees a locked card that says what Pro adds, with a Go Pro button that opens the Go Pro screen. Nothing is half shown.
- After Finish workout (Ryan, 2026-12-04): a Free user sees a short summary with the number of sets done, Save as a workout and Done. The stats charts and the Leaderboard show under it as locked cards with Go Pro. A Pro user sees the full Stats page and then the Leaderboard, as GYM-76 and GYM-78 say. The detail is in docs/tickets/GYM-98/06-stats.md.
- Username number: every user gets a number assigned at first login. Choosing or changing the number needs Pro. A number chosen on Pro is kept for good: it stays when the user goes back to Free, and when they come back to Pro. This changes GYM-03 and GYM-11, where every new user picked their own number.
- Profile picture: uploading or changing it needs Pro. When a user goes back to Free, everyone sees the default picture (their initial). The uploaded picture is kept on file and is shown again as soon as they pay for Pro again; they do not upload it twice.
- Going back to Free never deletes data: logged workouts, stats history, photos and leaderboard entries are kept and come back with Pro.
**Function review** (each is checked before release, per GYM-80, and each function is tested 10 times)
- Go Pro screen shows 10 dollars monthly and 100 dollars yearly, and each plan can be bought.
- Each of the six Pro features is locked on Free and open on Pro.
- The locked card's Go Pro button opens the Go Pro screen from every Pro feature.
- Free user: number is assigned and cannot be changed. Pro user: number can be chosen if it is free for that name.
- Pro to Free: the chosen number stays, the profile picture shows the default, no data is lost.
- Free back to Pro: the old profile picture is shown again without a new upload, and stats, leaderboards and the coach open again.
- Free features (muscle groups, sets, reps, weight, 3D models, adding workouts) never show a lock.
- Finish workout on Free opens the short summary with the two locked cards; on Pro it opens the full Stats page.
**Acceptance**
- [ ] The prices are 10 dollars a month and 100 dollars a year everywhere they are shown.
- [ ] Stats, leaderboards, progress photo comparison, profile picture upload, the custom username number and the AI coach need Pro; everything in the Free list works without it.
- [ ] A username number chosen on Pro is unchanged after going back to Free.
- [ ] A profile picture shows the default on Free and returns by itself on Pro.
- [ ] All of the above hold on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-94.6 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-94.1 `skill:design` Go Pro screen with the two prices and the Pro list, and the locked card for each Pro feature, on all three sizes
- [ ] GYM-94.2 `skill:postgres` Plan and entitlement tables: which plan a user is on, the six Pro features, the kept username number and the kept profile picture
- [ ] GYM-94.3 `skill:expo-app` Lock and unlock each Pro feature from the user's plan, with the locked card and its Go Pro button
- [ ] GYM-94.4 `skill:expo-app` Username number: assigned on Free, chosen on Pro, kept for good; profile picture: upload on Pro, default on Free, restored on Pro
- [ ] GYM-94.5 `skill:auth` First-login flow assigns the number for Free users in place of the number picker (changes GYM-03.6 and GYM-11.1)
- [ ] GYM-94.6 `skill:qa` Follow-up validation: on phone, tablet and web, check every line of the function review 10 times, including Pro to Free and back to Pro

## GYM-97 Sign in: every button on the screen, new accounts, the email link, and what happens when sign-in fails
**Layer:** 2 (Train and track)
**Skills:** `skill:auth`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Asked for by Ryan on 2026-12-04: look at each and every ticket and make sure all the tickets are there, with a ticket for every button. The ticket check found that GYM-03 names the sign-in methods without saying what each button does, and that nothing covers a failed sign-in or a forgotten password. The lines below follow the newest ticket first and the mockup second. Points that neither settles are questions for Ryan in docs/reviews/open-questions-2026-12-04.md and are not built until he answers: the password rule, email confirmation, an email that is already registered, the sign-in link's expiry and where it opens, the wording of failure messages, forgotten password, and whether the first-login step comes before or after the ad.
- Two-factor sign-in is not in the first build (Ryan, 2026-12-04). This replaces the two-factor parts of GYM-03.
- Continue with Apple: signs the user in with their Apple account, on iPhone, Android and web. The app never sees the Apple password. An Apple email that already has an account is linked to that account, not made into a second one. Then the user follows the "After any successful sign-in" line below. (from GYM-03)
- Continue with Google: signs the user in with their Google account, on iPhone, Android and web, the same way as Apple and Facebook. The app never sees the Google password. A Google email that already has an account is linked to that account, not made into a second one. Then the user follows the "After any successful sign-in" line below. Google needs its own setup task, like Apple (GYM-03.2) and Facebook (GYM-03.3). (from GYM-03, where Google is named only in the OAuth lines, and from the mockup, which shows the button on all three sizes)
- Continue with Facebook: signs the user in with their Facebook account, on iPhone, Android and web. A Facebook email that already has an account is linked to that account. Then the user follows the "After any successful sign-in" line below. (from GYM-03)
- "or with email" divider: plain text between the three buttons above and the email boxes. It does nothing when pressed. (from the mockup)
- Email box: the user types the email they sign in with. The hint inside reads "you@example.com". The same box is used by Sign in, Create account and Email me a sign-in link. (from the mockup)
- Password box: the user types their password; the letters are hidden. The hint inside reads "Your password". The same box is used by Sign in and Create account. (from the mockup)
- Sign in: signs in with the typed email and password. Then the user follows the "After any successful sign-in" line below. On desktop, pressing Enter in either box does the same as pressing Sign in. (from GYM-03 and GYM-22)
- Create account: makes a new account from the email and password already typed in the two boxes on this screen. There are no other boxes and no second page of fields. A new account then goes to the first-login step. (from the mockup and GYM-03)
- Email me a sign-in link: needs the Email box filled; the Password box is not used. It emails a link to that address and shows a short message on the Sign in screen saying the link was sent. Opening the link signs the user in with no password. Then the user follows the "After any successful sign-in" line below. (from GYM-03)
- First-login step (new users only, once): the user picks a profile name. The name is 2 to 24 characters: letters, numbers, spaces and underscores. Offensive names and reserved names (admin, support, the app's name) are refused with a message. The app then assigns the number after the name, from 1 to 9999, so the name and number together belong to nobody else. The user does not choose the number here; choosing it needs Pro. Nothing about workout goal or routine is asked. No mockup board shows this step yet. (from GYM-94, GYM-11 and GYM-66)
- After any successful sign-in: a returning user on the Free plan sees the daily video ad if it has not been shown yet today, then Home. If today's ad was already shown, or the ad cannot load, the user goes straight to Home. A Pro user always goes straight to Home. Home shows things as the user left them, including an unfinished workout. (from GYM-74 and GYM-93)
- "Two-factor sign-in is available in Profile, under Privacy." sentence: removed from the Sign in screen on phone, tablet and desktop. Two-factor is not in the first build, so the screen says nothing about it and there is no code entry step at sign-in. (from GYM-66 and Ryan's decision of 2026-12-04)
- Test only box, "Sign in, new session (test only)": test builds only. Signs in with no workout in progress, skips the ad and opens Home with Start workout and nothing selected. Not present in a production build. (from GYM-93)
- Test only box, "Sign in, current session (test only)": test builds only. Signs in and keeps the workout in progress, skips the ad and opens Home with Resume workout and Stop workout. Not present in a production build. (from GYM-93)
**Function review** (each is checked before release, per GYM-80, and each function is tested 10 times)
- Continue with Apple signs in on iPhone, Android and web.
- Continue with Google signs in on iPhone, Android and web.
- Continue with Facebook signs in on iPhone, Android and web.
- Signing in with Apple, Google or Facebook using an email that already has an account opens that account; no second account is made.
- Sign in with a correct email and password works; on desktop Enter does the same.
- Create account makes a new account from the two boxes and leads to the first-login step.
- Email me a sign-in link sends the email, shows the "link sent" message, and the link signs the user in.
- First-login step: a good name is accepted, a too short, too long, offensive or reserved name is refused with a message, and a number is assigned without the user choosing it.
- First-login step shows once only; a returning user never sees it.
- Free plan: the first sign-in of the day shows the ad then Home; a second sign-in the same day goes straight to Home.
- Pro: sign-in goes straight to Home with no ad.
- A user who signs in with an unfinished workout sees it on Home.
- The two-factor sentence is not on the screen on phone, tablet or desktop, and no code is asked for at sign-in.
- Every answer Ryan gives under QUESTIONS (password rule, email confirmation, email already registered, link expiry, failed sign-in messages, forgotten password, order of the first-login step and the ad) is checked once it is decided.
- The two test-only buttons work in test builds and are absent in a production build.
**Acceptance**
- [ ] Every button on the Sign in screen does what this ticket says on phone, tablet and web.
- [ ] A new user picks a profile name and is given a number (GYM-94); nothing about a workout goal is asked.
- [ ] The Sign in screen says nothing about two-factor sign-in.
- [ ] The test-only buttons are absent from a production build (GYM-93).
- [ ] Nothing in this ticket ships to production until GYM-97.4 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-97.1 `skill:auth` Sign-in methods on the screen: Apple, Google, Facebook, email with password, and the emailed sign-in link, with matching-email accounts linked
- [ ] GYM-97.2 `skill:auth` Create account and the first-login step: profile name picked, number assigned
- [ ] GYM-97.3 `skill:expo-app` The Sign in screen: every button and box, the messages after each action, and the two-factor sentence removed
- [ ] GYM-97.4 `skill:qa` Follow-up validation: on phone, tablet and web, use every button on Sign in 10 times, including a new account, a returning account and each sign-in method

---

## GYM-101 Password rule on Create account: 12 characters, a letter of any case, a number and a symbol
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Asked for by Ryan: On 2026-12-04 (spoken): "Password must be at least 12 characters with a letter, a number and a special character." Confirmed on 2026-12-05 in the walkthrough: "password 12+ characters with a letter (any case), a number and a symbol."
- This ticket records Ryan's final answer to open question 1 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, Password box, when Create account is pressed (phone, tablet and desktop).
- The app checks the password before calling the server: 12 or more characters, at least one letter (a capital or a small letter, either is enough), at least one number, at least one symbol. If it fails, no account is made and a short message under the Password box says which part is missing.
- A password with only small letters, or only capitals, passes as long as it also has a number and a symbol. The app never asks for both a capital and a small letter.
- The server enforces the same rule, so it cannot be skipped by calling the service directly. Set the minimum length to 12 in the Supabase Auth password settings. skill:auth must check the ready-made Supabase character settings: if the only setting that demands a symbol also demands both a capital and a small letter, it is stricter than Ryan's rule, and the exact rule needs its own check on the server.
- Data stored: nothing new. Supabase Auth keeps the password hash in its own auth tables. The app never stores the password in a Postgres table of ours.
- Service call: Supabase Auth sign up (email and password). No Rust service needed unless the server check above needs one.
- The rule is checked only when a password is made. Sign in with an existing password is not checked against the rule, it is only matched.
- The same rule applies to a new password set through Forgot password (Q10, confirmed 2026-12-05: "new password follows the Q1 rule").
- Ticket text to change: GYM-97 and gain the rule drops "the password rule" from the list of open questions, and GYM-97.2 and GYM-97.3 name the rule and its message. GYM-03 gets a pointer to this rule.
- Open point: the exact list of characters that count as a symbol. Suggested reading: anything that is not a letter, a number or a space. Ryan said "a symbol" and has not named the list.
- Open point: does the same rule apply when a password is set in the Disconnect Facebook step (Q70)? Ryan has not said.
- Open point: the exact words of the message, and whether the rule is shown as a hint before the person types.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Per the GYM-100 rule, each function below is tested 10 times, and the screen layout with the message showing is checked 10 times at phone, tablet and desktop sizes.
- A password that meets the rule makes the account.
- Letter case: 12 characters with small letters only, a number and a symbol passes. 12 characters with capitals only, a number and a symbol passes. A mix of both passes.
- Each failing case is refused with the right message: 11 characters, 12 characters with no number, 12 with no letter, 12 with no symbol, an empty box.
- Edge cases: exactly 12 characters passes. A very long password (72 characters and 200 characters) either works or shows a clear message. Spaces at the start or end, emoji, and accented letters behave the same on the app and the server. A space on its own is checked against the open point on what counts as a symbol. A paste into the box is checked the same as typing.
- The server refuses a weak password sent straight to the service, with the app check bypassed, and accepts a small-letters-only password that meets the rule.
- An existing account still signs in. Sign in does not show the rule message for a wrong password.
- The message does not push the buttons off screen or overlap at any of the three sizes.
**Function review** (each is checked before release, per GYM-80)
- Create account accepts a password only when it has 12 or more characters with a letter of any case, a number and a symbol, on the app and on the server.
**Acceptance**
- [ ] A new password needs at least 12 characters, with a letter of any case, a number and a symbol.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-101.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-101.1 skill:qa: Follow-up validation: on phone, tablet and web, test the password rule on Create account 10 times per case (pass, each letter case, each failing case, each edge case), check the layout 10 times at each size, and confirm the server refuses a weak password and accepts a one-case password that meets the rule.
- [ ] GYM-101.2 Function review: go through each function review line above and record the result.
---

## GYM-102 New accounts must confirm their email before using the app
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the confirm your email link follows the sign-in link rules: it works for 1 hour, opens in the gymbro app when installed and in the browser when not, and a new one can be asked for after 20 seconds.
- Decided by Ryan on 2026-12-05 (open points walk): an account whose email is not confirmed within 7 days is removed, which frees the email for a real sign-up.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): "Yes, the person must confirm their email before using the app."
- This ticket records Ryan's final answer to open question 2 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, Create account button. After a valid email and password (Q1 rule), the account is made but not yet usable, and a confirmation email is sent.
- The Sign in screen shows a short message such as "Check your email. Click the link we sent to finish making your account." The person stays on Sign in. No ad, no first-login step and no Home until the email is confirmed.
- Clicking the link in the email confirms the address and signs the person in. Then the first-login step (profile name), then the normal path in GYM-97.
- If the person tries Sign in with the right password before confirming, they are not let in. The screen shows the "confirm your email" message, not a wrong password message.
- Data stored: nothing new. Supabase Auth records the confirmation time on the account (email_confirmed_at in auth.users). Our User row is made at the first-login step, so an unconfirmed account has no profile.
- Service call: Supabase Auth sign up with "Confirm email" switched on in the project settings. No Rust service needed.
- Apple, Google and Facebook accounts and accounts made by the emailed sign-in link (Q4) do not get a second confirmation step, because the provider or the link has already proved the email.
- Ticket text to change: GYM-97 and gain the confirmation step before the first-login step drops "email confirmation" from the open list, and GYM-97.2 and GYM-97.3 name the step and its message. GYM-03 gets a pointer.
- Answered on 2026-12-05, see the decision lines under Build. Was: can the person ask for the confirmation email again, and after how long? Q7 (20 seconds) was answered for the sign-in link only.
- Answered on 2026-12-05, see the decision lines under Build. Was: how long does the confirmation link work? Q6 (1 hour) was answered for the sign-in link only.
- Answered on 2026-12-05, see the decision lines under Build. Was: where does the confirmation link open on a phone? Q5 (in the app) was answered for the sign-in link only.
- Answered on 2026-12-05, see the decision lines under Build. Was: what happens to an account that is never confirmed (kept, or removed after some days), and the exact words of the messages.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Per the GYM-100 rule, each function below is tested 10 times, and the Sign in screen with the "check your email" message is checked 10 times at phone, tablet and desktop sizes.
- Create account sends the email and shows the message. Home, the ad and the first-login step cannot be reached before confirming, including by closing and reopening the app or typing a web address.
- Clicking the link confirms the email, signs the person in and opens the first-login step.
- Sign in with the right password before confirming is refused with the confirm message.
- Edge cases: the link is clicked twice. The link is opened on a different device from the one used to make the account. A mistyped email (no email arrives). Create account pressed again with the same unconfirmed email. An old or expired link shows a plain message and a way forward.
- Apple, Google, Facebook and emailed-link accounts are not asked to confirm again.
- An account that existed and was confirmed before this change still signs in.
**Function review** (each is checked before release, per GYM-80)
- A new email and password account cannot reach the first-login step, the ad or Home until its email link has been clicked.
**Acceptance**
- [ ] A new account must confirm its email, by clicking a link in an email, before the person can use the app.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-102.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-102.1 skill:qa: Follow-up validation: on phone, tablet and web, make a new account 10 times and check it cannot use the app until the email link is clicked, test each edge case 10 times, and check the message layout 10 times at each size.
- [ ] GYM-102.2 Function review: go through each function review line above and record the result.
---

## GYM-103 Create account with an email that already has an account, with a warning email to the owner on a wrong password
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): Sign in and Create account stay as they are, asked side by side: Sign in hides whether an email has an account; Create account says the email already has an account. The owner still gets the warning email.
- Decided by Ryan on 2026-12-05 (open points walk): after 5 wrong password tries in a row the person waits 1 minute, and each time it happens again the wait grows, up to 15 minutes. The account is never fully locked, so a stranger cannot lock the owner out. The screen says how long to wait and offers Forgot password. The same limit covers the password check on Create account.
- Decided by Ryan on 2026-12-05 (open points walk): Create account with an email that has an account waiting for confirmation sends the confirmation email again and says "Check your email to finish." No warning email goes to an address nobody has confirmed.
- Asked for by Ryan: On 2026-12-04 (spoken): "Show the 'already has an account' message, and sign them in if the password is right." Added on 2026-12-05 in the walkthrough: "There's also a email that will be sent and notified to the person that someone is trying to sign in." On the warning email being only for Create account on an existing email with a wrong password: "No, I think that sounds right."
- This ticket records Ryan's final answer to open question 3 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, Create account button, when the typed email already belongs to an account.
- If the typed password is the right password for that account, the person is signed in, exactly as if they had pressed Sign in. They follow the "After any successful sign-in" line in GYM-97. No second account is made and no warning email is sent.
- If the password is not right, nobody is signed in and the screen shows: "This email already has an account. Sign in instead." (wording from the question).
- In that wrong password case only, the account owner is sent a warning email at the account's email address. It says someone tried to make an account with their email, and that nothing was changed.
- The warning email is not sent for a wrong password on the Sign in button, for a sign-in link request, or for any other failed sign-in. Those keep the Q8 behaviour.
- The warning email is sent by the server, not by the app, so it cannot be skipped or faked. Supabase Auth has no ready-made email for this case, so it needs a small server step (a Rust service or a Supabase function, skill:auth to choose) that sees the used email and the wrong password and sends the email through the app's email sender.
- The password rule from Q1 is not applied in this case, because no new password is being made. An older or shorter password that is correct still signs in.
- Data stored: no new account row in Supabase Auth and no new User row. Whether anything is stored about the warning email depends on the open point on a sending limit below.
- Service call: Supabase Auth sign up, and when the email is already registered, Supabase Auth sign in with the same email and password, then the warning email step on a wrong password. skill:auth must confirm how sign up reports a used email when email confirmation (Q2) is on, since the service can hide that on purpose.
- Ticket text to change: GYM-97 gains this case and the warning email drops "an email that is already registered" from the open list, a new function review line is added, and GYM-97.2 and GYM-97.3 name the case, the message and the warning email. A skill:auth task is added for sending the warning email.
- Open point: the exact words of the warning email, and whether it gives a next step (for example a Forgot password link, Q10). Ryan has not said.
- Open point: a limit on how often the warning email is sent to one address, so that pressing Create account many times cannot fill the owner's inbox. Suggested: at most one in a set time. Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: the email already has an account that is not confirmed yet (Q2). Sign them in is not possible. Send the confirmation email again, or show the confirm message? And is the warning email sent to an address nobody has confirmed? Ryan has not said.
- Open point: the email belongs to an account made only with Apple, Google, Facebook or the emailed link, so it has no password. The password can never be right, so the message shows and, by the rule above, the warning email is sent. Should the message point to the right button? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: the on-screen message tells anyone who types an email whether it has an account. Q8 chose one message for a wrong email or wrong password, which hides that. Ryan confirmed both answers on 2026-12-05 but was not asked about the two screens differing.
- Answered on 2026-12-05, see the decision lines under Build. Was: the same sign-in attempt limit as the Sign in button should apply here, so Create account cannot be used to guess passwords. No ticket sets that limit yet.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Per the GYM-100 rule, each function below is tested 10 times, and the Sign in screen with the message is checked 10 times at phone, tablet and desktop sizes. The warning email itself is checked 10 times in a phone mail app, a tablet mail app and a desktop mail app.
- Used email with the right password: signed in, lands where Sign in would land (ad then Home on Free, Home on Pro, unfinished workout still shown). No second account exists afterwards (check auth.users and the User table). No warning email arrives.
- Used email with a wrong password: not signed in, the message shows, the boxes keep the typed email, and the warning email arrives at the owner's address. The account's password, sessions and data are unchanged.
- The warning email is not sent in these cases: a wrong password on the Sign in button, a sign-in link request, a new email on Create account, Create account with a password that fails the Q1 rule on a new email.
- The warning email does not show the typed password and does not sign anyone in.
- Edge cases: the email typed in different capitals or with spaces around it (one owner, one email). A right password that is shorter than the Q1 rule. An account made with Apple, Google or Facebook only. An account made with the emailed link only. An unconfirmed account. Create account pressed twice quickly. Many wrong tries in a row (checked against the open point on a limit). The warning email step fails or is slow: the on-screen message still shows and nobody is signed in.
- A new email still makes a new account (Q1 and Q2 paths are not broken).
**Function review** (each is checked before release, per GYM-80)
- Create account with a used email signs in on the right password, and on a wrong one shows "This email already has an account. Sign in instead.", emails the owner a warning, and never makes a second account.
**Acceptance**
- [ ] Create account with a used email signs you in if the password is right. If wrong, it shows the message and emails the owner.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-103.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-103.1 skill:qa: Follow-up validation: on phone, tablet and web, press Create account with a used email 10 times with the right password and 10 times with a wrong one, confirm the warning email reaches the owner only in the wrong password case, test each edge case 10 times, check no second account is ever made, and check the message and email layout 10 times at each size.
- [ ] GYM-103.2 Function review: go through each function review line above and record the result.
---

## GYM-104 Emailed sign-in link for an email with no account makes the account when opened
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): an account made with the emailed link has no password; it can get one through Forgot password (GYM-110).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): "Send the link, and create the account when the link is opened."
- This ticket records Ryan's final answer to open question 4 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, Email me a sign-in link, with an email that has no account. The Password box is not used.
- The app sends the link and shows the same "link sent" message as for a known email. The screen does not say whether the email had an account.
- When the link is opened, the account is made, the email counts as confirmed (so the Q2 rule is met), and the person is signed in and taken to the first-login step (pick a profile name, number assigned per GYM-94). After that, the normal path in GYM-97.
- If the link is never opened, no usable account exists. The email can still be used later with Create account or another link.
- Data stored: nothing new of ours. Supabase Auth holds the account. Our User row is made at the first-login step, as for any new user. The account has no password.
- Service call: Supabase Auth email link sign-in with "create the user if missing" left on. skill:auth must check when the service writes its own row (at send or at open) and make sure an unopened link leaves nothing that blocks Create account later.
- Ticket text to change: GYM-97 and gain the no-account case and the first-login step after it, and GYM-97.1 and GYM-97.2 name it. GYM-03 gets a pointer.
- Answered on 2026-12-05, see the decision lines under Build. Was: an account made this way has no password. How does the person add one later? Forgot password (Q10) could do it, but Ryan has not said.
- Open point: what the Sign in button says for such an account (it has no password). Q8 gives one message for a wrong email or wrong password, which would fit, but Ryan has not been asked.
- Open point: whether rows for links that were never opened are cleaned up, and after how long.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Per the GYM-100 rule, each function below is tested 10 times, and the Sign in screen with the "link sent" message is checked 10 times at phone, tablet and desktop sizes.
- Unknown email: the link arrives, the message shows, and before the link is opened nobody can sign in with that email and no User row exists.
- Opening the link makes the account, signs in and shows the first-login step once. A second link for the same email later signs in as a returning user with no first-login step.
- Known email: the link signs in to the existing account and makes no second account.
- The message is the same for a known and an unknown email.
- Edge cases: a mistyped email (link goes nowhere, nothing usable is made). The link opened after 1 hour (Q6) does not make an account and shows a plain message. A second link asked for inside 20 seconds (Q7). The link opened twice. Two links sent, the older one opened. Create account used with the same email after an unopened link. The email belongs to an Apple, Google or Facebook account (signs in to that account, no second one). Email typed in different capitals.
**Function review** (each is checked before release, per GYM-80)
- A sign-in link for an email with no account makes the account only when the link is opened, then leads to the first-login step.
**Acceptance**
- [ ] A sign-in link sent to an email with no account makes a new account when the link is opened.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-104.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-104.1 skill:qa: Follow-up validation: on phone, tablet and web, ask for a link with an email that has no account 10 times, check the account appears only after the link is opened and leads to the first-login step, test each edge case 10 times, and check the layout 10 times at each size.
- [ ] GYM-104.2 Function review: go through each function review line above and record the result.
---

## GYM-105 The emailed sign-in link opens the gymbro app on a phone, or the browser when the app is not installed
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the confirm your email link and the reset password link open the same way as the sign-in link: in the app when installed, in the browser when not.
- Asked for by Ryan: On 2026-12-04 (spoken): "The link opens in the gymbro app." Confirmed on 2026-12-05 with a fallback, read back as: the link opens in the gymbro app when installed, and if the app is not installed it opens in the browser (web version or app store). His words: "Yeah, that sounds good".
- This ticket records Ryan's final answer to open question 5 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, Email me a sign-in link. Applies when the link in the email is tapped on a phone.
- Phone with gymbro installed: tapping the link opens the gymbro app, not the browser. The app finishes the sign-in and the person follows the "After any successful sign-in" line in GYM-97, or the first-login step for a new account (Q4).
- Phone without gymbro installed: tapping the link opens in the phone's browser. The link never ends on an error page or a blank page.
- Set up app links for iPhone (universal links) and Android (app links) on the gymbro web address, plus the Expo linking set-up in the app, and add the app's address and the web address to the allowed redirect list in Supabase Auth. Because the link is a normal web address, a phone without the app opens it in the browser with no extra step.
- The app handles the link in every state: closed, in the background, and already open on the Sign in screen.
- Data stored: nothing new. Service call: Supabase Auth exchanges the link's code for a session, inside the app when it is installed and on the web page when it is not.
- Share the link set-up with GYM-25.3 so there is one deep link set-up for the app.
- Ticket text to change: GYM-97 gains "on a phone the link opens the gymbro app, signed in, and opens in the browser when the app is not installed" drops "where it opens" from the open list, and GYM-97.1 names the app link set-up and the browser fallback. GYM-03.7 is widened from social redirects to include the email link.
- Open point: what the browser shows when the app is not installed. Ryan agreed to "web version or app store" and did not pick one. Suggested: the web version, signed in, with a link to get the app. The other reading sends the person to the app store page, and then the sign-in is not finished.
- Open point: the app is installed but the mail app opens links in its own built-in browser. Suggested: same as the fallback, the browser. Ryan has not been asked.
- Open point: the link is opened on a different device from the one that asked for it (asked on the phone, opened on a computer). Suggested: the computer opens the web version, signed in. The chosen sign-in flow must allow this, and skill:auth must confirm it does.
- Open point: tablets were not named. Suggested: same as the phone, open the app when installed, the browser when not.
- Answered on 2026-12-05, see the decision lines under Build. Was: do the confirmation link (Q2) and the forgot password link (Q10) also open in the app, with the same fallback? Ryan answered only for the sign-in link.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Per the GYM-100 rule, each function below is tested 10 times, and the screen the link lands on is checked 10 times at phone, tablet and desktop sizes.
- iPhone and Android with the app installed: tapping the link opens gymbro, signed in, on the right screen (ad then Home on Free, Home on Pro, first-login step for a new account).
- iPhone and Android without the app installed: tapping the link opens the phone's browser and shows a working page, never an error or a blank page. What that page is follows the open point above.
- Tested with the app closed, in the background, and open on the Sign in screen.
- Tested from the common mail apps: Apple Mail, Gmail and Outlook on iPhone, Gmail and Outlook on Android.
- Edge cases: a link older than 1 hour (Q6) shows a plain message with a way to ask again, in the app and in the browser. A link tapped twice. Someone else is already signed in on the phone. No signal when tapped. The link pressed and held then opened in the browser. The app removed after the link was asked for, then the link tapped. The app installed after the link was first opened in the browser. The link opened on a computer.
- A link made for a test build does not open the production app, and the other way round.
**Function review** (each is checked before release, per GYM-80)
- On a phone with gymbro installed, tapping the emailed sign-in link opens the app, signed in. With gymbro not installed, the link opens in the browser.
**Acceptance**
- [ ] On a phone the sign-in link opens the gymbro app if installed. If not installed, it opens in the browser.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-105.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-105.1 skill:qa: Follow-up validation: on an iPhone and an Android phone, tap the emailed sign-in link 10 times in each app state and from each mail app with gymbro installed and confirm it opens gymbro signed in, tap it 10 times on each phone with gymbro not installed and confirm it opens in the browser, test each edge case 10 times, and check the landing screen layout 10 times at phone, tablet and desktop sizes.
- [ ] GYM-105.2 Function review: go through each function review line above and record the result.
---

## GYM-106 Sign-in link works for 1 hour
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the confirm your email link and the reset password link also work for 1 hour.
- Asked for by Ryan: "The link works for 1 hour." (the notes of 2026-12-04, spoken 2026-12-04 or 2026-12-05; the file does not say which day for this line.)
- This ticket records Ryan's final answer to open question 6 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, the "Email me a sign-in link" button (GYM-97).
- Set the emailed link lifetime in Supabase Auth to 3,600 seconds (1 hour) in the project settings and in the repo's Supabase config, so test and production match.
- The link can be used once. Opening it within 1 hour signs the person in. After 1 hour it does not sign anyone in.
- An expired or already used link opens the Sign in screen with a short plain message and the email box ready, so the person can ask for a new link.
- Data: no new table. Supabase Auth keeps the link token and its send time in its own auth tables. Nothing is added to the app's tables.
- The email text says the link works for 1 hour.
- Ticket text to change: in GYM-97 add "The link works for 1 hour and can be used once." In take "the sign-in link's expiry" out of the list of open points. GYM-03 can point to GYM-97 for the time limit.
- Open point: the exact words shown when an expired link is opened. Ryan has not chosen them. A suggestion to read to him: "This link has expired. Ask for a new one."
- Answered on 2026-12-05, see the decision lines under Build. Was: whether the "Forgot password?" link (Q10) and the confirm your email link (Q2) also last 1 hour. Ryan's answer covers the sign-in link only.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times: a link opened inside 1 hour signs in (try at 1 minute, 30 minutes and 59 minutes); a link opened after 1 hour does not sign in and shows the expired message (try at 61 minutes and the next day).
- Edge cases: a link used twice (second use fails); two links asked for, older one opened after the newer one; a link opened on a different device from the one that asked; a link for an email with no account yet (Q4: the account is made when the link is opened, and only inside the hour); phone clock set wrong (the server time decides, not the phone).
- Formatting 10 times at phone, tablet and desktop: the "link sent" message and the expired message fit, wrap cleanly and do not cover the buttons.
- Testers may shorten the lifetime in a test project to check expiry quickly, but one full run uses the real 1 hour setting.
**Function review** (each is checked before release, per GYM-80)
- A sign-in link signs in within 1 hour of being sent, and never after; an expired link shows a plain message and lets the person ask again.
**Acceptance**
- [ ] The sign-in link we email works for one hour, then it stops working and the person asks for a new one.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-106.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-106.1 skill:qa: Follow-up validation: on phone, tablet and web, open a sign-in link inside 1 hour 10 times and after 1 hour 10 times, and confirm the setting reads 3,600 seconds in production.
- [ ] GYM-106.2 Function review: go through each function review line above and record the result.
---

## GYM-107 Another sign-in link can be sent after 20 seconds
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the same 20 second wait applies to the confirm your email link and the reset password link.
- Asked for by Ryan: "Maybe do 20 seconds." (the read back notes of 2026-12-05, read back on 2026-12-05.) This changes his earlier answer of 60 seconds recorded on 2026-12-04.
- This ticket records Ryan's final answer to open question 7 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, the "Email me a sign-in link" button (GYM-97).
- After a link is sent, the button cannot send again for 20 seconds. The "link sent" message stays on screen. After 20 seconds the button works again and sends a fresh link.
- The 20 second wait is enforced on the server too (Supabase Auth setting: minimum time between emails to the same address, set to 20 seconds), so a second device or a reloaded page cannot skip it. If the server refuses, the app shows a short plain message and the person stays on the screen.
- Check first, before the wait is built: confirm the sign-in service (Supabase Auth and its email sending setting) allows a 20 second gap between emails to one address. Record the setting name and its value in the ticket. If the service cannot go as low as 20 seconds, stop and tell Ryan the lowest gap it allows. Do not pick another number for him.
- The outgoing email service must allow the volume: set up the app's own email sender so the hourly email limit of the built-in Supabase sender does not block a second link.
- Data: no new table. Supabase Auth keeps the last send time for the address.
- Ticket text to change: in GYM-97 add "The person can ask for another link after 20 seconds." Add a matching line to the GYM-97 function review after.
- Open point: whether the button shows a countdown ("Send again in 15 seconds") or is only greyed out during the wait. Ryan has not said.
- Open point: when a second link is sent, does the first link stop working at once? Ryan has not said. The first link otherwise still follows the 1 hour rule from Q6.
- Answered on 2026-12-05, see the decision lines under Build. Was: whether the same 20 second wait applies to the "Forgot password?" email (Q10). Ryan's answer covers the sign-in link only.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times: pressing the button again at 5, 10 and 19 seconds sends nothing and no second email arrives; pressing at 21 seconds sends a second email; the second link signs in.
- Service check: the Supabase email sending setting reads 20 seconds in the test project and in production, and a second email to the same address at 21 seconds is accepted by the server, not refused.
- Edge cases: reload the page or restart the app during the wait and try again; ask from a second device for the same email during the wait; change the email box to a different address during the wait (the wait is per address, so the new address is sent at once, confirm with Ryan if this reading is wrong); no connection when pressing; a different capital letter spelling of the same email counts as the same address; ask again every 21 seconds many times in a row and confirm the hourly email limit does not block a link without a message.
- Formatting 10 times at phone, tablet and desktop: the button in its waiting state and the message beside it fit and are readable.
**Function review** (each is checked before release, per GYM-80)
- A second sign-in link cannot be sent inside 20 seconds and can be sent after 20 seconds, on the app and on the server.
**Acceptance**
- [ ] After asking for a sign-in link, the person can ask for another one once 20 seconds have passed.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-107.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-107.1 skill:qa: Follow-up validation: on phone, tablet and web, ask for a second link before and after 20 seconds 10 times each, count the emails that arrive, and confirm the sign-in service setting allows the 20 second gap.
- [ ] GYM-107.2 Function review: go through each function review line above and record the result.
---

## GYM-108 One message when the email or password is wrong
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): after 5 wrong tries in a row: a 1 minute wait, growing up to 15 minutes, never a full lock (see GYM-103). Create account keeps saying an email already has an account; Ryan kept both screens as they are.
- Asked for by Ryan: "One message for a wrong email or a wrong password." (the notes of 2026-12-04, spoken 2026-12-04 or 2026-12-05; the file does not say which day for this line.) The option read to him was: One message for both: "Email or password is not right."
- This ticket records Ryan's final answer to open question 8 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, the Sign in button with the Email and Password boxes (GYM-97).
- When the email has no account, or the password does not match, the screen shows the same message: "Email or password is not right." The person stays on Sign in. The email stays in its box and the password box is cleared.
- The app never shows a different message, a different delay or a different screen for "no such email" and "wrong password", so a stranger cannot learn which emails have accounts. The server reply for both cases is treated as one case in the app.
- The message clears when the person types again or signs in.
- Data: nothing stored by the app. Supabase Auth handles the check.
- Ticket text to change: in GYM-97 add after: 'A wrong email or a wrong password shows one message, "Email or password is not right.", and the user stays on Sign in.' In take "the wording of failure messages" out of the open list for this case. Add a function review line.
- Open point: confirm the exact words "Email or password is not right." with Ryan, since the notes of 2026-12-04 records only "one message".
- Answered on 2026-12-05, see the decision lines under Build. Was: Q3 says Create account with an email that already has an account shows an "already has an account" message. That tells a stranger the email is registered, which is the thing this one message hides. Both answers stand as given; raise it with Ryan so he knows.
- Answered on 2026-12-05, see the decision lines under Build. Was: what happens after many wrong tries in a row (a wait or a lock). Ryan has not been asked.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times: right email with wrong password; an email with no account and any password; both wrong. All three show exactly the same message and layout. A right email and password signs in and no message shows.
- Edge cases: an account made only with Apple, Google or Facebook (no password) shows the same one message; email typed with capital letters or a space at the end; a very long password; an email not yet confirmed (Q2) must not show a message that gives the account away, check its wording with the Q2 ticket; pressing Enter on desktop gives the same result as the button (GYM-97).
- Formatting 10 times at phone, tablet and desktop: the message sits near the boxes, wraps cleanly, is readable in the app's colours and is read out by a screen reader.
**Function review** (each is checked before release, per GYM-80)
- A wrong email and a wrong password give one identical message, and nothing on screen shows which one was wrong.
**Acceptance**
- [ ] A wrong email or a wrong password shows the same single message: "Email or password is not right."
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-108.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-108.1 skill:qa: Follow-up validation: on phone, tablet and web, try a wrong email and a wrong password 10 times each and confirm the message is identical every time.
- [ ] GYM-108.2 Function review: go through each function review line above and record the result.
---

## GYM-109 Sign-in problems: short plain messages, and no message when the person backs out
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Asked for by Ryan: "No message when the person backs out of Apple, Google or Facebook sign in (other problems show a short plain message)." (the notes of 2026-12-04, spoken 2026-12-04 or 2026-12-05; the file does not say which day for this line.)
- This ticket records Ryan's final answer to open question 9 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in, all three Continue with buttons, both boxes, and the Sign in, Create account and Email me a sign-in link buttons (GYM-97).
- Backing out: when the person closes or cancels the Apple, Google or Facebook window, the app returns to Sign in as it was, with no message and no error colour. The app treats the cancel reply from each provider as "not an error".
- Empty box: pressing Sign in, Create account or Email me a sign-in link with a needed box empty shows a short plain message by that box, and nothing is sent to the server.
- Badly formed email: a short plain message by the Email box, and nothing is sent.
- No connection: a short plain message on the Sign in screen. What was typed is kept so the person can try again.
- An Apple, Google or Facebook sign-in that fails for a real reason (the provider is down, or it refuses) is one of the "other problems" and shows a short plain message.
- In every case the person stays on Sign in. Data: nothing stored.
- Ticket text to change: add these lines to GYM-97 after, add a function review line for each case, and take "the wording of failure messages" out of the open list once the words below are agreed.
- Open point: the exact words of each message. Ryan chose "a short plain message" and no wording was read to him. Suggestions to read to him: "Type your email." "Type your password." "That email does not look right." "No connection. Try again." "Sign in did not work. Try again."
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times: cancel Apple, cancel Google, cancel Facebook, on iPhone, Android and web, and confirm no message shows and the screen is unchanged; empty Email; empty Password; both empty; badly formed emails (no @, no dot, spaces, two @ signs); no connection for each of the six buttons.
- Edge cases: closing the provider window with the system back button or by swiping it away; the provider window timing out; denying the email permission inside Facebook (a refusal, so a message, not a cancel; confirm this reading holds on each platform); connection lost halfway through; a message from an earlier try is gone after the person backs out of a provider.
- Formatting 10 times at phone, tablet and desktop: each message fits beside its box, does not push the buttons off screen with the keyboard open, and is read out by a screen reader.
**Function review** (each is checked before release, per GYM-80)
- Backing out of Apple, Google or Facebook shows nothing; an empty box, a bad email, no connection and a failed provider sign-in each show a short plain message and keep the person on Sign in.
**Acceptance**
- [ ] Backing out of Apple, Google or Facebook sign-in shows no message. Every other sign-in problem shows a short plain message.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-109.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-109.1 skill:qa: Follow-up validation: on phone, tablet and web, back out of Apple, Google and Facebook 10 times each with no message shown, and trigger each other problem 10 times with its message shown.
- [ ] GYM-109.2 Function review: go through each function review line above and record the result.
---

## GYM-110 Add a "Forgot password?" link to Sign in
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the reset password link follows the sign-in link rules: 1 hour, opens in the app when installed, 20 second wait.
- Decided by Ryan on 2026-12-05 (open points walk): an account with no password (made with Apple, Google, Facebook or the emailed link) can set one through Forgot password. Its other ways to sign in keep working.
- Decided by Ryan on 2026-12-05 (open points walk): after saving the new password the person is signed in at once on that device, and every other device signed in to the account is signed out.
- Changed by Ryan on the mockup walk of 2026-12-05: pressing "Forgot password?" must check the Email box first. His words: "if I don't put an email and press forgot password, it should say you need to enter an email, or if I enter in an incorrect formatted email, it should say you need to enter the correct email." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Empty Email box: show "Enter your email first." and put the cursor in the Email box. No email is sent.
- Email in the wrong format (for example no @ sign): show "Enter a correct email address." No email is sent.
- Email in a correct format: show "Check your email for a link to set a new password." The message is the same whether or not the address has an account.
- Testing added: each of the three cases 10 times at phone, tablet and desktop, and the three messages checked 10 times per size so no text is cut off or overlaps the link.
- Mockup: done and shown to Ryan on 2026-12-05.
- Asked for by Ryan: "Add a Forgot password link." (the notes of 2026-12-04.) Confirmed on the read back of 2026-12-05 (the read back notes of 2026-12-05): add the Forgot password link; the new password follows the Q1 rule; add it to the mockup and the wire diagram.
- This ticket records Ryan's final answer to open question 10 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 1 Sign in: a new "Forgot password?" link near the Password box, on phone, tablet and desktop.
- Mockup: add the link to the Sign in screen at all three sizes. Ryan asked for this change, which GYM-100 requires for any mockup change.
- Wire diagram (GYM-100.4, first draft published 2026-12-05): add the link to the Sign in screen, with where it leads (the "email sent" message, then the "Set a new password" screen from the emailed link) and this ticket's number.
- Pressing it uses the address in the Email box (or asks for one if the box is empty) and calls the Supabase Auth password reset email. The screen then shows a short plain message saying an email was sent if that address has an account. The message is the same whether or not the address has an account, to match Q8.
- The email holds a link. Opening it shows a "Set a new password" screen with a new password box and a Save button. The new password must pass the same rule as Q1: 12 or more characters with a letter (capital or small), a number and a symbol. The check uses the same code as Create account, so the two can never differ.
- After Save the old password no longer works and the new one does.
- Data: no new table. Supabase Auth stores the reset token and the new password hash.
- Ticket text to change: in GYM-97 add a build line for the "Forgot password?" link and the "Set a new password" screen, add function review lines, add the control to task GYM-97.3, and take "forgotten password" out of the open list and.
- Answered on 2026-12-05, see the decision lines under Build. Was: where the reset link opens on a phone. Q5 says the sign-in link opens in the gymbro app when it is installed, and in the browser when it is not; confirm the same for this link.
- Answered on 2026-12-05, see the decision lines under Build. Was: how long the reset link works. Q6 (1 hour) covers the sign-in link only.
- Answered on 2026-12-05, see the decision lines under Build. Was: after saving the new password, is the person signed in at once, or sent back to Sign in to type it? And are other devices signed out?
- Open point: exact placement and wording on the screen. Ryan has not chosen them; the mockup change above is where he sees and approves them.
- Answered on 2026-12-05, see the decision lines under Build. Was: an account made only with Apple, Google or Facebook has no password. Does the reset link let that person set one, or does the email tell them to use that button?
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times: the link shows on Sign in; pressing it with a known email sends the email; the emailed link opens the "Set a new password" screen; a good new password saves; the old password then fails with the Q8 message; the new password signs in.
- Password rule 10 times: every password that Create account refuses is refused here with a message, and every one it accepts is accepted here. Try 11 characters, exactly 12 characters, no letter, no number, no symbol, only capital letters with a number and a symbol, and only small letters with a number and a symbol.
- Mockup and wire diagram: the link is on the Sign in mockup at phone, tablet and desktop, and on the wire diagram with its ticket number, and it leads where this ticket says.
- Edge cases: an email with no account (same on-screen message, no email sent); empty or badly formed email (Q9 messages); an expired link; a link used twice; two reset emails asked for, older one opened; the reset link opened on a different device; no connection on Save; an account that has not confirmed its email (Q2).
- Formatting 10 times at phone, tablet and desktop: the link on Sign in, the "email sent" message and the "Set a new password" screen all fit, with the keyboard open on a phone.
**Function review** (each is checked before release, per GYM-80)
- "Forgot password?" on Sign in emails a link, the link lets the person set a new password that meets the Q1 password rule, the new password signs in while the old one does not, and the link is on the mockup and the wire diagram.
**Acceptance**
- [ ] We add a "Forgot password?" link on Sign in. The new password follows the password rule. It goes on the mockup and wire diagram.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-110.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-110.1 skill:qa: Follow-up validation: on phone, tablet and web, run the whole forgotten password path 10 times, from the link on Sign in to signing in with the new password, confirm the Q1 rule is applied, and confirm the link is on the mockup and the wire diagram.
- [ ] GYM-110.2 Function review: go through each function review line above and record the result.
---

## GYM-111 New Free user: profile name, then Home, no ad on the very first sign-in
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a brand new person's whole first day is ad free: no video ad and no banner ads, even if they sign in again later that day. Both start the next day. After that it is one video ad per day (GYM-74).
- Asked for by Ryan: On 2026-12-04, by voice while driving, and confirmed on 2026-12-05 at the read back with pictures: a brand new Free user picks a profile name, then goes to Home, with no ad on the very first sign-in.
- This ticket records Ryan's final answer to open question 11 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screens: 1 Sign in, the first-login step (profile name), 2 Free plan ad, 3 Home.
- After Create account, or a first sign-in with Apple, Google, Facebook or the emailed link, the app shows the first-login step (GYM-97), then opens Home. The ad screen is not shown on that sign-in.
- Data: the server already records per account and day that the video ad was shown (GYM-74.1). When the first-login step is finished, the server writes that record for today for the new account, so the same rule that hides a second ad in one day also hides this one. No new table is needed. The profile row keeps the time the first-login step was finished, so it shows once only.
- The check runs on the server, in the same call that tells the app whether to show today's ad, so a second device follows the same answer.
- Text to change in GYM-97: take "whether the first-login step comes before or after the ad" out of the open questions, add a line "A brand new user: first-login step, then Home, no ad on the very first sign-in", and change to say the rule is for a returning user.
- Text to change in GYM-74: get the words "except a brand new account on its very first sign-in, which goes from the profile name step to Home".
- Answered on 2026-12-05, see the decision lines under Build. Was: does "no ad on the very first sign-in" cover the whole first day (the ad starts on day two), or only that one sign-in (a second sign-in the same day would show the ad)? The build line above assumes the whole first day. The read back on 2026-12-05 did not cover this.
- Answered on 2026-12-05, see the decision lines under Build. Was: do the banner ads on Home show on that first visit? Ryan's answer speaks only of the ad after sign-in.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function is tested 10 times, and the layout of each screen is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule).
- New account by email and password: profile name step, then Home, no ad screen. Repeat with Apple, Google, Facebook and the emailed sign-in link.
- The same account the next day: the ad shows once, then Home.
- A returning Free user who has not seen today's ad still sees it. A Pro user never sees it.
- Edge cases: the app is closed in the middle of the profile name step and opened again (the step shows again, still no ad); the new user signs in on a second device the same day; a sign-up just before midnight in the user's time zone, then an open just after; a new account made with an email that links to an old account (it is a returning user and sees the ad); the two test-only sign-in buttons still skip the ad.
- Layout: the first-login step has no mockup board yet, so its layout is checked against the design made for GYM-98.18.
**Function review** (each is checked before release, per GYM-80)
- A brand new Free account never sees the ad screen on its very first sign-in, by any sign-in method, on any device.
**Acceptance**
- [ ] A brand new Free user picks a profile name, then goes straight to Home, with no ad on the very first sign-in.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-111.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-111.1 skill:qa: Follow-up validation: on phone, tablet and web, make a new Free account by each sign-in method 10 times and confirm the order is profile name then Home with no ad, and that the ad shows from the next day.
- [ ] GYM-111.2 Function review: go through each function review line above and record the result.
---

## GYM-112 Go Pro from the ad, then leave without paying: Home, and today's ad counts as shown
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2 Free plan ad
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving, and confirmed on 2026-12-05 at the read back with pictures: if a Free user taps Go Pro on the ad and leaves without paying, they go to Home and today's ad counts as shown.
- This ticket records Ryan's final answer to open question 12 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screens: 2 Free plan ad ("Go Pro, no ads" button), 2a Go Pro ("Stay on Free" and the Home back button), 3 Home.
- Tapping "Go Pro, no ads" on the ad stops the countdown and opens the Go Pro page. The countdown does not run on behind the page.
- Leaving with Stay on Free or Back opens Home. The app does not go back to the ad, and the ad does not show again that day, on this device or another.
- Data: the server writes the per account and day "ad shown" record (GYM-74.1) through the same service call the ad screen uses when the countdown reaches 0. No new table.
- If the user pays, the account is Pro and the ad rules no longer apply (GYM-75).
- Text to change in GYM-74: add after "Tapping Go Pro on the ad and leaving without paying counts as today's ad shown." Text to change in GYM-82: add the same words to. The GYM-98 screen file for 2 Free plan ad moves this point from QUESTIONS to a build line.
- Open point: when is the record written, at the tap on "Go Pro, no ads" or when the user leaves the Go Pro page? It matters if the app is closed while the Go Pro page is open. Writing it at the tap is simpler and never shows the ad twice. The read back on 2026-12-05 did not cover this.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function is tested 10 times, and the layout of the ad screen and Home is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule).
- Tap Go Pro at 11 seconds left, at 6 and at 1, then Stay on Free: Home opens, no ad again that day. The same with Back.
- Sign out and in again the same day, and sign in on a second device: no ad. The next day the ad shows once.
- Edge cases: the app is closed while the Go Pro page is open, then opened again; a purchase is started, cancelled, then Stay on Free; a purchase fails, then Back; no connection at the moment of leaving (the record is sent when the connection returns and the ad is not shown twice); the countdown is not still running and does not open Home on top of the Go Pro page.
- A returning Free user who does not tap Go Pro still sees the full countdown and then Home.
**Function review** (each is checked before release, per GYM-80)
- After Go Pro is opened from the ad and left without paying, Home opens and today's ad is recorded as shown.
**Acceptance**
- [ ] If a Free user taps Go Pro on the ad and leaves without paying, Home opens and today's ad counts as shown.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-112.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-112.1 skill:qa: Follow-up validation: on phone, tablet and web, open Go Pro from the ad and leave without paying 10 times by each exit, and confirm Home opens and the ad does not return that day on any device.
- [ ] GYM-112.2 Function review: go through each function review line above and record the result.
---

## GYM-113 Go Pro page: Stay on Free and Back open Home, and the ad does not return that day
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving, and confirmed on 2026-12-05 at the read back with pictures: leaving Go Pro without paying opens Home, and today's ad counts as shown. One answer covers Q12 and Q13.
- This ticket records Ryan's final answer to open question 13 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- This is the Go Pro page half of the Q12 ticket. It is best merged into that ticket so the rule is written once.
- Screen 2a Go Pro: "Stay on Free" and the Home back button open 3 Home whichever way the user came in (the ad, a locked card, a Remove ads link, the menu).
- When the user came from the ad, the app never returns to the ad screen, and the countdown does not start again.
- Data and service call: the same "ad shown" record for the account and day as in the Q12 ticket (GYM-74.1). The Go Pro page adds no data of its own.
- When the user came from a locked card, a Remove ads link or the menu, leaving does not change the ad record.
- Text to change in GYM-75: "Stay on Free" and Back leave without buying and open Home; when the page was opened from the ad, today's ad counts as shown. The GYM-98 screen file for 2a Go Pro moves this point from QUESTIONS to a build line.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function is tested 10 times, and the layout of the Go Pro page is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule).
- From the ad: Stay on Free opens Home; the Home back button opens Home; neither returns to the ad; no ad again that day.
- From a locked card, a Remove ads link and the menu: both buttons open Home, and a Free user who has not yet seen today's ad still gets it by the normal rule.
- Edge cases: the phone's own back button or back swipe, and the browser back button on the web, do the same as the Home back button and never land on a running countdown; a cancelled or failed purchase followed by Stay on Free.
**Function review** (each is checked before release, per GYM-80)
- Every way out of the Go Pro page without paying opens Home, and from the ad it never brings the ad back that day.
**Acceptance**
- [ ] Back or Stay on Free on the Go Pro page opens Home, and today's ad counts as shown.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-113.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-113.1 skill:qa: Follow-up validation: on phone, tablet and web, leave the Go Pro page 10 times by each exit from each way in, and confirm Home opens and the ad rule holds.
- [ ] GYM-113.2 Function review: go through each function review line above and record the result.
---

## GYM-114 Restore purchases link on the Go Pro page
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Decided 2026-12-07: Restore purchases shows on the web too (kept).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "Restore purchases link on the Go Pro page."
- This ticket records Ryan's final answer to open question 14 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 2a Go Pro, all three sizes: add a small text link "Restore purchases" under the "Go Pro with this plan" button. The spot under the button is the option Ryan was read; it is not on the mockup yet, so the design is added (GYM-98.18).
- Tapping it asks the App Store or Google Play for a Pro plan this person already paid for. The answer is checked on the server (GYM-42.3), not trusted from the device.
- If a paid plan is found: the account's plan row (the plan and entitlement tables in GYM-42.2 and GYM-94.2: plan, source store, renewal date) is updated, Pro turns on at once, ads stop, locked cards open, and a short message says Pro was restored.
- If none is found: the account stays on Free and a clear message says no purchase was found. Nothing is charged.
- While it is working the link shows a busy state and cannot be pressed twice.
- Ticket text to change: in docs/tickets/GYM-98/02a-go-pro.md, replace "Where the control sits is under QUESTIONS" with "It is a small link on the Go Pro page under Go Pro with this plan (Ryan, question 14)". Add one line to GYM-75 Build saying the same. Remove question 14 from the open questions list.
- Open point: Ryan did not say whether the link also shows on the web. The web has no store to restore from, and Pro already follows the account there (GYM-42). Hide it on the web or show it?
- Open point: Ryan did not say whether an account that is already Pro still sees the link (see Q16, which removes the buy button for Pro).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: the link is under the button at all three sizes and does not wrap badly or overlap; restore for a person who paid on iPhone turns Pro on with no second charge; the same on Android; restore for a person who never paid leaves Free with a clear message; restore with no connection shows a clear message and can be tried again; double tap starts only one restore; restore of a plan that has already run out leaves Free; restore when signed in to a different gymbro account than the one that bought (say what happens and that no two accounts end up Pro from one purchase); after a restore that works, ads are gone and locked cards open without signing in again.
**Function review** (each is checked before release, per GYM-80)
- Restore purchases sits under "Go Pro with this plan", turns Pro on only for a person who already paid, never charges, and shows a clear message when nothing is found.
**Acceptance**
- [ ] Restore purchases is a small link on the Go Pro page, under the Go Pro with this plan button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-114.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-114.1 skill:qa: Follow-up validation: on phone, tablet and web, press Restore purchases 10 times in each case (paid on iPhone, paid on Android, never paid, expired, offline) and confirm the result and the layout each time.
- [ ] GYM-114.2 Function review: go through each function review line above and record the result.
---

## GYM-115 Manage subscription button in the settings part of Profile
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "Manage subscription (cancel) button in the settings part of Profile."
- This ticket records Ryan's final answer to open question 15 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, all three sizes: add a "Manage subscription" button in the settings part of the page. Not on the mockup, so the design is added (GYM-98.18).
- Tapping it opens the place where cancelling really happens, picked from where the plan was bought (the "where it was bought" field in GYM-75.1 and GYM-42.2): the App Store subscriptions page, the Google Play subscriptions page, or the web billing page.
- A plan bought in one store and opened on another device (for example bought on iPhone, opened on the web): the button shows a short note saying where it was bought and how to cancel there, since that store's page cannot be opened from here.
- gymbro does not cancel anything itself. When the user comes back, the app asks the server for the plan again and shows the new state (see Q17 for the ending notice).
- The line "Cancel anytime. Paid through the App Store, Google Play or the web." on the Go Pro page stays plain text, as the mockup shows.
- Ticket text to change: add a Manage subscription line and function review to docs/tickets/GYM-98/09-profile.md and to GYM-66; in 02a-go-pro.md and function review, replace "under QUESTIONS" and "by the route Ryan picks" with "the Manage subscription button in Profile (Ryan, question 15)". Remove question 15 from the open questions list.
- Open point: the Profile mockup has no part named Settings. Which spot on Profile holds the button (for example next to Sign out, or a new Subscription part)?
- Open point: what does a Free user see there: no button, or a Go Pro line in its place?
- Open point: Ryan said the button goes in Profile. He did not say whether the Go Pro page a Pro user sees (Q16) also links to it.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: the button shows for a Pro monthly and a Pro yearly account at all three sizes; bought on iPhone and tapped on iPhone opens the App Store subscriptions page; bought on Android and tapped on Android opens the Google Play page; bought on the web and tapped on the web opens the billing page; bought in one place and tapped in another shows the note and opens nothing wrong; cancel in the store, come back, and the app shows the plan as ending without a new sign-in; come back without cancelling and nothing changes; no connection shows a clear message; the Free account case matches what Ryan picks; no data is lost after cancelling (GYM-94).
**Function review** (each is checked before release, per GYM-80)
- Manage subscription is in the settings part of Profile, opens the right store or billing page for where the plan was bought, and the app shows the true plan state on return.
**Acceptance**
- [ ] A Pro user cancels with a Manage subscription button in the settings part of Profile, not on the Go Pro page.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-115.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-115.1 skill:qa: Follow-up validation: on phone, tablet and web, press Manage subscription 10 times for each place of purchase, cancel a test plan, and confirm the right page opens and the app shows the new state.
- [ ] GYM-115.2 Function review: go through each function review line above and record the result.
---

## GYM-116 Go Pro page for an account that is already Pro: plan and renewal date
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Decided 2026-12-07: the Pro view shows the plan and the Pro list, with no Free and Pro comparison (kept).
- Decided by Ryan on 2026-12-05 (open points walk): a Pro user's Go Pro page has a "Switch to Yearly" or "Switch to Monthly" button that opens the App Store, Google Play or web billing, where the change is made. The app never handles the money itself.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "A Pro user sees their plan and renewal date."
- This ticket records Ryan's final answer to open question 16 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 2a Go Pro, all three sizes: when the account is Pro, the page shows "You are on Pro", the plan (Monthly or Yearly) and the date it renews. The Yearly and Monthly choice, "Go Pro with this plan" and "Stay on Free" are not shown, so a second purchase cannot be made by mistake.
- The plan and date come from the account's plan row (GYM-75.1 and GYM-42.2: plan, renewal date, where it was bought), read from the server each time the page opens. No new field is needed for this answer.
- The date is shown in the user's own time zone and date style.
- If the plan has been cancelled and is running out, the page shows the end date and days left in place of the renewal date (Q17).
- Way in: the Pro line in the menu opens this page (Ryan's answer to question 90). Back to Home stays.
- Ticket text to change: add this as a Build line and an Acceptance line in GYM-75; in docs/tickets/GYM-98/02a-go-pro.md and function review, replace "under QUESTIONS" and "what Ryan picks" with this answer, and correct "none of the Free ones exist" to say the menu Pro line is the way in. Remove question 16 from the open questions list.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan did not say whether the Pro view lets a Monthly user switch to Yearly (or back). Until he does, no switch is built.
- Open point: does the Pro view keep the Free and Pro side by side list, or show only the plan and date?
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: a Pro monthly account sees Monthly and the right date; a Pro yearly account sees Yearly and the right date; no buy button, plan choice or Stay on Free shows for Pro; a Free account still sees the normal page; straight after a purchase the page (if reopened) shows the Pro view without a new sign-in; the date is right across time zones and on the renewal day itself; a plan bought on iPhone shows the same plan and date on Android and the web; a cancelled plan shows the end date, not a renewal date; a lapsed plan shows the Free page again; offline shows the last known plan or a clear message, never a buy button for a Pro user.
**Function review** (each is checked before release, per GYM-80)
- A Pro account on the Go Pro page sees its plan and renewal date read from the server, and is never offered a second purchase.
**Acceptance**
- [ ] A Pro user who opens the Go Pro page sees their plan, Monthly or Yearly, and the date it renews, with no buy button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-116.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-116.1 skill:qa: Follow-up validation: on phone, tablet and web, open the Go Pro page 10 times each as Free, Pro monthly, Pro yearly and cancelled Pro, and confirm the plan, the date and that no buy button shows for Pro.
- [ ] GYM-116.2 Function review: go through each function review line above and record the result.
---

## GYM-117 Cancelled Pro runs to the end of the paid period, with the end date and days left shown
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Decided 2026-12-08: keep Pro until the end of the paid period on cancel (the decision of 2026-12-05, kept); built into the RevenueCat billing and its tests (GYM-42.3, docs/changes/GYM-42.3-server2-billing.md).
- Decided by Ryan on 2026-12-05 (open points walk): the "Pro ends on ... days left" line shows on the Go Pro page Pro view, next to Manage subscription on Profile, and on a card on Home. The Home card is its own ticket, GYM-199, and shows only in the last 14 days. The Go Pro page and Profile show the line the whole time.
- Decided by Ryan on 2026-12-05 (open points walk): before a cancelled Pro ends, the app sends an email and a phone notification 30, 14 and 3 days before the end. This is its own ticket, GYM-200.
- Decided by Ryan on 2026-12-05 (open points walk): when a renewal payment fails, Pro turns off right away and comes back as soon as the payment goes through. Nothing is deleted. The app says why: "Your payment did not go through," with a button that opens the store. The builder must check the App Store and Google Play settings for failed payments so the store and the app agree.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "Pro stops at the end of the paid period, and the app tells the user when it is ending and how many days are left."
- This ticket records Ryan's final answer to open question 17 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- After a cancel in the App Store, Google Play or on the web, the account stays Pro until the end of the month or year already paid for. Every Pro feature stays open and ads stay off until then.
- Data: the plan row (GYM-42.2, GYM-75.1, GYM-94.2) needs two more things next to the renewal date: whether the plan will renew (yes or no) and the date and time Pro ends. A Rust service takes the store and web billing notices and keeps these up to date; the device is never trusted for them (GYM-42.3).
- While a plan is cancelled and not yet ended, the app shows a plain line such as "Pro ends on 14 January. 9 days left." It shows on the Go Pro page Pro view (Q16) and next to the Manage subscription button in Profile (Q15).
- Days left is counted in the user's time zone. On the last day it reads "Pro ends today".
- At the end time the server sets the account to Free: ads come back, the six Pro features show locked cards, the profile picture shows the default, the chosen username number stays, and no data is deleted (all as GYM-94 says).
- If the user turns renewal back on before the end, the notice goes away and the renewal date shows again.
- Ticket text to change: add "will renew" and "end date" to GYM-75.1 and GYM-42.2; add a Build line to GYM-94 next to "Going back to Free never deletes data"; in docs/tickets/GYM-98/02a-go-pro.md and function review, replace "at the time Ryan picks" with "at the end of the paid period, with the end date and days left shown (Ryan, question 17)". Remove question 17 from the open questions list.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan said the app tells the user, but not where. The two places above are a proposal. Should it also show on Home or in the menu Pro line?
- Answered on 2026-12-05, see the decision lines under Build. Was: does the notice show for the whole remaining period, or only in the last days (and how many)?
- Answered on 2026-12-05, see the decision lines under Build. Was: should the app also send a phone notification or an email before Pro ends? Ryan did not ask for one, so none is built.
- Answered on 2026-12-05, see the decision lines under Build. Was: a failed renewal payment (card declined) is a different case from a cancel. The stores give a grace time. What the app shows then is not decided.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: cancel a monthly test plan and confirm Pro still works the same minute, the next day and on the last day; the same for a yearly plan; the notice shows the right end date and the right days left at 30 days, 9 days, 1 day and 0 days ("ends today"); days left is right across a time zone change and at midnight; at the end time the account is Free on every signed-in device without a new sign-in; after the end, ads are back, locked cards show, the picture is the default, the number is kept and no workouts, stats, photos or leaderboard entries are lost; turning renewal back on removes the notice; a plan cancelled on iPhone shows the same notice on Android and the web; an account that never cancelled never sees the notice; offline shows the last known end date and does not cut Pro off early; the notice line fits on one or two lines at all three sizes.
**Function review** (each is checked before release, per GYM-80)
- Cancelled Pro keeps working to the end of the paid period, the app shows the true end date and days left, and the account turns Free at that time with nothing deleted.
**Acceptance**
- [ ] After cancelling, Pro runs to the end of the paid period, and the app shows the end date and how many days are left.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-117.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-117.1 skill:qa: Follow-up validation: on phone, tablet and web, cancel test monthly and yearly plans and check 10 times each that Pro lasts to the end date, the end date and days left are right, and the account turns Free on time with no data lost.
- [ ] GYM-117.2 Function review: go through each function review line above and record the result.
---

## GYM-118 Home: Start workout uses the exercises picked today, or the card's plan if nothing is picked
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): there is no suggested day plan on Home. Ryan: "I don't really like to say if it's legs or push or whatever type of a day ... the more I get into it, I don't really like that feature." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): with nothing picked today, the Home card reads "Build today's workout" and "Pick your muscle groups below to build today's workout." There is no Start workout button until exercises are picked. Once picked, the card reads, for example, "Your workout today" and "Legs. 6 exercises." with Start workout. Where this ticket says Start workout starts the card's plan when nothing is picked, this line wins: with nothing picked there is no Start workout.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the desktop Home "This week" strip (a Push, Pull, Legs day for each weekday) is removed (Claude's follow-on change, told to Ryan, no objection).
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): mockup: done and confirmed on 2026-12-05 (pass 2).
- Decided by Ryan on 2026-12-05 (open points walk): once exercises are picked for today, the Home card shows the picks, for example "Your workout today: Legs. 6 exercises.", so the words match what Start workout does. With nothing picked it shows the suggested plan as now. This needs a mockup change (second pass).
- Asked for by Ryan: On 2026-12-04, by voice while driving: Start workout on Home begins with the exercises he picked, and the plan on the card if he picked none. On 2026-12-05, at the read back with pictures, he confirmed and sharpened it: Start workout begins with the exercises already picked today when the user came back to Home; with nothing picked it starts the plan on the card.
- This ticket records Ryan's final answer to open question 18 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 3 Home, the Start workout button on the top card (shown when no workout is in progress).
- On tap, the app asks the server for today's picks (the picks and their sets, reps and weight that GYM-83 saves to the account). The usual case is a user who picked in Pick exercises and then came back to Home. If there is at least one pick for today, the workout starts with those exercises, in the order they were picked, with their saved numbers.
- Only today's picks count. Picks start fresh the next day (GYM-83, GYM-44), so picks from an earlier day are never used.
- If nothing is picked today, the workout starts with the plan on the card: today's suggested workout from the goal and style (GYM-09, GYM-38).
- Either way the app starts a workout in progress and opens 5 Workout on the first exercise with every set unchecked (GYM-92, GYM-88).
- With muscle group tiles selected on Home, the app asks one question before it starts (the Q19 ticket). "Start now" there follows this rule. With no tiles selected, the workout just starts.
- Data: no new table. The workout in progress row (GYM-92.3) is made from today's picks or from the card's plan. The choice is made on the server so two devices agree.
- Text to change: GYM-81, take "Start workout on Home" out of the list of things that open Pick exercises. GYM-92, add which exercises the workout starts with. The GYM-98 screen file for 3 Home moves this point from QUESTIONS to a build line.
- Answered on 2026-12-05, see the decision lines under Build. Was: when picks exist for today, the card still reads "Today is push day" with its own exercise count, but Start workout begins the picked exercises. Should the card show the picked workout then? Ryan said Home stays as the mockup shows it, so this is not changed without asking.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function is tested 10 times, and the layout of Home and the Workout screen is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule).
- Nothing picked today, no tiles selected: Start workout opens the Workout screen with the card's plan, the same exercises and count the card names.
- Picks made in Pick exercises, then back to Home, then Start workout: the Workout screen has exactly those exercises, in order, with the sets, reps and weight set there, all unchecked.
- Picks made yesterday and nothing picked today: the card's plan starts, and none of yesterday's picks are in the workout.
- Edge cases: one pick only; a pick made and then removed, so none are left (card plan is used); picks made today on a second device; picks made offline and not yet synced; a saved workout loaded into today's picks; picks made just before midnight in the user's time zone and Start workout pressed just after; a new user with no goal chosen (the balanced default plan); Start workout tapped twice quickly starts one workout only.
- After Start workout, Home shows "Workout in progress" with Resume workout and Stop workout.
**Function review** (each is checked before release, per GYM-80)
- Start workout on Home starts the exercises picked today when there are any, and starts the card's plan when there are none.
**Acceptance**
- [ ] Start workout on Home starts the exercises already picked today, or the plan on the card if nothing is picked.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-118.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-118.1 skill:qa: Follow-up validation: on phone, tablet and web, press Start workout on Home 10 times with picks made today and 10 times with nothing picked, and confirm the Workout screen holds today's picked exercises or the card's plan.
- [ ] GYM-118.2 Function review: go through each function review line above and record the result.
---

## GYM-119 Home: Start workout asks first when muscle group tiles are selected
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the question is only asked when a selected group has no exercises picked today. If every selected group already has picks, Start workout just starts.
- Decided by Ryan on 2026-12-05 (open points walk): when the only tiles selected are Cardio or Stretching (Coming soon), the question is skipped, the plan on the card starts, and a short line says Cardio and Stretching are coming soon.
- Decided by Ryan on 2026-12-05 (open points walk): after Stop workout the groups stay selected, and Start workout asks only if a selected group has no picks today (follows from the rule above; told to Ryan, no objection).
- Changed by Ryan on the mockup walk of 2026-12-05: the question has a third button, Cancel. His words: "Let's put a cancel button now. If I don't need it, we can remove it." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- The question card has the heading "Add exercises first?" and three buttons: Add exercises, Start now and Cancel.
- Cancel: closes the question and shows the Start workout button again. No workout is started, nothing opens, and the selected tiles stay selected.
- Testing added: Cancel 10 times at phone, tablet and desktop, with one tile and with several tiles selected; confirm no workout starts and the tiles stay selected.
- Mockup: done and shown to Ryan on 2026-12-05.
- Asked for by Ryan: On 2026-12-05, at the read back with pictures, he changed his 2026-12-04 answer. When tiles are selected and the user taps Start workout, the app asks first, for example "You selected Legs. Add exercises for it before you start?", with Add exercises and Start now. With no tiles selected it just starts. His words: "you should be able to add something to that workout" and "Maybe it needs to be notified to the person."
- This ticket records Ryan's final answer to open question 19 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 3 Home, the Start workout button on the top card, shown when no workout is in progress.
- No tiles selected: Start workout starts the workout at once, by the Q18 rule (the exercises already picked today, or the plan on the card if nothing is picked), and opens the Workout screen (screen 5) on the first exercise. No question is asked.
- One or more tiles selected: the app shows a question before anything starts. It names the selected groups, for example "You selected Legs. Add exercises for it before you start?", and has two buttons: Add exercises and Start now.
- Add exercises: opens Pick exercises (step 4) with exactly the selected groups selected, the same as Next does (GYM-86). Exercises already picked today, with their sets, reps and weight, are kept, and the new picks are added to them. Nothing is lost. No workout is started by this button; the user starts from Pick exercises in the usual way.
- Start now: starts the workout with what the user has, by the Q18 rule, and opens the Workout screen on the first exercise. The selected tiles add nothing to it.
- "Next: pick your exercises" is unchanged (GYM-86).
- Data: nothing new is stored. The tile selection is screen state only. The picks are saved as GYM-83 says and the workout in progress row is written as GYM-92 says.
- Ticket text to change: GYM-81, take "Start workout on Home" out of the list; GYM-86, add a line "Start workout with tiles selected asks first, with Add exercises and Start now"; GYM-92, add the question; docs/tickets/GYM-98/03-home.md, replace "never opens Pick exercises" with this rule; reword the GYM-99 clean-up item for GYM-81.
- Open point: the wording of the question when two or more groups are selected. Ryan gave the one group example only. The build line assumes the groups are listed by name ("You selected Legs and Glutes. Add exercises for them before you start?").
- Answered on 2026-12-05, see the decision lines under Build. Was: is the question still asked when today's picks already hold exercises for every selected group? Ryan has not said. The build line asks it whenever a tile is selected.
- Open point: what closing the question without choosing does (a tap outside it, or the phone's back button). The safe reading is that nothing starts and the user stays on Home with the tiles still selected.
- Answered on 2026-12-05, see the decision lines under Build. Was: after Stop workout the groups stay selected on Home (GYM-92). Should Start workout ask the question then too? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: when the only tiles selected are Cardio or Stretching, Add exercises opens a list that says Coming soon (Q24), so nothing can be added. Ryan has not said whether the question is skipped for those two.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times, per GYM-100: with no tiles selected press Start workout; no question shows and the Q18 workout starts.
- Select one tile and press Start workout 10 times: the question shows, names that group, and has Add exercises and Start now. Nothing has started while it is on screen.
- Select several tiles, and all nine, and press Start workout 10 times each: the question names the selected groups and is not cut off.
- Add exercises 10 times: Pick exercises opens with exactly the selected groups; exercises picked earlier today are still there with their sets, reps and weight; new picks are added to them; no workout in progress exists yet.
- Start now 10 times with picks made today: the Workout screen holds exactly those picks, and no exercise is added for the selected tiles.
- Start now 10 times with nothing picked today: the plan on the card starts, even when the tiles do not match it (for example Legs on a push day).
- Edge cases: Start workout tapped twice quickly shows one question only; Start now tapped twice starts one workout only; the question is closed without a choice (by the answer to the open point); tiles selected after Stop workout; only Cardio or Stretching selected; offline when Add exercises or Start now is pressed; tiles selected, then all unselected, then Start workout (no question).
- Select tiles, then press Next 10 times: Pick exercises opens with exactly those groups and no question shows (GYM-86 still holds).
- Layout checked 10 times at phone, tablet and desktop: the question and both buttons are fully readable and tappable, long group lists wrap and are not cut off, and the Start workout button and the Next bar never cover each other.
**Function review** (each is checked before release, per GYM-80)
- With tiles selected, Start workout always asks before starting; Add exercises opens Pick exercises with those groups and loses no picks; Start now and the no tiles case start the Q18 workout.
**Acceptance**
- [ ] With muscle group tiles selected, Start workout asks first: Add exercises or Start now. With no tiles selected it just starts.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-119.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-119.1 skill:qa: Follow-up validation: on phone, tablet and web, press Start workout with zero, one, several and all nine tiles selected, 10 times each, and confirm the question shows only when tiles are selected, Add exercises opens Pick exercises with those groups and keeps today's picks, and Start now starts the Q18 workout.
- [ ] GYM-119.2 Function review: go through each function review line above and record the result.
---

## GYM-120 Home search: a muscle group result opens Pick exercises with that group selected
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a muscle group tapped from search, from an exercise page link or as a tile is added to the groups already selected today. Nothing is replaced.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "A muscle group search result opens Pick exercises with that group selected."
- This ticket records Ryan's final answer to open question 20 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 3 Home, the "Search muscle groups and exercises" box (phone), and the same box in the top bar on tablet and desktop (GYM-96). Results list Muscle groups first.
- Tapping a muscle group result opens screen 4 Pick exercises at the exercise step, with that group selected in the Muscle group filter and its exercises listed. Nothing else opens. This works for all nine groups: Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Cardio and Stretching.
- A nickname match (pecs, lats, abs, quads, delts) opens Pick exercises with the group it maps to selected (GYM-13).
- Exercises already picked for today, their sets and numbers, and a workout in progress are kept (GYM-83, GYM-96).
- No new table or field. The search call is the one in GYM-13.1 and GYM-96.2; the selected group is passed to Pick exercises as a screen parameter.
- Ticket text to change: in GYM-13, replace "Tapping a muscle group opens its list (GYM-06)" with "Tapping a muscle group opens Pick exercises with that group selected (GYM-96, Ryan, question 20)". Add the same line to docs/tickets/GYM-98/03-home.md next to, with a function review line. Remove question 20 from the open questions list.
- Answered on 2026-12-05, see the decision lines under Build. Was: if the user already has other muscle groups selected for today, does the tapped group replace that selection or get added to it? Ryan's answer does not say.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: each of the nine groups, typed in full, opens Pick exercises with that group selected; partial words and other letter case ("che", "LEGS") do the same; each nickname opens the mapped group; the Muscle group filter on Pick exercises shows the group as selected and the list holds only that group; tapping an exercise result still opens the exercise on the Workout screen; a search with no match shows the nothing-found message and opens nothing; a search in the middle of a workout keeps the workout and its checked sets; today's earlier picks and numbers are still there; Back from Pick exercises returns to where the search was made; offline search over the cached catalog behaves the same (GYM-13.3); no result opens the removed muscle group page; the results list and the opened screen fit at all three sizes.
**Function review** (each is checked before release, per GYM-80)
- A muscle group result in search opens Pick exercises with that group selected for all nine groups, and never opens a removed page or changes a workout in progress.
**Acceptance**
- [ ] Tapping a muscle group in the Home search opens Pick exercises with that muscle group already selected.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-120.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-120.1 skill:qa: Follow-up validation: on phone, tablet and web, search for each of the nine muscle groups and each nickname 10 times, tap the result, and confirm Pick exercises opens with that group selected and nothing picked earlier is lost.
- [ ] GYM-120.2 Function review: go through each function review line above and record the result.
---

## GYM-121 Home: the Last session card is a locked card with Go Pro on the Free plan
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving: "The Last session card on Home is a locked card with Go Pro on the Free plan." Confirmed on 2026-12-05 at the read back with pictures: locked with Go Pro, no numbers.
- This ticket records Ryan's final answer to open question 21 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 3 Home, the Last session card and its See stats link.
- Pro user: the card shows the numbers of the last finished workout (sets, weight moved, the change from the time before) and See stats opens Stats (screen 6), as the mockup shows.
- Free user: in the same place, the standard locked card from GYM-94. It says what Pro adds and has a Go Pro button that opens the Go Pro screen (2a). No sets, weight or change numbers are shown, and there is no See stats link.
- The app picks the card from the user's plan (GYM-94.3). On Free the numbers are not fetched at all, so nothing can leak through the service call.
- When the plan changes (buying Pro, or Pro ending at the end of the paid period) the card switches the next time Home is shown, with no sign out needed.
- Data: nothing new is stored. It reads the user's plan and, on Pro only, the last finished session from `workout_sessions`.
- Ticket text to change: add a Last session card line and a See stats line to docs/tickets/GYM-98/03-home.md, add "the Last session card on Home" to the Pro list wording in GYM-94, and reword the GYM-05 item in the GYM-99 clean-up list.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times, per GYM-100: Free account opens Home and sees the locked card with no numbers; Go Pro on the card opens the Go Pro screen; Pro account sees the numbers; See stats opens Stats.
- Check the Free response from the service 10 times: it holds no session numbers.
- Buy Pro from the card, return to Home: the numbers show. Let Pro end: the locked card is back and the old numbers are not shown.
- Edge cases: a Free user with no finished workout; a Pro user with no finished workout (see the open point); offline on Free and on Pro; a workout in progress on Home (GYM-92) with the card below it.
- Layout checked 10 times at phone, tablet and desktop: the locked card fills the same space as the Pro card, nothing is cut off, and the Go Pro button is fully tappable.
**Function review** (each is checked before release, per GYM-80)
- A Free user never sees last session numbers on Home, the Go Pro button opens the Go Pro screen, and a Pro user sees the numbers and See stats opens Stats.
- Open point: Ryan has not said what a Pro user with no finished workout sees in this place (GYM-05 says a friendly empty state for a new user), or whether a brand new Free user sees the locked card or nothing.
**Acceptance**
- [ ] On the Free plan the Last session card on Home is a locked card with a Go Pro button, with no numbers.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-121.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-121.1 skill:qa: Follow-up validation: on phone, tablet and web, open Home as Free and as Pro 10 times each and confirm Free sees only the locked card with Go Pro and Pro sees the numbers and See stats.
- [ ] GYM-121.2 Function review: go through each function review line above and record the result.
---

## GYM-122 Phone search box on Pick exercises works like the main search
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a group result tapped in search is added to the groups already selected today (see GYM-120).
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: the phone search box on Pick exercises works like the main search, with the same label.
- This ticket records Ryan's final answer to open question 22, 23 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4 Pick exercises, muscle groups step, phone only: the box at the top, above "What are you training today?".
- Label and hint text read "Search muscle groups and exercises", replacing "Search all exercises" from the phone mockup.
- It is the same shared search component and the same search call as GYM-96 and GYM-13: nine muscle groups and the full library, results as the user types, Muscle groups first, then Exercises.
- An exercise result opens that exercise on the Workout screen. A muscle group result opens the exercise step of Pick exercises with that group selected (GYM-96, and Q20).
- Nothing found shows the plain nothing-found message with the words searched. Searching never ends or changes a workout in progress, and today's picks and their numbers are kept (GYM-83).
- No new table or field. No new service call.
- Text to change: GYM-96 and add "and at the top of Pick exercises on phone". The GYM-98 screen 4 file replaces its "waits on the first question" line with this behaviour and drops the two questions.
- Answered on 2026-12-05, see the decision lines under Build. Was: when muscle groups are already selected for today and a group result is tapped, is that group added to the selected groups, or does it become the only one? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times on phone: type an exercise name and tap the result (exercise opens on the Workout screen), type each of the nine groups and tap it (exercise step opens with that group selected), type a nickname such as "pecs", type a word with no match. Compare each result with the same search typed on Home, they must match. Edge cases: search with picks already made (picks and numbers kept), search during a workout in progress (workout and checked sets kept), empty box, one letter, no connection (search over the saved catalog, GYM-13.3). Layout checked 10 times at phone, tablet and desktop: the label reads "Search muscle groups and exercises", is not cut off on a small phone, and tablet and desktop still show one search box in the top bar and not a second one on the step.
**Function review** (each is checked before release, per GYM-80)
- The phone box on Pick exercises gives the same results and opens the same places as the main search, and carries the same label.
**Acceptance**
- [ ] The phone search box on Pick exercises works like the main search and is labelled "Search muscle groups and exercises". Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-122.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-122.1 skill:qa: Follow-up validation: on phone, search from Pick exercises 10 times for an exercise, each muscle group and a no-match word, confirm results open the same places as the Home search, and check the label at all three sizes.
- [ ] GYM-122.2 Function review: go through each function review line above and record the result.
---

## GYM-123 Pick exercises: Cardio and Stretching show Coming soon until their lists are built
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Decided 2026-12-07: Cardio and Stretching checked in the Search all exercises drop-down show the same "coming soon" line as the exercise list (changed).
- Decided by Ryan on 2026-12-05 (open points walk): stretch and cardio moves already in the library show in Search all exercises and the Home search while their tiles say Coming soon.
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Cardio and Stretching show Coming soon until their lists are built." Confirmed on 2026-12-05 at the read back with pictures. On 2026-12-04 he kept nine muscle groups, with Cardio and Stretching as tiles.
- This ticket records Ryan's final answer to open question 24 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 3 Home and screen 4 Pick exercises. The Cardio and Stretching tiles stay, and select, unselect and star like the other seven (GYM-86, GYM-51).
- After Next, on the exercise step, the part of the list for Cardio or Stretching shows one plain "Coming soon" message under that group's name. It has no exercise rows, no star, no sets or reps, and nothing to tap.
- When other groups are selected with them, those groups list their exercises as normal and the Coming soon message sits in the Cardio or Stretching part only.
- Cardio and Stretching still show by name on the Today bar and in the Muscle group drop-down (GYM-83, GYM-98 Pick exercises file).
- A Coming soon group adds no exercises to today's picks. If it is the only thing selected, "Let's go to the workout" cannot be used, because nothing is picked.
- One flag per group in the app's group list (cardio ready, stretching ready). GYM-34 and GYM-36 each turn their flag on when they ship, and the message is replaced by the real list. No table change in Postgres.
- Per Q25 the Download for offline button is removed, so nothing on this view offers a download.
- Ticket text to change: replace the "under QUESTIONS" sentence in docs/tickets/GYM-98/04-pick-exercises.md with this rule; in GYM-83 add "except Cardio and Stretching, which show Coming soon until GYM-34 and GYM-36 are built, and are not a bug"; add a line to GYM-34 and GYM-36 that shipping them removes Coming soon.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times, per GYM-100: select Cardio only then Next; Stretching only then Next; both then Next; Cardio with Chest then Next; all nine then Next. The message shows for Cardio and Stretching only, and the other groups list their exercises.
- With only Cardio or Stretching selected, confirm 10 times that no workout can be started with zero exercises and the app does not crash or show an empty list.
- Pick Chest exercises, then add Cardio: the Chest picks and their numbers are kept (GYM-83).
- Star Cardio and Stretching: the tile moves to the top, is not selected, and still shows Coming soon after Next.
- Choose Cardio in the Muscle group drop-down, and turn on Picked only: the message still shows and no error appears.
- Confirm the Coming soon groups are not written to the bug report that GYM-83 asks for.
- Turn each flag on in a test build: the message goes and the list for that group shows.
- Layout checked 10 times at phone, tablet and desktop: the message is fully readable, not cut off, and not hidden behind the Today bar or the bottom bar.
**Function review** (each is checked before release, per GYM-80)
- Selecting Cardio or Stretching and pressing Next always shows Coming soon for that group, never an empty list or an error, and the other groups still work.
- Answered on 2026-12-05, see the decision lines under Build. Was: the library already holds some stretch and cardio moves (GYM-36 says "Stretches already in the library move here"). Ryan has not said whether those moves can still be found in Search all exercises and the Home search while their tiles say Coming soon.
- Open point: the exact wording of the message beyond the words "Coming soon" has not been given.
**Acceptance**
- [ ] Until cardio and stretching are built, picking either one and pressing Next shows a Coming soon message.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-123.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-123.1 skill:qa: Follow-up validation: on phone, tablet and web, select Cardio and Stretching alone and mixed with other groups, 10 times each, and confirm Coming soon shows only for those two and nothing can be picked from them.
- [ ] GYM-123.2 Function review: go through each function review line above and record the result.
---

## GYM-124 Remove the Download for offline button from Pick exercises
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): no offline downloads in the first build. The Download for offline button comes off everywhere (Pick exercises, Favorites, My next workout), and the "Auto-download favorites on Wi-Fi" setting and the Storage list come out too.
- Decided by Ryan on 2026-12-05 (open points walk): with no signal a video cannot load, so the app shows "No connection. The video will play when you are back online." Sets still save and send later.
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: remove the Download for offline button. This replaces his request of 2026-12-02 to place it below the ad. Also remove it from the mockup.
- This ticket records Ryan's final answer to open question 25 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4 Pick exercises, exercise step, phone, tablet and desktop: there is no Download for offline button, and no size prompt or progress bar tied to it.
- Models for picked exercises and favorites still download in the background as GYM-53 says. The check mark on a downloaded exercise stays (GYM-53.3).
- Mockup: delete the Download for offline button from board "4 Pick exercises" at all three sizes. This is a mockup change Ryan asked for, so it is allowed after the mockup close in GYM-100.
- No table or field changes. No service call changes. The download list in GYM-53 is the only thing that starts a download from this screen.
- Text to change in GYM-70: delete, the acceptance and task GYM-70.3, and cut "and Download for offline is below the ad" from the check task.
- Text to change in GYM-18: and task GYM-18.5 no longer put a button on Pick exercises. The GYM-98 screen 4 file drops its two Download for offline build lines, its five review lines and the question.
- Add to decisions.md: the 2026-12-02 line "Download for offline should be below the ad (GYM-70)" is replaced by this answer.
- Answered on 2026-12-05, see the decision lines under Build. Was: GYM-18 also names a Download for offline button on Favorites and on "My next workout". Ryan's answer was about the button on Pick exercises. Do those two go as well?
- Answered on 2026-12-05, see the decision lines under Build. Was: do the Settings option "Auto-download favorites on Wi-Fi" and the Storage list that removes downloads stay? GYM-53 depends on the first one. Nothing Ryan said removes them.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check 10 times. On phone, tablet and desktop, open the exercise step of Pick exercises with no picks, with picks, on Free and on Pro, and confirm no Download for offline button, no size prompt and no gap or empty space where it was (the ad and the list sit as designed). Search the app and the mockup for the words "Download for offline" on screen 4 and find none. Edge cases: pick three exercises, wait, turn on airplane mode, and confirm each picked exercise still plays (GYM-53); pick on mobile data; pick with no connection, then reconnect and confirm the models download with no button pressed. Layout checked 10 times at phone, tablet and desktop.
**Function review** (each is checked before release, per GYM-80)
- Pick exercises has no Download for offline button at any size, and picked exercises still download by themselves.
**Acceptance**
- [ ] The Download for offline button comes off Pick exercises and off the mockup, and picked exercises still download by themselves. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-124.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-124.1 skill:qa: Follow-up validation: confirm 10 times at phone, tablet and desktop that Pick exercises and the mockup have no Download for offline button, and that picked exercises still play in airplane mode.
- [ ] GYM-124.2 Function review: go through each function review line above and record the result.
---

## GYM-125 Loading a saved workout asks first, then replaces today's picks
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Decided 2026-12-07: the confirm wording stays: "Replace today's picks?" (Replace, Cancel) and "Remove (name)?" (Remove, Cancel) (docs/changes/GYM-70-saved-search.md).
- Decided by Ryan on 2026-12-05 (open points walk): loading a saved workout is blocked while a workout is in progress. The app says "Finish or stop your workout first." Checked sets are never touched.
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: a saved workout replaces today's picks after asking.
- This ticket records Ryan's final answer to open question 26 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4 Pick exercises, Saved workouts list at the top of the muscle groups step (GYM-81.4), phone, tablet and desktop.
- Tapping a saved workout when today has no picked exercises loads it at once, with no question.
- Tapping one when today has one or more picked exercises opens a confirm box that names the saved workout and says how many picks will be replaced, with two buttons: Replace and Cancel.
- Replace clears today's picked exercises and their sets, reps and weight, then loads the saved workout's exercises in order with its saved numbers. Today's muscle groups become the saved workout's groups. Cancel changes nothing.
- Data: the replace is one change to today's picks saved on the account (GYM-83.1), done as a single database step so a lost connection cannot leave a half-replaced list. The saved workout itself is read only and is not changed by loading it.
- Text to change: GYM-44 and GYM-83 add "or by agreeing to replace them with a saved workout". GYM-81 and task GYM-81.4 add the ask-then-replace rule. The GYM-98 screen 4 file drops the question.
- Answered on 2026-12-05, see the decision lines under Build. Was: what if a workout is in progress with sets already checked off? Ryan's answer covers today's picks. It does not say whether loading is blocked, or whether the checked sets are kept or lost.
- Open point: the exact words on the confirm box and its two buttons are not chosen yet.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times at phone, tablet and desktop: load with no picks (no question shown), load with one pick and with many picks (question shown), press Cancel (picks and every number unchanged), press Replace (only the saved workout's exercises and numbers remain, in saved order). Edge cases: the saved workout shares some exercises with today's picks (the saved numbers win, no duplicate row); closing the box by tapping outside or the back button counts as Cancel; double tap on Replace loads once; connection lost during Replace (list is either fully old or fully new); reopen the app and a second device show the replaced picks; favorites and stars are untouched; the saved workout is unchanged after loading. Layout of the confirm box checked 10 times at all three sizes, with a long workout name.
**Function review** (each is checked before release, per GYM-80)
- A saved workout never replaces existing picks without asking, and after Replace today's picks match the saved workout exactly.
**Acceptance**
- [ ] Picking a saved workout when exercises are already picked asks first, then replaces today's picks. It does not add to them. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-125.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-125.1 skill:qa: Follow-up validation: 10 times at phone, tablet and web, load a saved workout with and without picks already made, and confirm the question shows only when picks exist and that Cancel and Replace each do what the ticket says.
- [ ] GYM-125.2 Function review: go through each function review line above and record the result.
---

## GYM-126 Loading a saved workout opens Your workout
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: after loading a saved workout the person lands on Your workout.
- This ticket records Ryan's final answer to open question 27 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4 Pick exercises: after a saved workout is loaded (straight away with no picks, or after Replace in the Q26 ticket), the app moves to the "Your workout" step, on phone, tablet and desktop.
- Your workout lists the saved workout's exercises in saved order, with the saved sets, reps and weight for each set, and Start workout ready to press.
- The person can still change any number, add or remove exercises, and name the workout before starting.
- Back from Your workout goes one step to the exercise step, where the loaded exercises show as picked, then to muscle groups with the saved workout's groups selected (GYM-51).
- This applies to every way in: the list on Pick exercises, the menu's Saved workouts line, and after Save as a workout on Stats once a workout is picked from the list.
- No new table or field. The loaded picks are stored as today's picks (GYM-83.1).
- Text to change: GYM-81 and task GYM-81.4 add "and opens Your workout". Check task GYM-81.5 adds a check of the landing screen. The GYM-98 screen 4 file drops the question.
- Open point: GYM-51 marked a repeated workout "Loaded from" that day. Whether Your workout shows a line naming the saved workout it was loaded from has not been decided.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times at phone, tablet and desktop: load a saved workout from the list on Pick exercises and from the menu's Saved workouts line, and confirm Your workout opens each time with the right exercises, order, sets, reps and weights. Press Start workout and confirm the Workout screen shows the same. Edge cases: back one step shows the exercises as picked, back again shows the groups selected, forward again keeps every number; a saved workout with 1 exercise and one with many; a saved workout holding an exercise that is no longer in the library (clear message, no crash); a Cardio or Stretching exercise in the saved workout; loading with no connection from the copy kept on the device; Cancel in the Q26 box stays on Pick exercises and does not open Your workout. Layout of Your workout checked 10 times at all three sizes after a load.
**Function review** (each is checked before release, per GYM-80)
- Every load of a saved workout ends on Your workout with the saved exercises and numbers, ready to start.
**Acceptance**
- [ ] After a saved workout is loaded, the app opens Your workout, ready to review and start. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-126.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-126.1 skill:qa: Follow-up validation: 10 times at phone, tablet and web, load a saved workout from each way in and confirm Your workout opens with the saved exercises and numbers and that Back goes one step at a time.
- [ ] GYM-126.2 Function review: go through each function review line above and record the result.
---

## GYM-127 Remove button on each saved workout, with a question first
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a removed saved workout is kept for 30 days in a "Recently removed" list and can be restored. After 30 days it is deleted. This is its own ticket, GYM-201.
- Decided by Ryan on 2026-12-05 (open points walk): a shared link to a saved workout keeps working with no end date while the workout is in the list. After the workout is removed, the link keeps working for 90 more days, then stops. Friends' own saved copies always stay. Ryan wants links to keep working so friends can pass them on. The workout's contents are kept out of sight until day 90 only for the link.
- Confirmed by Ryan on 2026-12-05: the saved workout that the AI coach made has a Remove button too, the same as the workouts the user saved. He chose the recommended option when asked ("recommended one"). Words in quotation marks come from the notes of what he said aloud and may not be word for word. Testing: Remove on the AI coach row 10 times per size, with the question first.
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: a saved workout has a Remove button that asks first.
- This ticket records Ryan's final answer to open question 28 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4 Pick exercises, Saved workouts list: every row has a Remove button, on phone, tablet and desktop. Tapping Remove never loads the workout. Tapping the rest of the row still loads it.
- Remove opens a confirm box that names the workout, with Remove and Cancel. Cancel changes nothing.
- On Remove the row leaves the list at once, and the count on the menu's Saved workouts line drops by one (GYM-95).
- Data: the saved workout's row is removed from the saved plans store in Postgres that GYM-51.5 creates (the tickets do not name the table yet), for the signed-in owner only, enforced by row-level security. The copy kept on the device is removed too. A remove made with no connection is queued and synced once (GYM-18.6).
- Removing a saved workout never touches today's picks, a workout in progress, logged sets, stats or leaderboard entries, even when they were loaded from it.
- Works the same on Free and Pro, with no lock (GYM-94).
- Text to change: GYM-81 and task GYM-81.4 add the Remove button. The GYM-98 screen 4 file drops the question and gains the build line. GYM-98.18 adds the Remove button and its confirm box to the designs, since the mockup has no Saved workouts list.
- Answered on 2026-12-05, see the decision lines under Build. Was: no undo was asked for. Is a removed saved workout gone for good, or kept for a time so it can be brought back?
- Answered on 2026-12-05, see the decision lines under Build. Was: if the workout was shared (GYM-25), does the share link stop working, and do friends' saved copies stay? The Menu file says a friend's copy is separate, but Ryan has not answered for the link.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times at phone, tablet and desktop: tap Remove and Cancel (row stays, count unchanged), tap Remove and confirm (row gone, menu count down by one, still gone after reopening the app and on a second device). Edge cases: remove the last saved workout (the empty list then shows what Q29 decided); remove the workout that today's picks were loaded from (picks and numbers stay); remove while a workout loaded from it is in progress (workout and checked sets stay, stats unchanged); double tap on Remove removes once; remove with no connection, then reconnect (removed once, does not come back); another account cannot remove it; a very long workout name in the row and in the confirm box; the Remove button is at least 44 px and cannot be hit by mistake when tapping the row to load. Layout of the row and the confirm box checked 10 times at all three sizes.
**Function review** (each is checked before release, per GYM-80)
- Remove asks first, takes away only that saved workout, and the menu count and the list always match.
**Acceptance**
- [ ] Each saved workout has a Remove button, and the app asks "are you sure" before it is removed. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-127.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-127.1 skill:qa: Follow-up validation: 10 times at phone, tablet and web, remove a saved workout with Cancel and with confirm, and check the list, the menu count, today's picks and stats after each.
- [ ] GYM-127.2 Function review: go through each function review line above and record the result.
---

## GYM-128 Saved workouts list: show how to save one when it is empty
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Asked for by Ryan: "An empty Saved workouts list shows how to save one." (answered by voice, 2026-12-04 or 2026-12-05). The option he picked reads: a short line saying how to save one (Save as a workout on Stats).
- This ticket records Ryan's final answer to open question 29 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4 Pick exercises, the Saved workouts list at the top (GYM-81).
- When the user has zero saved workouts, the list heading stays and one short line shows under it. The list is not hidden.
- The line tells the user that a workout is saved with "Save as a workout" after finishing a workout. Suggested words: "No saved workouts yet. Finish a workout and tap Save as a workout to keep it here."
- The line is plain text. It has no button and nothing happens when it is tapped.
- The line goes away as soon as one workout is saved, and comes back if the last one is removed.
- Data: no new field. The app counts the user's rows in the saved workouts table (the table GYM-81.4 builds). Zero rows shows the line.
- The menu line "Saved workouts" (GYM-95) shows no number while nothing is saved (question 92, changed 2026-12-05) and still opens the list with the line showing.
- Ticket text to change: add this as a Build line and an acceptance line in GYM-81, and add the empty list to the design task GYM-98.18.
- Open point: the exact words of the line. Ryan chose that a line shows, not its wording.
- Open point: a Free user reaches Save as a workout on the short finish summary, not on the Stats page (GYM-94). The suggested words avoid naming Stats so they are true for both plans. Confirm that is fine.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- With a new account with zero saved workouts, open Pick exercises 10 times (from the Workout button, from the menu line and after sign-in). The line shows every time.
- Save one workout from Stats, go back to Pick exercises: the line is gone and the workout is listed. Repeat 10 times.
- Remove the only saved workout: the line comes back. Repeat 10 times.
- Check as a Free user and as a Pro user.
- Check with no connection: the line does not flash up while the list is still loading for a user who has saved workouts.
- Formatting checked 10 times at phone, tablet and desktop sizes: the line is not cut off, wraps cleanly and does not push "Search all exercises" off screen.
**Function review** (each is checked before release, per GYM-80)
- The empty list shows the line, a list with one or more workouts does not, and the menu count matches the list.
**Acceptance**
- [ ] When you have no saved workouts, the list shows a short line telling you how to save one. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-128.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-128.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times that an empty Saved workouts list shows the how to save line, and that it goes away after a save and returns after the last removal.
- [ ] GYM-128.2 Function review: go through each function review line above and record the result.
---

## GYM-129 Search all exercises: Recent is every exercise done in the last 30 days, newest first
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4a Search all exercises
**Build**
- Asked for by Ryan: "Recent = every exercise done in the last 30 days, newest first." (answered by voice, 2026-12-04 or 2026-12-05)
- This ticket records Ryan's final answer to open question 30 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4a Search all exercises, the "Recent" part of the list, between Starred and the A to Z list.
- Recent lists each different exercise the user has logged in the last 30 days. Each exercise shows once, ordered by the last time it was done, newest first. There is no limit on how many show.
- Data: read from `set_logs` joined to `workout_sessions` for the signed-in user, where the set time is within the last 30 days, grouped by exercise_id, ordered by the newest set time. The index on (user_id, exercise_id, created_at) from GYM-01 serves this. No new table.
- Service call: the library search in GYM-70.1 returns the Recent group with this rule, so the app does not work it out itself.
- Recent follows the search text and the checked muscle groups, the same as the rest of the list (GYM-70).
- If the user did nothing in the last 30 days, the Recent heading is not shown.
- Ticket text to change: in GYM-70, after "then Recent", add "(every exercise done in the last 30 days, newest first)". Add the same to task GYM-70.1 and to the acceptance line at 1029.
- Open point: "done" is taken to mean one or more sets logged for the exercise. An exercise that was picked but never logged does not count. Confirm.
- Open point: an exercise that is both starred and recent. This draft shows it under Starred only, so no row appears twice. Confirm.
- Open point: the 30 days are counted back from now in the user's own time zone. Confirm.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Seed a user with exercises done 1, 29, 30 and 31 days ago. Open the sheet 10 times: the first three show under Recent, newest first, and the 31 day one does not.
- An exercise done twice in the window shows once, at the place of its newest date. Check 10 times.
- Log a set now, reopen the sheet: that exercise is first under Recent. Check 10 times.
- A new user with no history: no Recent heading, no gap. Check 10 times.
- A user with 60 different exercises in 30 days: all 60 show and the list scrolls smoothly.
- Search text and muscle group checkboxes narrow Recent correctly. Check 10 times.
- Sets logged offline appear under Recent once synced, with no duplicate rows.
- Formatting checked 10 times at phone, tablet and desktop sizes: heading, row spacing and long exercise names.
**Function review** (each is checked before release, per GYM-80)
- The Recent group matches a hand-made list from the user's logged sets for the last 30 days, in newest first order.
**Acceptance**
- [ ] Recent on the search sheet means every exercise you did in the last 30 days, newest first. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-129.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-129.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times against seeded history that Recent holds every exercise done in the last 30 days, once each, newest first, and nothing older.
- [ ] GYM-129.2 Function review: go through each function review line above and record the result.
---

## GYM-130 Sheets cover the navigation until they are closed
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4a Search all exercises
**Build**
- Decided by Ryan on 2026-12-06 (by tap): the same rule holds for the 8a consent screens: a pop-up on tablet and computer covers everything behind it, and on a phone the screen has no bottom bar (GYM-163).
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): while a sheet is open, everything behind it is covered and cannot be used, including the "Workout in progress, Resume" bar and the top search box on tablet and computer. The only ways out are the sheet's own Close and Done or Confirm buttons.
- Asked for by Ryan: "A sheet covers the navigation until it is closed." (answered by voice, 2026-12-04 or 2026-12-05). One answer for question 31 (Search all exercises), question 54 (Weight class on phone) and question 55 (Weight class on tablet and desktop).
- This ticket records Ryan's final answer to open question 31, 54, 55 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Applies to the Search all exercises sheet (4a, GYM-70), the Weight class screen (7a, GYM-71) and the Leaderboard "Pick an exercise" sheet (GYM-68).
- Phone: the sheet sits over the bottom bar. The bar cannot be seen or tapped while the sheet is open.
- Tablet and desktop: the sheet is a centered pop-up. The rail or side menu behind it is dimmed and does not respond to taps, clicks or the keyboard.
- The only ways out are the sheet's own controls: Close and "Done, back to my picks" on 4a, Close and Confirm on 7a, Close or choosing an exercise on the Leaderboard picker. The navigation works again as soon as the sheet closes.
- Build it once as a shared modal sheet component in the Expo app, so all three behave the same. Keyboard focus stays inside the sheet. No data is stored and no service call is needed.
- Picks made on 4a are kept on Close and on Done (GYM-70). Close on 7a changes nothing (GYM-71).
- Ticket text to change: GYM-02 and GYM-67 get the words "except while a sheet or pop-up is open; it covers the navigation until it is closed". Add one Build line stating this rule to GYM-70 and to GYM-71, and add a sheet check to the navigation test GYM-02.4.
- Open point: tapping the dimmed area outside the pop-up on tablet and desktop. This draft does nothing on that tap, so a tap near the menu cannot close 7a by mistake. Confirm.
- Open point: the phone back button or back swipe. This draft treats it as Close. Confirm.
- Answered on 2026-12-05, see the decision lines under Build. Was: the "Workout in progress, Resume" bar (GYM-48) and the top search box on tablet and desktop (GYM-96). This draft covers both while a sheet is open, the same as the navigation. Confirm.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- On phone, open each of the three sheets 10 times: the bottom bar is not visible and a tap where it sits does nothing to the page behind.
- On tablet and desktop, open each sheet 10 times: every rail or side menu button is dimmed and does nothing by tap, by click or by Tab and Enter on the keyboard.
- Close each sheet by each of its own controls 10 times: all five navigation buttons work again straight away and the highlighted button is unchanged.
- 4a: picks made before Close and before Done are still there. 7a: Close changes no classes, Confirm applies them.
- Edge cases: rotate the phone with a sheet open, resize the web window from desktop to phone width with a sheet open, open a sheet during a workout in progress, lose the connection with a sheet open, and scroll the sheet to the end (the page behind must not scroll).
- Screen reader: focus stays inside the sheet.
- Formatting checked 10 times at phone, tablet and desktop sizes: the sheet fully covers the bar on small and large phones, and the dimming covers the whole rail or side menu.
**Function review** (each is checked before release, per GYM-80)
- For every sheet, the navigation cannot be reached while it is open, each closing control works, and GYM-02 and GYM-67 no longer say "no exceptions".
**Acceptance**
- [ ] While a sheet is open, the bottom bar, rail and side menu are covered and cannot be used until you close it. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-130.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-130.1 skill:qa: Follow-up validation: on phone, tablet and web, open each of the three sheets 10 times, confirm the navigation is covered and dead until the sheet is closed, and works again after.
- [ ] GYM-130.2 Function review: go through each function review line above and record the result.
---

## GYM-131 Search all exercises: a star on every row that never covers the name
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4a Search all exercises
**Build**
- Asked for by Ryan: Confirmed by voice on 2026-12-05: a star on each row of Search all exercises (Starred, Recent, A to Z). The star makes it a favorite and the rest of the row picks it. Looking at the sketch he said the star "is kind of covering" the name, so the star must never cover the exercise name. Long names shorten or wrap. His first answer, by voice on 2026-12-04 or 2026-12-05, was: "Add a star on each row of Search all exercises."
- This ticket records Ryan's final answer to open question 32 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 4a Search all exercises. Every exercise row in all three parts of the list (Starred, Recent, A to Z) gets a star button at the end of the row.
- The star has its own fixed space at the end of the row. The exercise name gets the space that is left and never runs into or under the star. A name that is too long for its space is cut short with three dots, or wraps to another line. The star is never drawn on top of the name.
- Tapping the star turns it on or off and does not pick or unpick the exercise. Tapping anywhere else on the row adds it to or removes it from today's picks, as GYM-70 says.
- A newly starred exercise moves to the Starred part at once with no reload, and an unstarred one returns to its normal place (GYM-14).
- Data: the `favorites` table (GYM-01.4, GYM-14.1), one row per user and exercise. Use the same star toggle call as GYM-14.2. No new table.
- The star and the row are two separate buttons for the screen reader: "Star (exercise name)" and "Pick (exercise name)", read with the full name even when the name on screen is cut short. The star's touch area is 44 points or more.
- A star tapped with no connection is queued and synced later (GYM-18).
- Ticket text to change: GYM-70 and task GYM-70.2 add "each row has a star, and the star never covers the exercise name; a long name is cut short with three dots or wraps". Line 1023 becomes "Tapping the row, anywhere but the star, adds it". Add one acceptance line for the star and one for long names. The design task GYM-98.18 adds the star to the 4a board at all three sizes, drawn with the longest exercise name.
- Open point: cut short or wrap. Ryan allowed either ("long names shorten or wrap") and did not pick one. The build picks one and uses it on every row, unless he says which.
- Open point: the Leaderboard "Pick an exercise" rows. Ryan's answer names Search all exercises only, so this draft adds no star there. Confirm.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Tap the star on a row in each of the three parts (Starred, Recent, A to Z) 10 times: it turns on and off, and the picked count in the bottom bar never changes.
- Tap the row body 10 times: it picks and unpicks, and the star never changes.
- Star an A to Z row: it appears under Starred at once. Unstar it: it returns to its place. Check 10 times.
- Close and reopen the sheet, then sign out and in: stars are kept. The same exercise shows starred on the Workout screen and on the Leaderboard Compare on buttons.
- Longest name: find the longest exercise name in the library and show it in each of the three parts, at phone, tablet and desktop sizes, 10 times each. The name never touches, runs into or sits under the star. It ends in three dots or wraps cleanly, and the star is fully visible and can be tapped.
- Repeat the longest name check with the row picked (with its picked mark showing), with the star on and off, on the smallest supported phone, and with the phone's large text setting on.
- Edge cases: fast double tap on the star, tapping right on the edge between star and row, starring with a search typed and a muscle group unchecked, starring offline then going online (one row in `favorites`, no duplicate), starring a row that is already picked, rotating the phone and resizing the web window with the longest name on screen.
- Formatting checked 10 times at phone, tablet and desktop sizes: the star lines up on every row, sits in the same place on short and long names, and is not cut off on the smallest phone.
**Function review** (each is checked before release, per GYM-80)
- The star only stars, the row only picks, a starred exercise moves to Starred at once, the star is saved in `favorites` and shown on every other screen, and no exercise name, however long, is covered by the star.
**Acceptance**
- [ ] Every row in Starred, Recent and A to Z has a star. The star never covers the name. Long names shorten or wrap. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-131.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-131.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times that every row in Starred, Recent and A to Z has a star, the star and the row act separately, stars are saved, and the longest exercise name never runs into the star.
- [ ] GYM-131.2 Function review: go through each function review line above and record the result.
---

## GYM-132 Leaderboard "Pick an exercise": search box and list only
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4a Search all exercises
**Build**
- Decided 2026-12-07: picker order: the current pick, then starred, then recent, then A to Z, with no headings.
- Asked for by Ryan: "The Leaderboard exercise picker is a search box and a list only." (answered by voice, 2026-12-04 or 2026-12-05). One answer for question 33 and question 95. It matches the Leaderboard mockup.
- This ticket records Ryan's final answer to open question 33, 95 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the "Pick an exercise" button under Compare on. It opens a sheet from the bottom on phone and a centered pop-up on tablet and desktop.
- The sheet holds three things only: a Close button, a search box labelled "Search exercises", and one scrolling list of the whole exercise library.
- There are no body-area chips and no Muscle groups drop-down.
- Typing narrows the list by exercise name as the user types. If nothing matches, the sheet says so.
- Tapping an exercise closes the sheet, adds that exercise as a Compare on button, selects it and re-ranks the list (GYM-68). Close changes nothing.
- Data and service: the same library search call as GYM-70.1, sent with no muscle group filter. Nothing new is stored. The chosen exercise is kept while the app is open, as GYM-68 says.
- The sheet covers the navigation while it is open (see the ticket for questions 31, 54 and 55).
- Ticket text to change: GYM-21 drops "body-area chips to narrow it". GYM-70 becomes "The Leaderboard keeps its own "Pick an exercise" sheet (GYM-68), which is a search box and a list only, with no muscle group filter." Add a dated line to decisions.md that replaces the chips part of.
- Open point: the order of the list. GYM-21 puts starred first, then recent, then A to Z, with the current pick check-marked. Ryan's answer does not say whether those headings stay or the list is plain A to Z. This draft keeps the order from GYM-21 until he says.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Open the picker 10 times on phone, tablet and web: only Close, the search box and the list show. No chips and no drop-down.
- Type a full name, a part of a name, capitals and small letters, and a word with no match, 10 times: the list narrows correctly and the no match message shows.
- Pick an exercise 10 times: the sheet closes, a selected Compare on button appears and the ranks change. Friends or World, the time range and the weight classes are unchanged.
- Close without picking 10 times: nothing changes on the Leaderboard.
- Edge cases: clear the search box (the whole library returns), scroll to the end of a library of about 2,900 exercises, pick the exercise that is already selected, pick one that is already a starred button (no second button), search on a slow connection and with no connection, a very long exercise name.
- Formatting checked 10 times at phone, tablet and desktop sizes: sheet on phone, centered pop-up on tablet and desktop, the search box stays in view while the list scrolls, and the phone keyboard does not cover the results.
**Function review** (each is checked before release, per GYM-80)
- The picker has no chips and no drop-down, search finds any exercise in the library, a pick becomes the selected Compare on button, and GYM-21 and GYM-70 no longer disagree with GYM-68.
**Acceptance**
- [ ] The Leaderboard exercise picker is only a search box and a list, with no chips and no muscle group drop-down. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-132.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-132.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times that the Leaderboard picker shows only a search box and a list, that search narrows it, and that a pick re-ranks the Leaderboard.
- [ ] GYM-132.2 Function review: go through each function review line above and record the result.
---

## GYM-133 Ask the coach opens with "About (exercise name): " in the message box
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): Ask the coach starts the message with "About (exercise name): ".
- This ticket records Ryan's final answer to open question 34 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, the link "Ask the coach about this exercise" under Sets and reps, on every exercise, at phone, tablet and web.
- A tap opens screen 10 AI coach and passes the name of the exercise on screen.
- The "Message the AI coach" box is filled with "About (exercise name): ", for example "About Gorilla row: ". The cursor sits after the space. Nothing is sent until the user presses Send or Enter.
- The text is only a starting point. The user can change it or delete it.
- If the user presses Send with only the filled text and no question, it is treated as an empty message and is not sent (GYM-79 rule for empty messages).
- No new table or field. The sent message is saved in `CoachMessage` like any other. No new service call.
- A Free user still sees the locked card with Go Pro and no filled box (GYM-94).
- Ticket text to change: add this behaviour to GYM-19 (storyboard line) and GYM-79 (Message box line), and move the point out of QUESTIONS in docs/tickets/GYM-98/05-workout.md.
- Open point: if the message box already holds a draft the user has not sent, does the filled text replace it or go in front of it? Ryan has not said.
- Open point: GYM-79 says the name is "AI coach" everywhere. The link reads "Ask the coach about this exercise" in the mockup. Ryan has not said whether the label changes.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Tap the link 10 times on each of the four demo exercises. Each time the box holds "About (that exercise's name): " with the right name and the cursor at the end.
- Switch exercise with Next, Previous and Picked for today, then tap. The name matches the exercise on screen, 10 times.
- Type a question after the filled text and Send. The whole message shows in the chat and the box clears, 10 times.
- Edge cases: a long exercise name, a name with a hyphen or brackets, pressing Send with only the filled text, a Free user (locked card), no reception (draft kept, GYM-19), and coming back with Resume to the same exercise with every checked set kept.
- Layout checked 10 times at phone, tablet and desktop: the filled text is fully visible and the box is not cut off.
**Function review** (each is checked before release, per GYM-80)
- The link opens the AI coach with the right exercise name filled in, sends nothing until the user does, and shows the locked card to a Free user.
**Acceptance**
- [ ] Ask the coach opens the AI coach with "About" and the exercise name already typed, and you finish the question.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-133.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-133.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm Ask the coach fills "About (exercise name): " for every exercise, sends nothing by itself, and passes each check 10 times.
- [ ] GYM-133.2 Function review: go through each function review line above and record the result.
---

## GYM-134 All exercises link opens Pick exercises on this exercise's muscle group
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the link adds that exercise's muscle group to the groups already selected today (see GYM-120).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): All exercises opens Pick exercises on that exercise's muscle group.
- This ticket records Ryan's final answer to open question 35 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, the "All exercises" link beside the Similar exercises heading, at phone, tablet and web.
- A tap opens screen 4 Pick exercises with the Muscle group drop-down set to the muscle group of the exercise on screen, for example Back for Gorilla row.
- Use the same way of opening Pick exercises with a group selected that the search result uses (GYM-96, and Ryan's answer to question 20).
- Today's picks, sets, reps, weights and checked sets are kept (GYM-83). The workout stays in progress.
- No new table or field. The group comes from the exercise's muscle group in the library. No new service call.
- Ticket text to change: GYM-45, "with a link to the whole muscle group" becomes "with an All exercises link that opens Pick exercises (screen 4) on this exercise's muscle group". Move the point out of QUESTIONS in docs/tickets/GYM-98/05-workout.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: does the link show only this exercise's muscle group, or add it to the groups already selected for today? Ryan said "on that exercise's muscle group" and did not say what happens to the other groups.
- Open point: if the library lists an exercise under more than one muscle group, which one is used? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Tap the link 10 times on each of the four demo exercises. Each time Pick exercises opens with the right muscle group set and that group's exercises listed.
- After each tap, go back to the workout. Every pick, number and checked set is still there, 10 times.
- Edge cases: an exercise from each of the nine groups once the library has them, a group the user did not select for today, an exercise swapped in from Similar exercises (GYM-62), no reception, and the back button on Pick exercises.
- Layout checked 10 times at phone, tablet and desktop: the drop-down shows the group name and the list is not cut off.
**Function review** (each is checked before release, per GYM-80)
- The link opens Pick exercises on the right muscle group for every exercise and nothing in the workout in progress is lost.
**Acceptance**
- [ ] All exercises, next to Similar exercises, opens Pick exercises showing the muscle group of the exercise you are on.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-134.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-134.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm All exercises opens Pick exercises on the exercise's own muscle group with the workout kept, and passes each check 10 times.
- [ ] GYM-134.2 Function review: go through each function review line above and record the result.
---

## GYM-135 Any user can add a YouTube link, and it shows after the app team approves it
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a person sees their own link as "Waiting for review" and gets a notice inside the app when it is approved or turned down.
- Decided by Ryan on 2026-12-05 (open points walk): up to 5 links waiting at a time per person. The same video added twice to one exercise is refused with a message. Free and Pro users can both add links.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): Any user can add a YouTube link, shown after the app team approves it.
- This ticket records Ryan's final answer to open question 36 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, section Watch it done, the "Add a YouTube link" box and Add button. Every signed-in user sees it, at phone, tablet and web.
- Add with a real YouTube link saves it and shows "Link added. It shows here after a quick review." The box clears. An empty box and a link that is not YouTube give the messages already in the GYM-98 screen 5 file.
- Data: one row in `exercise_youtube_videos` (GYM-40.1) with the exercise, link, YouTube video id, added by (the user) and status `pending`. Row-level security lets a user insert only as themselves and never set the status.
- Only rows with status `approved` are shown in Watch it done, to everyone. A pending link is not shown on the exercise.
- The app team sees pending links in the admin list per exercise (GYM-40) and can approve or reject each one. Approving makes it show, with the GYM-40 match rating rules still applied.
- Ticket text to change: GYM-40, "Ryan can add a video himself" becomes "any user can add a YouTube link, and it shows after the app team approves it". GYM-26 gets a line that a YouTube link waits for approval. Move the point out of QUESTIONS in docs/tickets/GYM-98/05-workout.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: is the user told when their link is approved or rejected? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: can the person who added a link see it as "waiting for review" before it is approved? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: is there a limit on how many links one user can add, and what happens when the same video is added twice? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: is adding a link for Free and Pro users alike? "Any user" suggests yes. Confirm.
- Open point: GYM-26 also lets users upload their own video. Ryan's answer covers YouTube links only, so uploads are left as GYM-26 says.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Add a real YouTube link 10 times with a normal account. Each time the message shows, the box clears, a pending row is saved with the right user and exercise, and the video does not show in Watch it done.
- Approve as the app team 10 times. Each time the video then shows for a second account on that exercise only. Reject 10 times, and it never shows.
- Empty box and a link that is not YouTube, 10 times each: the right message, nothing saved.
- Edge cases: short youtu.be links, links with a time stamp or playlist, Shorts links, the same video added twice, a link added on one exercise not showing on another, a user trying to set the status themselves (refused by the database), no reception, and a Free user.
- Layout checked 10 times at phone, tablet and desktop: the box, the Add button and the message fit and are not cut off.
**Function review** (each is checked before release, per GYM-80)
- Every user can add a YouTube link, a pending link is never shown, an approved link shows to everyone on that exercise, and only the app team can approve.
**Acceptance**
- [ ] Any user can add a YouTube link, and it only shows on the exercise after the app team approves it.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-135.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-135.1 skill:qa: Follow-up validation: with a normal account and an app team account on phone, tablet and web, confirm any user can add a link, it stays hidden until approved, and each check passes 10 times.
- [ ] GYM-135.2 Function review: go through each function review line above and record the result.
---

## GYM-136 A reply to a comment notifies the person who wrote it
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): reply notices go inside the app and to the phone, can be switched off on Profile like the other notices, and are not sent when a person replies to their own comment.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): A reply notifies the person.
- This ticket records Ryan's final answer to open question 37 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, Comments, the Reply button on a comment. Reply still puts the commenter's name and number in the "Add a public comment" box (GYM-98 screen 5 file).
- The app remembers which comment Reply was tapped on. When the user presses Post comment, the new `ExerciseComment` row is saved with `parent_comment_id` set to that comment.
- On insert of a comment with a `parent_comment_id`, the database adds one `Notification` row for the author of the parent comment: type `comment_reply`, link to that exercise's comments. This is done on the server (a trigger or an edge function), not in the app.
- The person sees the notification, and a tap opens that exercise at the reply.
- One reply makes one notification, including a reply written offline that posts later (GYM-63).
- Ticket text to change: GYM-15 gain "a reply from any user also notifies the person replied to". Add a function review line to docs/tickets/GYM-98/05-workout.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: is it a push notification on the phone, a notice inside the app, or both? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: can the user switch reply notifications off, like the ones in GYM-20? Ryan has not said.
- Open point: is a person told when they reply to their own comment? Suggested no, but Ryan has not said.
- Open point: if the user deletes the @name from the box before posting, is it still a reply? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- With two accounts, account B replies to account A's comment 10 times. Each time A gets exactly one notification and it opens the right exercise and reply.
- A normal comment with no Reply tap, 10 times: nobody is notified.
- App team reply, 10 times: the commenter is still notified, as GYM-15 says.
- Edge cases: a reply written with no reception (one notification when it posts, no duplicates), a reply to a comment that was deleted before the reply posts, a reply to your own comment, two people replying at the same moment, a reply that is edited or deleted afterwards, and a reply on one exercise not notifying about another.
- Layout checked 10 times at phone, tablet and desktop: the notification and the reply both read clearly and are not cut off.
**Function review** (each is checked before release, per GYM-80)
- Every reply to a comment sends exactly one notification to the author of that comment, and it opens the right exercise.
**Acceptance**
- [ ] When someone replies to a comment, the person who wrote that comment gets a notification.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-136.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-136.1 skill:qa: Follow-up validation: with two accounts on phone, tablet and web, confirm a reply sends one notification to the right person and a plain comment sends none, each passing 10 times.
- [ ] GYM-136.2 Function review: go through each function review line above and record the result.
---

## GYM-137 Set limits: reps up to 999, weight up to 9,999 lb
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided 2026-12-08: the 9,999 lb and 999 rep limits apply on Your workout too (kept).
- Decided by Ryan on 2026-12-05 (open points walk): the highest weight on kilograms is 4,500 kg. 9,999 lb is about 4,535 kg, so a weight entered in pounds near the limit must still show correctly after a switch to kilograms.
- Decided by Ryan on 2026-12-05 (open points walk): plus from 9,995 lb goes to 9,999 lb and stops (default, told to Ryan).
- Asked for by Ryan: On 2026-12-05 (spoken, at the read back): "reps should be 999. and weight should be 9999." Reps go up to 999 (three digits) and weight up to 9,999 lb (four digits). This replaces 3,000 lb and 100 reps.
- This ticket records Ryan's final answer to open question 38 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, Sets and reps, the weight box and the reps box of each set (number pad and the plus and minus buttons), at phone, tablet and web.
- Weight is from 0 to 9,999 lb. Reps are from 1 to 999. The lower limits stay as the GYM-98 screen 5 file says.
- The reps box is sized for three digits and the weight box for four digits. "999" and "9,999" show in full in the open set and in the closed set row, with nothing cut off or squeezed.
- Typing a number over the limit is not accepted, and a short clear message shows, for example "The most is 9,999 lb" or "The most is 999 reps". Plus never goes past the limit.
- Decimals follow the new decimals ticket (question 39): one digit after the point, typed in only. The limits are still 9,999 lb and 999 reps, so 9,999.5 and 999.5 are over the limit and are not accepted.
- Data: `set_logs` (GYM-08.2) gets check rules so weight is between 0 and 9,999 lb and reps between 1 and 999. The server refuses anything outside them, so a changed app cannot save a bigger number.
- No new service call. The same check runs when a set saved offline is sent later (GYM-08.3).
- Ticket text to change: GYM-08 gain "weight up to 9,999 lb, reps up to 999". Move the point out of QUESTIONS in docs/tickets/GYM-98/05-workout.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: what is the limit for a user on kilograms? 9,999 lb is about 4,535 kg. Ryan gave the number in pounds only.
- Answered on 2026-12-05, see the decision lines under Build. Was: plus adds 5 lb at a time and 9,999 is not a step of 5. From 9,995 lb, does plus go to 9,999 or do nothing? Ryan has not said.
- Open point: do the same limits apply where sets are edited on "Your workout" (GYM-90)? Ryan was asked about the Workout screen only.
- Open point: the standard reps in the gear stop at 30 (GYM-89). Ryan has not said whether that changes.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Type 9,999 lb and 999 reps 10 times: both are accepted and saved, and still there after closing and reopening the app.
- Type 10,000 lb and 1,000 reps 10 times each: not accepted, the message shows, the last good number stays.
- Press plus at 9,995 lb and at 9,999 lb, and at 998 and 999 reps, 10 times each: the number never goes past the limit.
- Edge cases: 0 lb, 1 rep, an empty box, a very long number such as 99999, pasted text, letters and symbols, 9,999.5 lb and 999.5 reps (refused), 9,998.5 lb and 998.5 reps (accepted), a user on kilograms, a set logged offline over the limit, and a direct write to the database over the limit (refused).
- Layout checked 10 times at phone, tablet and desktop: "9,999" and "999" fit in the number tile and the closed set row, "9,998.5" and "998.5" are not cut off, and the message is not cut off.
**Function review** (each is checked before release, per GYM-80)
- No set can be saved with more than 9,999 lb or more than 999 reps, by typing, by the plus button or by a direct write, the boxes fit three and four digits, and the user gets a clear message.
**Acceptance**
- [ ] For one set, the most you can enter is 999 reps and 9,999 pounds, and the boxes fit three and four digits.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-137.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-137.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm weight stops at 9,999 lb and reps at 999 in the app and in the database, the boxes show three and four digits in full, and each check passes 10 times.
- [ ] GYM-137.2 Function review: go through each function review line above and record the result.
---

## GYM-138 New ticket: typed decimals on weight, reps and the count of sets, with a "half set" last row
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided 2026-12-08: the half set stays the last row on plus and minus (kept).
- Decided by Ryan on 2026-12-05 (open points walk): on kilograms, plus and minus change the weight by 2.5 kg each tap, to match gym plates. This is the one exception to the whole number rule for plus and minus. Pounds stay at 5 lb.
- Decided by Ryan on 2026-12-05 (open points walk): the half set row adds to weight moved exactly what is typed in it, weight times the reps typed. The app does not halve anything.
- Decided by Ryan on 2026-12-05 (open points walk): the number of sets can only be a whole number or end in .5. Typing 4.3 shows "Sets can be a whole number or a half." The last row is always called "half set". Weight and reps keep any one digit decimal.
- Decided by Ryan on 2026-12-05 (open points walk): sets and reps never go under 1. The smallest number of sets with a half is 1.5. Minus stops at the lowest: from 1.5 sets it does nothing.
- Decided by Ryan on 2026-12-05 (open points walk): decimals are typed only, a hidden feature. No button, label or hint shows that they exist. The sets message shows only after a wrong decimal is typed. Ryan: "we need to type that in. It's kind of like a hidden feature." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Decided by Ryan on 2026-12-05 (open points walk): the Standard sets number in the gear box takes a typed half the same way (default, told to Ryan).
- Decided by Ryan on 2026-12-05 (open points walk): switching units converts past workouts too; this is its own ticket, GYM-202.
- Asked for by Ryan: On 2026-12-05, by voice: "you can only type in a decimal number and it should be only one decimal... when you press the up arrow or the down arrow, it should change by whole numbers... if you want to change the decimal number, you should have to type that in." On the count of sets: "Can be counted as decimal, like 4.5 sets." On the design read back to him (typing 4.5 shows 5 rows, rows 1 to 4 full sets, row 5 marked "half set", stats count 4.5 sets, plus and minus move by whole numbers, only the last row can be a part set): "Yeah, that sounds good". On the ticket: "Make that a new ticket".
- This ticket records Ryan's final answer to open question 39 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- This is its own ticket with its own check task. Screens: 5 Workout (the set editor and the set count on the Sets and reps card) and the "Your workout" step of 4 Pick exercises (the Sets, Reps and Weight numbers). Control: the number pad that opens when a number is tapped, and the minus and plus buttons.
- Typing: the number pad for weight, for reps and for the count of sets has a decimal point key. It takes one digit after the point and ignores a second one. A lone point or an empty box is not saved, and the old number stays. A decimal can only be made by typing.
- Plus and minus: they move by whole numbers and never change the digit after the point. Reps 7.5 becomes 8.5 or 6.5. Weight 47.5 lb becomes 52.5 or 42.5 (the 5 lb step). Sets 4.5 becomes 5.5 or 3.5. To change the decimal, or to go back to a whole number, the user types the new number or deletes the decimal.
- Count of sets: typing 4.5 shows 5 rows. Rows 1 to 4 are full sets. Row 5 is marked "half set". Only the last row can be a part set. A whole number of sets shows no part row.
- Stats: a count of 4.5 sets is counted as 4.5 everywhere a set count is shown (Stats "sets done", the Free summary after Finish workout). The part row adds its part (0.5) when it is checked, and a full row adds 1.
- Data: in `set_logs`, store `weight`, `reps_done` and `target_reps` as numeric with one decimal place. Add a field for the size of the set (for example `set_part` numeric with one decimal place, 1.0 for a full set and 0.5 for a half set). Store the planned count of sets (GYM-55.3) as numeric with one decimal place. `set_number` stays a whole number (the row number).
- Show a number without ".0" when it is whole (50, not 50.0) and with one decimal when it is not (47.5). Stats, the "Last time" column and totals use the stored decimals.
- Ticket text to change: GYM-89 changes so the count of sets can be a typed decimal (the read back notes of 2026-12-05 says this line must change). GYM-08 and GYM-08.1 add "the number pad takes one digit after the point; plus and minus never change it". GYM-01 adds the number types and the part set field. GYM-90 and GYM-91 add the part set row and how it counts. GYM-65 adds "a part set counts as its part".
- Limits already decided (Q38, 2026-12-05): reps up to 999 and weight up to 9,999 lb. GYM-89 and GYM-91 allow up to 10 sets.
- Answered on 2026-12-05, see the decision lines under Build. Was: the kg step is 2.5 kg in GYM-08. That is not a whole number and would change the decimal digit. Ryan has not said what the kg step becomes.
- Answered on 2026-12-05, see the decision lines under Build. Was: the row is called "half set" for .5. What is the last row called for another decimal, like 4.3 sets? Ryan has not said.
- Open point: when plus or minus changes 4.5 sets, the part row is taken to stay as the last row, and a full row is added or removed just before it. Confirm with Ryan.
- Answered on 2026-12-05, see the decision lines under Build. Was: lowest and highest values with a decimal. Can reps or sets be 0.5 (GYM-44 stops both at 1)? Does minus on 1.5 stop or go to 0.5? Can a decimal sit on top of a limit (10.5 sets, 999.5 reps, 9,999.5 lb)? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: does the half set row count its full weight times reps in "weight moved", or half? Ryan only said stats count 4.5 sets.
- Answered on 2026-12-05, see the decision lines under Build. Was: do the standard sets and standard reps in the gear panel (GYM-89) also take a typed decimal? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: type 47.5 as a weight, 8.5 as reps and 4.5 as the count of sets; try a second decimal digit (47.55); try two points; try a lone point; press plus and minus on 7.5 reps and confirm 8.5 and 6.5; press plus and minus on 47.5 lb and on 4.5 sets and confirm the digit after the point never changes; press plus and minus on whole numbers and confirm no decimal ever appears; type a whole number over a decimal and confirm it is whole again; delete the decimal and confirm it is whole again; type 4.5 sets and confirm 5 rows with only row 5 marked "half set"; type 5 sets and confirm no part row; check all rows of a 4.5 set exercise and confirm Stats and the Free summary count 4.5; check only the 4 full rows and confirm 4; restart the app and confirm every number and the half set row are the same; log decimal sets with no reception and confirm they sync. Check that Stats and "Last time" show the same decimals that were saved in `set_logs`. Check lb and kg. Layout checked 10 times at phone, tablet and desktop sizes: 47.5, 9.5 and 4.5 fit in the set row and the number tile, and the "half set" mark fits on the last row with no cut off text. Edge cases: 0, 0.5, 1.5 with minus, a whole number shown without ".0", pasted text with letters, a comma typed as the decimal mark, the Q38 tops (999 reps, 9,999 lb), 10 sets, a part row removed with minus and added back (GYM-91), a part row left unchecked, and "Set today's exercises to my standard" on an exercise with a part row.
**Function review** (each is checked before release, per GYM-80)
- A decimal is made only by typing, plus and minus never change it, only the last row can be a part set, and the saved value is the value shown and counted everywhere.
**Acceptance**
- [ ] Weight, reps and sets take one typed decimal; plus and minus move by whole numbers; 4.5 sets shows five rows, the last a half set.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-138.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-138.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm weight, reps and the count of sets take one typed decimal digit, plus and minus move by whole numbers and never change it, 4.5 sets shows 5 rows with the last marked "half set", and stats count 4.5, each check run 10 times.
- [ ] GYM-138.2 Function review: go through each function review line above and record the result.
---

## GYM-139 Share on Stats shares that one workout even when "Workouts done" is off
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "Share still shares that one workout."
- This ticket records Ryan's final answer to open question 40 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen: 6 Stats, the "Finish up this workout" card. Control: the "Share this workout to friends' activity" switch.
- The switch can always be turned on, whatever the "Workouts done" switch in Profile says. It is off until the user turns it on (GYM-76).
- Turning it on shares only this workout to friends' activity. It does not change the "Workouts done" switch, and no other workout becomes visible.
- Data: add a field `shared_to_friends` (true or false, default false) on `workout_sessions`. It is saved when Done is pressed (GYM-73, GYM-76).
- Service: the friends' activity query returns a workout when `shared_to_friends` is true, or when the owner has `share_workouts` on. Blocked people never see it.
- Ticket text to change: GYM-76 adds "it works even when Workouts done is off in Profile, and shares only this workout". GYM-20 after adds the same exception. GYM-01 adds the new field.
- Open point: with "Workouts done" off, does the shared workout also show on the friend's view of the profile page, or only in friends' activity? Ryan has not said.
- Open point: if the user later turns the switch off for that workout, is the post removed from friends' activity? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times with two test accounts that are friends: "Workouts done" off and Share on, the friend sees this one workout and no other; "Workouts done" off and Share off, the friend sees nothing; "Workouts done" on, with Share on and with Share off; the "Workouts done" switch is unchanged after sharing; a blocked person and a person who is not a friend see nothing; the choice is saved when Done is pressed and after a restart; sharing with no reception syncs later. Layout checked 10 times at phone, tablet and desktop sizes: the switch and its label fit on the finish-up card. Edge cases: two workouts on one day with only one shared, and a workout ended early.
**Function review** (each is checked before release, per GYM-80)
- The Share switch shares exactly one workout and never changes the Profile sharing switches.
**Acceptance**
- [ ] If "Workouts done" is off in Profile, turning on Share on Stats still shares that one workout with friends. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-139.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-139.1 skill:qa: Follow-up validation: on phone, tablet and web, with "Workouts done" off, share one workout and confirm a friend sees only that workout, each check run 10 times.
- [ ] GYM-139.2 Function review: go through each function review line above and record the result.
---

## GYM-140 The workout note on Stats is private and never shown to friends
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "The note stays private."
- This ticket records Ryan's final answer to open question 41 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen: 6 Stats, the "Finish up this workout" card. Control: the "How did it feel?" text box.
- The note is saved with the workout and shown only to its owner. It is never part of the post in friends' activity, even when Share is on.
- Data: add a `note` text field on `workout_sessions`, saved when Done is pressed (GYM-73, GYM-76).
- Service: the friends' activity query and the friend profile query do not select `note`. Row level security in Postgres lets only the owner read it, so it cannot leak through another screen.
- "Preview what friends see" in Profile (GYM-66) never shows the note.
- Ticket text to change: GYM-76 adds "the note is private and is not in the shared post". GYM-66 adds the workout note to the list of things never shown. GYM-01 adds the `note` field.
- Open point: does the AI coach read the note when it reviews the workout (GYM-78)? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times with two test accounts that are friends: type a note, turn Share on, press Done, and confirm the friend's post has no note; read the friends' activity response from the service and confirm it has no `note` field; try to read the note row as the friend and confirm it is refused; confirm the owner sees the note again on Stats after a restart; save a note with Share off; save an empty note. Layout checked 10 times at phone, tablet and desktop sizes: a long note wraps inside the card and nothing is hidden behind the floating Done. Edge cases: a very long note, emoji, a note with line breaks, and "Preview what friends see".
**Function review** (each is checked before release, per GYM-80)
- The note is saved for its owner and no query that serves another person returns it.
**Acceptance**
- [ ] The "How did it feel?" note is only for you, and friends never see it, even when the workout is shared. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-140.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-140.1 skill:qa: Follow-up validation: on phone, tablet and web, share a workout that has a note and confirm no friend screen and no service response shows the note, each check run 10 times.
- [ ] GYM-140.2 Function review: go through each function review line above and record the result.
---

## GYM-141 Stats: Save as a workout saves and stays on Stats
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): there is no unsave from Stats. A saved workout is taken away with Remove on the Saved workouts list, which keeps it in Recently removed for 30 days (GYM-201).
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Save as a workout saves and stays on Stats." Confirmed on 2026-12-05 at the read back with pictures. The option he chose reads: stay on Stats, show "Saved as [name]" and change the button to Saved. This replaces his earlier answer of the same day that the tap leads inside Pick exercises.
- This ticket records Ryan's final answer to open question 42 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 6 Stats, the Save as a workout button on the "Finish up this workout" card, and the same button on the Free summary (GYM-98 Stats file says Free and Pro work the same).
- The tap saves the workout just done as a saved workout: its name, muscle groups, exercises in order, and the sets, reps and weight of each (GYM-51, GYM-98 Stats file). The name is the one typed on Your workout, or the muscle groups and the date if it was blank.
- The user stays on Stats. A short message says "Saved as [name]". The button changes to "Saved" and cannot be pressed again for this workout, so one workout is never saved twice.
- The note, the Share switch, Back to the workout and Done are untouched by the tap and work as before. Done still goes where GYM-73, GYM-78 and Q46 say.
- The saved workout appears at the top of the Saved workouts list in Pick exercises the next time that screen is opened (GYM-81.4), and the count on the menu's Saved workouts line goes up by one.
- Data: one new row in the saved workouts table that GYM-81.4 sets up, linked to the user and to the finished session in `workout_sessions`. The button reads that link, so it still says Saved when Stats is opened again for the same workout. Saved offline, it is kept on the device and sent when the connection returns.
- If the save fails, the button stays as Save as a workout and a plain message says it was not saved.
- Ticket text to change: GYM-81, so only the menu's Saved workouts line opens Pick exercises and Save as a workout stays on Stats; docs/tickets/GYM-98/06-stats.md and its function review; the Stats mockup link (controls 13, 31 and 50 in screens/Stats.md go to Pick exercises today).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times, per GYM-100: tap Save as a workout; the screen stays on Stats; "Saved as [name]" shows the right name; the button reads Saved; the workout is at the top of Saved workouts in Pick exercises with the right exercises, sets, reps and weight.
- Type a note and turn Share on, then tap Save as a workout, then Done, 10 times: the note and the share choice are still there and are saved.
- Name cases: a typed name; a blank name (groups and date); a very long name at all three sizes; a name that matches an older saved workout.
- Tap the button twice quickly, and tap it again after it reads Saved: only one saved workout exists.
- Leave Stats and come back to the same workout, and close and reopen the app: the button still reads Saved.
- Offline: save with no connection, then reconnect, and confirm the workout is in the list once.
- Force a failed save: the button does not change and the not saved message shows.
- Free summary: the same checks on a Free account, with no lock on the button.
- Layout checked 10 times at phone, tablet and desktop: the message and the Saved button are not cut off and are not hidden behind the floating Done button.
**Function review** (each is checked before release, per GYM-80)
- Save as a workout saves the finished workout once, keeps the user on Stats with the note and share choice untouched, confirms with "Saved as [name]" and a Saved button, and the workout is in the Saved workouts list.
- Open point: Ryan's confirmed words are "saves and stays on Stats". The "Saved as [name]" message and the button changing to Saved come from the option text. The confirmation on 2026-12-05 does not mention them, so they still need his yes.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan has not said whether a workout that was saved can be unsaved from Stats, or only removed with the Remove button on the Saved workouts list (Q28).
**Acceptance**
- [ ] Save as a workout saves the workout and stays on Stats.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-141.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-141.1 skill:qa: Follow-up validation: on phone, tablet and web, as Free and as Pro, tap Save as a workout 10 times and confirm the app stays on Stats, shows "Saved as [name]", the button reads Saved, the note and share choice survive, and the workout is listed once in Saved workouts.
- [ ] GYM-141.2 Function review: go through each function review line above and record the result.
---

## GYM-142 "Where you left off" on Stats shows only while sets are unchecked
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided 2026-12-07: Where you left off shows for today's workout only.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "Where you left off shows only while sets are unchecked."
- This ticket records Ryan's final answer to open question 43 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen: 6 Stats. Control: the "Where you left off" card and its "Pick up where you left off" link.
- The card shows when the workout on screen has at least one planned set that is not checked off. When every set is checked, the card is not shown and leaves no empty gap. (The mockup always shows it.)
- The rule is the same however Stats was opened: from Finish, from the menu or from Home.
- "Pick up where you left off" opens the Workout screen on the first exercise that has an unchecked set, with that set marked "up next" (GYM-88). Checked sets and numbers are kept (GYM-83).
- Data: no new table. The app counts planned sets against checked sets for the workout, from the planned and logged sets in GYM-55.3 and `set_logs`.
- Ticket text to change: GYM-10 and GYM-10.3 add "shown only while the workout has sets not checked off".
- Open point: a set removed with the minus button (GYM-91) is taken as not counting as unchecked. Confirm with Ryan.
- Open point: when Stats shows an older finished workout that was ended early, does the card show for it? Ryan's answer does not say.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: finish with some sets unchecked and confirm the card shows; check every set and confirm the card is gone; tap "Pick up where you left off" and confirm it opens the right exercise and set; check the last set, go back to Stats and confirm the card has gone; uncheck a set and confirm the card comes back; open Stats from Finish, from the menu and from Home; restart the app and confirm the same result. Layout checked 10 times at phone, tablet and desktop sizes, with the card and without it, and no gap is left when it is hidden. Edge cases: a workout with no sets checked at all, one set left, a set removed with minus, an exercise added after some sets were done, and no workout today.
**Function review** (each is checked before release, per GYM-80)
- The card is shown if and only if the workout on screen has an unchecked set, and its link lands on that set.
**Acceptance**
- [ ] The Where you left off card shows on Stats only while the workout still has sets not checked off. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-142.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-142.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm the card shows only while a set is unchecked and its link opens the first unchecked set, each check run 10 times.
- [ ] GYM-142.2 Function review: go through each function review line above and record the result.
---

## GYM-143 Favorites row shows "Not done in N days" when the exercise was not done in the last 7 days
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a favorite that has never been done says "Not done yet" where the last numbers would show.
- Asked for by Ryan: On 2026-12-05, by voice, he confirmed this wording when it was read back: a Favorites row shows "Not done in N days" when the exercise was not done in the last 7 days, otherwise the "Last: ..." line. No new words of his were recorded for this one.
- This ticket records Ryan's final answer to open question 44 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Control: the second line of each row in the Favorites panel. The panel is on Home (phone, tablet, desktop), on the Menu (tablet, desktop) and on Stats (desktop). The rule is the same in all three places.
- If the exercise was done in the last 7 days, the row says "Last: 5 sets, top set 50 lb × 8" (sets and top set from the last session).
- If it was not done in the last 7 days, the row says "Not done in N days", where N is the number of whole days since it was last done, counted on the user's local date.
- Only one of the two lines shows, never both.
- Data: no new table. One query returns, for each favorite exercise, the date of the last session with a checked set, the set count and the top set, from `favorites`, `workout_sessions` and `set_logs`. Add it to the ordering queries in GYM-14.1.
- Ticket text to change: GYM-14 adds a build line with this rule, and changes "hasn't been done recently" to "has not been done in the last 7 days".
- Open point: an exercise last done exactly 7 days ago. Does the row still say "Last", or does it already say "Not done in 7 days"? "The last 7 days" can be read both ways.
- Answered on 2026-12-05, see the decision lines under Build. Was: what does the row say for a favorite that has never been done? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times with test data dated on purpose: last done today, 1 day ago, 6 days ago, 7 days ago, 8 days ago, 9 days ago (the mockup case) and 30 days ago; confirm the right line and the right N each time; do the exercise and confirm the row goes back to "Last" with the new numbers; confirm Home, Menu and Stats show the same line for the same exercise; confirm the count changes at midnight in the user's own time zone. Layout checked 10 times at phone, tablet and desktop sizes: both lines fit the row with a long exercise name, and a three digit N fits. Edge cases: never done, a workout ended early with one checked set, a session with no checked sets, a last session with a half set (Q39), a time zone change, and a workout logged with no reception that syncs later.
**Function review** (each is checked before release, per GYM-80)
- Each Favorites row shows exactly one of the two lines, chosen by the 7 day rule, and the day count matches the last logged session.
**Acceptance**
- [ ] A favorite shows "Not done in N days" when it was not done in the last 7 days, otherwise the Last line.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-143.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-143.1 skill:qa: Follow-up validation: on phone, tablet and web, seed favorites last done 6, 7, 8 and 30 days ago and confirm each row shows the right line and day count, each check run 10 times.
- [ ] GYM-143.2 Function review: go through each function review line above and record the result.
---

## GYM-144 Stats from the menu shows the last finished workout when there is no workout today
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided 2026-12-07: a Free user with no workouts yet sees "No workouts yet" with Start workout, not the locked card (changed); Stats opened during a workout shows today's finished workout, or the last finished one (kept).
- Decided by Ryan on 2026-12-05 (open points walk): a person who has never finished a workout sees a friendly empty Stats screen: "No workouts yet. Finish your first workout to see your stats here." with a Start workout button.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): "Stats from the menu opens on the last finished workout."
- This ticket records Ryan's final answer to open question 45 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 6 Stats, opened from the Stats line in the menu (phone and tablet menu, computer side menu), Pro users only. Free users still get the locked card (GYM-94, GYM-95).
- If no workout was started today, load the newest `WorkoutSession` for the user that has `finished_at` set, and show Total workout for that session. The drop-down lists Total workout and the exercises of that session.
- Show the date of that workout at the top in plain words, for example "Your last workout, Tuesday Dec 1", so the numbers are not read as today's.
- The finish-up card and the floating Done stay hidden, as GYM-76 says.
- Data: no new table. One query on `WorkoutSession` (user, newest `finished_at`), reusing the total-workout stats query from GYM-65.2 with that session's day.
- Ticket text to change: GYM-65, add "or the last finished workout when there is no workout today". GYM-65, the drop-down lists the exercises of the workout shown. Move the question out of QUESTIONS in the GYM-98 Stats file into a build line.
- Answered on 2026-12-05, see the decision lines under Build. Was: what shows for a user who has never finished a workout. Ryan did not say.
- Open point: where the time slider sits in this case (1 day on the date of that workout, or another stop). Ryan did not say.
- Open point: the question was about a day with no workout. What Stats from the menu shows while a workout is in progress today was not asked.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: open Stats from the phone menu, the tablet menu and the computer side menu on a day with no workout, and check the workout shown is the newest finished one by date and time.
- Check the numbers against hand-calculated totals for that workout, 10 times with different test accounts or workouts.
- Edge cases: last workout was yesterday; last workout was 3 months ago; two workouts finished on the same day (the later one shows); a workout started but never finished on an earlier day (it is skipped); a workout finished today (today shows as before); the day changes at midnight while the app is open; a Free user (locked card, no numbers); offline with the last workout already on the device.
- Layout checked 10 times at phone, tablet and computer sizes, including the date line with a long date.
- No finish-up card and no floating Done in any of these runs.
**Function review** (each is checked before release, per GYM-80)
- Stats from the menu on a day with no workout always shows the newest finished workout, dated, with numbers that match the logged sets.
**Acceptance**
- [ ] When you open Stats from the menu on a day with no workout, it shows your last finished workout.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-144.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-144.1 skill:qa: Follow-up validation: on phone, tablet and web, open Stats from the menu on a day with no workout 10 times and confirm the last finished workout shows with the right date and numbers, and every edge case above passes.
- [ ] GYM-144.2 Function review: go through each function review line above and record the result.
---

## GYM-145 Free summary: Done opens the Leaderboard with its locked card
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided 2026-12-07: the Free Done button on the short summary reads "Done".
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): after paying from the locked Leaderboard card, the full Leaderboard opens (see GYM-75). The card heading is "Unlock with Pro to see the Leaderboard".
- Decided by Ryan on 2026-12-05 (open points walk): a Free user's finish summary shows weight moved, sets done and time, with Save as a workout above Done. Done opens the Leaderboard, which shows its locked card, "Unlock with Pro to see the Leaderboard", with Go Pro. A Done button there goes to Home. No AI critique button. This keeps Ryan's earlier decision that Done on the Free summary goes to the Leaderboard.
- Asked for by Ryan: On 2026-12-05 (spoken) he confirmed: Done on the Free summary goes to the Leaderboard with its locked card ("locked card"). He was told this means Free users end every workout on a locked screen, and he confirmed it. This replaces his first lean, Home.
- This ticket records Ryan's final answer to open question 46 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 6, the short summary a Free user sees after Finish workout. Control: the Done button.
- A tap on Done opens screen 7 Leaderboard. A Free user sees only the locked card and Go Pro there, with no ranks and no numbers (Q51, GYM-94). It never opens Home.
- This is on purpose: a Free user ends every workout on the locked Leaderboard. Do not change it to Home during the build.
- The checked sets are already saved before Done is pressed. Done saves nothing new on Free, because the note and Share switch are not on the Free summary (Q47).
- Data: none new. Reads the user's plan from the plan and entitlement tables in GYM-94.2. No service call beyond the plan check.
- Ticket text to change: GYM-94, add "Done opens the Leaderboard, which shows its locked card". GYM-73 and GYM-76, add that Done opens the Leaderboard on Free too. GYM-98 Stats file, move the question into a build line and reword the note that says "a plain Done".
- Answered on 2026-12-05, see the decision lines under Build. Was: what the Free user sees on the locked Leaderboard to close out the workout. GYM-78 gives Pro a floating Finish (goes Home), Ask AI for a critique and a back button to Stats. Ryan has not said which of these a Free user gets. The AI coach is Pro.
- Open point: the wording on the button for Free. GYM-73 says "Done: see how you compare"; the Free summary says "Done". Ryan has not chosen.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: Free account, finish a workout from each of the three Finish buttons, press Done, and check the Leaderboard page opens with the locked card and no ranks or numbers.
- Check it never opens Home, 10 times.
- Edge cases: Go Pro on the locked card opens the Go Pro page; a user who pays for Pro from there then sees the full Leaderboard; a Pro user still gets the full Stats page and the full Leaderboard; a user whose Pro ended today gets the Free path; double tap on Done opens the Leaderboard once; Done pressed offline; the bottom bar still works on the locked page; the workout does not show as in progress afterward once it is closed out (depends on the first open point).
- Layout checked 10 times at phone, tablet and computer sizes for the summary and for the locked Leaderboard card.
**Function review** (each is checked before release, per GYM-80)
- Done on the Free summary opens the Leaderboard with its locked card every time, and shows no ranks or numbers.
**Acceptance**
- [ ] On the Free plan, Done on the workout summary opens the Leaderboard page showing its locked card, not Home.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-145.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-145.1 skill:qa: Follow-up validation: on phone, tablet and web, finish a workout on a Free account 10 times, press Done, and confirm the Leaderboard opens with only its locked card, never Home.
- [ ] GYM-145.2 Function review: go through each function review line above and record the result.
---

## GYM-146 Free summary: add Back to the workout
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): Save as a workout sits above Done on the Free summary (see GYM-145).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): "The Free summary also keeps Back to the workout." He did not choose the option that also kept the note and the Share switch.
- This ticket records Ryan's final answer to open question 47 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 6, the short summary a Free user sees after Finish workout. Add a Back to the workout button. The summary then has: number of sets done, Save as a workout, Back to the workout, Done, and the two locked cards.
- A tap returns to 5 Workout on the exercise the user was on, with every checked set, weight and rep kept, the same as on Pro (GYM-52, GYM-76).
- Finish pressed again opens the Free summary again with the updated number of sets done.
- The note box and the Share to friends' activity switch are not on the Free summary.
- Data: no new table or field. The workout session is opened again the same way as on Pro (the `WorkoutSession` row is the same row, not a new one).
- Ticket text to change: GYM-94, list "Back to the workout" in the summary. GYM-98 Stats file, add it to the Free summary build line and function review. GYM-98.18, the design of the Free finish summary shows the button at all three sizes.
- Answered on 2026-12-05, see the decision lines under Build. Was: where the button sits on the Free summary (above or below Done). To settle on the wire diagram.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: Free account, finish a workout, press Back to the workout, and check the same exercise opens with every set, weight and rep as left.
- Check that after going back, adding or unchecking a set and pressing Finish again, the summary shows the new number of sets done, 10 times.
- Edge cases: Finish pressed by mistake with zero sets checked; back and Finish repeated three times in a row; back after Save as a workout was pressed; back from each of the three Finish buttons; back while offline; the app closed on the summary and opened again; no second workout session is created; no note box and no Share switch show on Free; the Pro finish-up card is unchanged.
- Layout checked 10 times at phone, tablet and computer sizes, with all three buttons and both locked cards visible and nothing covered by the bottom bar.
**Function review** (each is checked before release, per GYM-80)
- Back to the workout on the Free summary returns to the same workout with every logged set kept, and the summary has no note or Share switch.
**Acceptance**
- [ ] The Free summary shows sets done, Save as a workout, Done, and Back to the workout. No note and no Share switch.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-146.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-146.1 skill:qa: Follow-up validation: on phone, tablet and web, press Back to the workout on the Free summary 10 times and confirm the same workout continues with nothing lost and can be finished again.
- [ ] GYM-146.2 Function review: go through each function review line above and record the result.
---

## GYM-165 Profile, Body section: height saves with a Save button and also on leaving
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a height that cannot be saved (out of range or empty) when the person leaves the box or page goes back to the last saved height, with the message "Height was not saved. Enter a height between 3 ft 0 and 8 ft 11."
- Asked for by Ryan: On 2026-12-05 Ryan said height saves both ways: "both would be good. So you can press the save button or you can exit and it'll save it." The Body section has a Save button, and leaving the box or the page also saves. Nothing is dropped. This replaces his 2026-12-04 answer (a Save button only). He also made it the general rule, Save button plus save on leaving, and Workout settings (Q84) follows it.
- This ticket records Ryan's final answer to open question 68 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Body section: add a Save button for the Height box.
- Height is saved in three cases: the user presses Save, the user leaves the Height box (taps or tabs somewhere else), or the user leaves the Profile page with a changed height still in the box (Back, the menu, the bottom bar, or the app going to the background).
- Every save checks the height is in the allowed range (Q69) and writes it to `User.height` in Postgres through the profile update call. The same call is used in all three cases. If the height has not changed, no call is made.
- Pressing Save shows a short message, "Height saved."
- Pressing Save with an empty or out of range height saves nothing and shows a plain message that says why.
- Log weight keeps its own button and works as GYM-66 says. Saving height does not log a weigh-in.
- GYM-66 must change to name the Body Save button and saving on leaving, and its function review must list both. docs/tickets/GYM-98/09-profile.md must replace the "open, see QUESTIONS" wording for saving. The mockup needs the button added at all three sizes.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan said nothing is dropped, but he has not said what happens when the height typed is empty or outside the range (Q69) and the user leaves without pressing Save. It cannot be saved as typed. He should choose: the box goes back to the last saved height with a message, or the app keeps the user on the box until it is fixed.
- Open point: Ryan has not said whether "Height saved." also shows when the save happens on leaving, or only after the button.
- Open point: Ryan has not said whether the units switch (lb, ft or kg, cm) saves as soon as it is tapped or follows the same rule as height.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each: type a height and press Save, the message shows and the height is still there after closing and reopening the app; type a height, tap another box without pressing Save, then reopen, the new height is there; type a height and go Back without pressing Save, then reopen, the new height is there; the same through the menu and through the bottom bar; Save with an empty box is refused; Save with a height outside the range is refused; Log weight still saves a weigh-in and does not change height.
- Formatting, 10 times each at phone, tablet and desktop: the Save button sits in the Body section, is not confused with the other Save buttons on Profile, and nothing is cut off.
- Edge cases: Save pressed twice quickly (one save only); leaving the box and then pressing Save (one save only); leaving with no change (no save call); the app closed or sent to the background with a changed height in the box (it is saved); saving on leaving while offline (the height is kept and saved later, or a clear message shows, never lost without a word); an out of range height in the box when the user leaves (follows the open point, and a bad value is never stored); units switched between typing and saving; Enter pressed in the box on desktop; the browser tab closed on web; the keyboard covering the button on a small phone.
**Function review** (each is checked before release, per GYM-80)
- A changed height is saved when Save is pressed, when the user leaves the box and when the user leaves the page, the saved value survives a restart, and a height outside the range is never stored.
**Acceptance**
- [ ] Height saves both ways: press the Save button in the Body section, or just leave the box or the page. Nothing is dropped.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-165.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-165.1 skill:qa: Follow-up validation: test all three ways of saving height (Save button, leaving the box, leaving the page) 10 times each on phone, tablet and web, and confirm the saved height in the database each time.
- [ ] GYM-165.2 Function review: go through each function review line above and record the result.
---

## GYM-166 Profile: height allowed from 3 ft 0 to 8 ft 11 (91 to 272 cm)
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): height may have one decimal digit, for example 5 ft 11.5 or 180.5 cm.
- Asked for by Ryan: On 2026-12-04 Ryan said height runs from 3 ft 0 to 8 ft 11 (91 to 272 cm).
- This ticket records Ryan's final answer to open question 69 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Body section, Height box. With "lb, ft" picked the app accepts 3 ft 0 to 8 ft 11. With "kg, cm" picked it accepts 91 to 272 cm.
- The check runs every time height is saved: when the Body Save button is pressed, and when the user leaves the box or the page (Q68). A height outside the range is not saved, and a plain message gives the allowed range in the units the user picked.
- The same range is enforced on the server and in Postgres, with a check rule on `User.height`, so a bad value cannot be saved by another route.
- Height is stored in one unit (cm is suggested) and shown in the user's units. Switching units converts the saved height and switching back gives the same value.
- GYM-66 must add the range and the refusal message. GYM-01 must note the limit on `height`. docs/tickets/GYM-98/09-profile.md must replace "once the range is chosen" with this range.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan has not said whether inches may have fractions (5 ft 11.5) or cm may have decimals (180.5), or whole numbers only.
- Open point: the two ends do not convert exactly (3 ft 0 is 91.44 cm and 8 ft 11 is 271.78 cm). The builder must make sure 91 cm and 272 cm are accepted and still pass after a units switch. If Ryan wants a different rounding rule he should say so.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each: 3 ft 0 saves; 8 ft 11 saves; 2 ft 11 is refused; 9 ft 0 is refused; 91 cm saves; 272 cm saves; 90 cm is refused; 273 cm is refused; a refused value shows the range message and the old height stays.
- Formatting, 10 times each at phone, tablet and desktop: the range message fits under the Height box, reads in the user's units and is not cut off.
- Edge cases: an empty box; zero; a negative number; letters and symbols; inches of 12 or more (5 ft 12); feet with no inches (6 ft); different ways of typing (5'11, 5 ft 11, 5 11); a value at each end saved, units switched both ways and saved again without being refused; a direct call to the service with 300 cm is refused by the server.
**Function review** (each is checked before release, per GYM-80)
- Heights from 3 ft 0 to 8 ft 11 (91 to 272 cm) save, everything outside is refused with a plain message, and the server enforces the same range.
**Acceptance**
- [ ] Height must be between 3 feet 0 and 8 feet 11, which is 91 to 272 centimetres.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-166.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-166.1 skill:qa: Follow-up validation: test both ends of the range and one step outside each end, in both units, 10 times each on phone, tablet and web, and confirm the server refuses an out of range height.
- [ ] GYM-166.2 Function review: go through each function review line above and record the result.
---

## GYM-167 Disconnect Facebook when it is the only sign-in: set an email and password first
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the new email must be confirmed, by opening the link sent to it, before Facebook is disconnected. A typo cannot lock the person out.
- Decided by Ryan on 2026-12-05 (open points walk): defaults told to Ryan: the Email box starts filled with the email from Facebook; an email that belongs to another account is refused with a message; the form is skipped for a person who also signs in with Apple or Google.
- Asked for by Ryan: On 2026-12-04 Ryan said that when Facebook is the only sign in, the app asks for an email and password right there first, then disconnects. He stressed the email must be made before disconnecting.
- This ticket records Ryan's final answer to open question 70 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Sign-in card, Disconnect Facebook button. The app checks whether the user has any other way to sign in.
- If Facebook is the only one, the app opens a form right there with an Email box and a Password box. Facebook stays connected while the form is open.
- The password follows the Create account rule from Q1: at least 12 characters with a letter, a number and a special character.
- Order on the server (auth service, Supabase Auth): first add the email and password sign-in to the account, confirm it was stored, and only then remove the Facebook link. If the first step fails, Facebook is not removed.
- After success the app shows a short message, for example "Facebook is disconnected. You can still sign in with your email.", and the "Signed in as" line shows the email. The Facebook "People you may know" list no longer shows.
- Closing or cancelling the form changes nothing. The user is still signed in with Facebook.
- GYM-66 must add this case. docs/tickets/GYM-98/09-profile.md must replace the "open, see QUESTIONS" line. GYM-66.5 (`skill:auth`) carries the server order.
- Answered on 2026-12-05, see the decision lines under Build. Was: Q2 says a person must confirm their email before using the app. Ryan has not said whether the new email must be confirmed (link opened) before Facebook is removed, or whether typing it is enough.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan has not said whether the Email box starts filled with the email from Facebook, or what the user sees if the email typed already belongs to another account.
- Answered on 2026-12-05, see the decision lines under Build. Was: a user with Facebook plus Apple or Google, but no email, has another way to sign in. By the wording of the question the form does not show for them. Ryan should confirm.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each: Facebook-only user taps Disconnect Facebook and the form opens; a valid email and password are set, Facebook is removed and the message shows; the user signs out and signs back in with the new email and password; Continue with Facebook no longer opens that account as a linked sign-in; cancel leaves Facebook connected; a user who already has an email sign-in is disconnected with no form.
- Formatting, 10 times each at phone, tablet and desktop: the form, both boxes, the messages and the buttons fit and are not hidden behind the keyboard or the bottom bar.
- Edge cases: a password that breaks the rule (11 characters, no number, no special character) is refused and Facebook stays; an empty or badly formed email is refused; an email already used by another account; the network drops after the email and password are stored but before Facebook is removed (the user has both, never neither); the network drops before anything is stored (Facebook stays); the app is closed with the form open; Disconnect tapped twice quickly; in every failed run the user can still sign in.
**Function review** (each is checked before release, per GYM-80)
- A Facebook-only user is asked for an email and password first, Facebook is removed only after they are stored, and no path leaves the account with no way to sign in.
**Acceptance**
- [ ] If Facebook is your only sign in, the app makes you set an email and password first, and only then disconnects Facebook.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-167.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-167.1 skill:qa: Follow-up validation: with a Facebook-only test account, run the disconnect flow 10 times on phone, tablet and web, including every failure case, and confirm the account is never left with no way to sign in.
- [ ] GYM-167.2 Function review: go through each function review line above and record the result.
---

## GYM-168 Disconnect Facebook keeps friends already added
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): friend requests sent from a Facebook suggestion and not yet accepted stay pending after the person disconnects (default, told to Ryan).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 71: friends added from Facebook stay friends after disconnect. The words heard were "yeah, one" inside an unrelated remark, so this is marked CHECK and must be confirmed.
- This ticket records Ryan's final answer to open question 71 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Sign-in card, Disconnect Facebook button.
- Disconnect removes the Facebook sign-in and the Facebook "People you may know" list, as GYM-98 (09-profile.md) already says. It does not touch the friends list.
- Friendships are rows in the friends table in Postgres (GYM-20). A friendship row does not depend on the Facebook link, so the disconnect call deletes no friendship rows and no accepted or pending requests.
- The disconnect service call (Supabase Auth unlink, GYM-66.5) removes only the Facebook identity and the stored Facebook friend suggestions for this user.
- Ticket text to change: add one line to GYM-66 and to docs/tickets/GYM-98/09-profile.md (after): "Friends already added from Facebook suggestions stay friends after Disconnect Facebook."
- Answered on 2026-12-05, see the decision lines under Build. Was: friend requests sent from a Facebook suggestion and not yet accepted when the user disconnects. Ryan has not said whether they stay pending or are withdrawn.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and the Profile and Social layouts are checked 10 times at phone, tablet and desktop sizes.
- Add 3 friends from Facebook suggestions, disconnect Facebook, and confirm all 3 are still in the friends list on Social, 10 times.
- Confirm the friend on the other side still sees the user as a friend after the disconnect.
- Confirm Friends' activity, challenges and leaderboard rows with those friends still show.
- Confirm the Facebook "People you may know" list is gone after disconnect.
- Edge cases: a user with Facebook friends and non Facebook friends (both kinds stay); a user with zero friends; disconnect, sign out and sign in again by email (friends still there); reconnect Facebook later (no duplicate friendships, already added friends are not suggested again); disconnect while offline (clear error, nothing lost).
**Function review** (each is checked before release, per GYM-80)
- Disconnect Facebook removes the Facebook sign-in and the suggestions list only, and every friend added before the disconnect is still a friend for both people.
**Acceptance**
- [ ] After you disconnect Facebook, friends you already added from Facebook stay your friends in gymbro. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-168.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-168.1 skill:qa: Follow-up validation: on phone, tablet and web, disconnect Facebook 10 times with friends added from Facebook and confirm every friendship stays on both sides and the suggestions list is gone.
- [ ] GYM-168.2 Function review: go through each function review line above and record the result.
---

## GYM-169 Free user renames into a taken name and number: the app gives a new number
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): defaults told to Ryan: a Free person who chose a number on Pro and later hits a name clash gets a new number from the app; if all 9999 numbers are taken for a name, the name is refused.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 72: when a Free user's new name with their number is taken, the app gives them a new free number.
- This ticket records Ryan's final answer to open question 72 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Profile name box and its Save button, Free plan.
- On Save the server checks the pair (new profile_name, current tag_number) in the `User` table, ignoring capitals. If it is free, the name is saved with the same number.
- If the pair is taken, the server picks a random number from 1 to 9999 that is free for that name, saves the name and the new number together in one transaction, and returns the new pair. The unique index on (profile_name, tag_number) stays the final guard, with a retry if two people land on the same pair at the same moment.
- The page then shows the new full name with its number at the top and in the "is yours" line, with a short message that the number changed because the old one was taken for that name.
- Service call: extend the availability and save RPC from GYM-11.6 with this "assign a new free number on clash" path for Free users.
- Ticket text to change: GYM-66, add "For a Free user, a taken name and number is not refused: the name is saved and the app gives a new free number." GYM-94, change to "Free user: number is assigned and the user cannot change it. The app gives a new one only when a name change makes the pair taken." Add the same line to docs/tickets/GYM-98/09-profile.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: a Free user who chose their number while on Pro. The EXTRA answer says a chosen number stays with that person for good. Ryan has not said whether this person gets a new number on a clash or is told to pick another name.
- Open point: whether the user is shown the new number and asked to confirm before the name is saved, or it is saved straight away with a message after.
- Answered on 2026-12-05, see the decision lines under Build. Was: what happens if all 9999 numbers are taken for that name (most likely the name is refused).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and the Profile layout with the new number message is checked 10 times at phone, tablet and desktop sizes.
- Free user A is Sam#42. User B is Alex#42. A renames to Alex: the save works, A gets a new number that is not 42 and is free for Alex, 10 times.
- A renames to a name where the pair is free: the number does not change.
- The clash check ignores capitals (alex#42 clashes with Alex#42).
- The new name and number show on Profile, the menu, the account chip, comments and leaderboard rows, and are still there after a restart.
- Edge cases: two Free users rename to the same name at the same moment (both saved, different numbers); the name has only one number left free; rename while offline (clear error, nothing half saved); a blocked or reserved name is still refused; a Pro user with a clash still sees "is taken. Pick another number." and nothing is saved; friends still find the user by the new name and number; the old pair becomes free again for others.
**Function review** (each is checked before release, per GYM-80)
- A Free user's name change never fails because of the number: on a clash the name is saved with a new free number, and the new pair is unique.
**Acceptance**
- [ ] A Free user picks a new name, and that name with their number is taken, so the app gives them a new free number.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-169.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-169.1 skill:qa: Follow-up validation: on phone, tablet and web, rename a Free user into a taken name and number 10 times and confirm the name saves with a new free number every time, and that a Pro user is still refused.
- [ ] GYM-169.2 Function review: go through each function review line above and record the result.
---

## GYM-170 Name or number can change once every 30 days
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the first number choice after buying Pro is free of the 30 day limit, so a person who changed their name shortly before buying Pro can choose their number at once. After that the normal limit applies.
- Decided by Ryan on 2026-12-05 (open points walk): a number the app gives on a name clash does not count toward the 30 day limit (default, told to Ryan).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 73: keep the limit, the name or number can change at most once every 30 days.
- This ticket records Ryan's final answer to open question 73 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Profile name box, Tag number box and their Save button.
- Add a field to the `User` table in Postgres, for example `name_tag_changed_at` (timestamp). It is set each time the user changes the profile name or the tag number. First sign-up does not count as a change.
- The save RPC (GYM-11.6) refuses a change when `name_tag_changed_at` is less than 30 days ago. The rule is checked on the server, not only in the app, and uses server time.
- Inside the 30 days the page shows a plain message with the date the next change is allowed, and nothing is saved. The mockup has no such message, so it needs a small design.
- One limit covers both: changing the name or the number, or both in one Save, uses the one change.
- Ticket text to change: GYM-66, add "A change is allowed at most once every 30 days (GYM-11)". Add the same line to docs/tickets/GYM-98/09-profile.md and to the GYM-94 function review.
- Answered on 2026-12-05, see the decision lines under Build. Was: when the app gives a Free user a new number on a name clash (question 72), that happens inside one name change. Ryan has not said whether a number given by the app can ever be blocked by the limit or counts on its own.
- Answered on 2026-12-05, see the decision lines under Build. Was: a user who changed their name less than 30 days ago and then buys Pro. As written they must wait to choose their number. Ryan has not said whether the first number choice on Pro is free of the limit.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and the Profile layout with the limit message is checked 10 times at phone, tablet and desktop sizes.
- Change the name, then try to change it again the same day: refused with the date of the next allowed change, 10 times.
- Change the name, then try to change the number (Pro) inside 30 days: refused. Change the number first, then the name: refused.
- With the test clock moved forward: refused at 29 days, allowed at 30 days.
- A brand new user can make one change right after sign-up.
- Edge cases: a failed save (taken pair, blocked name) does not use up the change; saving the same name and number again does not count; changing only capitals in the name (decide with the build whether it counts, and test what is built); calling the save RPC directly without the app is still refused; two devices saving at the same moment (only one change goes through); the limit is the same on Free and Pro and survives Pro to Free and back.
**Function review** (each is checked before release, per GYM-80)
- The profile name or tag number can be changed once, then not again for 30 days, enforced by the server, with a clear message saying when the next change is allowed.
**Acceptance**
- [ ] The profile name or number can be changed at most once every 30 days. We keep that limit.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-170.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-170.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a second name or number change inside 30 days is refused with a clear date, and that a change at 30 days works.
- [ ] GYM-170.2 Function review: go through each function review line above and record the result.
---

## GYM-180 Workout settings: Style is one pick out of ten, default Full body
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 11 Settings
**Build**
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): Style is one pick out of six, not ten: Straight sets, Pyramid 10-8-6-4-2, Reverse pyramid, 5x5, Drop sets, Supersets. Push-pull-legs, Upper/lower, Full body and Bro split are removed, since the app no longer plans days. Ryan chose the recommended option.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the starting style is Straight sets, 4 sets of 10 (was Full body). Under the style buttons, each style's numbers show in plain words.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): mockup: done and confirmed on 2026-12-05 (pass 2).
- Decided by Ryan on 2026-12-05 (open points walk): the numbers each set style writes into the standard: Pyramid 10-8-6-4-2 is 5 sets with reps 10, 8, 6, 4, 2. Reverse pyramid is 5 sets with reps 2, 4, 6, 8, 10. 5x5 is 5 sets of 5. Straight sets is 4 sets of 10. Drop sets is 3 sets of 10 with the last set marked as the drop set. Supersets is 3 sets of 10 with the exercises paired two by two in the order picked (first with second, third with fourth).
- Decided by Ryan on 2026-12-05 (open points walk): on Drop sets any set can be switched between a normal set and a drop set, so a person can have, for example, one normal set and two drop sets. The standard stays 3 sets of 10 with only the last set a drop set, because more drop sets are used less. Ryan: "it shouldn't be the standard for drop sets, but you can do it." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Decided by Ryan on 2026-12-05 (open points walk): still open, for the second mockup pass: how the gear box shows a pyramid's different reps on each set, and which muscle group order a set style uses when no split is picked.
- Asked for by Ryan: On 2026-12-04, by voice: style is one pick, and the default is Full body. It stood as recorded after the read back on 2026-12-05. That day he also changed Q86: "maybe the style should set the numbers", so the one picked style can also fill the gear's standard sets and reps.
- This ticket records Ryan's final answer to open question 83 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 11 Settings, Style chips: one list of ten (Push-pull-legs, Upper/lower, Full body, Bro split, Pyramid 10-8-6-4-2, Reverse pyramid, 5x5, Straight sets, Drop sets, Supersets). Tapping one picks it and unpicks the other nine. Exactly one is picked at all times.
- A user who has never picked sees Full body already picked, with Muscle size as the goal (the goal default is unchanged from GYM-38).
- Postgres: `workout_settings.style` holds one value out of the ten, is never empty, and defaults to Full body. A check on the column (or an enum) refuses any value outside the ten and refuses two values. The update RPC from GYM-38.3 takes one style.
- Everything that reads the style (the sequencer in GYM-09, the AI coach, the "What the coach can see" panel, the gear's standard sets and reps) reads this one value.
- After the Q86 change: when the saved style is one with its own numbers (Pyramid 10-8-6-4-2, Reverse pyramid, 5x5, Straight sets, Drop sets, Supersets) it fills the gear's standard sets and reps. When it is one of the four split styles (Push-pull-legs, Upper/lower, Full body, Bro split) the standard is left alone. Full body is the default, so a new user's standard stays 10 sets of 12 reps. The rules for the gear itself (last time still wins, hand changes, the line at the bottom of the gear) are in the Q86 ticket.
- Text to change: GYM-38 becomes "Until a user picks, the app uses a default of Muscle size for the goal and Full body for the style." In docs/tickets/GYM-98/11-settings.md, "Which style is the default waits on Question 1" becomes "the default style is Full body".
- Answered on 2026-12-05, see the decision lines under Build. Was: the numbers for each of the six set-scheme styles are not chosen yet (open under Q86).
- Answered on 2026-12-05, see the decision lines under Build. Was: with one pick, Ryan has not said which muscle group order is used when a set-scheme style such as 5x5 is picked, since no split is picked then.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- 10 times each of the ten chips: tap it, confirm it is picked and the other nine are not.
- 10 times: create a new user and confirm Full body and Muscle size are already picked, on the screen and in `workout_settings`, and that the gear's standard reads 10 sets and 12 reps.
- 10 times each of the four split styles: save it and confirm the gear's standard sets and reps did not change.
- 10 times: try to store two styles or an unknown style through the RPC and confirm it is refused.
- Layout of the ten chips checked 10 times at phone, tablet and desktop sizes, including the longest label (Pyramid 10-8-6-4-2).
- Edge cases: tapping the chip that is already picked (it stays picked, never zero picked), fast taps on two chips, an existing row with no style or an old two-value default (must read as Full body), the same user on a second device, going from a style with numbers back to a split (the standard is not changed by the split).
**Function review** (each is checked before release, per GYM-80)
- Each of the ten style chips and the default for a new user are checked on screen and in the stored row, and each split style is checked to leave the standard sets and reps unchanged.
**Acceptance**
- [ ] Style is one pick out of ten and starts on Full body. Full body has no numbers of its own, so your standard reps stay.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-180.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-180.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times that Style is always exactly one pick out of ten, that a new user starts on Full body, and that the four split styles leave the gear's standard alone.
- [ ] GYM-180.2 Function review: go through each function review line above and record the result.
---

## GYM-181 Workout settings: Save button, and leaving with Back also saves
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 11 Settings
**Build**
- Asked for by Ryan: On 2026-12-05, by voice: "Let's match the height". Workout settings matches the height box: there is a Save button, and leaving with Back also saves the goal and style. Nothing is dropped. This replaces what he said that morning (saved only on Save, Back drops the changes). On height he said: "you can press the save button or you can exit and it'll save it."
- This ticket records Ryan's final answer to open question 84 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 11 Settings: tapping a goal card or a style chip changes what is picked on this screen. The pick is kept until the user leaves, and is saved when they leave.
- Save (orange button at the bottom): calls the `workout_settings` update RPC once with the goal and the style, then leaves the screen to where the user came from (Q85).
- Back (top left): if the goal or style changed, it calls the same RPC with the same values, then goes back to where the user came from. It never asks "Leave without saving?" and never drops a pick. If nothing changed, it just goes back and writes nothing.
- After either one, the "This week's focus" tag on Home, the suggestions, the AI coach and the gear's standard (Q86) use the new values.
- The message "Your workouts are set up this way from now on." shows whichever way the user leaves, by Save or by Back. It is no longer held back until Save. The mockup line under the chips ("<style name>: selected. Your workouts are set up this way from now on.") can stay as drawn.
- If the write fails (no signal, server error), a clear message says it was not saved and the picks are not lost.
- Text to change: in docs/tickets/GYM-98/11-settings.md, the Save line drops "Whether a tap alone already saves waits on Question 2" and says "The goal and style are saved by Save, and also when the user leaves with Back. Nothing is dropped."; the Back line adds "Back also saves the goal and style"; the function review line "Leaving without saving behaves as Ryan chose in Question 2 (kept or dropped)" becomes "Leaving with Back saves the goal and style, the same as Save." GYM-87 becomes "pick one at a time, and the choice is saved by Save or by leaving the screen."
- Open point: Ryan said Back. For height he said leaving the box or the page also saves. Built as: any way of leaving this screen inside the app (bottom bar, menu, device back button or gesture) saves too. Ryan has not said this for Workout settings in his own words.
- Open point: Ryan has not said what happens when the app is closed or killed with picks not yet sent, or when Back is pressed with no signal (keep the picks on the phone and send them later, or stay on the screen).
- Open point: Ryan has not said whether "Workout settings saved." (GYM-98 file) still shows as well as the "from now on" message, or whether the "from now on" message takes its place on the screen the user lands on.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- 10 times: change goal and style, press Save, and confirm the row in `workout_settings` changed, the Home tag shows the new goal and the "from now on" message showed.
- 10 times: change goal and style, press Back, and confirm the same: the row changed, the Home tag shows the new goal, the message showed, and reopening Settings shows the new picks.
- 10 times: open the screen, change nothing, press Back, and confirm no write is made.
- 10 times each: leave by the bottom bar, the menu and the device back button or gesture with changed picks, and confirm they are saved.
- Layout of the screen, the Save button and the message checked 10 times at phone, tablet and desktop sizes.
- Edge cases: Save with nothing changed, Save or Back with no signal (clear message, picks not lost), Save tapped twice fast (one write), Save then Back fast (one write), a pick changed and changed back before leaving, closing the app with picks not yet saved, a second device open on the same screen, a Free user.
**Function review** (each is checked before release, per GYM-80)
- Each goal card, each style chip, Save and Back are checked: Save and Back both write the picked goal and style once, both show the message, and no way of leaving loses a pick.
**Acceptance**
- [ ] Workout settings has a Save button, and Back saves too. Nothing is dropped, and the from now on message shows either way.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-181.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-181.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times each that goal and style are saved by Save and by Back, that nothing is ever dropped, and that the "from now on" message shows both ways.
- [ ] GYM-181.2 Function review: go through each function review line above and record the result.
---

## GYM-182 Workout settings: Save goes back to where the user came from
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 11 Settings
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): when Workout settings is opened from the computer side menu, Save returns to the screen that was showing before.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken answer to question 85): Save goes back to where the user came from (Home, Profile or the menu).
- This ticket records Ryan's final answer to open question 85 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 11 Settings, the orange Save button at the bottom, at phone, tablet and computer sizes.
- When Settings is opened, the app remembers the screen it was opened from: Home (Change on the focus tag), Profile, or the menu.
- Save stores the goal and style (the `workout_settings` table from GYM-38.3), then returns to that remembered screen. It never opens Pick exercises unless the user came from there.
- The message "Workout settings saved." shows on the screen Save lands on (GYM-98, 11-settings.md).
- No new table or field is needed. The screen the user came from is kept in the app's navigation state only.
- Ticket text to change: in docs/tickets/GYM-98/11-settings.md, replace "Where Save lands waits on Question 3." with "Save lands on the screen the user came from (Home, Profile or the menu)", and change the function review line "Save lands on the screen Ryan chose in Question 3" the same way. Add one line to GYM-38 saying the same.
- The mockup still links Save to Pick exercises. The mockup is closed (GYM-100), so the build follows this ticket, not the mockup link.
- Answered on 2026-12-05, see the decision lines under Build. Was: on a computer the side menu is always open, so "the menu" is not a screen to return to there. Ryan has not said where Save lands when Settings is opened from the computer side menu (for example, the screen that was showing before).
- Open point: Ryan has not said where Save lands if Settings was opened some other way, such as a direct web address with no earlier screen.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- Open Settings from Change on Home, change the goal, press Save: lands on Home, the focus tag shows the new goal, the saved message shows. 10 times per size.
- Open Settings from Profile, press Save: lands on Profile. 10 times per size.
- Open Settings from the menu on phone and tablet, press Save: lands back on the menu. 10 times per size.
- Edge cases: Save with nothing changed; Save pressed twice quickly; Save with no connection (a plain message, and the user stays on Settings); opening Settings from Home, then from Profile, to prove the remembered screen is not stale; Back in place of Save also saves the changes (question 84, changed 2026-12-05) and also returns to where the user came from.
- Confirm Save never opens Pick exercises from any of the three starting points.
**Function review** (each is checked before release, per GYM-80)
- Save stores the goal and style and returns to the screen Settings was opened from (Home, Profile or the menu), never to Pick exercises by default.
**Acceptance**
- [ ] On Workout settings, Save takes you back to the screen you came from: Home, Profile or the menu.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-182.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-182.1 skill:qa: Follow-up validation: on phone, tablet and web, open Settings from Home, Profile and the menu, press Save 10 times each, and confirm it lands on the screen the user came from with the saved message.
- [ ] GYM-182.2 Function review: go through each function review line above and record the result.
---

## GYM-183 The picked style sets the gear's standard sets and reps, with a line on the gear that says so
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 11 Settings
**Build**
- Decided 2026-12-07: saving the same style again keeps a standard changed by hand (kept).
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): in the gear line "Change your style in Workout settings", the words Workout settings are a link that opens screen 11 Workout settings, on Pick exercises and on the Workout screen. During a workout the workout keeps running and the Resume bar brings the person back.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the gear's standard starts at 4 sets of 10, from Straight sets (was 10 sets of 12). Claude's follow-on change, told to Ryan, confirmed with the Workout settings screen.
- Decided by Ryan on 2026-12-05 (open points walk): the standard numbers for the six set styles are in GYM-180. When the AI coach's workout is added, the coach's numbers win over the standard for that workout (GYM-196).
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures: "maybe the style should set the numbers", "a little message at the bottom saying change your style to change the standard reps", "yeah go with that". A style with its own numbers fills the gear's standard. The four split styles have no numbers, so the standard stays. "Use what I did last time" still wins. This replaces what he said on 2026-12-04.
- This ticket records Ryan's final answer to open question 86 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 11 Settings (titled Workout settings), Style chips. When a set-scheme style is saved (Pyramid 10-8-6-4-2, Reverse pyramid, 5x5, Straight sets, Drop sets, Supersets), the app writes that style's numbers into the user's standard sets and reps, the same saved values the gear shows (GYM-89). The style itself is saved in `workout_settings.style` (GYM-38.3).
- When a split style is saved (Push-pull-legs, Upper/lower, Full body, Bro split), the standard is not touched. A new user starts at 10 sets of 12 reps.
- Starting numbers for an exercise keep the GYM-89 order: last time if the exercise was done before and "Use what I did last time" is on; otherwise the standard, which the style has filled; otherwise empty.
- The gear panel "Standard sets and reps" on "Your workout" (GYM-89) and on 5 Workout (GYM-90) still has its minus and plus, so the user can change the standard by hand after the style has filled it.
- New small line at the bottom of the gear panel, on both screens: "Change your style in Workout settings to change the standard reps."
- Data: the standard must hold reps for each set, not one reps number, so a pyramid can be stored (for example a `standard_reps_per_set` list next to the standard sets count in the per-user row from GYM-89). The numbers for each style live in one table or one constant list in the service, so they can be changed in one place.
- Ticket text to change: GYM-89 gets the rule that the style fills the standard, the reps for each set, and the gear line. GYM-90 gets the gear line on the Workout screen. GYM-09 and add that the numbers reach a new exercise through the standard and that last time still wins. GYM-07 says the same. GYM-55: the third source is the standard, which the style fills. GYM-38 adds the gear. In docs/tickets/GYM-98/11-settings.md, replace the Question 4 review line with this answer.
- Answered on 2026-12-05, see the decision lines under Build. Was: the numbers for each of the six set-scheme styles. Ryan has not given them. Draft for him to confirm, taken from GYM-09 and GYM-07:
  - Pyramid 10-8-6-4-2: 5 sets, reps 10, 8, 6, 4, 2 (from GYM-07 and the chip name).
  - Reverse pyramid: 5 sets, reps 2, 4, 6, 8, 10 (the pyramid turned round; GYM-09 says it must match exactly but gives no numbers).
  - 5x5: 5 sets of 5 reps (from the chip name).
  - Straight sets: the same reps on every set. No ticket gives the numbers. GYM-07 uses 3 sets of 10; the gear begins at 10 sets of 12. Ryan to choose.
  - Drop sets: GYM-09 says it sets the reps per set, but no ticket gives numbers. Ryan to choose, or say it leaves the standard alone.
  - Supersets: the same. No ticket gives numbers. Ryan to choose, or say it leaves the standard alone.
- Open point: how the gear panel shows a standard with different reps on each set (a pyramid), and what its one reps minus and plus do then.
- Open point: if the user changed the standard by hand and later picks another set-scheme style, the style writes over the hand change. The gear line points that way, but Ryan has not said it.
- Open point: going from a set-scheme style to a split style, does the standard keep the last numbers or go back to 10 sets of 12? Ryan said "the standard stays".
- Answered on 2026-12-05, see the decision lines under Build. Was: when the AI coach suggests a workout and the user accepts it, do the coach's numbers win over the standard for that workout?
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: for each of the ten styles, save the style, open the gear and confirm the standard shown; add an exercise never done before and confirm it starts at that standard; confirm the gear line shows on "Your workout" and on the Workout screen with the exact words.
- Edge cases: Pyramid 10-8-6-4-2 gives a new exercise 5 sets of 10, 8, 6, 4, 2; 5x5 gives 5 sets of 5; each split style leaves the standard as it was; a brand new user on a split style gets 10 sets of 12; an exercise done before still loads last time, whatever the style; "Use what I did last time" off, every exercise starts at the style's standard; "Use my standard" off and no history gives empty sets; change the standard by hand after the style filled it and confirm the hand change is used; the style is saved by the Save button and also on leaving (Q84), and the standard changes at that moment; the same standard shows on a second device; changing style in the middle of a workout does not change sets already checked off.
- The numbers for Reverse pyramid, Straight sets, Drop sets and Supersets are tested only after Ryan confirms them.
- Formatting checked 10 times at phone, tablet and desktop for Settings, the gear panel with its new line, "Your workout" and the Workout screen.
**Function review** (each is checked before release, per GYM-80)
- A set-scheme style fills the standard sets and reps, a split style leaves them alone, an exercise done before still starts from last time, and the gear shows the line about changing style.
**Acceptance**
- [ ] The style sets your standard sets and reps. Split styles leave it alone. Last time still wins. The gear says where to change it. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-183.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-183.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that each set-scheme style fills the gear's standard with its numbers, that the four split styles leave it alone, that last time still wins, and that the gear line shows on both screens.
- [ ] GYM-183.2 Function review: go through each function review line above and record the result.
---

## GYM-186 Menu: the "New" tag on AI coach goes away after the first open
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken answer to question 89): the "New" tag on the AI coach line goes away after the user opens the AI coach once.
- This ticket records Ryan's final answer to open question 89 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu on phone and tablet, the AI coach line. The computer side menu has no tag (GYM-98, 13-menu.md).
- The tag shows until this user has opened the AI coach screen (screen 10) one time, by any route: the menu line, the bottom bar, the tablet rail, or Ask AI after a workout. After that it never shows again for that user.
- Data: one field per user in Postgres, for example `ai_coach_first_opened_at` on the user's profile row, empty until the first open. The tag shows while it is empty. Kept on the account, so the tag stays gone on a second device and after signing in again.
- Service: the app sets the field once, the first time the AI coach screen opens. Later opens change nothing.
- Ticket text to change: in docs/tickets/GYM-98/13-menu.md, replace "When the tag goes away is under QUESTIONS." with "The tag goes away after the user opens the AI coach once", and change the function review line "shows and goes away by the rule Ryan picks" the same way.
- Open point: the AI coach is a Pro feature (GYM-94). A Free user who taps the line sees the locked card, not the coach. Ryan has not said whether that counts as opening the AI coach once, or whether the tag stays until the real coach opens on Pro.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- New account: the tag shows on the menu at phone and tablet sizes. Open the AI coach once, go back to the menu: the tag is gone. 10 fresh accounts per size.
- The tag is gone whichever way the coach was first opened: menu line, bottom bar, tablet rail, Ask AI after a workout.
- Edge cases: opening the menu many times without opening the coach (the tag stays); sign out and back in (stays gone); a second device (stays gone); opening the coach with no connection, then reconnecting (the tag goes once the open is recorded); a Free user who sees the locked card (per the open point); the computer side menu never shows the tag.
- Layout: the tag sits on the right of the line and does not push or wrap the "AI coach" label at phone or tablet size, and the line looks right with the tag gone.
**Function review** (each is checked before release, per GYM-80)
- The "New" tag shows on the AI coach menu line until the user has opened the AI coach once, then stays gone for that account.
**Acceptance**
- [ ] The "New" tag on the AI coach menu line goes away once the user has opened the AI coach one time.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-186.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-186.1 skill:qa: Follow-up validation: on phone, tablet and web, with 10 new accounts, confirm the "New" tag shows before the first open of the AI coach and never after, on any device.
- [ ] GYM-186.2 Function review: go through each function review line above and record the result.
---

## GYM-187 Menu: a Pro user sees their plan on the full line where Free users see Go Pro
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Decided 2026-12-07: the Pro plan line in the Menu reads "Pro, monthly" or "Pro, yearly" (commit ad9de44, GYM-02).
- Decided by Ryan on 2026-12-05 (open points walk): the computer side menu gets the Go Pro (or plan) line first in the list under the gymbro name.
- Asked for by Ryan: On 2026-12-05, about the Go Pro line (question 91, his last word on it): "No, actually, it should be a full line. It would be more definitive and easier for the user to see." Recorded with it: for a Pro user that line shows their plan and opens the Go Pro page. His earlier answer the same day, a small button in "the upper right hand corner" of the header, is replaced and must not be built.
- This ticket records Ryan's final answer to open question 90 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu, at phone, tablet and computer sizes (the Go Pro line is on all three, GYM-98 13-menu.md).
- The line is a full line across the menu, the first line under the header (the identity header on phone and tablet, GYM-95). It is not a corner button and it is not inside the header.
- Free account: the line reads Go Pro and opens the Go Pro page (2a), as already written.
- Pro account: the same full line, in the same place, shows the plan, Pro, and opens the Go Pro page (2a).
- Data: the account's plan, stored by GYM-75.1 (Free, Pro monthly, Pro yearly, and when it renews) and the plan tables in GYM-94.2. No new field. The line switches as soon as the plan changes, with no sign out.
- On the Go Pro page a Pro user sees their plan and renewal date and no buy button (question 16, confirmed 2026-12-05).
- Ticket text to change: in docs/tickets/GYM-98/13-menu.md, add "The Go Pro line is a full line, the first line under the header. Pro accounts see the same line showing their plan (Pro), and it opens the Go Pro page." In docs/tickets/GYM-98/02a-go-pro.md, replace the text with "An already-Pro user reaches this page from the plan line in the menu, and sees their plan and renewal date with no buy button." GYM-95 gains the Go Pro line and the plan line as the first entry in its list of menu lines.
- Open point: the exact words on the line are not decided (for example "Pro", "Your plan: Pro", or Pro monthly and Pro yearly shown apart). Ryan said only that it shows their plan.
- Open point: Ryan has not said what the line shows after a Pro user cancels but is still inside the paid period (question 17 says the app shows the end date and how many days are left, and does not say where).
- Answered on 2026-12-05, see the decision lines under Build. Was: the computer side menu has no identity header (GYM-95 puts the gymbro name and the account chip there). Ryan has not said what "first line under the header" means on a computer, for example first in the list of menu lines.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- Pro monthly account and Pro yearly account: the menu shows the plan line, not Go Pro, as the first line under the header, and tapping it opens the Go Pro page. 10 times per size, per plan.
- Free account: the menu shows Go Pro as the first line under the header, and tapping it opens the Go Pro page. 10 times per size.
- On the Go Pro page as a Pro user: the plan and renewal date show, there is no buy button, and no purchase can start by mistake.
- Confirm there is no Go Pro or plan button in the upper right corner of the header at any size.
- Edge cases: buy Pro and open the menu straight away (the line has switched without signing out); Pro runs out at the end of the paid period (the line goes back to Go Pro); a cancelled plan still inside its paid period (per the open point); Pro bought on one device shows as Pro on a second device; no connection (the line shows the last known plan); restore purchases turns the line to the plan line; tapping the identity header just above the line still opens Profile, not the Go Pro page.
- Layout: the line runs the full width of the menu like the other lines, does not wrap at phone size, and sits in the same place for Free and Pro at all three sizes.
**Function review** (each is checked before release, per GYM-80)
- The first line under the menu header is a full line that reads Go Pro for a Free account and shows the plan (Pro) for a Pro account, and both open the Go Pro page.
**Acceptance**
- [ ] A Pro user sees a full menu line, first under the header, that shows their plan, Pro, and opens the Go Pro page.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-187.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-187.1 skill:qa: Follow-up validation: on phone, tablet and web, with a Free, a Pro monthly and a Pro yearly account, open the menu 10 times each and confirm the right full line shows first under the header, opens the Go Pro page, and that no corner button exists.
- [ ] GYM-187.2 Function review: go through each function review line above and record the result.
---

## GYM-188 Menu: Go Pro is a full line, the first line under the header
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the computer side menu gets the same Go Pro line, first in the list under the gymbro name.
- Confirmed by Ryan on the mockup walk of 2026-12-05: the menu order is header, Go Pro, Exercises, Profile. This closes the open point about the order with question 93.
- Changed by Ryan on 2026-12-05: the menu line for the Social page reads "Friends", not "Friends and challenges". His words: "friends and challenges is just say friends." Words in quotation marks come from the notes of what he said aloud and may not be word for word. The same wording is used in the desktop side menu. Testing: read the line 10 times at phone, tablet and desktop.
- Mockup: done on 2026-12-05 (phone menu, tablet menu, desktop side menu).
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures: "No, actually, it should be a full line. It would be more definitive and easier for the user to see." Go Pro is a full line across the menu, the first line under the header, not a corner button. For a Pro user that line shows their plan and opens the Go Pro page. A minute earlier he had said "The upper right hand corner."; the full line replaces that.
- This ticket records Ryan's final answer to open question 91 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu, phone and tablet: add Go Pro as a full-width menu line, the first line under the identity header (picture or initial, username with number, Focus). It is a line like the other menu lines, not a small button in the header corner. Nothing is added to the upper right corner of the header.
- Tapping it opens the Go Pro page (screen 2a), the same page every other Go Pro button opens (GYM-75).
- Free user: the line reads Go Pro. Pro user: the same line, in the same place, shows their plan (Pro) and still opens the Go Pro page, where they see the plan and renewal date and no buy button (questions 90 and 16).
- Data: no new table. The app reads the user's plan (Free or Pro) that GYM-94 already keeps, to choose the wording of the line.
- Ticket text to change: GYM-95, start the list of menu lines with "Go Pro is a full line, the first line under the identity header, and opens the Go Pro page; for a Pro user it shows their plan". GYM-02, add Go Pro as the first drawer item. GYM-98.18, add the full Go Pro line to the Menu design at all three sizes.
- Answered on 2026-12-05, see the decision lines under Build. Was: the computer side menu. Ryan's words were about the menu and its header. This ticket assumes the same full line sits first in the computer side menu. He did not say so in so many words.
- Open point: order with question 93. Ryan said Go Pro is the first line under the header, and separately that Exercises is the first menu line, above Profile. Put together the order is header, Go Pro, Exercises, Profile. He did not say it as one sentence, so read it back to him.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each, on phone, tablet and web: open the menu as a Free user and tap Go Pro, the Go Pro page opens. Open the menu as a Pro user, the line shows the plan and opens the Go Pro page. Tapping anywhere along the full width of the line works.
- Formatting, 10 times at phone, tablet and desktop sizes: Go Pro is a full line across the menu, directly under the header and above every other menu line. There is no Go Pro button in the header corner. Nothing overlaps or is cut off on the smallest supported phone.
- Edge cases: a user who buys Pro with the menu open sees the line change without signing out. A Pro user who goes back to Free sees Go Pro again. A cancelled Pro user still inside the paid period sees the plan. A developer account (with the Developer panel line) still has Go Pro first. No signal: the line still shows, using the last known plan. A long username in the header does not push the line off its place.
**Function review** (each is checked before release, per GYM-80)
- Go Pro is a full menu line, first under the header at all three sizes, reads Go Pro for Free and the plan for Pro, and opens the Go Pro page every time.
**Acceptance**
- [ ] Go Pro is a full line across the menu, first under your name and picture. On Pro, it shows your plan and opens Go Pro.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-188.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-188.1 skill:qa: Follow-up validation: on phone, tablet and web, open the menu 10 times as a Free user and 10 times as a Pro user, confirm Go Pro is a full line first under the header, shows the right words, opens the Go Pro page, and matches the approved wire diagram.
- [ ] GYM-188.2 Function review: go through each function review line above and record the result.
---

## GYM-189 Menu: Saved workouts line shows no number until a workout is saved
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the Saved workouts count also shows on the computer side menu once a workout is saved.
- Asked for by Ryan: On 2026-12-05, after seeing the two pictures side by side: "Oh, I like the right." The Saved workouts line shows no number when nothing is saved, and the count box appears once a workout is saved. This replaces his earlier answer, which was to show the number 0.
- This ticket records Ryan's final answer to open question 92 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu, Saved workouts line: when the user has no saved workouts, the line shows its name only, with no number and no empty count box. When the user has one or more, the count box shows at the end of the line with the number (1, 2, 3 and so on). The number 0 is never shown.
- The count is the number of workouts the user has saved with Save as a workout (see the Q97 ticket). It is read from Postgres for the signed-in user, and kept on the device so it shows with no signal.
- The count box appears straight away when the first workout is saved, and goes away straight away when the last saved workout is removed, without reopening the app.
- Tapping the line still opens Pick exercises at the Saved workouts list (GYM-81, GYM-95), also when nothing is saved. The empty list there shows how to save one (question 29).
- Ticket text to change: GYM-95, change "shows how many are saved" to "shows how many are saved, and shows no number when none are saved". GYM-98.18, draw the line in both states.
- Answered on 2026-12-05, see the decision lines under Build. Was: the mockup shows no number on the computer side menu even with workouts saved. Ryan's answer is about the line in general, so this ticket assumes the count box also shows on the computer side menu once a workout is saved. Confirm on the wire diagram.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each, on phone, tablet and web: a new account with nothing saved shows no number. Save one workout, the count box appears and shows 1. Remove it, the count box goes away. Tap the line with nothing saved, Pick exercises opens at the Saved workouts list.
- Formatting, 10 times at phone, tablet and desktop sizes: with nothing saved there is no number, no 0 and no empty box, and the line still lines up with the other menu lines. With workouts saved, the count box sits in the same place and style as the other tags on the menu (the goal on Workout settings, New on AI coach).
- Edge cases: brand new user straight after first sign-in. Count going from 0 to 1 and from 1 to 0. Large counts (9, 10, 99, 100 and more) do not break the line. No signal: the last known count shows, and a user who has saved workouts is not shown the no-number state because the count is unknown. Two devices: saving on one makes the count box appear on the other after sync. The count never includes finished workouts that were not saved (Q97).
**Function review** (each is checked before release, per GYM-80)
- The Saved workouts line shows no number when nothing is saved, shows the real count once one is saved, never shows 0, and opens the Saved workouts list.
**Acceptance**
- [ ] With nothing saved, the Saved workouts line shows no number. The count appears once you save a workout.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-189.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-189.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that the Saved workouts line shows no number with nothing saved, the right number after each save and removal, never a 0, and that the line opens the Saved workouts list.
- [ ] GYM-189.2 Function review: go through each function review line above and record the result.
---

## GYM-190 Menu: Exercises is the first line on phone and tablet, above Profile
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): Exercises in the menu during a workout opens Pick exercises. The workout keeps running and the Resume bar stays.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken answers to the open questions): Exercises is the first line of the phone and tablet menu, above Profile.
- This ticket records Ryan's final answer to open question 93 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu, phone and tablet: add an Exercises line as the first menu line, directly above Profile. The computer side menu already has it in that place, so all three sizes list the menu lines in the same order.
- Tapping Exercises opens Pick exercises (screen 4), as GYM-81 says.
- The Go Pro line (Q91, final answer 2026-12-05) is a full line and the first line under the identity header. Exercises comes straight after it, so the order is identity header, Go Pro, Exercises, Profile, then the rest as GYM-95 lists them. Ryan gave the two answers separately, so read the order back to him.
- Data: none. No service call beyond what Pick exercises already makes.
- Ticket text to change: GYM-95, start the list of menu lines with "Exercises opens Pick exercises" before "Profile opens Profile". GYM-02, put Exercises first in the drawer items. GYM-98.18, add the Exercises line to the phone and tablet Menu design.
- Answered on 2026-12-05, see the decision lines under Build. Was: with a workout in progress, does Exercises in the menu open Pick exercises or the workout in progress? GYM-81 says the bottom bar Workout button opens the workout in progress, but says nothing of this for the menu line. Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each, on phone, tablet and web: open the menu, tap Exercises, Pick exercises opens. Back returns to where the user was.
- Order, 10 times at phone, tablet and desktop sizes: Exercises is above Profile, and the order of the menu lines is the same at all three sizes.
- Edge cases: Free and Pro users both see the line (picking exercises is on the Free plan, GYM-94). A developer account has the same order with Developer panel further down. With muscle groups already picked, the line opens Pick exercises with those picks kept (GYM-83). On the smallest supported phone every line still fits or scrolls, and Sign out is reachable. No signal: the line still opens Pick exercises with what is on the device.
**Function review** (each is checked before release, per GYM-80)
- Exercises is the first menu line above Profile on phone, tablet and computer, and opens Pick exercises every time.
**Acceptance**
- [ ] On phone and tablet, Exercises is the first line of the menu, above Profile, the same as on the computer.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-190.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-190.1 skill:qa: Follow-up validation: on phone, tablet and web, open the menu 10 times, confirm Exercises is the first line above Profile at every size and opens Pick exercises each time.
- [ ] GYM-190.2 Function review: go through each function review line above and record the result.
---

## GYM-191 Leaderboard: sort by either column, opens on weight moved, opening sort is a setting
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): tapping the same column heading again flips the order (lowest first), with an arrow on the heading showing which way.
- Decided by Ryan on 2026-12-05 (open points walk): on the All exercises board the ratio column is hidden and the list sorts by weight moved. The ratio shows when one exercise is picked. If the opening sort setting is the ratio, All exercises still opens on weight moved.
- Confirmed by Ryan on the mockup walk of 2026-12-05: when the list is sorted by the ratio, lifters who hide their ratio are placed at the bottom of the list, for now. His words: "let's roll with that right now. We can change it later." Words in quotation marks come from the notes of what he said aloud and may not be word for word. This rule may change.
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures: "This should be a setting in the settings, but it should open as default on weight." The Leaderboard can be sorted by either column, weight moved or the ratio. It opens sorted by weight moved by default. Which sort it opens on is a setting in Settings. Where exactly in Settings is not decided.
- This ticket records Ryan's final answer to open question 94 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the ranked list: the two column headings, Weight moved and the ratio (best set divided by body weight), can each be tapped to sort the list by that column. The heading in use is marked so the user can see which sort is on.
- Opening sort: the page opens sorted by the user's saved choice. Until the user changes the setting, that choice is weight moved.
- The setting: a control in Settings, "Leaderboard opens sorted by", with two choices, Weight moved (the default) and the ratio. Changing it changes what the Leaderboard opens on the next time it is opened. Tapping a heading on the Leaderboard changes the sort for now and does not change the setting.
- The rank numbers (1, 2, 3) are worked out again for the sort in use, and the user's own row stays highlighted. Sorting works together with every other choice on the page: Friends or World, the Compare on exercise, the time range and the weight classes. Changing any of those keeps the sort in use.
- Data: ranks are worked out on the server (GYM-68), so the ranking query in GYM-68.1 takes a sort choice (weight moved or ratio). The opening sort is kept per user in Postgres (proposed: one field on the user's settings row, default weight moved), so it is the same on every device, and kept on the device for use with no signal.
- Privacy (GYM-46): a lifter who hides the ratio shows a dash. GYM-21 says such users "can't rank on this column". The hidden ratio must never be sent to other users, and the order of rows must not give it away.
- The plain-words sentence under the list (GYM-68) also says which column the list is sorted by.
- Ticket text to change: GYM-68, replace "the list is always sorted by weight moved for the current choices" with "the list is sorted by weight moved or by the ratio, whichever column the user picks; it opens on weight moved unless the user has changed the opening sort in Settings". GYM-68, the hand-calculated check covers both sorts. GYM-68, add that the opening sort comes from the setting. GYM-21 stay as they are. Add the sort control to the Leaderboard design and the setting to the Settings design (GYM-98.18).
- Open point: where in Settings the setting goes. Ryan has not decided. The tickets use the word Settings for two places: Workout settings (screen 11) and the settings part of Profile (GYM-95). Ask him which, and mark the spot on the wire diagram.
- Open point: the field name and place for the saved choice are a proposal for the builder, not something Ryan decided.
- Open point: a Free user sees the Leaderboard as a locked card. Whether the setting shows for Free users (it would do nothing for them) is not decided.
- Open point: where lifters with a hidden ratio (the dash) go when sorting by ratio: left out of the list, or listed at the bottom with no rank number. GYM-21 says only that they cannot rank on that column.
- Answered on 2026-12-05, see the decision lines under Build. Was: whether tapping the same heading again flips the order (highest first to lowest first). Ryan did not ask for it. Build highest first only unless he says so.
- Answered on 2026-12-05, see the decision lines under Build. Was: on the "All exercises" board the ratio of one best set is not clearly defined. Confirm what the ratio column shows there, or whether ratio sort is only offered when one exercise is picked.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each, on phone, tablet and web: tap Weight moved, the list is in weight moved order. Tap the ratio heading, the list is in ratio order. Rank numbers and the highlighted own row are right each time.
- Opening sort, 10 times each, on phone, tablet and web: a new account opens the Leaderboard on weight moved. Change the setting to the ratio, close and reopen the app, the Leaderboard opens on the ratio. Change it back, it opens on weight moved. Tapping a heading on the Leaderboard does not change the setting.
- Hand check: for at least 20 combinations of exercise, time range, Friends or World and weight class, the order under each sort matches hand-calculated numbers (this widens the GYM-68 check to both sorts).
- Formatting, 10 times at phone, tablet and desktop sizes: both headings can be tapped with a thumb, the marked heading is clear, no column is cut off on the smallest supported phone, and the setting shows its current choice clearly.
- Edge cases: two lifters with the same weight moved or the same ratio (order must be the same every time). A lifter with a hidden ratio, and the user's own row when their own ratio is hidden, also when the user's opening sort is the ratio. A lifter with no body weight on record. Only one person on the board, and nobody on the board (the nothing-to-show message still appears). Sort kept after changing Friends or World, the exercise, the time range and the weight class. A held "Pending review" lift stays out of both sorts (GYM-21). Setting changed on one device shows on a second device after sync. Setting changed with no signal is kept and sent later. Arriving on the Leaderboard after a workout (GYM-78) uses the same opening sort. Slow connection: the list does not show a half-sorted state. Free user: the page still shows the locked card, with no sort control (GYM-94).
**Function review** (each is checked before release, per GYM-80)
- The Leaderboard sorts by either column on the user's tap, opens on weight moved unless the setting says otherwise, ranks match hand-calculated numbers for both, and hidden ratios stay hidden.
**Acceptance**
- [ ] The Leaderboard sorts by either column and opens on weight moved. Which sort it opens on is a setting in Settings.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-191.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-191.1 skill:qa: Follow-up validation: on phone, tablet and web, sort the Leaderboard by each column 10 times across the 20 hand-calculated combinations, confirm it opens on weight moved by default and on the ratio after the setting is changed, confirm ranks, the own-row highlight and the dash rows are right, and confirm no hidden ratio can be worked out from the order.
- [ ] GYM-191.2 Function review: go through each function review line above and record the result.
---

## GYM-192 Saved workouts: a finished workout is saved only when the user taps Save as a workout
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): tapping Save as a workout twice keeps one copy. Any finished workout opened on Stats has the button, so it can be saved later.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken answers to the open questions): finished workouts are saved only when the user taps Save as a workout. On 2026-12-04 he also said Repeat a recent workout stays out, and that Save as a workout saves and stays on Stats.
- This ticket records Ryan's final answer to open question 97 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 6 Stats, the "Finish up this workout" card (Pro), and the short finish summary (Free): Save as a workout is the only thing that puts a finished workout into the Saved workouts list. Finishing a workout by itself adds nothing to that list.
- What is still recorded for every finished workout: the workout session and its logged sets (`workout_sessions`, `set_logs` in GYM-01.2), because Stats, the Leaderboard and "Last session" need them. This answer is about the reusable saved copy only, not about the workout history.
- What Save as a workout stores: the name if one was given (if blank, the muscle groups and the date, as GYM-51 says), the muscle groups, the exercises in order, and the sets, reps and weight. After saving, the user stays on Stats (decisions.md).
- Data: GYM-01 has no table for this. Proposed: a `saved_workouts` table (user, name, muscle groups, created_at) and a `saved_workout_exercises` table (saved workout, exercise, position, sets, reps, weight), with row-level security so users see only their own rows. A row is written only by the Save as a workout action. `skill:offline-sync` queues the save when there is no signal.
- The Saved workouts list on Pick exercises (GYM-81.4) and the count on the menu line (Q92) read from this table only.
- Ticket text to change: GYM-51, replace with "A finished workout is saved as a plan only when the user taps Save as a workout (Ryan, question 97)". GYM-51.5, change "Save every finished workout as a plan" to "Save a workout as a plan when the user taps Save as a workout", and drop "a query for the last 10 plans". GYM-51 and GYM-44 still describe the last 10 list, which GYM-81 removed, so they go with the GYM-99 clean-up. GYM-01, add the two tables.
- Answered on 2026-12-05, see the decision lines under Build. Was: tapping Save as a workout twice on the same finished workout. One saved copy with the button changing to "Saved", or two copies? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: whether the user can still save a finished workout later, after leaving Stats. The answer only covers the button on the finish screen.
- Open point: a workout the AI coach proposes and the user accepts (GYM-78) is also "saved". Whether it appears in the Saved workouts list is question 96, not this answer.
- Open point: the table names above are a proposal for the builder, not something Ryan decided.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each, on phone, tablet and web: finish a workout and tap Done without saving, the Saved workouts list and the menu count do not change. Finish a workout and tap Save as a workout, exactly one new saved workout appears with the same exercises in order and the same sets, reps and weight, and the user stays on Stats.
- Check in Postgres each time: no row is added to the saved workouts table by Finish alone, and one row set is added by Save as a workout. The session and set logs are written in both cases.
- Formatting, 10 times at phone, tablet and desktop sizes: the Save as a workout button on the finish-up card and on the Free summary is fully visible, is not covered by the floating Done button, and shows clearly that the save happened.
- Edge cases: Free user on the short summary and Pro user on the full Stats page. Saving with a name, and with no name (listed by muscle groups and date). Save with no signal, then reconnect: one copy, no duplicate. Back to the workout after saving, add a set, finish again. A workout stopped with Stop workout on Home is never saved. An unfinished workout from an earlier day (GYM-93) is not saved by itself when it is closed. Stats and Last session still show a finished workout that was not saved. A workout with one exercise, and one with many. Closing the app on the Stats screen without tapping Save leaves nothing saved.
**Function review** (each is checked before release, per GYM-80)
- Finishing a workout never adds to Saved workouts by itself, Save as a workout adds exactly one correct copy, and workout history for Stats is kept either way.
**Acceptance**
- [ ] A finished workout goes into Saved workouts only when the user taps Save as a workout. Nothing is saved there by itself.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-192.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-192.1 skill:qa: Follow-up validation: on phone, tablet and web, finish a workout 10 times without saving and 10 times with Save as a workout, and confirm in the app and in Postgres that only the tapped ones are in Saved workouts while every session still shows in Stats.
- [ ] GYM-192.2 Function review: go through each function review line above and record the result.
---

## GYM-193 100 exercise model test: seven strength groups now, Cardio and Stretching later
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Asked for by Ryan: "The 100 exercise test covers the seven strength groups now; Cardio and Stretching when they are built." Answered by voice on 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which of the two days).
- This ticket records Ryan's final answer to open question 98 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- No screen or control changes. This is a test scope change for the GYM-54.6 validation.
- Change GYM-54.6 to read: open a sample of 100 exercises across the seven strength groups (Chest, Back, Shoulders, Arms, Legs, Glutes, Core) on iPhone, Android and web, confirm each plays its own model, and review the fix list. Cardio and Stretching are added to this test when their models are built (GYM-34, GYM-36).
- The sample is drawn from the exercise catalog in Postgres (the catalog columns from GYM-54.3: model file, length, still image, version), filtered to the seven strength groups, with every one of the seven groups present in the sample.
- Add one check task line to GYM-34 and one to GYM-36: when this group's models are built, run the same model test (each exercise plays its own model on iPhone, Android and web) for this group.
- Add a note to GYM-99 that GYM-54.6 keeps the words "seven strength groups" on purpose, so the clean-up does not change it to nine.
- No new table and no new service call.
- Open point: how the 100 are split across the seven groups (even split, or in proportion to group size) and whether the sample is fixed or drawn fresh each run. Ryan has not said.
- Open point: how many Cardio and Stretching exercises are tested when those groups are built. Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule. The sample builder function is run 10 times. Each run must return exactly 100 exercises, all from the seven strength groups, with all seven groups present and no exercise listed twice.
- Each of the 100 exercises is opened on iPhone, Android and web and must play its own model, not a test model. The open and play function is tested 10 times.
- Layout of the Exercise page with the model playing is checked 10 times at phone, tablet and desktop sizes.
- Edge cases: an exercise on the fix list (reported, not counted as a pass); a strength group with very few models; a Cardio or Stretching exercise in the catalog with no model yet (must be left out of the sample, and must not fail the test); the sample run before the catalog is fully filled.
- Confirm GYM-34 and GYM-36 each carry the later model test line.
**Function review** (each is checked before release, per GYM-80)
- The sample builder returns 100 strength exercises covering all seven groups every time, and the Cardio and Stretching test is written into GYM-34 and GYM-36 so it is not forgotten.
**Acceptance**
- [ ] The 100 exercise model test covers the seven strength groups now, and Cardio and Stretching get tested when they are built. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-193.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-193.1 skill:qa: Follow-up validation: confirm GYM-54.6 names the seven strength groups, the sample has 100 exercises with all seven groups and no Cardio or Stretching, each plays its own model on iPhone, Android and web (10 runs), and GYM-34 and GYM-36 carry the later test.
- [ ] GYM-193.2 Function review: go through each function review line above and record the result.
---

## GYM-194 Screen 11 is one screen called Workout settings
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Decided 2026-12-07: standard rests: Muscle size 60 to 90 seconds, Strength 2 to 5 minutes, Endurance 30 to 60 seconds, Fat loss 30 to 60 seconds, General fitness 60 to 90 seconds, then (evening) HIIT 15 to 30 seconds and One-rep max 3 to 5 minutes. Both lines show after Save (kept). The notes under each goal card are removed (docs/changes/GYM-194-workout-settings.md).
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): the gear line on Pick exercises and on the Workout screen is one more way into Workout settings (see GYM-183).
- Decided by Ryan on 2026-12-05 (open points walk): the menu lines "Workout settings" and "Settings" keep their names for now.
- Asked for by Ryan: "One screen called Workout settings." Answered by voice on 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which of the two days).
- This ticket records Ryan's final answer to open question 99 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 11 is the goal and style screen. Its title, its route name, its menu line and every button that leads to it use the name "Workout settings". There is no other screen called "Settings".
- It is reached from the "Workout settings" line on Profile, the "Workout settings" line in the Menu and the computer side menu, and the Change link on the Home focus tag. All three open the same screen.
- The menu line "Settings" stays as it is in GYM-95: it opens Profile. It is not renamed by this ticket.
- Ticket text to change: GYM-69 "11. Settings" becomes "11. Workout settings". GYM-81 "opens Settings" becomes "opens Workout settings". GYM-95 "opens Settings (screen 11)" becomes "opens Workout settings (screen 11)". GYM-87, GYM-98.15 and GYM-77 change "11 Settings" to "11 Workout settings".
- The file docs/tickets/GYM-98/11-settings.md is named in GYM-98.15. Its heading and text should use the new name too.
- Data: no change. The screen reads and writes the user's row in the workout settings table (GYM-38.3, called `WorkoutSettings` in GYM-01) through the update call in GYM-38.3.
- Answered on 2026-12-05, see the decision lines under Build. Was: with a menu line "Workout settings" that opens screen 11 and a menu line "Settings" that opens Profile, the two names are close. Ryan has not asked for the "Settings" line to be renamed or removed, so it is left alone.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule. Each way in (Profile line, Menu line, computer side menu line, Change on the Home focus tag) is used 10 times and must land on the same screen with the title "Workout settings".
- The menu line "Settings" is tapped 10 times and must open Profile, not screen 11.
- The back button on Workout settings is used 10 times and returns to where the user came from.
- Layout of the screen, its title and the menu lines is checked 10 times at phone, tablet and desktop sizes.
- Search the app text, the route list, the storyboard and frontend-tickets.md: no place calls screen 11 "Settings" alone.
- Edge cases: opening it from the Home Change link while a workout is in progress; opening it from the search box result if search lists screens; a deep link or browser address for the screen on web uses the new name; the tablet rail, which has no menu lines of its own.
**Function review** (each is checked before release, per GYM-80)
- One screen, one name: every way in opens the same Workout settings screen, and the "Settings" menu line still opens Profile.
**Acceptance**
- [ ] Screen 11 is one screen, and it is called Workout settings everywhere. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-194.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-194.1 skill:qa: Follow-up validation: on phone, tablet and web, open screen 11 from Profile, the Menu, the side menu and the Home Change link 10 times each, confirm the title is "Workout settings" every time, and confirm no ticket or screen calls it "Settings" alone.
- [ ] GYM-194.2 Function review: go through each function review line above and record the result.
---

## GYM-195 One goal only, shown as the focus tag on Home
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the tag on Home reads "Your goal: muscle size" (was "This week's focus"). Change next to it opens Workout settings. Workout settings says the goal shows on Home with a Change link. Ryan chose the recommended option.
- Decided by Ryan on 2026-12-05 (open points walk): a brand new person's Home focus tag shows the starting goal, Muscle size. No extra "Set your workout focus" card.
- Asked for by Ryan: "One goal only, shown as the focus tag on Home." Confirmed by Ryan on 2026-12-05 when the answer was read back to him.
- This ticket records Ryan's final answer to open question 100 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- The user has one goal (Strength, Endurance, HIIT, One-rep max or Muscle size). It is picked on Workout settings (screen 11). There is no second value for the week.
- Home shows the goal as the focus tag on the Home card ("This week's focus: muscle size") with a Change link. Change opens Workout settings. The tag keeps the words "This week's focus" (Ryan's answer in GYM-81). The tag is plain text and only Change opens anything.
- The tag updates as soon as the goal is saved. On Workout settings the goal is saved by the Save button and also by leaving the screen (question 84, changed 2026-12-05).
- The same one goal is shown on the account chip and identity header ("Focus:"), on the Workout settings menu line, and is the value used by the sequencer and rep targets (GYM-09), the AI coach (GYM-19) and stats.
- Data: the workout settings table keeps goal, style and when they were set. The `weekly_focus` and `focus_set_at` fields are removed from GYM-01 and from GYM-38.3. The update call in GYM-38.3 saves goal and style only.
- Ticket text to change: GYM-38, remove the weekly focus switch and its acceptance line, and rename the ticket to drop "weekly focus switch". GYM-09 becomes "the goal sets the rep and rest ranges", and becomes "Changing the goal changes the next suggestions and rep targets immediately". GYM-19 becomes "goal and style (GYM-38)". GYM-02 loses the switch. Line 149 drops "and weekly focus switch". The GYM-99 clean-up list already carries the GYM-38.3 and GYM-19 changes.
- Remove the sentence about the quick weekly switch on the Workout tab from the Workout settings screen text (already written in 11-settings.md).
- Answered on 2026-12-05, see the decision lines under Build. Was: GYM-38 says that until the user picks, Home shows a "Set your workout focus" card and the app uses a balanced default (Muscle size, full body, straight sets). Ryan has not said whether a new user sees that card or the focus tag with the default goal.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule. Change the goal on Workout settings 10 times, covering all five goals. Each time the Home tag, the account chip, the menu line, the next suggestions and the rep targets all show the new goal.
- Tap Change on the Home tag 10 times. It opens Workout settings each time, and Back returns Home.
- Confirm no screen has a weekly focus switch and the database has no weekly focus field. Run the save call 10 times and read the row back.
- Layout of the Home tag and the Workout settings screen is checked 10 times at phone, tablet and desktop sizes, including the longest goal name.
- Edge cases: a new user who has never picked a goal; changing the goal while a workout is in progress (sets already checked must not change); changing the goal and leaving with Back in place of Save (the new goal is kept and the tag shows it); changing the goal offline, then syncing; the same account open on two devices; an old row that still has a weekly focus value different from the goal (which one is kept must be decided before the field is dropped); the AI coach answer after a goal change uses the new goal.
**Function review** (each is checked before release, per GYM-80)
- One stored goal drives the Home focus tag, the sequencer, the AI coach and stats, and nothing in the app or the database keeps a second weekly value.
**Acceptance**
- [ ] There is one goal only. You pick it in Workout settings, and Home shows it as the focus tag. No separate weekly focus.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-195.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-195.1 skill:qa: Follow-up validation: on phone, tablet and web, change the goal 10 times and confirm the Home focus tag, account chip, menu line, suggestions and AI coach all use the one goal, and that no weekly focus switch or field exists anywhere.
- [ ] GYM-195.2 Function review: go through each function review line above and record the result.
---

## GYM-196 AI coach: one button, Add to today's workout
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Decided 2026-12-07: an answer that only suggests new numbers for an exercise already in today's workout shows "Update today's sets" instead of Add to today's workout.
- Decided by Ryan on 2026-12-05 (open points walk): Add to today's workout brings the coach's sets, reps and starting weight with the exercises. The person can still change them.
- Decided by Ryan on 2026-12-05 (open points walk): during a workout, Add to today's workout puts the coach's exercises at the end. Checked sets are not touched, and Undo takes the new ones out.
- Asked for by Ryan: "One button." Confirmed by Ryan on 2026-12-05: the AI coach has one button, called Add to today's workout.
- This ticket records Ryan's final answer to open question 101 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 10 AI coach. An answer that suggests exercises shows one button under it, "Add to today's workout". There is no "Apply to workout" button anywhere in the app.
- Tapping it adds the suggested exercises to today's workout (the same picked for today list used by Pick exercises and the Workout screen, GYM-44 and GYM-83). An Undo is offered and takes the added exercises back out.
- Exercises already picked for today, and their sets, reps and weights, are kept (GYM-83). An exercise that is already in today's workout is not added twice.
- Data: the suggestion comes from the coach answer saved in `CoachMessage` (the `suggested_plan` field, GYM-01). The add writes to today's picks through the same call Pick exercises uses. No new table.
- Ticket text to change: GYM-19, remove the sentence about the "Apply to workout" button. GYM-19, remove "and "Apply to workout" fills the player correctly". GYM-19.5 is replaced by GYM-79.5 and closed with a note. The GYM-99 clean-up list already carries this. Add one line for the button to docs/tickets/GYM-98/10-ai-coach.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: the mockup answer lists each exercise with numbers ("4 × 8 to 10, start at 45 lb"). Ryan chose one button, but he has not said whether the one button also carries the suggested sets, reps and starting weight into the workout, or whether the numbers come from the user's standard and last time settings (GYM-89, and question 86 as changed on 2026-12-05).
- Answered on 2026-12-05, see the decision lines under Build. Was: what the button does when a workout is already in progress (add to the end of the running workout, or ask first). Ryan has not said.
- Open point: on an answer that suggests only numbers for an exercise already in today's workout (the old "Apply to workout" case), whether the button shows at all. Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule. Tap Add to today's workout 10 times on answers with one, three and many suggested exercises. Each time the exercises show in today's workout on Pick exercises and on the Workout screen, and the picked count goes up by the right number.
- Tap Undo 10 times. Only the exercises just added are removed, and earlier picks and their sets, reps and weights are unchanged.
- Search every screen and frontend-tickets.md: the words "Apply to workout" appear nowhere.
- Layout of the answer card and the button is checked 10 times at phone, tablet and desktop sizes, including a long list of exercises.
- Edge cases: a suggested exercise already picked for today (no duplicate); nothing picked yet today; a workout in progress with sets already checked; tapping the button twice quickly; Undo after leaving the AI coach page and coming back; no connection when the button is tapped; a Free user reaching the AI coach (locked card, GYM-94); an answer with no exercises (no button shown); the next day, when today's picks have reset.
**Function review** (each is checked before release, per GYM-80)
- One button on a coach answer adds the suggested exercises to today's workout and can be undone, and the old Apply to workout button and task are gone.
**Acceptance**
- [ ] The AI coach has one button, Add to today's workout. There is no separate Apply to workout button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-196.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-196.1 skill:qa: Follow-up validation: on phone, tablet and web, use Add to today's workout and Undo 10 times each, confirm the exercises land in today's workout with no duplicates and earlier picks kept, and confirm no "Apply to workout" button exists.
- [ ] GYM-196.2 Function review: go through each function review line above and record the result.
---

## GYM-197 A number chosen on Pro is held for good, and others with the same name are told it is taken (add to GYM-94)
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a number chosen on Pro moves with the owner to a new profile name when that pair is free. If it is taken, they pick a different number, and the old pair is let go.
- Decided by Ryan on 2026-12-05 (open points walk): when an account is deleted, its name and number is free for others right away.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), asked by Ryan during question 73: a number chosen on Pro stays with that person for good, even back on Free. A new person with the same name who wants that number is told the name and number is taken and must pick a different number. He asked for this to go on the Pro plan ticket GYM-94 with a test.
- This ticket records Ryan's final answer to a point Ryan raised during the read back (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Tag number box (Pro), and the first-login name step.
- The pair (profile_name, tag_number) stays on the owner's `User` row whatever plan they are on. Dropping to Free never clears it, frees it or gives it to anyone. The kept number is already part of task GYM-94.2.
- When another Pro user with the same name types that number, the live check and the Save both answer taken. The page shows that the name and number is taken and asks for a different number. Nothing is saved.
- The random number given to Free users (first login, and the name clash in question 72) never hands out a pair that is held. The unique index on the pair (GYM-11.6) is the final guard.
- Ticket text to change in GYM-94: add to "A new person with the same name who wants that number is told the name and number is taken and must pick a different number." Add a function review line and an acceptance line for it, and add the test below to GYM-94.6.
- Answered on 2026-12-05, see the decision lines under Build. Was: if the owner later changes their profile name, Ryan has not said whether the chosen number goes with them to the new name, or what happens if it is taken there (see question 72).
- Answered on 2026-12-05, see the decision lines under Build. Was: if the owner deletes their account, Ryan has not said whether the name and number becomes free for others.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and the Profile layout with the taken message is checked 10 times at phone, tablet and desktop sizes.
- User A on Pro chooses Sam#7777, then goes back to Free. A still shows as Sam#7777 everywhere, 10 times.
- User B, named Sam, on Pro, types 7777: sees that the name and number is taken, must pick another number, and nothing is saved, 10 times.
- B picks a free number (for example 7778) and it saves.
- A returns to Pro: still Sam#7777, and can change it again (within the 30 day limit).
- Edge cases: B types sam with different capitals (still taken); A has been on Free for a long time (still held); A and B press Save on the same pair at the same moment (only the holder keeps it); a new Free user named Sam is never given 7777 by the app at first login or on a name clash; a person with a different name can take 7777; calling the save RPC directly for the held pair is refused.
**Function review** (each is checked before release, per GYM-80)
- A number chosen on Pro is never lost or reused: the owner keeps it on Free and on Pro, and anyone else with the same name is told it is taken and picks another.
**Acceptance**
- [ ] A number chosen on Pro is yours for good, even on Free. Someone else with that name is told it is taken.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-197.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-197.1 skill:qa: Follow-up validation (add to GYM-94.6): on phone, tablet and web, check 10 times that a number chosen on Pro is kept on Free and that another person with the same name is refused that number with a clear message.
- [ ] GYM-197.2 Function review: go through each function review line above and record the result.
---
## GYM-199 Home: a "Pro ends" card in the last 14 days of a cancelled Pro
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk, GYM-117): when Pro is cancelled, the "Pro ends" line also shows as a card on Home, only in the last 14 days before Pro ends. He asked for its own ticket: "Make sure it's a ticket that we can test as well." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Screen 3 Home: a card reading, for example, "Pro ends on 14 January. 9 days left." with a Keep Pro button that opens the store or web billing. On the last day it reads "Pro ends today".
- It shows only while the plan is cancelled and not yet ended, and only in the last 14 days. Days are counted in the user's time zone. If renewal is turned back on, the card goes away.
- Ryan's rule: the card must not get in the way of anything that works on Home, and no text may bleed over. Ryan: "it doesn't interfere with any of the working items and it doesn't bleed over to things." It never covers or pushes into the muscle group tiles, the Start workout card, the search box, the Resume bar or the bottom bar.
- Data: reads the will renew flag and the end date from the plan row (GYM-117). No new table. The server decides, not the device.
- Mockup: add the card to Home at all three sizes (second mockup pass).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: a cancelled plan 20 days from its end shows no card; 14 days from its end shows the card; 1 day shows the right count; the last day shows "Pro ends today"; turning renewal back on removes the card; a plan that is not cancelled never shows it. A test plan whose end date can be moved is used, so nobody waits real days.
- Keep Pro opens the right store or web billing on each platform, 10 times.
- Formatting checked 10 times at phone, tablet and desktop: the card covers nothing, pushes nothing off screen, and no text is cut off or bleeds over, with the longest month name and a two digit day count.
**Function review** (each is checked before release, per GYM-80)
- A cancelled Pro shows a Pro ends card on Home only in its last 14 days, and the card never gets in the way of anything on Home.
**Acceptance**
- [ ] The Home card shows only in the last 14 days of a cancelled Pro, with the date and days left. Right?
- [ ] The card never covers or pushes anything on Home, and no text bleeds over.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-199.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-199.1 skill:qa: on phone, tablet and web, move a test plan's end date through 20, 14, 1 and 0 days left, 10 times each, and confirm the card shows only in the last 14 days, reads right, and covers nothing on Home.
- [ ] GYM-199.2 Function review: go through each function review line above and record the result.
---

## GYM-200 Email and phone notification 30, 14 and 3 days before a cancelled Pro ends
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:rust-service`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro, notifications
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk, GYM-117): "An email and a phone notification thirty days, fourteen days, and three days." Then: "Make that a ticket" and "we'll have to test it." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- When a Pro plan is cancelled and not yet ended, the app sends one email and one phone notification at each of three points: 30 days, 14 days and 3 days before Pro ends.
- A message is only sent if that point is still ahead when the person cancels. A monthly plan cancelled with 20 days left gets the 14 day and 3 day messages only. (Claude's reading, told to Ryan.)
- Each message says the date Pro ends and has one button or link to keep Pro, which opens the store or web billing.
- If the person turns renewal back on, no more messages are sent. Each message is sent once, never twice.
- A Rust service runs the schedule from the plan row (GYM-117) on the server. Email goes through the app's email sender; phone notifications through the app's push service. The phone notification follows the person's notification setting.
- Data: one small table or fields recording which of the three messages were sent for that plan period, so none is sent twice.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times for the email and 10 times for the phone notification at each send point (30, 14 and 3 days), using a test plan whose end date can be moved.
- Edge cases: cancelled with less than 30 days left (no 30 day message); cancelled with less than 3 days left (no message); renewal turned back on between messages (no more messages); the service restarted near a send time (no double send); notifications switched off on the phone (email still sent).
- Formatting checked 10 times at phone, tablet and desktop for the email and the notification text: nothing cut off, the date and button readable.
**Function review** (each is checked before release, per GYM-80)
- A cancelled Pro gets an email and a phone notification 30, 14 and 3 days before it ends, each once, and none after renewal is turned back on.
**Acceptance**
- [ ] Email and phone notification go out 30, 14 and 3 days before a cancelled Pro ends. Right?
- [ ] No message is sent twice, and none after renewal is turned back on.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-200.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-200.1 skill:qa: with test plans whose end date can be moved, check 10 times each that the 30, 14 and 3 day email and phone notification arrive once, that skipped points send nothing, and that turning renewal back on stops them.
- [ ] GYM-200.2 Function review: go through each function review line above and record the result.
---

## GYM-201 Recently removed workouts: a removed saved workout can be restored for 30 days
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile, Settings card; 4 Pick exercises, Saved workouts
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk, GYM-127): a removed saved workout is kept for 30 days in a Recently removed list where it can be brought back. Ryan placed it in Settings: "probably settings, actually." Then: "we gotta add that to the wire, to tickets. And we also gotta test it." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Screen 9 Profile, Settings card: a line "Recently removed workouts". The exact spot inside the Settings card is Claude's choice, told to Ryan.
- Tapping it opens a list. Each row shows the workout name, how many days are left, and a Restore button. An empty list says "Nothing removed in the last 30 days."
- Restore puts the workout back in Saved workouts with the same exercises and numbers.
- After 30 days the workout leaves the list and cannot be restored. Its contents are kept out of sight until 90 days after removal only so its share link still works (GYM-127), then deleted.
- Data: a removed time on the saved workout row; the list and the 30 and 90 day rules are worked out on the server.
- Wire diagram: add the line to the Profile screen with this ticket's number. Mockup: add it to Profile (second mockup pass).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: remove a workout and see it in the list with 30 days left; Restore it and see it back with the same exercises and numbers; the coach row removed and restored the same way.
- After 30 days (a date that can be moved) the workout is gone from the list and cannot be restored; its share link still works until day 90, then stops.
- Formatting checked 10 times at phone, tablet and desktop for the Settings line and the list: long workout names, 30 rows, nothing cut off or covering a button.
**Function review** (each is checked before release, per GYM-80)
- A removed saved workout can be restored from Recently removed workouts in Settings for 30 days.
**Acceptance**
- [ ] Recently removed workouts in the Settings card on Profile lists removed workouts for 30 days with Restore. Right?
- [ ] After 30 days a workout cannot be restored.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-201.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-201.1 skill:qa: on phone, tablet and web, remove and restore saved workouts 10 times each, move the date past 30 days and confirm they cannot be restored, and check the list layout at all three sizes.
- [ ] GYM-201.2 Function review: go through each function review line above and record the result.
---

## GYM-202 Switching lb and kg converts past workouts, stats and the Leaderboard
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile (Body, units); 5 Workout; 6 Stats; 7 Leaderboard
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk): he asked whether he can change from pounds to kilograms after submitting a workout. No ticket covered past workouts. His rule: "It should use the exact measurement and do a point." Then: "We got to make sure that it can fit." and "No styling." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- When the units switch on Profile changes, every past workout, Stats and the Leaderboard show weights in the unit now selected.
- The conversion is exact and is shown with one decimal digit. 100 lb shows as 45.4 kg.
- The weight is stored exactly as entered, with its unit, so switching back shows the original number with no rounding drift (100 lb shows 100 lb again).
- Ryan's fit rule, read back to him and confirmed: the longer numbers must fit everywhere a weight shows, and the screen keeps its look. The app does not shrink text or change the layout to squeeze a number in; the space is made big enough from the start.
- Data: weights keep the value and unit as entered; conversion is done for display. Leaderboard ranking compares real weights, so the unit never changes a rank.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: log in lb, switch to kg, check past workouts, Stats and the Leaderboard show the exact converted value with one decimal; switch back and see the original numbers.
- Edge cases: a weight logged in kg viewed in lb; values near the limits (9,999 lb and 4,500 kg); a typed decimal weight; a half set row; mixed units across workouts.
- Formatting checked 10 times at phone, tablet and desktop with the longest values (for example 9,999.9 lb and 4,535.9 kg) in set rows, Your workout, Stats, the Leaderboard and saved workouts: nothing cut off, wrapped badly or pushed over a button, and no change to text size or layout.
**Function review** (each is checked before release, per GYM-80)
- Switching units converts every past weight exactly, shown with one decimal, and switching back shows the original numbers.
**Acceptance**
- [ ] Past workouts, Stats and the Leaderboard follow the units switch, with one decimal. Right?
- [ ] The longest numbers fit everywhere with no change to the screen's look.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-202.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-202.1 skill:qa: on phone, tablet and web, switch units both ways 10 times and confirm past workouts, Stats and the Leaderboard show exact one decimal values, switch back to the originals, and fit at all three sizes.
- [ ] GYM-202.2 Function review: go through each function review line above and record the result.
---

## GYM-203 Record celebration when a set beats a record
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:rust-service`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Asked for by Ryan on 2026-12-05: "when someone completes a set, I want it to say new world record, new 90 day record, new record for you ... I want to show the user if they complete something that possibly is good." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- When a set is checked off and it beats a record, the app shows a congratulations message right away, naming the record.
- Three kinds of record count, all three chosen by Ryan: heaviest weight for that exercise at any reps; heaviest weight for that number of reps; most total weight in one set (weight times reps).
- Three levels: world record (best on the World leaderboard for that lift), new record for you (best ever), and new 90 day record (best in the last 90 days).
- When one set beats several records, one big message names the biggest, with a small tappable line "Plus 2 more records" that lists the rest. Order from biggest: world record, then best ever, then best in 90 days.
- A lift held by the 20 lb rule (GYM-21) still celebrates the person's own records. A world record from a held lift shows "Possible world record. Pending review." and becomes a world record only once approved.
- Free users get their own records. A world record shows "You may have set a world record. Go Pro to see the Leaderboard." with a Go Pro button.
- The message never blocks the next set: it closes on its own or with a tap, and the set logger stays usable.
- Data: records are worked out on the server from logged sets (GYM-10.1 personal records, GYM-68 ranks). The world check uses only approved lifts.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times for each kind and level: beat heaviest weight, heaviest for the reps, most total weight; at 90 day, best ever and world level.
- Edge cases: one set beats several records (one message plus the count, in the right order); a held lift (own records celebrated, world shown as pending); the held lift approved later (becomes a world record); a Free user (Go Pro line for a world record); a set that ties a record (no message); kg and lb users; a typed decimal weight.
- Formatting checked 10 times at phone, tablet and desktop: the message and the "Plus more records" list are readable, nothing cut off, and the next set can be logged at once.
**Function review** (each is checked before release, per GYM-80)
- A set that beats a record shows a message naming the biggest record, with the rest one tap away.
**Acceptance**
- [ ] Checking off a set that beats a record shows the right message, biggest record first. Right?
- [ ] Held lifts and Free users get the messages Ryan chose.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-203.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-203.1 skill:qa: on phone, tablet and web, log sets that beat each kind and level of record 10 times each, including several at once, a held lift and a Free user, and check the message wording, order and layout.
- [ ] GYM-203.2 Function review: go through each function review line above and record the result.
---
## GYM-206 Pick exercises: a Starred only switch on phone, tablet and computer
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 Pick exercises
**Build**
- Decided by Ryan on 2026-12-06 (by tap): the Starred only switch starts off every time Pick exercises is opened. It does not remember the last setting.
- Asked for by Ryan on 2026-12-05 (night, by tap): the computer mockup of Pick exercises has a "Starred only" switch that no ticket covered and that phone and tablet did not have. He chose "Keep, on all sizes": phone, tablet and computer all get it. Words in quotation marks are the words on the card Ryan tapped.
- Screen 4 Pick exercises, the exercise list: a switch "Starred only". On: the list shows only the person's starred exercises in today's groups. Off: the full list, with starred exercises first as before (GYM-51).
- On the computer it sits in the side card with the equipment tick boxes, as the mockup shows. On phone and tablet it sits beside the equipment drop-down. The exact spot on phone and tablet is Claude's choice, to be shown to Ryan on the mockup.
- It works together with the equipment filter and the search box. Picks already made stay picked and counted when the switch hides them.
- With the switch on and nothing starred in today's groups, the list says so in plain words and how to star an exercise.
- The switch starts off each time Pick exercises is opened. Answered on 2026-12-06, see the decision lines under Build. Was: whether it should remember the last setting.
- Wire diagram: the switch carries this ticket's number. Mockup: add it on phone and tablet (third mockup pass).
- Mockup pass 3, 2026-12-06: drawn on the mockup and shown to Ryan with a picture. He confirmed it by tap: "Yes, that's right". On the phone it is a button beside Picked only, under Search all exercises; on the tablet it is at the end of the filter row; the computer keeps it in the side card.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: switch on shows only starred exercises; off shows all; with an equipment filter and a search at the same time the list is right; a pick hidden by the switch stays in the count and in the workout.
- Nothing starred: the plain message shows, and starring one exercise makes it appear.
- Formatting checked 10 times at phone, tablet and desktop: the switch does not push the drop-down or the search box off screen, and nothing is cut off.
**Function review** (each is checked before release, per GYM-80)
- Starred only narrows the Pick exercises list to starred exercises on every size, and never drops a pick.
**Acceptance**
- [ ] Starred only is on phone, tablet and computer. Right?
- [ ] Picks stay picked when the switch hides them.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-206.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-206.1 skill:qa: on phone, tablet and web, use Starred only 10 times alone, with the equipment filter and with search, and check the layout at all three sizes.
- [ ] GYM-206.2 Function review: go through each function review line above and record the result.

---

## GYM-208 Delete account: a button in Profile that asks twice, removes everything and signs out
**Layer:** 2 (Train and track)
**Skills:** `skill:postgres`, `skill:rust-service`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Asked for by Ryan on 2026-12-08 (chat, server decisions): "add a Delete account ticket", then "add ticket GYM-208 Delete account (Profile button, asks twice, removes data, signs out, with check task)". The text below is the proposal in `docs/plans/server-plan.md` (part 4) that he approved with that answer. This heading was written by the ticket audit (GYM-211) on 2026-12-08: the number was approved and used in commits and change documents, but the ticket itself was never added to this file.
- Screen 9 Profile, settings: a Delete account button. It asks twice ("Delete your account?" then "Are you sure? This is the last question.") and cannot be undone. A Pro person is told first to cancel the subscription in the store where it was bought; deleting the account cancels nothing in the store.
- The service deletes progress photos and avatars from Storage, removes every row of the person from every table, takes down posts, frees the name#tag at once (GYM-197) and signs out every device. All or nothing: if one step fails, nothing is deleted. The owner account cannot be deleted from the app.
- Data side (built, PR 834): `private.account_data` lists every table that holds a person's rows, and `public.delete_account()` removes them; a guard test fails if a table could keep a person's rows (`docs/changes/GYM-01-accounts-schema.md`, `docs/changes/server-wave-1-database.md`).
- Server side (built, PR 834): `DELETE /v1/account` in the Rust api deletes the rows, the login and the Storage files in one transaction; the owner gets 403 (`docs/changes/GYM-100-rust-core.md`, commit 935c961; `supabase/scripts/push-order.md`, commit 263b0e5).
- App side (built behind the server switch, PR 835): `gymbro/src/profile/delete-account-card.tsx` and the Profile adapter (`docs/changes/GYM-208-server2-profile-app.md`, server wave 2 stream s9). With the switch off, the stand-in stays.
- Still to do: turn it on for real users with the server switch (server plan, wave 3), and run the check task below.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: delete a test account with workouts, photos, an avatar, friends and posts; confirm no row and no file of that person is left in any table or bucket, the name#tag can be taken at once, and every signed-in device is signed out.
- Edge cases: the first question answered No, the second answered No, a Pro account (told to cancel first), the owner account (refused), no signal (nothing deleted, a plain message), a failure halfway (nothing deleted).
- Formatting checked 10 times at phone, tablet and desktop: both questions fit, nothing cut off.
**Function review** (each is checked before release, per GYM-80)
- Delete account asks twice, then removes every row and file of the person and signs out every device; the owner cannot be deleted.
**Acceptance**
- [ ] Delete account asks twice and cannot be undone. Right?
- [ ] Nothing of the person is left in any table or bucket afterwards.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-208.1 has passed.
**Skill tasks**
- [ ] GYM-208.1 skill:qa: Follow-up validation, run separately with fresh context: delete 10 test accounts on phone, tablet and web and confirm nothing of theirs is left in any table or bucket.
- [ ] GYM-208.2 Function review: go through each function review line and record the result.

---

## GYM-226 Records and the comparison with last time show on screen when the server is on
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** 5 Workout, 6 Stats
**Build**
- Found by the server wave 2 integration on 2026-12-08: the database functions `set_records` and `compare_with_last` (migration 2040, PR 834, `docs/changes/GYM-83-training-schema.md`) are wired into the training adapter as `recordsForSet` and `compareWithLast` (PR 835, `docs/changes/GYM-92-server2-training-app.md`), but no screen shows a record or the comparison yet. Wave 3 work, ticket number given by the ticket audit (GYM-211).
- Workout screen: when a checked set beats a record, show the record message from GYM-203 using `recordsForSet` (best ever and 90 days from the server; world records stay with the Leaderboard).
- Workout and Stats: the "compared with last time" line (GYM-61, GYM-10) reads `compareWithLast` when the server is on, and keeps the stand-in when it is off.
- With no signal, the screens use the copy on the device and match the server after the next sync.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: a set that beats best ever, one that beats only the 90 day best, one that ties (no message); the comparison line after a heavier, lighter and equal workout.
- Edge cases: first time doing an exercise (no record, no comparison), kg and lb users, offline, switch off (stand-in unchanged).
- Formatting checked 10 times at phone, tablet and desktop.
**Function review** (each is checked before release, per GYM-80)
- With the server on, records and the comparison with last time come from the server and match the logged sets.
**Acceptance**
- [ ] A record set shows its message and the comparison line is right, with the server on. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-226.1 has passed.
**Skill tasks**
- [ ] GYM-226.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-226.2 Function review: go through each function review line and record the result.

---

## GYM-227 Create account opens its own screen
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Asked for by Ryan on 2026-12-08 (by voice, while testing on his Pixel): "When I press Create account, a screen should pop up asking me to put in my email address and my password. And when I press Forgot password, it should ask me to type in the email address, the exact same way as Create account. Can we create that right now?" The Forgot password half is GYM-228.
- Until now Create account worked from the sign-in form itself (the email and password boxes there, and the 13 or older box under Sign in). Where GYM-97 or GYM-101 say the button sits on the sign-in form, this ticket wins.
- The sign-in form keeps the email and password boxes, Sign in, the email link, and Apple, Google and Facebook. The 13 or older box moves to the Create account step.
- Pressing Create account opens a Create account step on the same screen, with the same look as the sign-in form: the Email box (filled with whatever was typed on the sign-in form), the Password box with the password rule under it (GYM-101), the "I am 13 or older" box, the Create account button, and Back to sign in. The phone's back button also returns to the sign-in form. The email typed on the step is carried back.
- Server on: auth.signUp. When no session comes back (email confirm on), the step says "Check your email to confirm your account." When Supabase answers with a user that has no identities (the email already has an account), the step says plainly that an account with that email already exists and offers Sign in and Forgot password beside it. Ryan asked for this plain message; it means the Create account step tells whether an email has an account, which the sign-in form itself still never does (GYM-97).
- Switch off: the existing stand-in, which goes on to pick a profile name.
- Supabase's email limit (over_email_send_rate_limit, 429) reads "Too many emails just now. Try again in a few minutes." on every call that sends an email: Create account, the email link and Forgot password.
- Phone, tablet and desktop layouts; keyboard focus and screen reader labels as on the sign-in form.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: open the step, the email carried both ways, every password rule message, the 13 or older box (also with Space), Create account going on to pick a profile name (switch off), Back.
- Edge cases: an email that already has an account (server on, unit test), the email limit (unit test), no email typed (the cursor starts in the Email box), a good email typed (the cursor starts in the Password box).
- Formatting checked 10 times at phone, tablet and desktop: `scripts/check-sign-in.py`.
**Function review** (each is checked before release, per GYM-80)
- Create account asks for the email and password on its own step, and an email that already has an account is told so plainly with Sign in and Forgot password offered.
**Acceptance**
- [ ] Pressing Create account opens a step asking for the email and the password. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-227.1 has passed.
**Skill tasks**
- [x] GYM-227.0 skill:expo-app: Built on branch gym227-signup-screens (change note `docs/changes/GYM-227-signup-screens.md`).
- [ ] GYM-227.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above, including on Ryan's Pixel with the server on.
- [ ] GYM-227.2 Function review: go through each function review line and record the result.

---

## GYM-228 Forgot password opens its own screen
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Asked for by Ryan on 2026-12-08 (by voice, while testing on his Pixel): "When I press Create account, a screen should pop up asking me to put in my email address and my password. And when I press Forgot password, it should ask me to type in the email address, the exact same way as Create account. Can we create that right now?" The Create account half is GYM-227.
- Until now Forgot password sent the link straight from the email typed on the sign-in form.
- Pressing Forgot password opens its own step on the same screen, with the same look as Create account: a line saying what happens, the Email box (filled with whatever was typed on the sign-in form), the Send reset link button, and Back to sign in. The phone's back button also returns to the sign-in form. The email typed on the step is carried back.
- Server on: resetPasswordForEmail with the same redirect as before, then "Check your email for a link to set a new password." The email limit (over_email_send_rate_limit, 429) reads "Too many emails just now. Try again in a few minutes."
- Switch off: a stand-in confirmation that says no email is sent in this build.
- Phone, tablet and desktop layouts; keyboard focus and screen reader labels as on the sign-in form.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: open the step, the email carried both ways, Send reset link with no email, a wrong email and a good one, Enter in the Email box, Back.
- Edge cases: the email limit (unit test), the redirect address (unit test).
- Formatting checked 10 times at phone, tablet and desktop: `scripts/check-sign-in.py`.
**Function review** (each is checked before release, per GYM-80)
- Forgot password asks for the email on its own step and sends the reset link with the right redirect.
**Acceptance**
- [ ] Pressing Forgot password opens a step asking for the email. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-228.1 has passed.
**Skill tasks**
- [x] GYM-228.0 skill:expo-app: Built on branch gym227-signup-screens (change note `docs/changes/GYM-227-signup-screens.md`).
- [ ] GYM-228.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above, including on Ryan's Pixel with the server on.
- [ ] GYM-228.2 Function review: go through each function review line and record the result.

---

## GYM-235 The top 50 exercises go into the app first
**Layer:** 1 (Browse and play)
**Skills:** `skill:gym-domain`, `skill:qa`
**Storyboard step:** 4 Muscle group list
**Build**
- Asked for by Ryan on 2026-12-08 (by voice, 22:20): "Work the top exercises into the app, so it shows the images like chest, back, and also shows the image of the workout, and then does the 3D modeling on the workout." He chose the top 50 for tonight. The pictures are GYM-236 and GYM-237, the 3D player GYM-238, and the research and test of each of the 50 GYM-239.
- Pick the 50 most common gym exercises that are in the library, spread over the seven groups with exercise lists (Chest, Back, Shoulders, Arms, Legs, Glutes, Core), using the exact library slugs and names (library exercises are never renamed).
- `gymbro/src/data/top50.json` holds each one's slug, name, group (the same group the exercise list uses), rank in its group, main and helping muscles in plain words, equipment, clip length and the moment its still picture shows. It is made by `gymbro/scripts/make-top50.py`; the reasons for each pick are in `docs/plans/top50.md`.
- In the exercise list the top 50 come first in their group (after starred ones), most common first, then the rest A to Z.
- The Working muscles card on the exercise page shows the exercise's own main and helping muscles for these 50 (the group stand-in stays for the rest, GYM-07).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Unit test `gymbro/src/exercises/top50.test.ts`: 50 different slugs, every slug in the library index, a model, a picture and a meta file for each, groups valid and matching the list, muscles not empty.
- The exercise list order checked with `scripts/check-top50.py`.
**Function review** (each is checked before release, per GYM-80)
- The 50 are common gym exercises, each in the right group, listed first in that group.
**Acceptance**
- [ ] The 50 are the exercises Ryan expects to see first. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-235.1 has passed.
**Skill tasks**
- [x] GYM-235.0 skill:gym-domain: Built on branch top50-exercises (change note `docs/changes/GYM-235-top50.md`).
- [ ] GYM-235.1 skill:qa: Follow-up validation, run separately with fresh context: GYM-239 covers each of the 50.
- [ ] GYM-235.2 Function review: go through each function review line and record the result.

---

## GYM-236 Muscle group pictures on the group tiles
**Layer:** 1 (Browse and play)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 3 Home, 4 Muscle group list
**Build**
- Asked for by Ryan on 2026-12-08 (by voice, 22:20): "Work the top exercises into the app, so it shows the images like chest, back, and also shows the image of the workout, and then does the 3D modeling on the workout."
- One original, simple body outline picture per muscle group (front or back view, whichever shows the group), drawn for this app, with the group's area in the app's orange on the black theme. Nothing is copied from other artwork.
- Shown on the nine muscle group tiles, which are the same tiles on Home and on Pick exercises (Muscle groups step). Cardio and Stretching get a picture too (a running and a stretching outline).
- The picture is decoration: the tile keeps its name as its accessible name, and the tick, star and selected look stay as they are.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- `scripts/check-home.py`, `scripts/check-pick.py` and `scripts/check-top50.py` (each tile shows its picture, at phone, tablet and desktop).
**Function review** (each is checked before release, per GYM-80)
- Each tile shows a clear picture of its group, readable at phone size.
**Acceptance**
- [ ] Each muscle group tile shows a picture of that group. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-236.1 has passed.
**Skill tasks**
- [x] GYM-236.0 skill:expo-app: Built on branch top50-exercises (change note `docs/changes/GYM-235-top50.md`).
- [ ] GYM-236.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-236.2 Function review: go through each function review line and record the result.

---

## GYM-237 A still picture of each top 50 exercise
**Layer:** 1 (Browse and play)
**Skills:** `skill:3d-player`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 Muscle group list, 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-08 (by voice, 22:20): "Work the top exercises into the app, so it shows the images like chest, back, and also shows the image of the workout, and then does the 3D modeling on the workout."
- A still frame of each of the 50 models, drawn with three.js in headless Chrome on the app's surface colour at the moment the main muscles work hardest, saved as a small WebP in `gymbro/assets/exercises/<slug>.webp` by `gymbro/scripts/render-thumbs.py`.
- Shown with expo-image in the exercise list rows and in the exercise page header. Exercises without a picture keep their rows as before.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- `scripts/check-top50.py`: each of the 50 shows its picture in its list row and on its exercise page.
**Function review** (each is checked before release, per GYM-80)
- Every picture shows the right exercise and the body is not hidden behind a machine.
**Acceptance**
- [ ] Each of the 50 shows a picture of the exercise in the list and on its page. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-237.1 has passed.
**Skill tasks**
- [x] GYM-237.0 skill:3d-player: Built on branch top50-exercises (change note `docs/changes/GYM-235-top50.md`).
- [ ] GYM-237.1 skill:qa: Follow-up validation, run separately with fresh context: GYM-239 looks at each picture.
- [ ] GYM-237.2 Function review: go through each function review line and record the result.

---

## GYM-238 The 3D model player in the app
**Layer:** 1 (Browse and play)
**Skills:** `skill:3d-player`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-08 (by voice, 22:20): "Work the top exercises into the app, so it shows the images like chest, back, and also shows the image of the workout, and then does the 3D modeling on the workout." He approved the packages expo-gl, three and @react-three/fiber the same night.
- The stand-in box in the exercise page's 3D model panel becomes a real player for exercises with a model (the 50): it loads the exercise's glb, plays its animation on a loop, and keeps the existing controls working: Play and Pause, Front, Side and Back, 0.5x and 1x, and the How to do it time stamps (which jump the animation).
- Loading and error states; low power: it draws only while playing and on screen, pauses when the screen is left or the app goes to the background, and caps the pixel ratio.
- Exercises without a model keep the stand-in.
- The 50 models are bundled with the app for now (about 70 MB, over the 50 MB install budget: fine for testing, not for release). Later they move to server storage with download ahead of time for offline use (Ryan's plan).
- Web (served by Metro or the export) and phones through Expo Go.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- `scripts/check-top50.py`: each of the 50 at phone size draws a picture that is not blank, Play changes the frame, the angles change the view, no console errors; 10 of them at tablet and desktop. `scripts/check-workout.py` for the controls.
- On a phone through Expo Go: an exercise opens, plays, pauses, changes angle and speed.
**Function review** (each is checked before release, per GYM-80)
- The player plays each model smoothly, the controls work, and it stops drawing when it is not seen.
**Acceptance**
- [ ] The exercise page plays the exercise's 3D animation. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-238.1 has passed.
**Skill tasks**
- [x] GYM-238.0 skill:3d-player: Built on branch top50-exercises (change note `docs/changes/GYM-235-top50.md`).
- [ ] GYM-238.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above, including on Ryan's Pixel through Expo Go.
- [ ] GYM-238.2 Function review: go through each function review line and record the result.

---

## GYM-239 Research and test each of the top 50
**Layer:** 1 (Browse and play)
**Skills:** `skill:research`, `skill:gym-domain`, `skill:qa`
**Storyboard step:** 4 Muscle group list, 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-08 (by voice, 22:20): "Work the top exercises into the app, so it shows the images like chest, back, and also shows the image of the workout, and then does the 3D modeling on the workout." Separate agents research and test each of the 50 after the build.
- To be filled by the testing pass: for each exercise, whether the name, group, muscles, equipment, still picture and animation are right, with sources (ACSM first), and anything to fix.
- Each exercise is easy to check: its row in `gymbro/src/data/top50.json`, its picture `gymbro/assets/exercises/<slug>.webp`, its model `gymbro/assets/models/<slug>.glb`, and `scripts/check-top50.py <slug>` opens just that one.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- To be filled by the testing pass.
**Function review** (each is checked before release, per GYM-80)
- Each of the 50 has been looked at and its result recorded.
**Acceptance**
- [ ] Each of the 50 is right, or has a fix ticket. Right?
- [ ] Nothing in this ticket ships to production until GYM-239.1 has passed.
**Skill tasks**
- [ ] GYM-239.0 skill:research: Research and test each of the 50 (one result line each).
- [ ] GYM-239.1 skill:qa: Follow-up validation, run separately with fresh context.
- [ ] GYM-239.2 Function review: go through each function review line and record the result.

---

## GYM-240 The next 200 exercises (the top 250)
**Layer:** 1 (Browse and play)
**Skills:** `skill:gym-domain`, `skill:qa`
**Storyboard step:** 4 Muscle group list
**Build**
- Asked for by Ryan on 2026-12-09: the next 200 most common gym exercises after the top 50 (GYM-235), so the app has the top 250. The models move to server storage with offline saving in GYM-241, and the research and test of each of the 200 is GYM-242.
- Pick the 200 from the library (exact slugs with a model in exports/ and a meta file in build/meta/; library exercises are never renamed), using `visual-catalog/core-300-details.csv` and `core-300-muscles.csv` as a guide, spread over all nine groups: Chest 24, Back 26, Shoulders 22, Arms 26, Legs 30, Glutes 22, Core 26, Cardio 12, Stretching 12. Near-duplicates only where they are common variations people look for.
- `gymbro/src/data/top250-next.json` holds each one's slug, name, group, rank in its group, main and helping muscles in plain words, equipment, clip length and still picture moment and angle (the same fields as `top50.json`). It is made by `gymbro/scripts/make-top250.py`; the reasons and group counts are in `docs/plans/top250.md`.
- Cardio and Stretching have no lists in the library yet (GYM-123), so the library sorts their 24 picks into the other seven groups. The app shows them under Cardio and Stretching from this list; GYM-123's Coming soon goes away for those two groups once their lists are wired in.
- In the exercise list the top 250 come first in their group (after starred ones), the top 50 first, then these 200 in rank order, then the rest A to Z.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Unit test: 200 different slugs, none in the top 50, every slug in the library index with a meta file and a model, groups valid, muscles not empty.
- The exercise list order checked on phone, tablet and web, including Cardio and Stretching.
**Function review** (each is checked before release, per GYM-80)
- The 200 are common gym exercises, each in the right group, listed after the top 50 in that group.
**Acceptance**
- [ ] The 200 are the exercises Ryan expects after the top 50. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-240.1 has passed.
**Skill tasks**
- [x] GYM-240.0 skill:gym-domain: List chosen on branch top250-exercises (`docs/plans/top250.md`).
- [ ] GYM-240.1 skill:qa: Follow-up validation, run separately with fresh context: GYM-242 covers each of the 200.
- [ ] GYM-240.2 Function review: go through each function review line and record the result.

---

## GYM-241 Exercise models from Supabase Storage, downloaded and saved for offline use
**Layer:** 1 (Browse and play)
**Skills:** `skill:postgres`, `skill:expo-app`, `skill:offline-sync`, `skill:3d-player`, `skill:qa`
**Storyboard step:** 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-09, with the top 250 (GYM-240). Bundling the models does not scale: the 50 are already about 70 MB, over the 50 MB install budget (GYM-238). Ryan approved expo-file-system for saving models on the phone on 2026-12-09.
- The glb models of the top 250 go in a public read Supabase Storage bucket behind the CDN (uploaded by the catalog upload, GYM-54), one file per exercise at a path that includes its version, so a changed model gets a new path and old saved copies are never served by mistake. The still pictures stay small and stay bundled.
- The catalog row for each exercise (server plan, Wave 1 catalog) holds the model's path, size and version. Only the server's service role uploads; the app reads with the publishable key only.
- The app downloads a model the first time its exercise is opened and saves it with expo-file-system in the app's document folder, then plays the saved copy from then on, with no network. A Save for offline control on the workout (and Download all for the exercises in a saved workout) fetches them ahead of time.
- Progress while downloading, a clear error with Try again when offline and not saved, and a resumed download when the connection comes back. Saved models are checked by size before use and fetched again if broken.
- A Storage line in Settings shows how much space saved models use, with Remove saved models. Downloads use Wi-Fi only unless the person turns on mobile data for them.
- Web keeps loading from the CDN with the browser's cache (no file system).
- The bundled 50 are removed from the app once this works, so the install is back under budget.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Open 10 exercises online, then turn on airplane mode and open them again: each plays from the saved copy.
- Open an unsaved exercise offline: the error and Try again show; back online, Try again plays it.
- Interrupt a download 10 times (airplane mode mid-download): it resumes or restarts and the saved file is never half a file.
- Change a model's version on the server: the app fetches the new one and stops using the old one.
- Remove saved models: space shown drops to zero and the next open downloads again.
- Row level security and bucket rules: an anonymous user can read models but cannot upload, change or delete one.
**Function review** (each is checked before release, per GYM-80)
- Every top 250 model downloads, saves, and plays offline on Ryan's Pixel through Expo Go and on the web.
**Acceptance**
- [ ] Models come from the server and play offline once saved. Right?
- [ ] The app install is under the 50 MB budget.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-241.1 has passed.
**Skill tasks**
- [x] GYM-241.0 skill:expo-app: Build the bucket, upload and the download and offline saving in the app. Built on branch t250-storage (`docs/changes/GYM-241-model-storage.md`); the upload to Ryan's project and the migration push wait for his Approve.
- [ ] GYM-241.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above, including on Ryan's Pixel through Expo Go.
- [ ] GYM-241.2 Function review: go through each function review line and record the result.

---

## GYM-242 Research and test each of the next 200
**Layer:** 1 (Browse and play)
**Skills:** `skill:research`, `skill:gym-domain`, `skill:3d-player`, `skill:qa`
**Storyboard step:** 4 Muscle group list, 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-09, with the top 250 (GYM-240). The same check as GYM-239 for the top 50: separate agents research and test each of the 200, in 20 review groups of 10 with similar equipment (`/home/claude/wt/top250-reviews/groups.json`).
- For each exercise: whether the name, group, muscles, equipment, still picture (moment and angle) and animation are right, with sources (ACSM first), and anything to fix. Fixes to the list go in `gymbro/scripts/make-top250.py` (STILL_VIEW, STILL_AT and MUSCLES_OVERRIDE, each with its source), as GYM-239 did for the top 50.
- Each exercise is easy to check: its row in `gymbro/src/data/top250-next.json`, its research in `build/meta/<slug>.json`, and its model in `exports/<slug>.glb` (from Storage once GYM-241 is done).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- To be filled by the testing pass: each exercise's picture and animation looked at, at phone size, and its result line recorded.
**Function review** (each is checked before release, per GYM-80)
- Each of the 200 has been looked at and its result recorded.
**Acceptance**
- [ ] Each of the 200 is right, or has a fix ticket. Right?
- [ ] Nothing in this ticket ships to production until GYM-242.1 has passed.
**Skill tasks**
- [ ] GYM-242.0 skill:research: Research and test each of the 200 (one result line each), 20 groups of 10.
- [ ] GYM-242.1 skill:qa: Follow-up validation, run separately with fresh context.
- [ ] GYM-242.2 Function review: go through each function review line and record the result.

## GYM-243 Thumbs and fists close fully on held bars, dumbbells and handles (after the MVP)
**Layer:** 1 (Browse and play)
**Skills:** `skill:3d-library`, `skill:3d-player`, `skill:qa`
**Storyboard step:** 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-09: "I want us to do that. Yes. But I don't want us to do that right now. That shouldn't be our focus. Our focus should be delivering an MVP to what we've agreed upon. So everything that's a ticket that builds the app is what we should be focusing on. And I want you to make a ticket of that for me." So this ticket waits until the MVP tickets are done.
- Today `src/athlete.js` wraps the thumb only on a hand planted on a fixed bar (GYM-239 grip fix). On held bars, dumbbells and handles the thumb sticks up and the fist is loose (FIST). Seen in the top 250 review on the JM press, skull crusher bottom, wrist curl, reverse wrist curl, jab-crosses, cable low fly, wood chopper, lateral raise and curl machines, pendulum squat and the barbell front rack (docs/reviews/top250/, docs/changes/GYM-242-top250-review.md).
- Change the thumb wrap and fist closing in `src/athlete.js` for every gripping hand (held or planted), keep open hands (push-up, plank, flat palms) byte-identical, then re-export every affected model (about 2,000) with the full 20-helper batch process, and re-render stills.
- Ryan's OK on the shared file change is part of this ticket.
- Library follow-ups found in the same review, done in the same batch: the 16 other dip exercises still on the old open-hand dipHands; the `kind: 'mat'` prop that never reaches any glb; the other standing T-bar rows on the old machine; the other pull-up bar models exported before the grip fix; RACK_FRONT for the other kettlebell and jerk racks; the cable low fly split stance (shared b5-cablepush family); the Smith incline triceps activation; the pendulum squat footplate tilt (ankle limit).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Before and after hand close-ups for a sample in every family; open-hand exercises compared byte for byte; library validate passes for all models.
**Function review** (each is checked before release, per GYM-80)
- Every gripping hand in the top 250 closes with the thumb wrapped; no open hand changes.
**Acceptance**
- [ ] Thumbs wrap and fists close on held bars, dumbbells and handles across the library. Right?
- [ ] Nothing in this ticket ships to production until GYM-243.1 has passed.
**Skill tasks**
- [ ] GYM-243.0 skill:3d-library: Change athlete.js, re-export and re-render the affected models (after the MVP).
- [ ] GYM-243.1 skill:qa: Follow-up validation, run separately with fresh context.
- [ ] GYM-243.2 Function review: go through each function review line and record the result.

---

# Layer 3: Quality loop
Third goal: keep the library correct and hear from users.

## GYM-16 Suggestion box on every exercise
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`
**Storyboard step:** 5 (bottom of the Exercise page, under the comment form)
**Build**
- A "Something wrong with this exercise?" box on every exercise in the player. This is separate from the public comments in GYM-15: this feedback goes privately to you as the app owner.
- Fields:
  - What's wrong (pick one): Wrong name · Wrong movement or form · Wrong muscles highlighted · Animation glitch · Other.
  - Details (required, up to 1,000 characters).
  - "Mark the moment" button that captures the current animation time, so you know where the problem is.
- On submit, save an `ExerciseFeedback` with status `new`, show "Thanks, we'll review this.", and send you (the admin) a notification.
- **Close the loop:** you can reply to each suggestion from the admin view. The user gets a notification and sees your reply under "My suggestions" in their profile, e.g. "Thanks, you were right; we fixed the elbow angle in version 1.4." When the status changes to `fixed` or `dismissed`, the user is told that too.
- One user can't submit the same category for the same exercise more than once a day.
**Acceptance**
- [ ] The box appears on every exercise and saves feedback with its category, details, exercise id and timestamp.
- [ ] Submitting with no details is blocked.
- [ ] The duplicate limit works.
- [ ] Submitted feedback shows up in the feedback queue that GYM-17 reads, and the admin is notified.
- [ ] An admin reply reaches the user as a notification and shows under "My suggestions".
**Skill tasks** (each becomes its own issue)
- [ ] GYM-16.1 `skill:postgres` `exercise_feedback` table with a one-per-category-per-day limit
- [ ] GYM-16.2 `skill:expo-app` Suggestion box UI under the comments: categories, details, Mark the moment, Send
- [ ] GYM-16.3 `skill:expo-app` My suggestions list in Profile showing replies and status
- [ ] GYM-16.4 `skill:postgres` Notifications to the admin on submit and to the user on reply or status change
- [ ] GYM-16.5 `skill:qa` Follow-up validation: check every function in this ticket (Suggestion box on every exercise) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-17 Daily AI feedback report
**Layer:** 3 (Quality loop)
**Skills:** `skill:ai`, `skill:expo-app`
**Storyboard step:** admin (runs every day; you are the only reader)
**Build**
- A scheduled daily job (e.g. 6 AM Pacific) that:
  1. Collects all `ExerciseFeedback` with status `new`.
  2. Groups it by exercise and counts how many users raised each issue.
  3. For each exercise, has AI research the complaint against trusted form references and the exercise's current animation, naming and muscle map, then decide whether the feedback is right.
  4. Writes a recommended fix for each one: what to change (name, movement keyframes, muscle highlights), why, and a ready-to-paste prompt for fixing it in the gym repo.
  5. Marks the processed feedback `in_report`.
- Delivers one report a day (email, or a GitHub issue labelled `feedback-report`) ranked by how many users reported it and how serious it is. If there's no new feedback, there's no report.
- Fits alongside the existing daily review of the exercise models; same focus on correct naming, movement and muscles firing.
- An admin view to mark each item `fixed` or `dismissed` and reply to the user who sent it (see GYM-16). The report includes a suggested reply for each user, which you can edit before sending.
**Acceptance**
- [ ] With test feedback seeded, the job produces a report that groups by exercise with correct counts.
- [ ] Each item has a verdict (agree or disagree with the user), a recommended fix, and a paste-ready prompt.
- [ ] Processed feedback isn't repeated in the next day's report unless new reports come in.
- [ ] The report is delivered once a day and is skipped when there's nothing new.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-17.1 `skill:ai` Daily edge function on a Supabase cron schedule that collects new feedback and groups it by exercise
- [ ] GYM-17.2 `skill:ai` Prompt and output format: verdict, recommended fix, paste-ready prompt and drafted reply per item
- [ ] GYM-17.3 `skill:expo-app` Web admin view to mark items fixed or dismissed and send replies
- [ ] GYM-17.4 `skill:qa` Follow-up validation: check every function in this ticket (Daily AI feedback report) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-15 Open comments on every exercise
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`
**Storyboard step:** 5 (bottom of the Exercise page)
**Build**
- At the bottom of the Exercise page, a public comment thread for that exercise that **every user can see**, like a comments section.
- A text box (up to 500 characters) and a Post button. Each comment shows the poster's profile name and tag (e.g. `jordan#0412`), profile picture (GYM-11), date, and text.
- Sort by Newest or Most liked. Each comment has a like (thumbs-up) button. Load 20 at a time with "Show more".
- Users can edit or delete their own comments.
- Comments are never hidden automatically. They stay visible.
  - Anyone can tap "Report" on a comment. A report doesn't hide anything; it sends you (the admin) a notification with a link to the comment.
  - You can reply to any comment with an "App team" badge, e.g. to thank the user and explain how the app was changed. The commenter gets a notification about your reply.
  - Deleting a comment is a manual admin action only, for clear abuse or spam.
  - A basic profanity filter runs before posting.
**Acceptance**
- [ ] A comment posted by user A is visible to user B on the same exercise, with A's name and photo.
- [ ] Likes count correctly, and one user can like a comment only once.
- [ ] Edit and delete work only on your own comments; admin can remove any comment manually.
- [ ] Reporting a comment never hides it, and sends the admin a notification with a link to it.
- [ ] An admin reply shows the "App team" badge, and the commenter is notified.
- [ ] Empty comments are blocked, and the 500-character limit has a visible counter.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-15.1 `skill:postgres` Comments, likes and reports tables with row-level security
- [ ] GYM-15.2 `skill:expo-app` Comment thread UI: post, sort, like, edit, delete, report
- [ ] GYM-15.3 `skill:postgres` Profanity filter on insert and admin notification on report
- [ ] GYM-15.4 `skill:expo-app` Admin reply with the App team badge
- [ ] GYM-15.5 `skill:qa` Follow-up validation: check every function in this ticket (Open comments on every exercise) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-41 Recurring app walkthrough from different perspectives (future)
**Layer:** 3 (Quality loop)
**Skills:** `skill:devops`, `skill:qa`, `skill:research`
**Storyboard step:** every screen
**Build**
- Not for now: this starts once there is a clickable build. The first walkthrough was run by hand on 2026-11-30 on the mockups (`docs/reviews/2026-11-30-flow-review.md`).
- A team of reviewer agents goes through the whole app, clicking through every flow, to understand how everything connects and where moving around gets confusing. Each reviewer has a different perspective, starting with five: a coder, a gym-goer who has never seen the app, a doctor, a physical therapist and an app builder. Different bots or AI models can be used for different perspectives, and perspectives can be added.
- Each run also compares our flow with other fitness apps (how they handle the same journeys) and brings back what they do better.
- Each reviewer walks the same set of journeys (sign in to first logged set, a full planned workout with detours, social and leaderboards, settings and back) and reports where they got stuck, with a suggested fix.
- The results are merged into one report: problems several perspectives agree on come first, then single-perspective findings. Each suggestion becomes a GitHub issue labelled `idea` and `needs-approval`; nothing is built without Ryan's approval.
- Schedule: **daily** while the app is taking shape, then **weekly**, then **monthly** once the flow has settled. Ryan decides when to step down.
**Acceptance**
- [ ] A scheduled run walks every journey with all five perspectives and produces one merged report with screenshots.
- [ ] Each run includes a comparison with at least three other fitness apps on the same journeys.
- [ ] Findings already reported and still open are not repeated as new; fixed ones are marked fixed.
- [ ] The schedule can be switched between daily, weekly and monthly in one place.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-41.1 `skill:qa` Write the journey list and the five reviewer briefs (coder, new gym-goer, doctor, physical therapist, app builder), taken from the 2026-11-30 review
- [ ] GYM-41.2 `skill:devops` Scheduled task that runs the five reviewers against the latest build, with the daily, weekly or monthly setting
- [ ] GYM-41.3 `skill:research` Competitor comparison step: walk the same journeys in other fitness apps and note what they do better
- [ ] GYM-41.4 `skill:qa` Merge step: one report ranked by agreement, tracked against earlier findings, with idea tickets created for Ryan's approval

---
## GYM-43 Developer panel (hidden, developer status)
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:devops`, `skill:qa`
**Storyboard step:** hamburger menu
**Build**
- Developer status (changed 2026-11-30): the panel is not only for Ryan. It shows for any account with developer status, because friends testing the app may want to send suggestions and tickets. Ryan, as owner, gives and removes developer status from a "Who has developer status" list in the panel. Wherever this ticket says owner only, read it as developer status; only the owner manages the list.
- A Developer panel for Ryan only, for as long as the app is in ongoing development. It is the last row in the hamburger menu (and the desktop sidebar) and is shown only when the signed-in account is flagged as the owner. For every other account the row and the screen do not exist, even if someone goes looking for the address.
- Talk to Claude: a chat where Ryan describes a change in plain words. Claude drafts a ticket and shows it with an Approve button and an Edit first button. Nothing is created until Ryan approves.
- Add a ticket: a short form with a title, "What should happen?", a kind (Bug, Change, New idea) and a switch to attach the screen he was on (screenshot and screen name). Create ticket adds it as the next GYM number in `frontend-tickets.md` and as a GitHub issue.
- Recent tickets: the latest tickets with their status.
- The GitHub and Claude keys live on the server, never inside the app.
**Acceptance**
- [ ] The Developer panel row shows only for the owner account; other accounts cannot open the screen by any route.
- [ ] A ticket created from the form appears in GitHub issues with the right labels and the next GYM number.
- [ ] A ticket drafted in the chat is only created after Approve is pressed.
- [ ] No GitHub or Claude key is present in the app bundle.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-43.1 `skill:postgres` Developer status on accounts (owner can give and remove it) and a server check that blocks the developer endpoints for everyone else
- [ ] GYM-43.2 `skill:expo-app` Developer panel screen per the mockup: Talk to Claude, Add a ticket, Recent tickets, and the owner-only menu row
- [ ] GYM-43.3 `skill:devops` Server function that creates the ticket (GitHub issue plus the entry in `frontend-tickets.md`) and one that relays the chat to Claude, with keys kept on the server
- [ ] GYM-43.4 `skill:qa` Test that a normal account cannot see or reach the panel and that created tickets land correctly

---
## GYM-49 Validation pass for the 2026-11-30 decisions
**Layer:** 3 (Quality loop)
**Skills:** `skill:qa`
**Storyboard step:** every screen
**Build**
- Changed by Ryan on 2026-12-05, see GYM-152: A star on a weight class is only a saved marker on the weight class list. It changes nothing on the Leaderboard. Where this ticket says something different, GYM-152 wins.
- A follow-up check that everything decided on 2026-11-30 works correctly once built. The list of decisions is in `docs/summaries/2026-11-30.md`. Changes that have their own ticket carry their own validation task (GYM-39.5, GYM-40.7, GYM-42.8, GYM-43.4, GYM-44.5, GYM-45.3, GYM-46.3, GYM-47.4, GYM-48.4); this ticket covers the changes made inside older tickets.
- Each task below is run on iPhone, Android and web, with a short written result and a screenshot per check. Anything that fails becomes a bug issue linked to the ticket it belongs to.
**Acceptance**
- [ ] Every line in `docs/summaries/2026-11-30.md` is marked passed, failed (with a bug issue) or not built yet.
- [ ] The pass is run again after the failures are fixed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-49.1 `skill:qa` Navigation: the bottom bar floats while scrolling and has Home, Social, Workout, Exercises and Coach; the Exercises tab opens the nine tiles; tablet rail and desktop sidebar match (GYM-02)
- [ ] GYM-49.2 `skill:qa` Sets and reps: tap a set to open it, plus and minus change weight by 5 lb and reps by 1, and nothing needs typing (GYM-08)
- [ ] GYM-49.3 `skill:qa` Leaderboard: Friends and World, pick any exercise, the ten time ranges on the slider from 1 day to all time, several starred weight classes from 100 to 500 lb, Clear weight class, and the order of the page (GYM-21)
- [ ] GYM-49.4 `skill:qa` Exercise page: Watch it done videos play in the app, Why it works links open, and the page order matches the mockup (GYM-07, GYM-39, GYM-40)
- [ ] GYM-49.5 `skill:qa` Free and Pro: one video ad a day before the first workout, banner ads only in their three spots, no ads for Pro, and the right screens locked (GYM-42)
- [ ] GYM-49.6 `skill:qa` Developer panel: hidden for normal accounts, visible with developer status, and tickets are only created after Approve (GYM-43)

## GYM-63 Comments that work: add a comment on an exercise
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** 5 (Exercise page, Comments, at the very bottom)
**Build**
- Asked for by Ryan on 2026-12-01: make sure the comments are working and I can add a comment. Builds on GYM-15 (comments on each exercise). Comments sit at the very bottom of the Exercise page (GYM-60). Mockup board: "Exercise page", section "Comments".
- Add a comment: the user types in the "Add a public comment" box and presses the send button. The comment appears at the top of the list straight away as "You, just now", the box clears, the count goes up, and a short message says it is posted.
- An empty comment is not posted; the message says "Type a comment first."
- Comments belong to the exercise: each exercise has its own list and its own count, and they change when the user switches exercise.
- Like: tapping the thumb adds one and highlights it; tapping again takes it back.
- Text is shown exactly as typed. It is never run as code or formatting.
- The notice "Comments are public. Everyone using the app can read them." stays above the box.
- With no reception, the comment shows at once marked "Sending" and posts when the connection returns, once, with no duplicates.
**Acceptance**
- [ ] A typed comment appears at the top of that exercise's list at once, the box clears and the count goes up by one.
- [ ] An empty comment is not posted.
- [ ] A comment posted on one exercise does not show on another.
- [ ] Like adds one and can be taken back.
- [ ] A comment containing code or symbols shows as plain text.
- [ ] A comment written offline posts once when the connection returns.
- [ ] The comment is still there after closing and reopening the app, and other users can see it.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-63.1 `skill:expo-app` Add-a-comment box that posts at once to the top of the exercise's list, with the count, the posted message, the empty check and Like
- [ ] GYM-63.2 `skill:postgres` Save comments and likes per exercise with the right access rules, and return them newest first or most liked
- [ ] GYM-63.3 `skill:offline-sync` Comment written offline shows as Sending and posts once on reconnect
- [ ] GYM-63.4 `skill:qa` Follow-up validation: post, like and switch exercises on iPhone, Android and web with two accounts, test an empty comment, a comment with code in it, and an offline comment

## GYM-68 Leaderboard page: every control works, with a function review
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:charts`, `skill:qa`
**Storyboard step:** Leaderboard (from the bottom bar)
**Build**
- Decided 2026-12-07: you always see your own row and your own ratio, whatever your own switches say; the weight class filter never removes your row.
- Changed by Ryan on 2026-12-05, see GYM-191: The Leaderboard sorts by either column and opens on weight moved. Which sort it opens on is a setting in Settings. Where this ticket says something different, GYM-191 wins.
- Asked for by Ryan on 2026-12-02 while reviewing the Leaderboard page: the Compare on buttons, Pick an exercise, the time range, the ranks, changing the weight class and Clear weight class all need to work. This ticket makes every control on the page work and requires a review of every function before the page is called done. It builds on GYM-21 (leaderboard rules), GYM-46 (privacy switches), GYM-65 (the time slider) and GYM-67 (the Leaderboard page and button). Mockup board: "Leaderboard".
- Friends and World: tapping one re-ranks the list against friends only, or against everyone who shares their lifts.
- Compare on: tapping a button ranks everyone on that exercise. "All exercises" ranks on everything added together. The user's starred exercises show as buttons. Exactly one button is selected at a time.
- Pick an exercise: opens a picker with a search box over the whole library. Typing narrows the list. Tapping an exercise closes the picker, adds that exercise as a button, selects it and re-ranks the list.
- Time range: the eleven-stop slider (1 day to 5 years, GYM-65) works by sliding and by tapping a stop, and re-ranks the list for that range. People who did not lift in the range drop out.
- Ranks: the list is always sorted by weight moved for the current choices, numbered from 1, with the user's own row highlighted. Each row shows the lifter, the best set, the weight moved and the best set divided by body weight, or a dash when that lifter keeps the ratio private. If nobody matches, the page says so and suggests a longer range or clearing the weight class.
- Weight class: tapping the weight class box opens the classes (100 lb to 500 lb in 10 lb steps, named by their top weight). The user taps one class or several, the box shows what is chosen, and the list re-ranks to people in those classes. The user's own class is marked.
- Clear weight class: one tap removes every class and shows everyone, whatever they weigh.
- Who sees you here: the three switches work, are saved, and stay in step with the same switches on the Profile page (GYM-66).
- The sentence under the list always says in plain words what is being compared: the exercise, friends or world, the weight classes and the time range.
- Every choice is remembered while the app is open, and ranks are worked out on the server so they are the same for everyone.
- Function review: before this ticket is closed, every control on the Leaderboard page is listed and checked: it does what its label says, the ranks are right for that choice against hand-calculated numbers, it shows a clear message when there is nothing to show, and it works with a slow connection. The list and the result of each check are written in `docs/reviews/`.
**Acceptance**
- [ ] Friends and World each show the right people.
- [ ] Each Compare on button, including All exercises, re-ranks the list, and only one is selected at a time.
- [ ] Pick an exercise searches the library, and a picked exercise becomes a selected button and re-ranks the list.
- [ ] All eleven time ranges re-rank the list, by sliding and by tapping.
- [ ] Ranks are sorted by weight moved and match hand-calculated numbers for at least 20 combinations of exercise, range, scope and weight class.
- [ ] Choosing one or several weight classes filters the list, and Clear weight class shows everyone.
- [ ] The three switches work and match the Profile page.
- [ ] The function review is written, lists every control on the page, and every control passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-68.1 `skill:postgres` Ranking query for any exercise or all exercises, friends or world, any set of weight classes and any of the eleven ranges, with the privacy rules applied
- [ ] GYM-68.2 `skill:expo-app` Friends and World, Compare on buttons, and the exercise picker with search that adds and selects the picked exercise
- [ ] GYM-68.3 `skill:expo-app` Time slider, weight class chooser with several classes, Clear weight class, and the plain-words sentence
- [ ] GYM-68.4 `skill:expo-app` Ranked list with the user's row highlighted, the private-ratio dash, the nothing-to-show message and the three switches
- [ ] GYM-68.5 `skill:qa` Function review and follow-up validation: list every control on the Leaderboard page, check each one against hand-calculated ranks on phone, tablet and web, and write the result in `docs/reviews/`

## GYM-71 Weight class screen (6a): tick any class, Select all, and a clear Confirm
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7a Weight class (opens from 7 Leaderboard)
**Build**
- Asked for by Ryan on 2026-12-02 while reviewing the Weight class board: it should be step 6a, right after the Leaderboard and before Social, it should work so that everything can be selected, and there was no clear way to confirm. Mockup board: "7a Weight class" (6a when Ryan asked, before the ad became step 2). It builds on GYM-21 (leaderboard rules) and GYM-68 (Leaderboard controls).
- The Leaderboard has a button, "Open the full weight class list", that opens this screen.
- The screen is one scrolling list of every class from 100 lb to 500 lb in 10 lb steps, named by its top weight. It opens scrolled to the user's own class, which is marked "(yours)".
- Tapping a class ticks or unticks it. Any number of classes can be ticked.
- "Select all" ticks every class. "Clear weight class" unticks every class, which means everyone is shown, whatever they weigh.
- Each class has a star. Starred classes are remembered for the user.
- A bar pinned to the bottom always shows what is ticked in plain words and holds the Confirm button. The button says what it will do: "Confirm: show 3 classes", "Confirm: show 1 class" or "Confirm: show everyone".
- Confirm closes the screen and re-ranks the Leaderboard for the ticked classes. Close leaves without changing anything. (In the mockup the ticks do not carry back to the Leaderboard, because each board keeps its own state. The real app must carry them.)
**Acceptance**
- [ ] The Leaderboard opens this screen, and the screen is listed as 7a between Leaderboard and Social.
- [ ] Every class from 100 lb to 500 lb can be ticked and unticked, alone or together.
- [ ] Select all ticks every class, and Clear weight class unticks every class.
- [ ] Stars can be turned on and off and are remembered.
- [ ] The Confirm button is always visible without scrolling and its words match what is ticked.
- [ ] Confirm re-ranks the Leaderboard for the ticked classes, and Close changes nothing.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-71.1 `skill:postgres` Save the user's ticked and starred weight classes
- [ ] GYM-71.2 `skill:expo-app` Weight class screen: full list opening at the user's class, tick and untick, Select all, Clear weight class, stars, and the pinned bar with Confirm
- [ ] GYM-71.3 `skill:expo-app` "Open the full weight class list" on the Leaderboard, and carrying the confirmed classes back so the list re-ranks
- [ ] GYM-71.4 `skill:qa` Follow-up validation: on phone, tablet and web, open 7a from the Leaderboard, tick several classes, use Select all and Clear, confirm, and check the Leaderboard shows the right people; check Close changes nothing

## GYM-77 Developer panel is step 12: every function works and is verified in production
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel (after 11 Settings)
**Build**
- Decided 2026-12-07: the kind starts on Bug and the attach switch starts on (kept); the stand-in switches stay, in test builds only.
- Changed by Ryan on 2026-12-05, see GYM-194: Screen 11 is one screen, and it is called Workout settings everywhere. Correct? Where this ticket says something different, GYM-194 wins.
- Asked for by Ryan on 2026-12-02: after 11 should come the developer page, everything on the page should work, and each function should have a ticket to verify that it works when it goes into production. This builds on the earlier developer panel ticket. Mockup board: "12 Developer panel".
- The panel is step 12 in the screen order (GYM-69), right after Settings.
- Each function below is its own sub-task. A sub-task is only done when the function has been checked in production (the live app with real accounts, real tickets and real GitHub issues), not only in a test build, and the result is written in `docs/reviews/`.
- 1. Access: only accounts with developer status see the panel or its menu entry. For everyone else it does not exist, including by typing its address on the web.
- 2. Talk to Claude: the developer types a change in plain words and sends it. Claude answers with a drafted ticket (title, layer, what it changes) and asks before creating anything.
- 3. Approve: creates the ticket as the next GYM number in the ticket list and as a GitHub issue, and the chat says which number was created.
- 4. Edit first: moves the draft into the Add a ticket form, where it can be changed before creating.
- 5. Add a ticket: title, "What should happen?", and one kind (Bug, Change or New idea). Create ticket refuses an empty title with a clear message. A created ticket gets the next GYM number, a GitHub issue, and a confirmation, and the form clears.
- 6. Attach the screen I was on: when the switch is on, the ticket carries a screenshot and the name of the screen the developer came from. When it is off, neither is sent.
- 7. Recent tickets: shows the newest tickets first with their number, title and status, and a ticket just created appears at the top without reloading.
- 8. Remove developer status: the owner can remove it from anyone else. The owner can never be removed. A removed person loses the panel at once.
- 9. Give developer status to a friend: the owner picks from their friends, and that friend gets the panel. Only the owner can give or remove status.
**Acceptance**
- [ ] The Developer panel is listed as 12 after Settings.
- [ ] Every one of the nine functions works in a test build.
- [ ] Every one of the nine functions has been checked in production, and each check is written in `docs/reviews/` with the date, the account used and the ticket or issue number it produced.
- [ ] A person without developer status cannot reach the panel in production.
- [ ] Test tickets and issues created during the production checks are closed and labelled as tests.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-77.1 `skill:postgres` Access: developer status on the account, enforced on the server; verify in production that a normal account cannot see or open the panel
- [ ] GYM-77.2 `skill:expo-app` Talk to Claude: send a message and get a drafted ticket back; verify in production with a real message
- [ ] GYM-77.3 `skill:expo-app` Approve: create the ticket and the GitHub issue from a draft; verify in production that both exist with the same number
- [ ] GYM-77.4 `skill:expo-app` Edit first: move the draft into the form; verify in production that the edited text is what gets created
- [ ] GYM-77.5 `skill:expo-app` Add a ticket: title, description, kind, empty-title message, confirmation; verify in production for Bug, Change and New idea
- [ ] GYM-77.6 `skill:expo-app` Attach the screen: screenshot and screen name on the ticket when on, nothing when off; verify both in production
- [ ] GYM-77.7 `skill:expo-app` Recent tickets: newest first with status, new ticket shown at once; verify in production against the GitHub issue list
- [ ] GYM-77.8 `skill:postgres` Remove developer status, never from the owner; verify in production that the removed account loses the panel at once
- [ ] GYM-77.9 `skill:postgres` Give developer status to a friend, owner only; verify in production that the friend gains the panel and a non-owner cannot give status
- [ ] GYM-77.10 `skill:qa` Follow-up validation: confirm all nine production checks are written in `docs/reviews/`, rerun each one on phone, tablet and web, and close the test tickets

## GYM-80 Release gate: nothing goes to production until its check has passed
**Layer:** 3 (Quality loop)
**Skills:** `skill:devops`, `skill:qa`
**Storyboard step:** All screens
**Build**
- Asked for by Ryan on 2026-12-02: make sure everything he has said has a ticket where we can check that the function works before putting it into production. An audit that day found every ticket had its GitHub issues, but 19 older feature tickets had no check task. Each of those now ends with a follow-up validation task (GYM-01, 05, 06, 08, 09, 10, 11, 13, 14, 15, 16, 17, 19, 21, 25, 26, 27, 33, 36). This ticket makes the rule itself part of the build.
- Rule: a feature does not go to production until the check task of its ticket (the `skill:qa` sub-task, normally the last one) is closed with the `validated` label and its report is in `docs/validation/`.
- The release step checks this automatically: for every ticket in the release it looks up the check task, and it stops the release and names the ticket if one is open, missing, or not labelled `validated`.
- Every new ticket must end with a check task. A ticket without one fails the missed-ticket review (GYM-59), and `create-issues.sh` warns when it creates a ticket with no `skill:qa` sub-task.
- Each release writes `docs/reviews/release-<date>.md`: the tickets in the release, the check task of each, who validated it and when.
- After a release, the functions in it are checked once more in production (the live app), the same way the Developer panel functions are (GYM-77), and the result is added to the release file.
- Process tickets that are not app functions (GYM-00, 23, 24, 30, 31, 32, 37) are outside this rule.
- Added 2026-12-12 after the validation runs: the gate must also catch a ticket's issue being closed when its pull request is merged, before any check task has passed. Issues 968 to 973 (GYM-278 to GYM-283) were all closed on merge while every GYM-278.1 to GYM-283.1 check task was still open, and three of the six runs then failed. So the gate counts a closed ticket issue with an open or missing check task as a stop, names it, and the release file lists it; a ticket issue is not closed by the merge of its pull request, only when its check task has passed and is labelled `validated`. See `docs/reviews/validation-2026-12-12.md`.
**Acceptance**
- [ ] Every feature ticket in `frontend-tickets.md` ends with a check task, and each has a GitHub issue.
- [ ] A ticket whose issue was closed at merge while its check task was open is caught and named, and the release is stopped.
- [ ] A release that includes a ticket whose check task is not closed and `validated` is stopped, and the ticket is named.
- [ ] `create-issues.sh` warns on a ticket with no `skill:qa` sub-task.
- [ ] Each release has its `docs/reviews/release-<date>.md` file, including the production recheck.
- [ ] The rule is written in `CLAUDE.md`.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-80.1 `skill:devops` Release step that checks every ticket in the release has a closed, validated check task, stops if not, and writes the release file
- [ ] GYM-80.2 `skill:devops` Make create-issues.sh and the missed-ticket review warn on a ticket with no check task
- [ ] GYM-80.3 `skill:qa` Production recheck after each release, written into the release file
- [ ] GYM-80.4 `skill:qa` Follow-up validation: try to release a ticket with an open check task and confirm it is stopped, then release one that passed and confirm the release file and the production recheck are written

---

## GYM-184 Developer panel: Edit first fills "What should happen?" with Claude's draft
**Layer:** 3 (Quality loop)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel
**Build**
- Decided 2026-12-07: Edit first replaces text already typed in the form (kept) and also copies the draft's kind (changed).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken answer to question 87): after Edit first, Claude's drafted description goes into the "What should happen?" box.
- This ticket records Ryan's final answer to open question 87 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 12 Developer panel, the Edit first button on a draft in Talk to Claude, and the Add a ticket form below it.
- Pressing Edit first puts the draft's title in the Title box and the draft's description in the "What should happen?" box. The page scrolls to the form and the cursor lands in Title, as the GYM-98 detail file already says.
- The two buttons on the draft are replaced by "Moved to Add a ticket. Change it there and press Create ticket." Nothing is created until Create ticket is pressed.
- Create ticket sends whatever is in the two boxes at that moment, so the edited text is what gets created (GYM-77.4).
- Data: no new Postgres field. The draft lives in the chat reply from the server function in GYM-43.3 and is copied into the form in the app.
- Ticket text to change: in docs/tickets/GYM-98/12-developer-panel.md, the Edit first line and its function review line gain "and the draft's description goes into What should happen?". GYM-77 already agrees and needs no change.
- Open point: Ryan has not said what happens if the form already holds text the developer typed when Edit first is pressed (replace it, or ask first).
- Open point: Claude's draft has a title, a layer and "what it changes" (GYM-77 function 2), and the form has a kind (Bug, Change, New idea). Ryan has not said whether Edit first also sets the kind, or where the layer goes.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- Send a message to Claude, press Edit first: the Title box holds the draft title and "What should happen?" holds the full drafted description, word for word. 10 times per size.
- Change the text in both boxes, press Create ticket: the ticket and the GitHub issue carry the edited text, not the first draft.
- Edge cases: a very long description (the box scrolls and nothing is cut off); a description with line breaks, quotes and special characters; two drafts in the chat, Edit first on the second one fills the second draft's text; Edit first pressed when the form already has text (per the open point); leaving the panel and coming back before Create ticket.
- Confirm nothing is created, and no GitHub issue exists, until Create ticket is pressed.
**Function review** (each is checked before release, per GYM-80)
- Edit first copies the draft title into Title and the drafted description into "What should happen?", and creates nothing until Create ticket is pressed.
**Acceptance**
- [ ] After Edit first, Claude's drafted description is put into the "What should happen?" box, ready for you to change.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-184.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-184.1 skill:qa: Follow-up validation: on phone, tablet and web, press Edit first on 10 drafts and confirm the title and the full description land in the form, and that the edited text is what gets created.
- [ ] GYM-184.2 Function review: go through each function review line above and record the result.
---

## GYM-185 Developer panel: other developers see the list of names, with no Remove and no Give
**Layer:** 3 (Quality loop)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel
**Build**
- Asked for by Ryan: A developer who is not the owner sees the list of names with no Remove and no Give button. Confirmed by Ryan on 2026-12-05 when the answer was read back to him.
- This ticket records Ryan's final answer to open question 88 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 12 Developer panel, the "Who has developer status" section, at phone, tablet and computer sizes.
- For a developer who is not the owner, the section shows: its title, every name with its line (Owner, or Developer and tickets sent), no Remove button on any row, and no "Give developer status to a friend" button or friend list.
- The owner sees the section as the mockup shows it, with Remove on every row but their own, and the Give button.
- Data: developer status on the account (GYM-43.1). The Postgres rule lets any account with developer status read the list of developer accounts, and lets only the owner add or remove. Accounts without developer status can read nothing.
- Service: the give and remove calls refuse anyone but the owner, even if called directly (GYM-77.9, already written).
- Ticket text to change: add to GYM-77 (after) and to docs/tickets/GYM-98/12-developer-panel.md: "A developer who is not the owner sees the list of names, read only." GYM-43 gains the same sentence.
- Open point: Ryan has not said whether the helper sentence "Friends you add can open this panel and send tickets and suggestions. The owner cannot be removed." still shows to a developer who cannot add anyone.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- Sign in as a developer who is not the owner: the list shows every name, with no Remove and no Give button. 10 times per size.
- Sign in as the owner: Remove and Give are there and work as GYM-77 says.
- Call the give and remove service as the other developer, outside the app: both are refused, and the list does not change.
- Edge cases: the owner gives status while the other developer has the panel open (the new name shows after a refresh, still with no buttons); the owner removes that developer while they are looking at the list (they lose the panel at once, GYM-77 function 8); a list with only the owner in it; a long list of names at phone size (no gap where the buttons would be, nothing cut off); a normal account sees no panel and can read no names.
**Function review** (each is checked before release, per GYM-80)
- A developer who is not the owner can read who has developer status and cannot give or remove it, on screen or by any other route.
**Acceptance**
- [ ] A developer who is not the owner sees the names of who has developer status, with no Remove and no Give button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-185.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-185.1 skill:qa: Follow-up validation: on phone, tablet and web, sign in as a developer who is not the owner 10 times and confirm the names show with no Remove and no Give, and that give and remove are refused on the server.
- [ ] GYM-185.2 Function review: go through each function review line above and record the result.
---
## GYM-223 Developer panel: creating a ticket is safe to send twice and never holds the database while GitHub works
**Layer:** 3 (Quality loop)
**Skills:** `skill:rust-service`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel
**Build**
- Found at the server wave 2 merge on 2026-12-08 (follow-up in the decision log): `create_ticket` holds a database transaction open over the GitHub call, so a timeout can leave a GitHub issue with no ticket row and a resend can open a second issue. Wave 3 work, ticket number given by the ticket audit (GYM-211). Builds on GYM-43.3 and GYM-77.3 (`docs/changes/GYM-43.3-server2-dev-api.md`).
- `POST /v1/dev/tickets` in three steps with no transaction open while GitHub works: reserve the client_id in a new table (migration 10600 `dev_ticket_creates`, short transaction); GitHub (the tickets file entry, then the issue, both carrying a hidden client_id marker); then fill in the reservation and write the `dev_tickets` row (short transaction).
- A resend answers the first ticket. A reservation still pending is waited on briefly, then 503 (try again). One pending for too long is taken over and looks for the issue by its marker before creating again, so two issues are never opened for one client_id.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: create, resend after success, resend while the first is at GitHub, resend after a GitHub timeout, takeover of a stale reservation.
- Edge cases: GitHub down (nothing half-written that blocks a later try), two different client_ids at the same moment (two numbers, never the same one).
**Function review** (each is checked before release, per GYM-80)
- One client_id makes at most one GitHub issue and one ticket row, whatever is resent.
**Acceptance**
- [ ] Sending Approve twice, or after a timeout, never makes a second issue. Right?
- [ ] Nothing in this ticket ships to production until GYM-223.1 has passed.
**Skill tasks**
- [ ] GYM-223.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-223.2 Function review: go through each function review line and record the result.
---
# Layer 4: Social and AI
Fourth goal: growth and retention. Friends, competition, progress photos, AI coach.

## GYM-12 Progress photo tracker
**Layer:** 4 (Social and AI)
**Skills:** `skill:device`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** ☰ menu → Profile → Progress photos
**Build**
- Decided 2026-12-07: the X on a progress photo asks first (Remove, Cancel), then removes it. Add a progress photo on Profile asks which pose first (Front, Side, Back) (docs/changes/GYM-201-profile.md).
- Changed by Ryan on 2026-12-05, see GYM-173: The first build compares last time with today only. Picking any two photos to compare is left out for now. Where this ticket says something different, GYM-173 wins.
- Changed by Ryan on 2026-12-05, see GYM-174: A progress photo always keeps the date it was added. The date can never be edited. Where this ticket says something different, GYM-174 wins.
- Changed by Ryan on 2026-12-05, see GYM-176: On Free, the side by side photos are locked too. Free sees only today's photo and the all photos list. Is that right? Where this ticket says something different, GYM-176 wins.
- Updated by GYM-94 (2026-12-04): comparing progress photos needs Pro.
- Progress check (2026-11-30): the user poses (front, side, back or flexed) with an outline of the last photo to line up, takes today's photo, and the app compares it with the previous one and says, by body area, where they gained muscle or toned up. It is labelled as an estimate from two photos, not a measurement. Photos stay private unless the user chooses to post the comparison to friends. Where the photos are analysed and stored follows the same open decision as coach videos (GYM-47, and the future idea in GYM-50).
- Add a progress photo from the camera or camera roll. It is saved with today's date (editable) and the latest body weight from GYM-11.
- A timeline grid of all progress photos, newest first, each labelled with its date and body weight.
- A compare view: pick any two photos and see them side by side, with the date range and the weight change between them.
- These photos are private to the user and are separate from the profile picture.
**Acceptance**
- [ ] Adding a photo saves a `ProgressPhoto` with its date and weight, and it survives a restart.
- [ ] The timeline shows every photo in date order.
- [ ] The compare view shows two chosen photos side by side with the correct weight change and number of days.
- [ ] A photo can be deleted, and it disappears from the timeline and from storage.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-12.1 `skill:device` Capture or pick progress photos
- [ ] GYM-12.2 `skill:postgres` Private storage bucket for progress photos
- [ ] GYM-12.3 `skill:expo-app` Timeline grid and side-by-side compare view
- [ ] GYM-12.4 `skill:ai` Compare today's photo with the previous one and describe the change by body area, with the estimate warning and no comments on anything but muscle and tone
- [ ] GYM-12.5 `skill:qa` Follow-up validation: photos are private by default, posting is opt-in, the comparison is sensible on test photo pairs, and a deleted photo is gone from storage

---

## GYM-20 Friends and opt-in stat sharing
**Layer:** 4 (Social and AI)
**Skills:** `skill:auth`, `skill:device`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** ☰ menu → Friends & challenges, and Profile
**Build**
- Decided 2026-12-07: Remove friend and Block ask first (a sheet with the action and Cancel) (docs/changes/GYM-153-social.md).
- Decided 2026-12-08: search by name#tag only finds people with "Let people find me" on (off by default); kept as is (see GYM-158).
- Changed by Ryan on 2026-12-05, see GYM-157: Everyone sees From Facebook on Social, and tapping it lets them connect their Facebook account. Where this ticket says something different, GYM-157 wins.
- Changed by Ryan on 2026-12-05, see GYM-163: The contacts consent screen ships with the mockup wording, three headings plus the Profile line, and the Facebook and Share screens get headings too. Where this ticket says something different, GYM-163 wins.
- Changed by Ryan on 2026-12-05, see GYM-164: Profile gets a new card called Contacts, holding the contacts switch and the Delete my contact matches button. Where this ticket says something different, GYM-164 wins.
- Add friends by searching their profile name (or exact `name#tag`), name or email, or by sharing an invite link or QR code. The other person must accept. You can remove or block a friend at any time.
- **Facebook friend suggestions:** for users who signed in with Facebook (GYM-03), a "People you may know" list shows their Facebook friends who also use the app. Facebook only returns friends who use the app and also granted the friends permission, so non-users never appear; use the invite link for them. Suggestions still need a request and an accept; nothing is added automatically. Confirm the current Facebook Graph API supports this before building, and fall back to invite links if it doesn't.
- **Phone contacts:** an optional "Find friends from contacts" button.
  - Ask for contacts permission only when the user taps it, with a one-line reason first ("to find friends already on the app"). Support iOS's limited-access option, where the user picks only some contacts.
  - Matching: hash each contact's phone numbers and emails on the device and send only the hashes; the server compares them to hashed user phone numbers and emails and returns matches. Raw contacts are never uploaded or stored.
  - Contacts already on the app show under "People you may know", each needing a request and an accept.
  - Contacts not on the app get an "Invite" button that opens the phone's share sheet (text message, WhatsApp, email) with the invite link.
  - Add an optional phone number to Profile (GYM-11) so friends can find you by phone, plus a setting "Let people find me by phone or email" (on by default, can be turned off).
- **Sharing is opt-in and off by default.** In Profile → Sharing, each user turns on exactly what friends can see:
  - Workouts done (dates and exercises)
  - Stats (weights, reps, personal records)
  - Body weight trend
  - Progress photos
  - Join leaderboards (GYM-21)
- A friend's profile page shows only what they turned on. Anything off shows as "Private."
- **Clear, short consent screens.** Before the app touches Facebook friends or phone contacts, show one screen that says exactly what happens, in plain words, three lines at most, with two equal-sized buttons. Use this exact copy (`{AppName}` = the app's name):

  **Find friends from your contacts**
  - We check which of your contacts already use {AppName}.
  - Your contacts are scrambled on your phone first. We never upload or keep your contact list.
  - Nobody is added or messaged unless you tap.

  Buttons: **Allow contacts** · **Not now**

  **Find friends from Facebook**
  - We see which of your Facebook friends also use {AppName}.
  - We never post to Facebook or message your friends.
  - You can turn this off anytime in Settings → Privacy.

  Buttons: **Connect Facebook** · **Not now**

  **Share with friends** (shown the first time someone adds a friend)
  - Everything is private until you turn it on.
  - Pick exactly what friends can see: workouts, stats, body weight, progress photos, leaderboards.
  - Change it anytime in Settings → Privacy.

  Buttons: **Choose what to share** · **Keep everything private**
- Only after the user taps the allow button does the phone's own permission prompt appear. "Not now" never asks again in that session.
- **Settings → Privacy** shows one plain list of everything the user has allowed, each with an on/off switch and a one-line description, e.g. "Contacts: used only to find friends on {AppName}." It includes a "Preview what friends see" button and "Disconnect Facebook" and "Delete my contact matches" buttons.
- Notifications (each can be switched off): friend request, request accepted, a friend sets a new personal record.
- Enforced in the database with row-level security, not only in the app.
**Acceptance**
- [ ] A new user shares nothing until they turn something on.
- [ ] A friend sees exactly the categories turned on, and nothing else, even through the API.
- [ ] Turning a category off hides it from friends immediately.
- [ ] Non-friends can't see any of it. Removing or blocking a friend cuts off access immediately.
- [ ] A Facebook user sees their Facebook friends who use the app as suggestions, and users who didn't sign in with Facebook see no Facebook section.
- [ ] Each consent screen uses the exact copy above, fits on one phone screen without scrolling, and has two equal-sized buttons. "Not now" leaves everything off.
- [ ] Settings → Privacy lists every permission with a working switch; "Preview what friends see" matches what a friend actually sees.
- [ ] Contacts permission is requested only on tap. Matched contacts appear as suggestions, and the server never receives raw contact data (verify the network payload holds only hashes).
- [ ] Invite opens the share sheet with the invite link. Users who turned off "Let people find me" never appear in contact matches.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-20.1 `skill:postgres` Friendships, sharing settings and row-level security on shared data
- [ ] GYM-20.2 `skill:expo-app` Friends screens and the three consent screens using the exact copy
- [ ] GYM-20.3 `skill:device` Contacts permission on tap and on-device hashing of phone numbers and emails
- [ ] GYM-20.4 `skill:postgres` Hash-match RPC that returns matching users who allow being found
- [ ] GYM-20.5 `skill:auth` Fetch Facebook friends who use the app
- [ ] GYM-20.6 `skill:device` Invite link through the share sheet
- [ ] GYM-20.7 `skill:qa` API-level privacy tests: non-friends and switched-off categories return nothing

---

## GYM-21 Competitions with friends
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:postgres`
**Storyboard step:** ☰ menu → Friends & challenges
**Build**
- Changed by Ryan on 2026-12-05, see GYM-132: The Leaderboard exercise picker is only a search box and a list, with no chips and no muscle group drop-down. Correct? Where this ticket says something different, GYM-132 wins.
- Changed by Ryan on 2026-12-05, see GYM-147: There is no Report button on Leaderboard rows in the first build. Where this ticket says something different, GYM-147 wins.
- Changed by Ryan on 2026-12-05, see GYM-149: Held lifts get no video upload in the first build. The app team reviews them without a video. Where this ticket says something different, GYM-149 wins.
- Changed by Ryan on 2026-12-05, see GYM-152: A star on a weight class is only a saved marker on the weight class list. It changes nothing on the Leaderboard. Where this ticket says something different, GYM-152 wins.
- Changed by Ryan on 2026-12-05, see GYM-153: Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built. Where this ticket says something different, GYM-153 wins.
- Changed by Ryan on 2026-12-05, see GYM-154: What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-154 wins.
- Changed by Ryan on 2026-12-05, see GYM-155: How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-155 wins.
- Changed by Ryan on 2026-12-05, see GYM-156: Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown. Where this ticket says something different, GYM-156 wins.
- Update 2026-12-02, asked for by Ryan (see GYM-65): the time slider has eleven stops, the same on the leaderboard, the Stats page and the Exercise page stats: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 3 years, 4 years and 5 years. This adds 3 years and 4 years and removes "All time". Where the text below lists the older stops, this line is the newer decision.
- **Leaderboards** among friends who opted in (GYM-20), by week and month:
  - Total volume (weight × reps)
  - Workout streak (days in a row with a logged workout)
  - Most improved (biggest % gain on a chosen exercise)
  - Personal records set
- **World ranking (opt-in):** a global leaderboard for users who turn on "Join the world ranking" (off by default, separate from the friends setting). Rankings per exercise (e.g. best bench press) and overall (volume, streaks, most improved), filterable by the same time ranges (default 90 days), and by body-weight class and age group for fair comparison. Shows only profile name#tag and the score, never real names or photos unless the user shares them. The same no-cheating rules apply (including the 20 lb rule), and the top 100 of each board can be reported by any user.
- **Leaderboard privacy (2026-11-30):** by default only you see your own row. Three separate switches sit under the ranking and again in Profile under privacy, all off by default: "Show me to the whole world" (everyone sees your name, tag and how much you lifted), "Show me in weight class rankings" (when off you only appear in the everyone ranking, because a class reveals your weight to within 10 lb), and "Show my lift divided by body weight" (when off, others still see how much you lifted, and the ratio column shows a dash).
- **Challenges:** any user can create one, choose a metric and a date range (e.g. "Most bench volume in December"), and invite friends. Live standings during it, a winner badge at the end.
- **Leaderboard columns** (friends and world):
  - **Total weight moved:** weight × reps × sets, added up (e.g. 100 lb × 10 reps × 5 sets = 5,000 lb). Shown per exercise and overall, by week, month and all time.
  - **Strength-to-body-weight ratio:** best lift ÷ the lifter's body weight, shown as "2.75×" (e.g. a 109 lb lifter squatting 300 lb = 2.75×, a 350 lb lifter squatting 300 lb = 0.86×), so people of different sizes compete fairly. Uses only body weight from users who share it; others show "—" and can't rank on this column.
  - Users can sort the board by either column.
- **Time ranges** on every board: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time. **The main leaderboard opens on the last 90 days.** Each range shows an **overall weight score** (total weight moved in that range) alongside the strength ratio.
- **Pick an exercise to compare on.** The leaderboard has a "Compare on" picker: All exercises (the default), the user's starred exercises as quick picks, and "Pick an exercise", which searches the whole library. With an exercise picked, the board ranks that one exercise (each row shows the lifter's best set, total weight moved and best set divided by body weight) for the chosen time range, and the Friends / World switch shows the same exercise against friends or against everyone who opted in.
- **The exercise picker.** "Pick an exercise" opens a sheet from the bottom on phones and a centered pop-up on tablet and desktop: a search box over the whole library, body-area chips to narrow it, then the user's starred exercises, their recent ones, and the full list from A to Z, with the current pick check-marked. Choosing one closes the picker and re-ranks the board, keeping the Friends / World choice, the time range and the weight class.
- **Weight classes.** Below the ranking, a "Weight class" drop-down lists classes from 100 lb to 500 lb in 10 lb steps, named by their top weight like wrestling (the 300 lb class is 291 to 300 lb; the 100 lb class is 100 lb and under; the 500 lb class is 491 lb and over), plus "All weight classes". It opens on the user's own class (from their latest weigh-in). The user can tick one class or several, for example the classes just above and below their own. In the open drop-down each class has a star; starred classes are listed first and also show as on/off buttons under the leaderboard. A "Clear weight class" button, in the open drop-down and beside the control, removes the filter and shows everyone, whatever they weigh. The class applies to both Friends and World, so a 300 lb lifter can see how they rank against every 300 lb lifter in the world.
- **Time range is a slider** with ten stops: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time. It opens on 90 days.
- **Leaderboard layout, top to bottom:** Friends / World switch, the "Compare on" exercise picker, the time range slider, the ranking, then the weight class control (out of the way but still visible).
- Badges on the profile for wins and streaks.
- **No cheating.** Only logged sets count, and suspicious numbers never reach a leaderboard until they're checked:
  - **The 20 lb rule:** if a lift is more than 20 lb (9 kg) above that user's previous best for the exercise in one session, it's held from every leaderboard and the strength ratio until reviewed. It still saves to the user's own log and stats.
  - Also held: reps or weights beyond sensible limits for the exercise (e.g. a 60-rep max squat at bodyweight × 3), sets logged faster than they could be done, and body-weight changes of more than 10 lb in a week (which would skew the strength ratio).
  - A held entry shows "Pending review" to its owner. They can clear it faster by attaching a short video of the lift; Ryan or the app team approves or rejects it.
  - Anyone can report any entry in the top 100. Repeated rejected entries remove the user from leaderboards (their own stats stay).
**Acceptance**
- [ ] Friend leaderboards include only friends who turned on "Join leaderboards."
- [ ] Scores match the logged sets for the period.
- [ ] A challenge can be created, joined, shows live standings, and names a winner when it ends.
- [ ] Total weight moved matches weight × reps × sets summed over the logged sets (100 lb × 10 × 5 = 5,000 lb).
- [ ] Strength-to-body-weight ratio = best lift ÷ latest body weight, to two decimals; users not sharing body weight show "—" and aren't ranked on it.
- [ ] The board sorts by either column.
- [ ] The weight class drop-down lists 100 lb to 500 lb in 10 lb steps plus "All weight classes"; it opens on the user's own class; ticking several classes shows lifters from all of them together, for Friends and for World; starring a class keeps it at the top of the drop-down and as a button under the leaderboard; "Clear weight class" shows everyone.
- [ ] The time range slider has the ten stops from 1 day to all time, opens on 90 days, and the leaderboard controls appear in this order: Friends / World, exercise picker, time range, ranking, weight class.
- [ ] Picking an exercise on the leaderboard re-ranks the board for that exercise only; switching Friends / World and the time range keeps the picked exercise; "All exercises" returns to the overall board. Any exercise in the library can be picked.
- [ ] Every board offers 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time, opens on 90 days, and the overall weight score for each range matches the logged sets.
- [ ] A lift more than 20 lb over the user's previous best is held from all leaderboards until reviewed, but still appears in their own stats.
- [ ] Out-of-range reps or weights, too-fast sets and body-weight jumps over 10 lb a week are held too; a held entry shows "Pending review", and attaching a video lets the team clear it.
- [ ] Suspicious entries are flagged and left out of standings until reviewed.
- [ ] The world ranking shows only users who opted in, by profile name#tag, with weight-class and age filters; turning it off removes the user from every world board immediately.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-21.1 `skill:postgres` Leaderboard views and challenge tables, including total weight moved (weight × reps × sets), strength-to-body-weight ratio (best lift ÷ body weight) and an overall weight score for 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time
- [ ] GYM-21.2 `skill:expo-app` Leaderboard and challenge screens per the mockup, with Total weight moved and Strength ratio columns and sorting
- [ ] GYM-21.3 `skill:postgres` No-cheating checks: the 20 lb rule (lift more than 20 lb over previous best), out-of-range reps and weights, too-fast sets, body-weight jumps over 10 lb a week; hold flagged entries from leaderboards until reviewed
- [ ] GYM-21.6 `skill:expo-app` "Pending review" label on held entries, optional video proof upload, and an admin review queue (approve or reject)
- [ ] GYM-21.4 `skill:postgres` World ranking: opt-in setting (off by default, so only you see your own row) plus a separate weight-class setting (off by default; users who leave it off never appear inside a class) and a separate ratio-sharing setting (off by default; a hidden ratio is never sent to other users and shows as a dash), per-exercise and overall boards for every time range (30 days to all time, default 90 days), weight-class and age filters, materialised views refreshed on a schedule
- [ ] GYM-21.5 `skill:expo-app` Friends / World switch on the leaderboard, with filters and a Report button on top-100 entries; under the ranking, three switches, mirrored in Profile: Show me to the whole world, Show me in weight class rankings, and Show my lift divided by body weight
- [ ] GYM-21.7 `skill:qa` Follow-up validation: check every function in this ticket (Competitions with friends) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-19 AI coach
**Layer:** 4 (Social and AI)
**Skills:** `skill:ai`, `skill:device`, `skill:expo-app`
**Storyboard step:** ☰ menu → AI coach (also a "Ask the coach" button in the player)
**Build**
- Decided 2026-12-08: the AI coach uses Claude Sonnet 5.5 (claude-sonnet-5-5) for everything, capped at 30 messages a day per Pro user.
- Changed by Ryan on 2026-12-05, see GYM-179: For now the AI coach's replies are text only. Nothing is read out loud, even when you ask with Talk. Where this ticket says something different, GYM-179 wins.
- Changed by Ryan on 2026-12-05, see GYM-195: There is one goal only. You pick it in Workout settings, and Home shows it as the focus tag. No separate weekly focus. Where this ticket says something different, GYM-195 wins.
- Changed by Ryan on 2026-12-05, see GYM-196: The AI coach has one button, Add to today's workout. There is no separate Apply to workout button. Where this ticket says something different, GYM-196 wins.
- Talk and video (2026-11-30): a Talk button lets the user speak to the coach out loud and hear the answer. Add a video lets the user send a clip of a lift; the coach analyses the form and answers with what looks good, what to fix and at which moments in the clip, and can compare with the next video. The not-medical-advice line stays under every answer. Needs a decision on where videos are stored, for how long, and consent before upload.
- A chat screen where you can type or talk (hold-to-talk microphone; replies can be read aloud).
- The coach answers using the user's own data, read server-side: goal, weekly focus and style (GYM-38), recent sessions and set logs, favorites, body weight trend, and the exercise library. It only suggests exercises that exist in the library.
- What it can do:
  - **Workout suggestions:** "What should I do today?" gives a list of exercises that fit the routine (e.g. push-pull alternation) and avoids muscle groups trained in the last 48 hours. Each exercise is a tappable card that opens the player.
  - **Sets and reps:** suggests sets, reps and weight per exercise based on last session (e.g. "You hit 8 × 135 three times; try 140 for 6–8"). An "Apply to workout" button fills those numbers into the player's picker.
  - **Improve training:** weekly summary on request: volume per muscle group, stalls (same weight 3+ sessions), neglected groups, and one or two concrete changes.
- Answers are short and specific, with numbers. Conversation history is saved in `CoachMessage` so it remembers earlier chats.
- Safety: it doesn't diagnose injuries. If a user mentions pain or a medical condition, it suggests stopping that exercise and seeing a professional. A one-line note says it isn't medical advice.
- Needs a connection; when offline, the screen says so and keeps a draft.
- The AI call runs on your server (an edge function), so the API key is never in the app. Per-user daily message limit to control cost.
**Acceptance**
- [ ] Asking "what should I do today?" returns only library exercises that fit the routine and skip groups trained in the last 48 hours.
- [ ] Set and rep suggestions use the user's real last-session numbers, and "Apply to workout" fills the player correctly.
- [ ] Voice input transcribes and sends; read-aloud plays the reply.
- [ ] Mentioning pain triggers the safety response.
- [ ] The API key isn't in the app bundle, and the daily limit is enforced.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-19.1 `skill:ai` Coach edge function that reads the user's routine, logs, favorites and body weight, with a daily limit
- [ ] GYM-19.2 `skill:ai` Coach prompts: library-only exercises, 48-hour muscle rest rule, safety response
- [ ] GYM-19.3 `skill:expo-app` Chat screen per the mockup with exercise cards
- [ ] GYM-19.4 `skill:device` Hold-to-talk voice input and read-aloud replies
- [ ] GYM-19.5 `skill:expo-app` Apply to workout fills the player's sets and reps
- [ ] GYM-19.6 `skill:qa` Follow-up validation: check every function in this ticket (AI coach) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-25 Share workouts, routines and rep schemes
**Layer:** 4 (Social and AI)
**Skills:** `skill:device`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** player, Saved workouts, Social
**Build**
- Share any saved workout, routine (e.g. a push-pull day) or rep scheme (e.g. 5 × 5, pyramid 10-8-6-4-2) as a link or QR code, or post it to friends' activity.
- Opening a shared link shows a preview (exercises, sets, reps, who shared it) and a "Save to my workouts" button. Saving makes a copy the user can edit.
- Shared items show how many people saved them. The sharer can stop sharing at any time; existing copies stay with whoever saved them.
- Respects privacy settings: sharing an item never shares the sharer's weights or stats unless they choose to include them.
**Acceptance**
- [ ] A shared link opens on iPhone, Android and the web, previews correctly and saves a copy.
- [ ] Editing a saved copy doesn't change the original.
- [ ] Stopping sharing disables the link.
- [ ] Weights and stats are left out unless the sharer ticks "Include my numbers".
**Skill tasks** (each becomes its own issue)
- [ ] GYM-25.1 `skill:postgres` `shared_items` table (workout, routine, rep scheme), share links, save counts and copies
- [ ] GYM-25.2 `skill:expo-app` Share and Save to my workouts screens, including the preview
- [ ] GYM-25.3 `skill:device` Share sheet, QR code and deep links that open the app or the web version
- [ ] GYM-25.4 `skill:qa` Follow-up validation: check every function in this ticket (Share workouts, routines and rep schemes) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-26 User form videos and YouTube links on each exercise
**Layer:** 4 (Social and AI)
**Skills:** `skill:device`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** 5 (player, a "Videos" section under the comments)
**Build**
- On each exercise, users can add a YouTube link or upload a short video of themselves doing it (up to 60 seconds, compressed on the phone).
- Videos show as a row of thumbnails; YouTube links play in an embedded player.
- Each video has likes and Report, like comments (GYM-15). Reports notify the admin; nothing is hidden automatically.
- Uploaders can delete their own videos. Uploaded videos are public on that exercise, and the upload screen says so before posting.
**Acceptance**
- [ ] A YouTube link and an uploaded video both appear and play on iPhone, Android and the web.
- [ ] Uploads over 60 seconds are blocked with a message; uploads are compressed before sending.
- [ ] Report notifies the admin, and delete removes the file from storage.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-26.1 `skill:postgres` `exercise_videos` table, storage bucket, likes and reports
- [ ] GYM-26.2 `skill:device` Record or pick a video, trim to 60 seconds and compress on the phone
- [ ] GYM-26.3 `skill:expo-app` Videos row in the player with YouTube embed, upload flow and the public notice
- [ ] GYM-26.4 `skill:qa` Follow-up validation: check every function in this ticket (User form videos and YouTube links on each exercise) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-36 Stretching and mobility
**Layer:** 4 (Social and AI), done later per Ryan, before cardio
**Skills:** `skill:3d-player`, `skill:charts`, `skill:expo-app`, `skill:gym-domain`, `skill:postgres`
**Storyboard step:** 3 (a **Stretching** tile next to the muscle groups and Cardio) and 5 (a stretch version of the Exercise page)
**Build**
- **Every stretch in one place:** a Stretching tile opens all stretches, grouped by body area (neck, shoulders, chest, back, hips, hamstrings, quads, calves, and so on), with the same search, favorites and offline downloads as exercises. Stretches already in the library move here, and new ones are added.
- **Stretch Exercise page:** the Studio clay animation, step-by-step instructions and "Why it works" (GYM-35), with a **hold timer** (e.g. 30 seconds), left and right sides, and breathing cues instead of sets and reps.
- **Routines:** ready-made warm-up and cool-down routines, and a "Stretch what you trained" suggestion after each workout based on the muscles worked.
- **Stats:** stretching sessions and minutes, using the same time ranges as everything else.
**Acceptance**
- [ ] The Stretching tile lists every stretch by body area, searchable and downloadable.
- [ ] Stretches use a hold timer with left/right sides, not sets and reps.
- [ ] After a workout, suggested stretches match the muscles worked.
- [ ] Stretching minutes appear in stats for every time range.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-36.1 `skill:gym-domain` Stretch catalog by body area, including the library's existing stretches, plus warm-up and cool-down routines
- [ ] GYM-36.2 `skill:postgres` Stretch logs (hold time, sides), routines, and stretching stats views for every time range
- [ ] GYM-36.3 `skill:expo-app` Stretching tile, stretch Exercise page with hold timer and sides, routines, and "Stretch what you trained" after a workout
- [ ] GYM-36.4 `skill:3d-player` Studio clay animations for any stretches not yet in the library
- [ ] GYM-36.5 `skill:charts` Stretching minutes and sessions in stats
- [ ] GYM-36.6 `skill:qa` Follow-up validation: check every function in this ticket (Stretching and mobility) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-34 Cardio: running, StairMaster, bikes and more
**Layer:** 4 (Social and AI), built last in this layer
**Skills:** `skill:3d-player`, `skill:charts`, `skill:device`, `skill:expo-app`, `skill:gym-domain`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 (a **Cardio** tile next to the seven muscle groups) and 5 (a cardio version of the Exercise page)
**Build**
- **Cardio catalog:** timed runs (quarter mile / 400 m, 1 mile, 5K and custom distances), treadmill, outdoor run, StairMaster / stair climber, stationary bike (upright and spin), outdoor bike, rowing machine and elliptical.
- **Easy logging per activity:** a start/stop timer or manual entry, with only the fields that activity needs: distance, time, pace or speed, level or resistance, incline, floors or steps, and calories (estimated from the user's body weight if they share it).
- **Outdoor runs and rides:** optional GPS tracking for distance, pace and a route map, behind the same short, clear permission screen style as contacts. Optional import from Apple Health and Google Health Connect.
- **Cardio stats:** best times (fastest quarter mile, mile, 5K), total distance and time, pace trends, using the same time ranges as everything else (30 days to all time).
- **Cardio leaderboards** (friends and opt-in world ranking): fastest mile, fastest quarter mile, total distance, by the same ranges, default 90 days. The no-cheating rules apply, with cardio limits: impossible paces (e.g. a mile under 4 minutes) or a time more than 10% faster than the user's previous best are held for review; GPS runs show the route to reviewers.
- **3D:** Studio clay animations for each cardio machine, in the same style as the strength library.
**Acceptance**
- [ ] Each activity logs only its relevant fields and saves offline like strength sets.
- [ ] Best times and distance totals match the logs for every time range.
- [ ] GPS tracking asks permission only when started, and works on iPhone and Android.
- [ ] Impossible paces and big jumps are held from leaderboards until reviewed.
- [ ] The Cardio tile appears on Home, and every cardio activity has its animation.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-34.1 `skill:gym-domain` Cardio catalog: activities, which fields each one logs, calorie estimates, and plausible pace and speed limits
- [ ] GYM-34.2 `skill:postgres` `cardio_logs` table, best-time and distance views for every time range, and cardio leaderboard views
- [ ] GYM-34.3 `skill:expo-app` Cardio Exercise page: timer, manual entry, per-activity fields, and the Cardio tile on Home
- [ ] GYM-34.4 `skill:device` GPS tracking for outdoor runs and rides with a clear permission screen; optional Apple Health and Health Connect import
- [ ] GYM-34.5 `skill:charts` Cardio stats: best times, distance totals and pace trends
- [ ] GYM-34.6 `skill:postgres` Cardio no-cheating checks: impossible paces, more than 10% faster than previous best, held for review
- [ ] GYM-34.7 `skill:3d-player` Studio clay animations for each cardio machine
- [ ] GYM-34.8 `skill:qa` Cardio tests: logging offline, GPS on both phones, stats accuracy, held entries

---

## GYM-46 Leaderboard privacy switches
**Layer:** 4 (Social and AI)
**Skills:** `skill:postgres`, `skill:expo-app`, `skill:qa`
**Storyboard step:** Social
**Build**
- Decided 2026-12-07: the Leaderboard opens on Friends, with all three privacy switches off.
- By default only the user sees their own row on any leaderboard.
- Three separate switches, all off by default, under the ranking and again in Profile under privacy: "Show me to the whole world" (name, tag and how much was lifted), "Show me in weight class rankings" (off means the user only appears in the everyone ranking, because a class reveals body weight to within 10 lb), and "Show my lift divided by body weight" (off means others see how much was lifted and a dash in the ratio column).
- Hidden values are never sent to other users' devices; the server leaves them out.
**Acceptance**
- [ ] A new account is invisible to everyone else on every leaderboard until a switch is turned on.
- [ ] With the ratio switch off, other users see a dash and the ratio is not in the data sent to them.
- [ ] With the weight class switch off, the user never appears inside any class for other users.
- [ ] The switches under the leaderboard and in Profile always show the same state.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-46.1 `skill:postgres` Three sharing settings per user, off by default, enforced in the leaderboard views and row-level rules so hidden rows and ratios never leave the server
- [ ] GYM-46.2 `skill:expo-app` The three switches under the ranking and in Profile, the "only you see this row" label, and the dash for hidden ratios
- [ ] GYM-46.3 `skill:qa` Follow-up validation: with two test accounts, check every combination of the three switches from the other account's view, and inspect the data sent to confirm nothing hidden is included

---

## GYM-47 AI coach: talk and video form check
**Layer:** 4 (Social and AI)
**Skills:** `skill:research`, `skill:ai`, `skill:expo-app`, `skill:qa`
**Storyboard step:** Coach
**Build**
- Decided 2026-12-08: video form check is out of the first release.
- Changed by Ryan on 2026-12-05, see GYM-179: For now the AI coach's replies are text only. Nothing is read out loud, even when you ask with Talk. Where this ticket says something different, GYM-179 wins.
- Coach is a button in the bottom bar (GYM-02), so it is always one tap away.
- Talk: a microphone button lets the user speak to the coach and hear the answer, as well as typing.
- Add a video: the user sends a clip of a lift. The coach analyses the form and answers with what looks good, what to fix and at which moments in the clip, and compares with the next video of the same exercise.
- Consent before the first upload, with a plain statement of where the video is kept and for how long, and a way to delete it. The not-medical-advice line stays under every answer.
- Research first: which speech and video analysis services work in an Expo app, what they cost per use, how accurate form feedback is, and the privacy rules for storing workout videos.
**Acceptance**
- [ ] A spoken question gets a spoken and written answer on iPhone, Android and web.
- [ ] A video of a lift gets feedback tied to moments in the clip, and the user can delete the video afterwards.
- [ ] No video is uploaded before consent is given.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-47.1 `skill:research` Compare speech and video form-analysis options for Expo: accuracy, cost per use, video length limits, storage and privacy rules; recommend one of each
- [ ] GYM-47.2 `skill:ai` Coach video analysis: send the clip, return feedback with timestamps, compare with the previous video of the same exercise, and keep the safety rules
- [ ] GYM-47.3 `skill:expo-app` Talk button, Add a video (record or choose), the consent screen, the video message and the form check reply per the mockup
- [ ] GYM-47.4 `skill:qa` Follow-up validation: test talk and video on iPhone, Android and web with good-form and bad-form clips, check the feedback is sensible, consent is asked first, and deleted videos are really gone

## GYM-78 Leaderboard after a workout: Finish or Ask AI for a critique, and a back button
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:ai`, `skill:qa`
**Storyboard step:** 7 Leaderboard (after 6 Stats), leading to 3 Home or 10 AI coach
**Build**
- Changed by Ryan on 2026-12-05, see GYM-177: A coach workout you accept shows at the top of Saved workouts inside Pick exercises, and Home stays exactly as it is. Where this ticket says something different, GYM-177 wins.
- Asked for by Ryan on 2026-12-02: when you get to the Leaderboard there should not be a Resume button. It should say Finish, which brings you back Home, or let you ask the AI for a critique that reviews your workout and sets up your next workout. There should also be a back button in the upper left. Mockup boards: "7 Leaderboard" and "10 AI coach".
- When the Leaderboard is reached at the end of a workout (Finish, then Stats, then Done, GYM-72, GYM-76, GYM-73), the "workout in progress, Resume" bar is not shown.
- In its place a bar floats above the bottom bar (bottom right on tablet and web) with two buttons: "Finish" and "Ask AI for a critique".
- Finish closes out the workout and goes Home.
- Ask AI for a critique opens the AI coach with the workout just done already loaded. The coach opens with a critique of that workout in plain words (what went well, what to change, anything that looks off against earlier sessions) and a proposed next workout (exercises, sets, reps and weights) for the next time.
- The user can accept the proposed workout as it is, change it by talking to the coach, or leave it. An accepted workout is saved and offered on Home and on the Workout tab the next time.
- The critique is advice, not medical advice, and says so. It follows the references rule (physical therapist recommended sources) for any claim about exercise technique.
- A back button sits in the upper left of the Leaderboard and returns to Stats for that workout.
- When the Leaderboard is opened from the bottom bar with no workout just finished, the floating bar is not shown and the top bar is the normal one. (The mockup always shows the bar and the back button, because it cannot tell how the screen was opened.)
**Acceptance**
- [ ] After a finished workout the Leaderboard shows no Resume bar.
- [ ] Finish goes Home and the workout is closed.
- [ ] Ask AI for a critique opens the coach with a critique of the workout just done and a proposed next workout.
- [ ] Accepting the proposed workout saves it and it is offered the next time.
- [ ] The back button returns to Stats for that workout.
- [ ] Opened from the bottom bar with no workout just done, the Leaderboard shows no floating bar.
- [ ] It works on phone, tablet and web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-78.1 `skill:expo-app` Leaderboard after a workout: no Resume bar, floating Finish and Ask AI for a critique, back button to Stats, shown only when arriving from a finished workout
- [ ] GYM-78.2 `skill:ai` Critique of the workout just done and a proposed next workout, with accept, change and save
- [ ] GYM-78.3 `skill:expo-app` AI coach screen opened from the Leaderboard shows the critique and the proposed workout, and an accepted workout is offered on Home and the Workout tab
- [ ] GYM-78.4 `skill:qa` Follow-up validation: on phone, tablet and web, finish a workout, reach the Leaderboard, check there is no Resume, check Finish goes Home, check the critique matches the workout done and the proposed workout can be accepted and shows up next time, and check the back button

## GYM-79 AI coach: the name everywhere, and every button on the page works
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:ai`, `skill:device`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Decided 2026-12-07: Finish and go Home just goes Home; the "About (exercise name): " text goes in front of a typed draft (GYM-133); one short chat line after Change it; video limits 60 seconds and 100 MB stay as placeholders (GYM-47); Your next workout shows for every Pro person, the critique only when opened with Ask AI for a critique (GYM-78) (docs/changes/GYM-78-coach.md).
- Asked for by Ryan on 2026-12-02 while using the AI coach page on his phone: call it AI coach, and make sure all the buttons work. It builds on the earlier AI coach tickets and on GYM-78 (critique and next workout). Mockup board: "10 AI coach".
- The name is "AI coach" everywhere: the bottom bar tab (it said "Coach"), the side navigation on tablet and web, the page title, the message box ("Message the AI coach") and any button that leads there ("Ask the AI coach" on the Leaderboard).
- Quick questions: "Plan my week", "Swap an exercise" and "How many sets?" each send that question and the AI coach answers it from the user's logs, routine and favorites.
- Message box and Send: typing a message and pressing Send, or Enter, sends it. The message shows in the chat, the answer follows, and the box clears. An empty message is not sent.
- Talk: tapping it starts listening and shows that it is listening. Tapping again stops, and what was said is put in the message box so the user can check it before sending. Microphone permission is asked the first time, and a refusal shows a clear message.
- Add a video: opens the device's video picker or camera. The chosen video shows in the chat, and the AI coach replies with a form check that names what looks good and what to fix, with the time of each point. Size and length limits are stated before upload.
- Add to today's workout: on an answer that suggests exercises, adds them to today's workout and can be undone.
- Use this next time, Change it, Undo, and Finish and go Home on the next-workout card work as described in GYM-78.
- Every answer carries the "not medical advice" line where it gives training advice.
- Function review: before this ticket is closed, every control on the AI coach page is listed and checked (it does what its label says, it shows a clear message when it cannot, and it works on a slow connection), and the list with the result of each check is written in `docs/reviews/`.
**Acceptance**
- [ ] No screen says "Coach" alone; the tab, navigation, title and buttons all say "AI coach".
- [ ] Each of the three quick questions gets an answer based on the user's own data.
- [ ] Send and Enter both send; an empty message does not.
- [ ] Talk listens, shows that it is listening, and puts the words in the message box.
- [ ] Add a video uploads a chosen video and returns a form check.
- [ ] Add to today's workout adds the suggested exercises and can be undone.
- [ ] The function review is written, lists every control on the page, and every control passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-79.1 `skill:expo-app` Rename to "AI coach" in the bottom bar, side navigation, titles, message box and buttons
- [ ] GYM-79.2 `skill:ai` Quick questions and typed messages answered from the user's logs, routine and favorites
- [ ] GYM-79.3 `skill:device` Talk: microphone permission, listening state, and speech to text into the message box
- [ ] GYM-79.4 `skill:device` Add a video: picker or camera, limits, upload, and the form-check reply
- [ ] GYM-79.5 `skill:expo-app` Add to today's workout from an answer, with undo
- [ ] GYM-79.6 `skill:qa` Function review and follow-up validation: list every control on the AI coach page, check each one on phone, tablet and web, and write the result in `docs/reviews/`

---

## GYM-147 Leaderboard: no Report button in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): "No Report button on the Leaderboard in the first build."
- This ticket records Ryan's final answer to open question 48 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the ranked rows, Friends and World. No row has a Report button, link or menu item. The rows match the mockup.
- No table, field or service call for reporting a Leaderboard entry is built in the first build.
- The no-cheating holds in GYM-21 stay (the 20 lb rule and the other checks, with review by the app team). Only reporting by users is left out.
- Report on comments (GYM-15) and on videos (GYM-26) is not changed by this.
- Ticket text to change: GYM-21, remove "and the top 100 of each board can be reported by any user". Line 2589, remove "Anyone can report any entry in the top 100." and mark it as later, not in the first build. Line 2611 (GYM-21.5), remove "and a Report button on top-100 entries". GYM-98 Leaderboard file, move the question into a build line.
- Open point: also says "Repeated rejected entries remove the user from leaderboards". With no user reports, this would rest on the app team's review of held lifts only. Ryan has not said whether that line stays.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check done 10 times: open the Leaderboard on Friends and on World, with All exercises and with one exercise, and confirm no row in the top 100 or below has a Report control.
- Edge cases: the user's own row; a row in the top 3; row 100 and row 101; a long press or right click on a row shows no Report; each of the eleven time ranges; with a weight class picked; a held "Pending review" row seen by its owner.
- Check that Report still works on a comment, so nothing else was removed by mistake.
- Layout checked 10 times at phone, tablet and computer sizes: rows show the lifter, best set, weight moved and ratio with no empty gap where a button would be.
**Function review** (each is checked before release, per GYM-80)
- No Leaderboard row offers Report in the first build, and held-lift review by the app team still works.
**Acceptance**
- [ ] There is no Report button on Leaderboard rows in the first build.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-147.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-147.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that no Leaderboard row has a Report control and that GYM-21 no longer asks for one.
- [ ] GYM-147.2 Function review: go through each function review line above and record the result.
---

## GYM-148 World ranking: age group picker with ten groups by decade, and year of birth in Profile
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the youngest age allowed to use gymbro is 13. A person confirms it by ticking a box, "I am 13 or older", when the account is created. No ID is checked. This needs a legal check before launch, because age rules for apps with photos and body data differ by country.
- Decided by Ryan on 2026-12-05 (open points walk): Year of birth on Profile stays optional. A person who leaves it empty is left out of the age groups on the World ranking and still ranks on the main World list.
- Decided by Ryan on 2026-12-05 (open points walk): age group gets its own hide switch on Profile, the same as weight class. Turned off, the person is left out of the age groups and still ranks on the main World list.
- Decided by Ryan on 2026-12-05 (open points walk): the age group picker is on the World ranking only, not on Friends, and one age group is picked at a time.
- Asked for by Ryan: On 2026-12-04 (spoken): add an age group picker on the world ranking and ask year of birth in Profile. On 2026-12-05 (spoken) he set the groups: "Yeah, by decade.", then "Can we do 80 and over?", then "Actually, 100 and over." The last one stands: ten groups, under 20 up to 100 and over.
- This ticket records Ryan's final answer to open question 49 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile: add a Year of birth box (four digits, year only, no day or month). It saves with the profile. Only the user sees it. It is never sent to other users.
- Data: new field `birth_year` (whole number, can be empty) on the `User` table in Postgres (GYM-01). The age group is worked out on the server from the year. Other users' devices get only ranked rows, never a year of birth.
- Screen 7 Leaderboard, World: add an age group picker with these ten groups, in this order: under 20, 20 to 29, 30 to 39, 40 to 49, 50 to 59, 60 to 69, 70 to 79, 80 to 89, 90 to 99, 100 and over. Keep the list of groups in one place on the server so the app and the ranking query cannot drift apart.
- Picking a group re-ranks the list to lifters in that group. It works together with Compare on, the time range and the weight class. The plain-words sentence under the list names the age group.
- Only the year is stored, so age is counted as this year minus the year of birth, and a user moves to the next group on January 1 of the year they reach it.
- Service: the ranking query in GYM-68.1 and the world ranking views in GYM-21.4 take an age group. Ranks are worked out on the server.
- The picker is part of the Leaderboard, so it is Pro only, behind the same locked card. The Year of birth box is in Profile for every user.
- Ticket text to change: GYM-21, name the ten groups, and, place the picker in the layout order. GYM-68, add the picker to the control list, the function review and task GYM-68.1. GYM-66 and GYM-11, add Year of birth to the Profile fields. GYM-01, add `birth_year`. GYM-98 Leaderboard file, move the question into a build line. GYM-98.18, add both controls to the designs at all three sizes.
- Answered on 2026-12-05, see the decision lines under Build. Was: the youngest age allowed to use the app, and whether very young users can appear on the World ranking. Ryan has not set an age rule. Until he does, the lowest year the box accepts and who is counted in "under 20" cannot be final.
- Answered on 2026-12-05, see the decision lines under Build. Was: is year of birth required or optional, and what happens on World for a user who has not given it (left out of age groups, or asked for it when they open the picker).
- Answered on 2026-12-05, see the decision lines under Build. Was: showing someone inside an age group tells others their rough age. Weight class has its own switch for this reason (GYM-46). Ryan has not said whether age group needs a switch too.
- Answered on 2026-12-05, see the decision lines under Build. Was: he said "on the world ranking". Whether the picker also shows on Friends was not asked.
- Answered on 2026-12-05, see the decision lines under Build. Was: whether one group or several can be picked at once (weight class allows several). Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: type a year of birth in Profile, save, close and reopen the app, and check it is still there; pick each of the ten age groups on World and check the list against hand-calculated ranks.
- Check the picker shows exactly ten groups, in order, with the labels above, 10 times.
- Year of birth box edge cases: empty; letters and symbols; fewer or more than four digits; a year in the future; this year; a year more than 120 years ago; changing the year so the user moves to another group; clearing the year.
- Group edge cases, with test accounts on each side of every line: age 19 and 20, 29 and 30, 39 and 40, 49 and 50, 59 and 60, 69 and 70, 79 and 80, 89 and 90, 99 and 100, and an age well over 100 (lands in 100 and over). Each lands in the right group and in no other.
- Picker edge cases: the group changing on January 1; a group with nobody in it, likely for 90 to 99 and 100 and over (the page says so); age group together with one weight class, several weight classes, each of the eleven time ranges, All exercises and one exercise; switching Friends and World and back; a user with no year of birth; a Free user (locked card, no picker).
- Privacy check with two test accounts, 10 times: inspect the data sent to the other account and confirm no year of birth is in it.
- Layout checked 10 times at phone, tablet and computer sizes: the Year of birth box on Profile and the picker on the Leaderboard with all ten groups and the longest label ("100 and over").
**Function review** (each is checked before release, per GYM-80)
- Year of birth saves privately in Profile, and the World age group picker shows the ten decade groups from under 20 to 100 and over and re-ranks the list correctly for each.
**Acceptance**
- [ ] World gets an age group picker with ten groups by decade, under 20 up to 100 and over. Year of birth is asked in Profile.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-148.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-148.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that year of birth saves in Profile, each of the ten age groups re-ranks World correctly against hand-calculated ranks, and no year of birth reaches another user.
- [ ] GYM-148.2 Function review: go through each function review line above and record the result.
---

## GYM-149 Leaderboard: no video proof on held lifts in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "No video proof in the first build."
- This ticket records Ryan's final answer to open question 50 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the user's own row. A held lift shows the "Pending review" label to its owner only. There is no "Add a video" button and no upload anywhere on the row.
- The 20 lb rule and the other hold checks in GYM-21 stay as they are. A held lift stays out of the ranks and the ratio, and still shows in the owner's own log and stats.
- The app team approves or rejects a held lift from the admin review queue, using the logged numbers only.
- Data: the hold status on the logged set stays (for example a review_status field with held, approved, rejected). No video file, no storage bucket and no video field are made for this.
- Change GYM-21 to: "A held entry shows "Pending review" to its owner. Ryan or the app team approves or rejects it. Video proof is not in the first build (Ryan, 2026-12-04)."
- Change GYM-21 to end at "a held entry shows "Pending review"." Change GYM-21.6 to drop "optional video proof upload".
- Open point: Ryan has not said where the app team sees the review queue (the Developer panel or somewhere else).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the row layout is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Log a lift 21 lb over the previous best: the owner's row shows "Pending review" and no video control. Log a lift exactly 20 lb over: it is not held. A second account never sees the label or the held lift. Approve the held lift: it joins the ranks and the label goes. Reject it: it stays out of the ranks and stays in the owner's own log. Search the built app for any video upload on the Leaderboard and find none. Edge cases: two held lifts on the same exercise, a held lift on a very small phone where the label must not push the numbers off the row, a held lift while offline.
**Function review** (each is checked before release, per GYM-80)
- A held lift shows the label to its owner, offers no video upload, and is approved or rejected by the team without a video.
**Acceptance**
- [ ] Held lifts get no video upload in the first build. The app team reviews them without a video.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-149.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-149.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a held lift shows "Pending review" to its owner only, has no video control, and clears only by team approval.
- [ ] GYM-149.2 Function review: go through each function review line above and record the result.
---

## GYM-150 Leaderboard on Free: locked card only, no numbers
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Decided 2026-12-07: 7a Weight class on the Free plan shows the locked card.
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): the locked card heading is "Unlock with Pro to see the Leaderboard", not "Leaderboards are part of Pro". The sample card on 2a Go Pro uses the same words. After paying from this card the full Leaderboard opens (GYM-75). Where this ticket gives the older heading, this line wins.
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "A Free user sees only the locked card on the Leaderboard, with no numbers."
- This ticket records Ryan's final answer to open question 51 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard for a Free account, from the bottom bar, the tablet rail, the desktop side menu, and from Done on the Free finish summary (his answer to Q46).
- The page shows one locked card: the heading "Leaderboards are part of Pro", the line "Go Pro to see how you rank against friends and the world", and a Go Pro button that opens 2a Go Pro.
- Nothing else shows: no ranks, no own row, no own best set, no Compare on buttons, no time range, no weight class area, no switches. Screen 7a Weight class cannot be opened on Free.
- Changed by Ryan on 2026-12-05, see GYM-145: the locked card also has a Done button that goes to Home, so a Free user can leave the locked Leaderboard after a workout. Where this ticket says nothing else shows, GYM-145 wins for the Done button. (Found by the GYM-100.5 check.)
- The server checks the plan. For a Free account the ranking call returns no rows at all, so no number reaches the device.
- The sentence "You can still see your own best set" is removed from the sample locked card on 2a Go Pro and from the mockup, so the sample matches the real card.
- No ticket text has to change its meaning. Add a note to GYM-94: "On the Leaderboard this means no numbers at all, not even the user's own best set (Ryan, 2026-12-04, Q51)."
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the locked card layout is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Open the Leaderboard on a Free account from each way in: only the locked card shows. Look at the data sent to the device and confirm it holds no ranks and no best set. Go Pro opens 2a Go Pro. After a test purchase the full Leaderboard opens. Go back to Free and the card is back. The words "your own best set" appear nowhere in the app. Edge cases: a Free account with lifts logged, a Free account with none, a lapsed Pro account, a direct web link to the Leaderboard or to 7a on Free, a slow connection (no numbers flash before the card shows).
**Function review** (each is checked before release, per GYM-80)
- A Free account gets the locked card and Go Pro on the Leaderboard and never receives or sees a number.
**Acceptance**
- [ ] On Free, the Leaderboard shows only the locked card and Go Pro. No numbers, not even your own best set.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-150.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-150.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a Free account sees only the locked card on the Leaderboard and that no leaderboard numbers are sent to the device.
- [ ] GYM-150.2 Function review: go through each function review line above and record the result.
---

## GYM-151 Leaderboard: lifts logged on Pro stay after cancelling, lifts logged on Free show only once Pro is paid again
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): if the person cancels a second time, the lifts from Free time go out of view again. Nothing is deleted, and they come back whenever the person is on Pro.
- Decided by Ryan on 2026-12-05 (open points walk): the privacy switches on Profile (hide my ratio, hide my weight class, hide my age group) still work on Free.
- Asked for by Ryan: 2026-12-05, by voice, his own answer, confirmed on the read back: rows a person earned while Pro stay on the Leaderboard after they cancel, because they paid for Pro when they set them. Lifts done on Free do not show. When the person pays for Pro again, the lifts from their Free time show up: "the free time now shows up".
- This ticket records Ryan's final answer to open question 52 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the ranked list as other people see it. This is a server rule, with no new control on screen.
- Data: each logged set (SetLog, or its WorkoutSession) stores whether the account was on Pro when it was logged, for example logged_on_pro true or false. The server sets it from the plan table. The device cannot set it.
- Ranking query (GYM-68.1, GYM-21.1): a set counts for other people when it was logged on Pro, or when the owner is on Pro now. A set logged on Free by a user who is on Free now is left out and is not sent to anyone else.
- Paying for Pro again: from the moment Pro is active, the lifts logged during the Free time count on the Leaderboard too, with their real dates, so they fall into the right time range. Nothing has to be logged again.
- Pro lasts to the end of the paid period (his answer to Q17). Sets logged after cancelling but before the period ends count as logged on Pro.
- The three privacy switches in GYM-46 still apply. A row shows only to the people those switches allow. The held lift rule in GYM-21 also still applies to lifts from the Free time when they start to show.
- The user who went back to Free still sees only the locked card on their own Leaderboard (Q51). Other people can still see that user's Pro rows.
- Change GYM-94 to: "Going back to Free never deletes data. Leaderboard rows from lifts logged while on Pro stay visible to others. Lifts logged on Free are kept but do not show on any leaderboard until the user pays for Pro again, and then they show too (Ryan, 2026-12-05, Q52)."
- Answered on 2026-12-05, see the decision lines under Build. Was: if the user pays for Pro again and later cancels a second time, do the lifts from the earlier Free time stay in view or go out of view again? Ryan has not said. Until he does, build the rule above as written (they go out of view again, and nothing is deleted).
- Answered on 2026-12-05, see the decision lines under Build. Was: a user on Free cannot open the Leaderboard or the switches under it. GYM-98 (file 07-leaderboard.md) already says the same three switches stay usable in Profile on Free, so a lapsed user can still hide their old rows. Ryan has not spoken to this himself. Confirm with him.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the list layout is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). With two accounts: A on Pro logs a lift with sharing on, and B sees the row. A cancels and the paid period ends: B still sees the same row with the same numbers. A logs a bigger lift on Free: B still sees the old row and the old numbers, and the new lift is not in the data sent to B. A pays for Pro again: B now sees the bigger lift from the Free time, with its real date, and the totals for "weight moved" go up to match. Totals count only the sets that are allowed to show at each step. A's own log and stats history hold every lift at every step. Edge cases: a lift logged on the last paid day and on the first Free day, a lift logged offline on Pro that syncs after Pro has ended (it goes by the time it was logged), a lift logged offline on Free that syncs after Pro is paid again (it shows), a user who was never Pro (no row at all, then all their lifts show once they pay), a Free-time lift that is over the 20 lb rule (it is held for review when it starts to show, not ranked), a held lift from the Pro time, a Free-time lift that is older than the chosen time range when Pro is paid again (it shows only in the longer ranges), a Pro row that ages out of the chosen time range, a failed or refunded payment (the Free-time lifts do not show), the user turning "Show me to the whole world" off after cancelling (the row goes at once), paying again with the switches off (nothing shows to others), Friends and World, and weight class rankings.
**Function review** (each is checked before release, per GYM-80)
- Other people see a lapsed user's Pro lifts and never their Free lifts, the Free-time lifts show once Pro is paid again, the privacy switches still win, and nothing is deleted.
**Acceptance**
- [ ] Lifts logged on Pro stay on the Leaderboard after you cancel. Lifts logged on Free stay hidden, then show once you pay for Pro again.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-151.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-151.1 skill:qa: Follow-up validation: with two test accounts on phone, tablet and web, check 10 times that rows logged on Pro stay visible after cancelling, rows logged on Free do not show, and the Free-time rows show once Pro is paid again, and inspect the data sent at each step.
- [ ] GYM-151.2 Function review: go through each function review line above and record the result.
---

## GYM-152 Weight class stars: a saved marker on the 7a list only, nothing on the Leaderboard
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7a Weight class
**Build**
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "A starred weight class does nothing on the Leaderboard; the star is only a saved marker on the weight class list."
- This ticket records Ryan's final answer to open question 53 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7a Weight class: each of the 41 classes (100 lb to 500 lb) has a star. A tap turns it on (filled orange) or off (grey outline), and it is saved at once to the user's account.
- A star does not tick or untick the class, does not move the class in the list, and is not changed by Select all, Clear weight class, Close or Confirm.
- Screen 7 Leaderboard: no star and no starred class buttons. The weight class area has only Clear weight class, the weight class box and "Open the full weight class list". A star never changes who is ranked.
- Data: one row per user and class, for example a StarredWeightClass table (user, class_top_lb, starred_at) with row-level security so only the owner reads and writes it (GYM-71.1).
- Change GYM-21: remove "starred classes are listed first and also show as on/off buttons under the leaderboard" and write "a star is only a saved marker on the weight class list (Ryan, 2026-12-04, Q53)".
- Change GYM-21: remove "starring a class keeps it at the top of the drop-down and as a button under the leaderboard" and write "a star is saved and changes nothing on the leaderboard".
- Change GYM-49.3: "several starred weight classes" becomes "several ticked weight classes".
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the 7a list and the Leaderboard weight class area are checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Tap a star on and off on the first class, the last class and the user's own class. Star three classes: the list order is still 100 lb to 500 lb. Star a class without ticking it and press Confirm: the Leaderboard ranking and the plain-words sentence are the same as before. Tick a starred class: the star stays. Select all, then Clear weight class: the same stars are on. Star, press Close, reopen: the star is on. Sign out and sign in on another device: the star is on. A second account never sees the first account's stars. Edge cases: all 41 classes starred, no class starred, a star tapped while offline, fast double taps on one star, and a search of the Leaderboard page for any star or starred button (there must be none).
**Function review** (each is checked before release, per GYM-80)
- A weight class star turns on and off, is remembered for the user, and has no effect on the Leaderboard.
**Acceptance**
- [ ] A star on a weight class is only a saved marker on the weight class list. It changes nothing on the Leaderboard.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-152.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-152.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that weight class stars save on 7a and that the Leaderboard shows no star control and never changes because of a star.
- [ ] GYM-152.2 Function review: go through each function review line above and record the result.
---

## GYM-157 Social: From Facebook shows for everyone and connects their Facebook account
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a Facebook account already tied to a different gymbro account cannot be connected; a message says so and nothing is merged (default, told to Ryan).
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "Everyone sees From Facebook, and it lets them connect their Facebook account."
- This ticket records Ryan's final answer to open question 60 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Find friends card: the From Facebook button shows for every signed-in user, whichever way they signed in (Apple, Google, Facebook, email with password, or the emailed link), on phone, tablet and web.
- A tap opens the "Find friends from Facebook" consent screen with the exact text in GYM-20 and two same-size buttons, Connect Facebook and Not now. Nothing is read from Facebook before Connect Facebook is pressed.
- Connect Facebook, for a user with no Facebook link: runs Facebook's own sign-in and permission prompt (public_profile, email, user_friends) and links that Facebook account to the gymbro account the user is in. Service call: Supabase Auth link identity with the Facebook provider. No second gymbro account is made.
- For a user already linked to Facebook, it skips the linking and only asks for the friends permission if it is missing.
- After that the user is back on Social. Facebook friends who use the app show under "People you may know", each with a friend request button. Nobody is added by itself. If Facebook returns none, a short message says so and points to Copy an invite link.
- Data: the link is kept by Supabase Auth as a Facebook identity on the user. The friend matches are stored as suggestions only, and are removed by Disconnect Facebook (his answers to Q70 and Q71 cover disconnecting).
- Change GYM-20: "for users who signed in with Facebook (GYM-03)" becomes "for any user who connects Facebook, from sign in or from the From Facebook button on Social". Change GYM-20 to: "Everyone sees From Facebook. A user who connects Facebook sees their Facebook friends who use the app as suggestions."
- Answered on 2026-12-05, see the decision lines under Build. Was: if the Facebook account is already linked to a different gymbro account, what does the app do? Ryan has not said. Nothing is merged until he does.
- Open point: confirm that after connecting, Facebook also works as a way to sign in for that account, and that Profile then shows Disconnect Facebook.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the Find friends card and the consent screen are checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Sign in each of the five ways and confirm From Facebook shows every time. As an email user: tap From Facebook, press Connect Facebook, finish Facebook's prompt, and confirm the same account now has a Facebook link, no second account exists, and Facebook friends who use the app are listed. Not now leaves Facebook not connected and does not ask again in that session. Backing out of Facebook's own prompt returns to Social with nothing linked. Edge cases: a Facebook account already linked to another gymbro account (per the open point, and never a silent merge), a Facebook email that differs from the gymbro email, the friends permission refused while sign-in is allowed, Facebook returning no friends, no connection, a user already signed in with Facebook (no second link), connect then Disconnect Facebook then connect again, and the web browser on a computer (his answer to Q65).
**Function review** (each is checked before release, per GYM-80)
- From Facebook shows for every user, asks first, links Facebook to the current account, and lists only Facebook friends who use the app.
**Acceptance**
- [ ] Everyone sees From Facebook on Social, and tapping it lets them connect their Facebook account.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-157.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-157.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that every kind of account sees From Facebook, can connect Facebook without a second account being made, and gets friend suggestions only after consent.
- [ ] GYM-157.2 Function review: go through each function review line above and record the result.
---

## GYM-158 Social page: friend search box, Friend requests list and My friends list
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided 2026-12-07: Add friends sits above My friends; long lists show 5 rows, then Show more; the empty list wording stays.
- Decided 2026-12-08: search by exact name#tag finds only people who turned on "Let people find me" (off by default); kept as is.
- Confirmed by Ryan on the mockup walk of 2026-12-05: each row in My friends keeps both buttons, Remove and Block. His words: "we want remove and blocked buttons." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Changed by Ryan on 2026-12-05: the menu line reads "Friends", not "Friends and challenges" (see GYM-188). Where this ticket names the menu line "Friends and challenges", read "Friends".
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): friend search, Friend requests and My friends live on the Social page. A search box sits at the top of the Find friends card, then the two lists sit below.
- This ticket records Ryan's final answer to open question 61 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Find friends card. Order inside the card, top to bottom: the friend search box, the Friend requests list, the My friends list. There is no separate Friends screen.
- Search box: behaves as written in docs/tickets/GYM-98/08-social.md (profile name, exact name#tag, name or email; results show profile name and tag, each with a send request button). Results show under the box, inside the card.
- Friend requests list: incoming requests, each with the buttons decided in Q62. My friends list: friends by profile name and tag, each with Remove and Block (GYM-20, 08-social.md).
- Data: the friendships data from GYM-20.1 in Postgres, with a state for each pair (requested, friends, blocked). No new table is needed for placement alone.
- Service calls: search people, list my incoming requests, list my friends. Each is guarded by row-level security (GYM-20).
- Ticket text to change: GYM-20 storyboard step should read "8 Social (Find friends card), and Profile". GYM-20.2 should say the friend search, Friend requests and My friends are parts of the Social page, not separate screens. 08-social.md should each say where the control sits. GYM-98.18 should draw all three at phone, tablet and desktop.
- Open point: where the buttons From your contacts, From Facebook and Copy an invite link sit in the card relative to the two lists (above them or below them). Ryan only fixed the search box at the top and the lists below it.
- Open point: what each list shows when it is empty (no requests, no friends yet), and how many rows show before a "show more".
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: search by profile name, by exact name#tag, by name and by email; the Friend requests list loads; the My friends list loads; a new request appears in the list; an accepted friend moves into My friends.
- Layout checked 10 times at phone, tablet and desktop: search box is the first thing in the Find friends card, Friend requests is under it, My friends is under that, nothing is cut off and nothing scrolls sideways.
- Edge cases: no requests and no friends; one very long profile name; 200 friends; a search with no match; a search for a person who turned off being found; a search for yourself; a blocked person; search while offline; the menu line Friends and challenges still lands on Social.
**Function review** (each is checked before release, per GYM-80)
- The search box, the Friend requests list and the My friends list are all on the Social page in the stated order, each loads the right people, and no separate Friends screen exists.
**Acceptance**
- [ ] Friend search, Friend requests and My friends all sit on the Social page, with the search box at the top of the Find friends card.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-158.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-158.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm the search box, Friend requests and My friends sit in the Find friends card in that order, test each function 10 times and the layout 10 times at all three sizes.
- [ ] GYM-158.2 Function review: go through each function review line above and record the result.
---

## GYM-159 Friend requests: add a Decline button next to Accept
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a declined request: the sender is not told; they can send a new request after 30 days; the declined request is not kept as a record.
- Decided by Ryan on 2026-12-05 (open points walk): right after Decline, a bar shows "Request declined. Undo" for about 10 seconds, and the person who declined can always send their own request later. This is its own ticket, GYM-204.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): a friend request has Accept and Decline.
- This ticket records Ryan's final answer to open question 62 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Friend requests list (placed by Q61). Each incoming request row shows the sender's profile name and tag, then two buttons: Accept and Decline.
- Accept: unchanged from GYM-20. The two people become friends and the sender is told.
- Decline: the request leaves the list straight away, the two people are not friends, and a short message says the request was declined, so the button is never silent (GYM-87 rule).
- Data: the request row in the GYM-20.1 friendships data gets a declined state (or is removed, see the open point). Enforced by row-level security so only the person who received the request can accept or decline it.
- Service call: one call to answer a request, taking accept or decline.
- Ticket text to change: GYM-20 should read that the other person can accept or decline. docs/tickets/GYM-98/08-social.md should read "listed with an Accept button and a Decline button", and its function review should add a decline check.
- Answered on 2026-12-05, see the decision lines under Build. Was: is the sender told when a request is declined? GYM-20 only has notifications for a new request and an accepted one. Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: after a decline, can the same person send a new request, and is there any wait first? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: is a declined request kept as a record or deleted? This depends on the answer to the point above.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: Accept makes both people friends; Decline removes the request and makes nobody friends; the list count is right after each.
- Layout checked 10 times at phone, tablet and desktop: both buttons show on every row, are easy to tap (at least 44 px), and a long profile name does not push them off the row.
- Edge cases: tap Decline twice fast; tap Accept and Decline at nearly the same time; decline while offline; the sender cancels or blocks while the row is on screen; the same request open on two devices, declined on one and accepted on the other; a person who is not the receiver tries to answer the request through the API and is refused; decline the only request so the list becomes empty.
**Function review** (each is checked before release, per GYM-80)
- Every incoming request shows Accept and Decline, Accept makes the pair friends, Decline removes the request without making them friends, and neither button is ever silent.
**Acceptance**
- [ ] Every incoming friend request shows two buttons, Accept and Decline.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-159.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-159.1 skill:qa: Follow-up validation: on phone, tablet and web, test Accept and Decline 10 times each, check the layout 10 times at all three sizes, and confirm through the API that only the receiver can answer a request.
- [ ] GYM-159.2 Function review: go through each function review line above and record the result.
---

## GYM-160 "Show my QR code" button for adding friends, on Social and on Profile
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the app has a "Scan a code" button next to Show my QR code, which opens the camera. The phone's own camera works too. The code never expires; it changes only with "Make a new code", which stops the old one. Needs a mockup addition (second pass).
- Asked for by Ryan: On 2026-12-04 (spoken), choosing this over the recommendation to leave QR codes out: "let's add that as a to do item. Make sure that's ticketed everywhere to test it and we got to find a good place to put it." On 2026-12-05 (spoken, read back) he confirmed it and decided the place: "Both places." That means in the Find friends card right under Copy an invite link, and on Profile next to the name and picture.
- This ticket records Ryan's final answer to open question 63 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Place 1: screen 8 Social, Find friends card. A button labelled "Show my QR code" sits right under Copy an invite link.
- Place 2: screen 9 Profile. The same button sits next to the profile name and picture.
- Both buttons do the same thing. Tapping either one opens the same sheet with the user's own QR code, their profile name and tag, and a Close button. Close returns to the page the user came from.
- The QR code holds the same invite link that "Copy an invite link" copies (GYM-20 treats the link and the QR code as two ways to share the same invite). Scanning it with a phone camera opens the app, or the web version, at that invite.
- Following the invite still needs a request and an accept. Nobody becomes a friend from a scan alone (GYM-20).
- Data: no new table. It uses whatever stores the invite link for GYM-20. The code is drawn on the device from the link, so no extra service call is needed beyond the one that gets the invite link.
- Ticket text to change: GYM-20 gets a new skill task for the QR button in both places. docs/tickets/GYM-98/08-social.md gets a build line and a function review line for the button under Copy an invite link. docs/tickets/GYM-98/09-profile.md gets a build line and a function review line for the button next to the name and picture. GYM-11 gets a line for the button on Profile. GYM-98.18 adds both buttons and the sheet to the designs at all three sizes. GYM-100.4 puts both buttons on the wire diagram with this ticket's number.
- Answered on 2026-12-05, see the decision lines under Build. Was: does the app get its own "Scan a code" camera button, or is scanning left to the phone's camera? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: does the QR code ever change or expire, for example if the user changes their name or tag, or wants to cancel an old code? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, from the Social button and again from the Profile button: the button opens the sheet; both buttons show the same code; the code scans with an iPhone camera and an Android camera; the scan opens the right person's invite; the request then needs an accept; Close closes the sheet and returns to the page it was opened from.
- Layout checked 10 times at phone, tablet and desktop: on Social the button sits right under Copy an invite link and is not cut off; on Profile it sits next to the name and picture and does not cover the name, the tag or Change photo; the code is square, sharp, fully on screen with a clear border, and readable in both portrait and landscape.
- Edge cases: scan from a computer screen and from a phone screen at low brightness; scan by a person without the app (opens the web version or the store); scan by a person not signed in; scan your own code; scan by a person who is already a friend; scan by a person you blocked; open the sheet while offline; a very long profile name next to the Profile button and under the code; a Free user whose picture shows the initial; change the profile name or tag, then open the code from both places and confirm both show the new name and tag.
- Ryan asked for this to be "ticketed everywhere to test it", so both QR buttons also go in the device test matrix (GYM-22.5) and the daily walkthrough (GYM-28).
**Function review** (each is checked before release, per GYM-80)
- "Show my QR code" shows in the Find friends card under Copy an invite link and on Profile next to the name and picture, both open the user's own code, a scan leads to that user's invite and nowhere else, and no one becomes a friend without a request and an accept.
**Acceptance**
- [ ] "Show my QR code" goes in both places: under Copy an invite link in Find friends, and on Profile next to the name and picture.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-160.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-160.1 skill:qa: Follow-up validation: on phone, tablet and web, open "Show my QR code" 10 times from Social and 10 times from Profile, scan it 10 times with an iPhone and an Android phone, confirm each scan leads to the right person and still needs an accept, and check the layout of both buttons 10 times at all three sizes.
- [ ] GYM-160.2 Function review: go through each function review line above and record the result.
---

## GYM-161 Friends' activity: a friend's name opens their profile
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided 2026-12-07: a friend's round picture on their post also opens their profile.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): tapping a friend's name in Friends' activity opens their profile.
- This ticket records Ryan's final answer to open question 64 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Friends' activity list. The name and tag on each post (for example Jordan#0412) is a link.
- Tapping it opens that friend's profile page, the same page that opens from the My friends list (08-social.md). Back returns to Social at the same scroll position.
- The page shows only what the friend turned on, and "Private" for the rest (GYM-20). Nothing new is shown because the page was opened from the activity list.
- Data: no new table or field. It reads the friend's profile through the same row-level security as GYM-20, so the API returns only the switched-on parts.
- Ticket text to change: docs/tickets/GYM-98/08-social.md should read "opening a friend from the friends list or by tapping their name in Friends' activity". Add a function review line for the name link. GYM-100.4 adds the link to the wire diagram.
- Open point: does tapping the round picture or initial next to the name do the same? Ryan only spoke about the name.
- Open point: do names in other places on Social, such as the challenge standings, open the profile too? The question only covered Friends' activity.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: tapping the name on a personal record post, a finished workout post, a streak post and a shared workout post each opens the right friend's profile; Back returns to the same place in the list.
- Layout checked 10 times at phone, tablet and desktop: the name looks tappable, the tap area is at least 44 px high, and tapping kudos next to it never opens the profile by mistake.
- Edge cases: a friend with every sharing switch off (page shows Private everywhere); a friend who removed or blocked you after the post loaded (a plain message, no private data); a friend who deleted their account; a friend who changed their name or tag since the post; tapping the name twice fast opens one page only; tapping while offline; a very long name wrapping to two lines; keyboard Enter on the name on desktop.
**Function review** (each is checked before release, per GYM-80)
- Every friend name in Friends' activity opens that friend's profile page, the page shows only what the friend turned on, and Back returns to Social where the user was.
**Acceptance**
- [ ] Tapping a friend's name in Friends' activity opens that friend's profile page.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-161.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-161.1 skill:qa: Follow-up validation: on phone, tablet and web, tap a friend's name on each kind of activity post 10 times, confirm the right profile opens with only the switched-on parts, and check the layout 10 times at all three sizes.
- [ ] GYM-161.2 Function review: go through each function review line above and record the result.
---

## GYM-162 Find friends in a web browser: keep From your contacts with a short note, and From Google and From Facebook
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8a Consent
**Build**
- Decided 2026-12-07: the web contacts note reads "Contacts can only be found in the phone app."
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): in a web browser on a computer, Find friends shows From Google and From Facebook, each with a short note that it only finds people who already use gymbro. No From Apple button. Ryan chose this after the platform check.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): platform check, 2026-12-05: Facebook's friends permission works from a browser but returns only friends who also use gymbro and granted the same permission, and Facebook reviews the app before it can use it. Google Contacts can be read from a browser with the person's consent; contacts are a sensitive scope and need Google's verification (about 3 to 5 business days). Apple gives a website no contacts access; Sign in with Apple shares only a name and email. Apple users use From your contacts in the phone app.
- Asked for by Ryan: On 2026-12-04 (spoken, his own answer and not one of the two listed choices), confirmed as recorded when read back on 2026-12-05: in a web browser on a PC, friends and people already matched from phone contacts show the same as on the phone. From Google and From Facebook buttons work there. From your contacts stays, and opens a short note saying phone contacts are read in the phone or tablet app, with Copy an invite link. He also said people should be able to pull Facebook, Apple or Google friends lists from a PC.
- This ticket records Ryan's final answer to open question 65 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Find friends card, in a web browser on a PC. The My friends list and "People you may know" show the same people as on the phone, including people matched earlier from phone contacts in the app. This means contact matches are kept on the server against the account (as suggestions, never the raw contact list, per GYM-20) and are returned by the same service call on every device.
- From your contacts stays visible in the browser. Tapping it does not open the Allow contacts consent screen. It opens a short note that says phone contacts are read in the phone or tablet app, with a Copy an invite link button and a Close button. The browser never asks for contacts.
- From Facebook: shown in the browser. It opens the Facebook consent screen first (GYM-20), then lists people under "People you may know". Each still needs a request and an accept.
- From Google: a new button, shown in the browser. It follows the same pattern: a consent screen first, then suggestions, each needing a request and an accept.
- "Delete my contact matches" (GYM-20) must also remove the matches shown in the browser.
- Ticket text to change: GYM-22 should read that on desktop browsers the button stays and opens the short note with Copy an invite link. docs/tickets/GYM-98/08-social.md should be rewritten the same way. docs/tickets/GYM-98/08a-consent.md needs a new line for the short note in a browser. GYM-20 needs a new part and skill task for From Google. GYM-98.18 draws the note and the From Google button at all three sizes, and the desktop consent board is redrawn as the note.
- Answered on 2026-12-05, see the decision lines under Build. Was: the platform rules must be checked before this ticket is final. Ryan confirmed the answer on 2026-12-05 with this check still owed. It is not yet confirmed what Google, Facebook and Apple each allow an app to read about a person's friends or contacts, from a web browser or from an app, or what review or approval each one needs. No behaviour for From Google or From Facebook is fixed until that check is done and Ryan has seen the result. If a platform does not allow it, that button cannot work as described and Ryan must choose what it does instead.
- Answered on 2026-12-05, see the decision lines under Build. Was: Apple. Ryan's remark names Facebook, Apple or Google, but his answer lists only From Google and From Facebook buttons. Does he want a From Apple button too? This also depends on the platform check.
- Answered on 2026-12-05, see the decision lines under Build. Was: "From Google" is not on any mockup board and not in any ticket. Does it also show in the phone and tablet apps, or only in the browser? And does a person have to have signed in with Google to use it, the way GYM-20 limits Facebook to people who signed in with Facebook?
- Answered on 2026-12-05, see the decision lines under Build. Was: a web browser on a phone or tablet. Ryan's answer speaks about a PC. 08-social.md hides the button in phone and tablet browsers too. Does the short note apply there as well?
- Open point: the exact words of the short note. Ryan gave the meaning, not the wording.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times in Chrome and Edge on Windows and Mac: From your contacts opens the note and never a contacts prompt; Copy an invite link in the note copies the link; Close closes the note; From Facebook opens its consent screen first; From Google opens its consent screen first; People you may know and My friends match the phone for the same account.
- Layout checked 10 times at phone, tablet and desktop: all buttons in the Find friends card fit without being cut off, the note fits without scrolling, and the app versions still open the real contacts consent screen.
- Edge cases: an account that never allowed contacts in the app (the browser shows no contact matches and the note still opens); contacts allowed on the phone one minute ago (matches appear in the browser after a refresh); "Delete my contact matches" used on the phone (matches vanish in the browser); the contacts switch turned off; the browser blocks pop-ups during the Facebook or Google step; the person cancels at the Facebook or Google prompt (a clear message, nothing connected); Facebook or Google returns nobody (a clear message pointing to Copy an invite link); clipboard permission refused when copying the link; a narrow browser window at phone width on a PC; confirm in the network log that the browser sends no contact data.
- The Facebook, Google and Apple cases are tested only after the platform check in the open point is done, and against what that check found.
**Function review** (each is checked before release, per GYM-80)
- In a PC browser the same friends and contact matches show as on the phone, From your contacts opens the short note with Copy an invite link, and From Google and From Facebook behave only as the platform rules check allows.
**Acceptance**
- [ ] In a PC browser, From your contacts stays and opens a note with Copy an invite link, and From Google and From Facebook work there.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-162.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-162.1 skill:qa: Follow-up validation: in Chrome and Edge on a PC, plus phone and tablet, test each Find friends button 10 times, confirm the contacts note shows and no contacts prompt ever appears in a browser, confirm matches equal the phone's, check the layout 10 times at all three sizes, and confirm the platform rules check was done first.
- [ ] GYM-162.2 Function review: go through each function review line above and record the result.
---

## GYM-163 Consent screens: mockup wording with headings and the Profile line
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8a Consent
**Build**
- Decided 2026-12-07: the Facebook consent gets a fourth line, "You can turn this off any time in Profile."; the Google consent keeps the stand-in wording; Share with friends is built with simple headings, "What friends see" and "You can change this".
- Decided by Ryan on 2026-12-06 (by tap): on a phone the consent screens (contacts, Facebook, Google) fill the screen with no bottom bar. The only ways forward are the two buttons, for example Allow contacts and Not now. On tablet and computer they are pop-ups and everything behind them is covered (GYM-130). The phone mockup of 8a is redrawn without the bar.
- Asked for by Ryan: On 2026-12-04 Ryan said the contacts consent screen uses the mockup wording with headings and the Profile line, and the Facebook and Share screens get headings too.
- This ticket records Ryan's final answer to open question 66 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8a Consent, "Find friends from your contacts". Three blocks, each a small heading with one line under it: "Only matches" with "We check which of your contacts already use gymbro."; "Nothing uploaded" with "Your contacts are scrambled on your phone first. We never upload or keep your contact list."; "You stay in control" with "Nobody is added or messaged unless you tap."
- Two equal buttons, Allow contacts and Not now. Under the buttons, the fourth line: "Change this anytime in Profile, under Privacy."
- The "Find friends from Facebook" and "Share with friends" consent screens use the same layout: a small heading above each of their three lines, two equal buttons.
- The wording is fixed text in the app. No new data is stored and no new service call is needed.
- GYM-20 must change: drop "three lines at most" and the old exact copy, point to this wording, change "Settings → Privacy" to "Profile, under Privacy", and update acceptance and task.
- docs/tickets/GYM-98/08a-consent.md must change: add a line for the contacts headings and the fourth line, and add headings to the Facebook and Share lines.
- Open point: Ryan has not given the heading words for the Facebook and Share screens. The mockup has no board for them. The headings need his approval before they are built.
- Open point: on the Facebook and Share screens the third line already says where to change it. Ryan has not said whether they also get a fourth Profile line under the buttons.
- Open point: Q67 puts the contacts switch in a new Profile card called "Contacts". The fourth line says "in Profile, under Privacy". Ryan should confirm the line still reads right, or that the Contacts card sits in the Privacy part of Profile.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each: From your contacts opens the screen with all three headings, all three lines and the fourth line. Allow contacts shows the phone prompt only after the tap. Not now closes the screen and touches nothing. The same 10 runs for the Facebook screen and the Share screen.
- Formatting, 10 times each at phone, tablet and desktop: every heading sits above its own line, the two buttons are the same size, the fourth line is under the buttons, and nothing is cut off or hidden behind the bottom bar.
- Edge cases: the smallest phone size (does it still fit on one screen without scrolling, as GYM-20 asks, now that there are more lines), the largest text size setting, the tablet pop-up over Social, the web browser, and a search of the app text that finds no "Settings, Privacy" wording on any consent screen.
**Function review** (each is checked before release, per GYM-80)
- Each of the three consent screens shows its headings, its lines and its two equal buttons exactly as written, and the contacts screen shows the Profile line under the buttons.
**Acceptance**
- [ ] The contacts consent screen ships with the mockup wording, three headings plus the Profile line, and the Facebook and Share screens get headings too.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-163.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-163.1 skill:qa: Follow-up validation: check all three consent screens word for word against this ticket, 10 times each at phone, tablet and desktop, and confirm GYM-20 and the GYM-98 consent file no longer show the old copy.
- [ ] GYM-163.2 Function review: go through each function review line above and record the result.
---

## GYM-164 Profile: new "Contacts" card with the contacts switch and "Delete my contact matches"
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8a Consent
**Build**
- Asked for by Ryan: On 2026-12-04 Ryan said a new Profile card called "Contacts" holds the contacts switch and "Delete my contact matches".
- This ticket records Ryan's final answer to open question 67 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile gets a new card with the heading "Contacts". It holds one switch with the line "Contacts: used only to find friends on gymbro." and, under it, the button "Delete my contact matches".
- The switch is off for a new user. Turning it on opens the contacts consent screen (8a) first, and it only stays on after Allow contacts. Turning it off stops the app from checking contacts.
- Delete my contact matches removes the scrambled contact values kept for this user and the suggestions that came from contacts, then shows a short message. Friends already accepted stay friends.
- Data in Postgres: one yes or no setting per user for contacts (off by default), and the stored scrambled contact values and contact suggestions tied to the user. The delete is one service call that removes those rows for the signed-in user only, under row-level security.
- GYM-20 and acceptance must change: the Contacts switch and the delete button are in the Profile "Contacts" card, not in a "Settings, Privacy" list.
- GYM-66 must add the Contacts card to its list of Profile sections and to its function review. docs/tickets/GYM-98/08a-consent.md must say "Contacts card" where it says "Profile, Privacy part". The mockup needs the card added at all three sizes (GYM-98.18).
- Open point: Ryan has not said where the card sits in the order of Profile cards (for example after "What friends can see" or before "Sign-in").
- Open point: Ryan has not said whether the delete button asks "Are you sure?" first.
- Open point: in a web browser contacts cannot be read (Q65). Ryan has not said whether the card shows there with the switch, shows only the delete button, or is hidden.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each: the card shows on Profile; the switch is off for a brand new user; turning it on opens the consent screen; Allow contacts leaves it on; Not now leaves it off; turning it off stops contact checks; the state is still there after closing and reopening the app; Delete my contact matches empties the contact suggestions, shows its message and leaves accepted friends in place.
- Formatting, 10 times each at phone, tablet and desktop: the card heading, the switch line and the button line up with the other Profile cards, and nothing is cut off or hidden behind the bottom bar.
- Edge cases: delete with no matches stored; delete while offline (a clear message, nothing half removed); delete twice in a row; the phone's own contacts permission taken away in the phone settings while the switch is on; the switch turned off and on again (the consent screen shows again); a second account confirms it can no longer be matched from the deleted values; a check of the database that the rows are really gone.
**Function review** (each is checked before release, per GYM-80)
- The Contacts card is on Profile, its switch turns on only through the consent screen and is saved, and Delete my contact matches removes the stored values and suggestions but no accepted friend.
**Acceptance**
- [ ] Profile gets a new card called Contacts, holding the contacts switch and the Delete my contact matches button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-164.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-164.1 skill:qa: Follow-up validation: test the Contacts card switch and Delete my contact matches 10 times each on phone, tablet and web, and confirm in the database that deleted contact values are gone.
- [ ] GYM-164.2 Function review: go through each function review line above and record the result.
---

## GYM-171 Posted photo comparison shows friends just the two photos; the What changed text stays private
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): a posted comparison is taken down with a Remove button on the person's own post, in Friends' activity on Social and on the Progress photos page next to that pose. This is its own ticket, GYM-205. Deleting either photo still takes the post down. The switch still turns itself off after posting. Where this ticket says turning the switch off removes the post, this line wins.
- Decided by Ryan on 2026-12-05 (open points walk): friends see the two photos with their dates, for example Oct 30 and Nov 30. Each post is one pose, and the switch turns off again after posting so nothing is posted by accident.
- Decided by Ryan on 2026-12-05 (open points walk): posts already made stay up for friends after the poster goes back to Free. Only new comparisons need Pro.
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures: "it should be just the photo, I think" and "What changed is really kind of individual to the user." A posted comparison shows friends the two photos only. This replaces what he said on 2026-12-04.
- This ticket records Ryan's final answer to open question 74 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos, the "Post this comparison to friends" switch. Pro only, since Free has no comparison (GYM-94).
- Turning it on posts one comparison for the selected pose: the Last time photo and the Today photo, side by side. Nothing else.
- The What changed text, its estimate line and the body weight numbers are never part of the post. Only the owner sees them, on 9a.
- Store it in a new Postgres table, for example `photo_comparison_post` (user, pose, last_photo_id, today_photo_id, posted_at, removed_at). The table has no column for the What changed text, so the text cannot leak through the post.
- Friends see it in Friends' activity on Social (8). Only accepted friends can load it. The service hands out the two photos through short-lived signed links from the private bucket (GYM-12.2), and never to a non-friend. The call that returns a friend's post never returns the What changed text. A Free friend can see the post too (see the block NEW-free-friend-sees-post).
- Turning the switch off removes the post from friends' view. Deleting either photo also removes the post.
- Ticket text to change: GYM-12 should say that posting shares the two photos only and the What changed text stays private. GYM-12.5 gets a check that the text is never shown to a friend. The switch line in docs/tickets/GYM-98/09a-progress-photos.md should drop "waits on the first two questions" and state this answer. decisions.md should be corrected.
- Answered on 2026-12-05, see the decision lines under Build. Was: do the two photos carry their dates or the "Last time" and "Today" labels when friends see them? Ryan said just the photos.
- Answered on 2026-12-05, see the decision lines under Build. Was: is a post for one pose only, and does a new comparison the next time need the switch turned on again?
- Answered on 2026-12-05, see the decision lines under Build. Was: if the poster goes back to Free after posting, does the post stay in friends' view?
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: switch on, the friend account sees both photos and no What changed text; switch off, the friend sees nothing; a non-friend and a signed-out caller never get the photos; the owner still sees the What changed text on 9a while the post is live.
- Edge cases: the service reply for a friend holds no What changed text and no body weight (checked on the service side, not only on screen); switch off by default for a new user; delete today's photo after posting; only one photo exists, so no comparison to post; a friend is removed after posting; each of the four poses; the choice survives closing and reopening the app.
- Formatting checked 10 times at phone, tablet and desktop, for the switch on 9a and for the post as friends see it on Social.
**Function review** (each is checked before release, per GYM-80)
- With the switch on, a friend sees the two photos for that one comparison and never the What changed text; with it off, no one but the owner sees anything.
**Acceptance**
- [ ] When you post a photo comparison, friends see just the two photos. The What changed text stays private to you. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-171.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-171.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a posted comparison shows friends the two photos only, that the What changed text never reaches a friend, and that nothing is visible while the switch is off.
- [ ] GYM-171.2 Function review: go through each function review line above and record the result.
---

## GYM-172 Post this comparison and the Profile Progress photos switch are two separate settings
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Posting one comparison and sharing the photo list are separate." Confirmed on 2026-12-05 when read back.
- This ticket records Ryan's final answer to open question 75 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Two controls, two stored values. Screen 9a: "Post this comparison to friends". Profile (9), What friends can see: "Progress photos".
- The Profile switch stays as `SharingSettings.share_progress_photos` (GYM-01) and shares the photo list on the friend's view of the profile.
- The 9a switch is stored on the comparison post itself (see the Q74 ticket), not in `SharingSettings`.
- Turning one on or off never changes the other. All four combinations are allowed.
- The service checks each on its own: the photo list call reads `share_progress_photos`; the comparison post call reads the post row.
- Ticket text to change: GYM-66 and the same sentence on the Profile mockup should read, in plain words, that photos stay private unless the user turns on Progress photos under What friends can see, or posts one comparison on Progress photos. GYM-12 should name both switches. GYM-01 needs the new table.
- Open point: the 9a line under the switch says "Off: your photos stay just for you". If the Profile switch is on, that line is not true. Ryan has not chosen new wording.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: each of the four on and off combinations, checked from a friend's account for what is visible (photo list, posted comparison, both, neither).
- Edge cases: turn the Profile switch off while a comparison is posted, the post stays; turn the 9a switch off while the Profile switch is on, the list stays and the post goes; a Free user sees no 9a switch and the Profile switch still works; values survive a restart and match on a second device.
- Formatting checked 10 times at phone, tablet and desktop, on 9a and on the What friends can see card.
**Function review** (each is checked before release, per GYM-80)
- Changing either switch never changes the other, and a friend sees the photo list only from the Profile switch and one comparison only from the 9a switch.
**Acceptance**
- [ ] Posting one comparison shares only that comparison. The Progress photos switch on Profile shares the photo list. The two are separate. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-172.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-172.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that each switch changes only its own share and that all four combinations show friends exactly what they should.
- [ ] GYM-172.2 Function review: go through each function review line above and record the result.
---

## GYM-173 Progress photos: last time against today only, no pick-any-two in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 76: no pick-any-two photo compare in the first build.
- This ticket records Ryan's final answer to open question 76 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos and the "See all my photos" list.
- The only comparison is the one on screen 9a: the Last time photo against the Today photo for the selected pose, with the What changed card (Pro, GYM-94).
- The "See all my photos" list is a plain list, newest first, with date and body weight. It has no select boxes, no Compare button and no way to pick two photos.
- No new table or field. The `ProgressPhoto` table (GYM-01) is unchanged, so pick-any-two can be added later without a data change.
- Ticket text to change in GYM-12: mark as "not in the first build (Ryan, question 76)"; change acceptance to check last time against today; change task GYM-12.3 to "Timeline list, and the last time against today view".
- Keep a note in GYM-12 that pick-any-two is a later idea, so it is not lost.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and screen 9a and the all photos list are checked 10 times at phone, tablet and desktop sizes.
- On screen 9a the Last time and Today photos show for each of the four poses, 10 times each.
- In "See all my photos", tapping, long pressing or (on desktop) right clicking a photo never starts a compare, and no Compare control exists anywhere in the app.
- The What changed card always uses the newest earlier photo in the same pose, not any other.
- Edge cases: only one photo in a pose (no comparison, a clear message); no photos at all; many photos in one pose (still last against today); today's photo deleted (the comparison clears); a Free user sees the locked card and no compare (GYM-94).
**Function review** (each is checked before release, per GYM-80)
- Progress photos compares last time with today for the chosen pose and offers no way to pick two photos from the list.
**Acceptance**
- [ ] The first build compares last time with today only. Picking any two photos to compare is left out for now.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-173.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-173.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that the only photo comparison is last time against today and that no pick-any-two control exists.
- [ ] GYM-173.2 Function review: go through each function review line above and record the result.
---

## GYM-174 Progress photo date is fixed to the day it was added
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 77: a photo's date cannot be changed. The option he took reads "No, the date is always the day the photo was added".
- This ticket records Ryan's final answer to open question 77 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos (Last time and Today dates) and the "See all my photos" list.
- The date under each photo is plain text. Tapping it does nothing. There is no date picker anywhere for photos.
- When a photo is added, the server sets `ProgressPhoto.date` to the day of the upload. The app does not send a date.
- A photo picked from the library gets the day it was added to gymbro, not the day the picture was taken.
- In Postgres the date column cannot be updated by the user: the access rules for `ProgressPhoto` allow insert and delete by the owner, and no update of date.
- Ticket text to change: GYM-12, remove "(editable)" so it reads "It is saved with today's date, which cannot be changed, and the latest body weight from GYM-11."
- Open point: which clock decides "today" near midnight, the phone's local time or the server's. Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and screen 9a and the all photos list are checked 10 times at phone, tablet and desktop sizes.
- Add a photo from the camera and from the library: each shows today's date, 10 times each.
- Tap and long press the date on screen 9a and in the all photos list: nothing opens and nothing changes.
- A direct update of the date sent to the database as the owner is refused.
- Edge cases: an old picture from the library taken months ago still gets today's date; a photo added offline and synced the next day (test the date that the build gives and record it under the open point); a photo added just before and just after midnight; the phone's clock set wrong (the server date is used); after a restart the date is the same; deleting and adding again gives the new day.
**Function review** (each is checked before release, per GYM-80)
- Every progress photo carries the date it was added, shown as plain text, and nothing in the app or the database lets the user change it.
**Acceptance**
- [ ] A progress photo always keeps the date it was added. The date can never be edited.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-174.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-174.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a new photo gets the day it was added and that no screen or direct database call can change that date.
- [ ] GYM-174.2 Function review: go through each function review line above and record the result.
---

## GYM-175 Ask permission before the first photo comparison
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): there is a "Delete all my photos" button at the bottom of the All my photos list. It asks first and cannot be undone. This is its own ticket, GYM-207.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the rule for the AI service that compares photos: it may keep photos for up to 30 days only to check for abuse, never for training, and never longer. Ryan relaxed the earlier "keep nothing" rule after the check. Ryan: "allow 30 days for abuse checks." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): check, 2026-12-05: on paid plans OpenAI, Anthropic and Google say they do not train on API data. OpenAI and Anthropic keep API data up to 30 days by default; Google keeps Gemini API prompts and outputs 55 days for abuse checks, which is over the limit; Amazon Bedrock can be set to keep nothing. OpenAI keeps images flagged as possible child abuse material even under zero retention. Prices were not compared. The consent screen must say the 30 day rule plainly.
- Decided by Ryan on 2026-12-05 (open points walk): progress photos are kept until the person deletes them: one photo, all photos, or the account, which deletes every photo. Nothing removes them on a timer.
- Decided by Ryan on 2026-12-05 (open points walk): the AI service that compares photos is chosen by a rule: it may not keep the photos after the comparison and may not use them to train its AI. Claude owes Ryan a short comparison of services, with current terms and prices, and a recommendation. The consent wording waits on that choice.
- Decided by Ryan on 2026-12-05 (open points walk): posting a comparison to friends needs the same photo consent as the comparison itself.
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Ask permission before the first photo comparison." Confirmed on 2026-12-05 when read back: "you have to ask".
- This ticket records Ryan's final answer to open question 78 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos, Pro user. Saving a photo never shows a consent screen.
- The first time a comparison would run (today's photo is saved and a last photo exists in that pose), show one consent screen before any photo is sent to be analysed. Same layout as the consent screens in GYM-20: short plain lines and two equal buttons.
- Allow: store the consent and run the comparison. Not now: the photo stays saved, no photo is sent, and the What changed card shows a short line with a button to allow later.
- Store in Postgres, for example `photo_analysis_consent` (user, agreed_at, wording_version). The comparison service refuses to run with no consent row, so the app cannot skip it.
- The consent can be withdrawn in Profile under Privacy; after that no comparison runs until it is given again.
- Free users never see it, because they have no comparison (GYM-94).
- Ticket text to change: GYM-12 Build gets a line for this consent step and GYM-12.5 gets a check for it. The question is removed from docs/tickets/GYM-98/09a-progress-photos.md and the line is added there.
- Open point: the exact words on the consent screen. They depend on where photos are analysed and how long they are kept, which is still open (GYM-47, GYM-50).
- Answered on 2026-12-05, see the decision lines under Build. Was: does a posted comparison (Q74) need this consent first? It should, since there is no comparison without it, but Ryan has not said so.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: first comparison shows the consent screen; Allow runs the comparison; Not now sends nothing (checked on the service side, not only on screen); the screen is not shown again after Allow, also after a restart and on a second device.
- Edge cases: first photo ever, no last photo, so no consent screen yet; consent given on front pose is not asked again on side, back or flexed; consent withdrawn then asked again; Free user never sees it; Free user who goes Pro sees it at their first comparison; a call to the comparison service with no consent row is refused; offline at the moment of the first comparison.
- Formatting checked 10 times at phone, tablet and desktop for the consent screen and the "allow later" line.
**Function review** (each is checked before release, per GYM-80)
- No progress photo is analysed until the user has allowed it once, and saving a photo alone never shows the consent screen.
**Acceptance**
- [ ] The app asks permission once, before your first photo comparison, and not when you just save a photo. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-175.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-175.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that no photo is sent for analysis before consent, that saving a photo never asks, and that the consent is asked once.
- [ ] GYM-175.2 Function review: go through each function review line above and record the result.
---

## GYM-176 Free plan: the side by side photo view is locked, not only the What changed card
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Side by side photos are locked on the Free plan." Confirmed on 2026-12-05 when read back.
- This ticket records Ryan's final answer to open question 79 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos, Free user: show the four pose buttons, Take today's photo, the Today photo, Delete today's photo and See all my photos.
- Do not show the Last time frame next to Today. In place of the side by side view and the What changed card, show one locked card that says what Pro adds, with a Go Pro button that opens 2a Go Pro (GYM-94).
- "Post this comparison to friends" stays hidden on Free.
- The plan check uses the entitlement from GYM-94.2. The service does not run or return a comparison for a Free user.
- Pro to Free: all photos are kept, the side by side view locks. Back to Pro: it returns with no new photos needed.
- Ticket text to change: the Free user line and its review line in docs/tickets/GYM-98/09a-progress-photos.md must say the side by side view is locked too. GYM-12 and must say the compare view needs Pro.
- Open point: does a Free user still see the outline of their last photo to line up while taking today's photo? Ryan's answer covers the side by side view only.
- Open point: a Free user can still see old photos one at a time in the all photos list. Confirm that is fine.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: Free account sees today's photo and the locked card, no Last time frame, no What changed text; Go Pro on the card opens 2a; Pro account sees the full side by side view.
- Edge cases: Free user with no photos; Free user with photos in all four poses; Pro to Free in the middle of a session; Free back to Pro, the comparison returns; arriving from Profile with "Compare with my last photo" on Free; take, delete and See all my photos still work on Free with no lock.
- Formatting checked 10 times at phone, tablet and desktop, with the locked card in place of the two frames.
**Function review** (each is checked before release, per GYM-80)
- On Free the side by side view and the What changed card are replaced by one locked card with Go Pro, and photo taking, deleting and the all photos list still work.
**Acceptance**
- [ ] On Free, the side by side photos are locked too. Free sees only today's photo and the all photos list. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-176.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-176.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a Free user never sees the side by side view or the What changed text, and that a Pro user sees both.
- [ ] GYM-176.2 Function review: go through each function review line above and record the result.
---

## GYM-177 Accepted AI coach workout shows at the top of Saved workouts in Pick exercises
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:ai`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Decided 2026-12-07: the coach row in Saved workouts is labelled "From your AI coach" and shows whenever a coach workout exists.
- Decided by Ryan on 2026-12-05 (open points walk): there is only ever one coach row in Saved workouts. It stays until the person removes it. Accepting a new coach workout replaces it.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: an accepted coach workout is offered at the top of the Saved workouts list inside Pick exercises. Home is unchanged.
- This ticket records Ryan's final answer to open question 80 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 10 AI coach, "Your next workout" card, Use this next time: saves the proposed workout (exercises, sets, reps, weights) for this user in Postgres, in the same table the Saved workouts list reads (GYM-81.4), with a field that marks it as coming from the AI coach and the time it was accepted.
- Screen 4 Pick exercises, Saved workouts list: the accepted coach workout is the first row, above the user's own saved workouts. Tapping it loads its exercises and numbers the same way as any saved workout.
- The "Saved for next time" notice on the coach card names the place: Saved workouts in Pick exercises.
- Undo on the coach card removes that row. After Undo it is not offered anywhere.
- Home gets no new card, tag or button. Start workout on Home still opens Pick exercises, where the row is seen.
- Text to change: GYM-78 becomes "An accepted workout is saved and offered at the top of the Saved workouts list inside Pick exercises. Home is unchanged." GYM-78.3 gets the same wording. In docs/tickets/GYM-98/10-ai-coach.md the function review line "in the place Ryan picks (see QUESTIONS)" becomes "at the top of the Saved workouts list inside Pick exercises".
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan has not said what happens to the row after the workout is done, or when a second coach workout is accepted while one is already there (replace it, or keep both).
- Open point: Ryan has not said how the row is labelled so it stands apart from the user's own saved workouts.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- 10 times each: accept a coach workout, open Pick exercises, confirm it is the first row of Saved workouts and loads the right exercises, sets, reps and weights.
- 10 times each: accept, then Undo, and confirm the row is gone; accept again after Undo and confirm it is back.
- 10 times: compare Home before and after accepting, at phone, tablet and desktop, and confirm nothing on Home changed.
- Layout of Pick exercises with the coach row checked 10 times at phone, tablet and desktop sizes.
- Edge cases: no other saved workouts, many saved workouts (coach row still first), accepted on one device and seen on a second, accepted with no signal, a user who goes from Pro to Free (GYM-94) with a coach workout already saved, opening Saved workouts from the menu and from Save as a workout on Stats.
**Function review** (each is checked before release, per GYM-80)
- Use this next time, Undo, the Saved workouts row and its load are each checked to do what the label says, with a clear message when they cannot.
**Acceptance**
- [ ] A coach workout you accept shows at the top of Saved workouts inside Pick exercises, and Home stays exactly as it is.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-177.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-177.1 skill:qa: Follow-up validation: on phone, tablet and web, accept a coach workout 10 times, confirm it is first in Saved workouts inside Pick exercises, loads correctly, goes away on Undo, and that Home is unchanged.
- [ ] GYM-177.2 Function review: go through each function review line above and record the result.
---

## GYM-178 Change it updates the "Your next workout" card at the top
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:ai`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Decided 2026-12-07: Change it stays visible after Use this next time; only Use this next time is replaced by the saved notice.
- Decided by Ryan on 2026-12-05 (open points walk): if the coach changes a workout the person already accepted, the coach row updates to the changed version.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: after Change it, the "Your next workout" card at the top updates to the new version.
- This ticket records Ryan's final answer to open question 81 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 10 AI coach, "Your next workout" card, Change it: as now, it puts "Change my next workout: " in the message box with the cursor after it and saves nothing by the tap itself.
- When the user sends the change request, the coach service returns the changed workout. The app replaces the contents of the "Your next workout" card at the top (exercises, sets, reps, weights) with the new version. There is one next workout card, always in the same place.
- No second workout card with its own Use this next time is added in the chat.
- The proposed next workout is kept per user on the server (with the coach conversation, `coach_messages`, or a field beside it), so the updated card is the same after closing the app and on a second device.
- If the coach cannot make the change (no signal, daily limit, an exercise not in the library), the card stays as it was and a clear message says so.
- Text to change: in docs/tickets/GYM-98/10-ai-coach.md the Change it line ends "The AI coach answers in the chat with the changed workout." Change it to say the "Your next workout" card at the top updates to the new version. Add one line to GYM-78 after saying the same.
- Open point: Ryan has not said whether the chat also shows a short written reply (for example what was changed) while the card updates.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan has not said what happens if the workout was already accepted with Use this next time and is then changed: whether the saved copy updates too, or the changed version must be accepted again.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- 10 times: tap Change it, send a change (swap an exercise, change sets, change weight), and confirm the top card shows the new version and no second card appears in the chat.
- 10 times: change twice in a row and confirm the card shows the latest version only.
- 10 times: close and reopen the app after a change and confirm the card still shows the new version.
- Layout of the updated card checked 10 times at phone, tablet and desktop sizes, with a short and a long workout.
- Edge cases: a change that asks for an exercise not in the library, an empty change message (not sent), a change with no signal, a change after Use this next time, a change after Undo, the user scrolled far down the chat when the card updates.
**Function review** (each is checked before release, per GYM-80)
- Change it and the card update are checked to do what the label says, to show a clear message when the change fails, and to work on a slow connection.
**Acceptance**
- [ ] After you ask the coach to change it, the Your next workout card at the top updates to the new version.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-178.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-178.1 skill:qa: Follow-up validation: on phone, tablet and web, use Change it 10 times and confirm the "Your next workout" card at the top updates each time and no extra workout card appears in the chat.
- [ ] GYM-178.2 Function review: go through each function review line above and record the result.
---

## GYM-179 AI coach replies are text only in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:ai`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Asked for by Ryan: On 2026-12-05, by voice, he confirmed the recorded answer: "text only for right now". Replies are not read aloud in the first build.
- This ticket records Ryan's final answer to open question 82 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 10 AI coach shows every coach reply as text only. No reply is played as sound, and there is no speaker button on a reply.
- Talk stays as GYM-79 says: it listens, and puts the spoken words in the message box for the user to check and send. The reply to a spoken question is text, the same as for a typed one.
- No text to speech service is called, and no reply audio is stored. Nothing new in Postgres.
- Text to change: GYM-19 drops "and hear the answer"; drops "replies can be read aloud"; drops "read-aloud plays the reply"; GYM-19.4 becomes voice input only. GYM-47 drops "and hear the answer"; becomes "A spoken question gets a written answer on iPhone, Android and web." GYM-47.1 research no longer needs to cover reading replies aloud for the first build.
- Open point: he said "for right now". Ryan has not said whether read aloud comes back in a later build, or when.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- 10 times each: send a typed question, a Talk question, a quick question and a video, with the device volume up, and confirm the reply is text and no sound plays.
- 10 times: confirm no speaker or play control shows on any reply.
- Layout of the chat checked 10 times at phone, tablet and desktop sizes.
- Edge cases: the phone's own screen reader turned on (it must still be able to read the reply text, that is the device and not the app), headphones connected, Talk used right after a reply arrives, a critique opened from the Leaderboard.
**Function review** (each is checked before release, per GYM-80)
- Every reply type (typed question, Talk, quick question, video form check, critique) is checked to arrive as text with no audio.
**Acceptance**
- [ ] For now the AI coach's replies are text only. Nothing is read out loud, even when you ask with Talk.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-179.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-179.1 skill:qa: Follow-up validation: on iPhone, Android and web, ask the coach 10 times by typing and 10 times with Talk, and confirm every reply is text only with no sound and no speaker button.
- [ ] GYM-179.2 Function review: go through each function review line above and record the result.
---

## GYM-198 A Free friend can see a Pro friend's posted photo comparison
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social, 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): posts stay up after the poster goes back to Free (see GYM-171).
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures, he picked the first choice: "number one is the correct". A Free friend sees a Pro user's posted comparison, the two photos, the same as a Pro friend. Posting is the Pro feature. Seeing a friend's post is free.
- This ticket records Ryan's final answer to a point Ryan raised during the read back (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Friends' activity. A posted comparison (see the Q74 ticket) shows the two photos to every accepted friend, Free or Pro. No locked card and no Go Pro button on a friend's post.
- The service call that returns a friend's post checks only that the caller is an accepted friend and that the post is live. It does not check the caller's plan.
- Posting stays Pro only: the "Post this comparison to friends" switch on 9a is not shown to a Free user (GYM-94).
- A Free user's own screen 9a does not change: their own side by side view and What changed card stay locked (Q79).
- The post is the two photos only. The What changed text is never shown to any friend, Free or Pro (Q74).
- No new table. It uses the comparison post table from the Q74 ticket and the photo links from the private bucket (GYM-12.2).
- Ticket text to change: GYM-94 gets a line after: seeing a friend's posted comparison is free; posting one needs Pro. GYM-12 says the same. docs/tickets/GYM-98/09a-progress-photos.md gets the line too.
- Answered on 2026-12-05, see the decision lines under Build. Was: if the poster goes back to Free after posting, does the post stay in friends' view? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: a Pro user posts; a Free friend account sees both photos; a Pro friend account sees the same two photos; the two views match.
- Edge cases: the Free friend sees no locked card and no Go Pro button on the post; the Free friend's own 9a still shows the locked card; the Free friend never gets the What changed text (checked on the service side); a Free user who is not a friend gets nothing; the poster turns the switch off and the Free friend no longer sees it; the viewer goes from Pro to Free and still sees the post; the viewer is removed as a friend and no longer sees it.
- Formatting checked 10 times at phone, tablet and desktop for the post in Friends' activity on a Free account and on a Pro account.
**Function review** (each is checked before release, per GYM-80)
- Any accepted friend, Free or Pro, sees the two photos of a posted comparison, and only a Pro user can post one.
**Acceptance**
- [ ] A Free friend sees a Pro friend's posted comparison, the two photos, same as a Pro friend. Posting is Pro, seeing is free. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-198.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-198.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a Free friend and a Pro friend both see the two photos of a posted comparison, and that a Free user still cannot post one.
- [ ] GYM-198.2 Function review: go through each function review line above and record the result.
---
## GYM-204 Declined friend request: 10 second Undo and the 30 day rule
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social, Friend requests
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk, GYM-159). He asked what happens if someone declines by mistake because they did not notice the name. He kept the rule and asked for the fix as a ticket: "Make that a ticket. And make sure we test that." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Right after Decline, a bar shows "Request declined. Undo" for about 10 seconds. Undo puts the request back as if Decline was never pressed.
- The sender is not told the request was declined. On their side it stays as sent for a while, then goes away.
- The declined sender can send a new request after 30 days. The person who declined can send their own request to the sender at any time.
- The declined request is not kept as a record.
- Data: a short lived declined time on the request so the 30 day rule and Undo work; removed after 30 days.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: Decline then Undo within 10 seconds puts the request back; after 10 seconds the bar is gone; the person who declined sends their own request later and the other accepts.
- The declined sender cannot send again before 30 days and can after (a date that can be moved). The declined sender is never told, on screen or in notifications.
- Formatting checked 10 times at phone, tablet and desktop for the Undo bar: nothing cut off and no button covered.
**Function review** (each is checked before release, per GYM-80)
- A mistaken Decline can be undone within 10 seconds, and the person who declined can always send their own request later.
**Acceptance**
- [ ] Decline shows a 10 second Undo, the sender is never told, and they can ask again after 30 days. Right?
- [ ] The person who declined can send their own request at any time.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-204.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-204.1 skill:qa: on phone, tablet and web, decline and undo 10 times, check the 30 day rule with a moved date, confirm the sender is never told, and check the Undo bar layout at all three sizes.
- [ ] GYM-204.2 Function review: go through each function review line above and record the result.
---
## GYM-205 Remove button takes down a posted photo comparison
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social, Friends' activity; 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-06 (by tap): Remove does not ask first. It takes the post down right away and shows a short message, "Post removed".
- Asked for by Ryan on 2026-12-05 (night, by tap): he was told the tickets gave no clear way to take a posted comparison down, and chose "Remove button": a Remove button on your own post, in Friends' activity on Social, plus the same Remove on the Progress photos page next to that pose. Words in quotation marks are the words on the card Ryan tapped.
- Screen 8 Social, Friends' activity: the person's own posted comparison shows a Remove button. Nobody else sees that button.
- Screen 9a Progress photos: while a comparison for the pose on screen is posted, a line says it is posted to friends, with a Remove button beside it.
- Remove takes the post out of every friend's view at once. The two photos are not deleted and stay private.
- Deleting either photo still takes the post down (GYM-171). The "Post this comparison to friends" switch still turns itself off after posting (GYM-171).
- Data: the post row is removed or marked removed on the server; a friend's device can no longer load the photos through the post.
- Answered on 2026-12-06, see the decision lines under Build. Was: whether Remove asks first. This draft does not ask, because the photos are kept and the comparison can be posted again.
- Wire diagram: Remove on Social and on Progress photos carry this ticket's number. Mockup: add both (third mockup pass).
- Mockup pass 3, 2026-12-06: drawn on the mockup and shown to Ryan with a picture. He confirmed it by tap: "Yes, that's right". On Social the Remove button sits at the top right of the person's own post; on Progress photos the posted line with Remove sits under the switch.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: post a comparison, tap Remove on Social, and the post is gone for a friend account at once; the same from Progress photos; both photos are still in All my photos.
- A friend never sees a Remove button on someone else's post. After Remove, the old post cannot be opened from a friend's device.
- Formatting checked 10 times at phone, tablet and desktop: the Remove button does not cover the photos or the dates, and nothing is cut off.
**Function review** (each is checked before release, per GYM-80)
- A person can take down their own posted comparison with Remove, from Social and from Progress photos, and the photos are kept.
**Acceptance**
- [ ] Remove on your own post takes it down for every friend and keeps the photos. Right?
- [ ] Remove shows on Social and on Progress photos, and only to the person who posted.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-205.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-205.1 skill:qa: on phone, tablet and web, post and remove a comparison 10 times from each place with a friend account watching, and check the layout at all three sizes.
- [ ] GYM-205.2 Function review: go through each function review line above and record the result.

---

## GYM-207 Delete all my photos button on the All my photos list
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos, All my photos
**Build**
- Asked for by Ryan on 2026-12-05 (night, by tap): GYM-175 keeps photos until the person deletes one photo, all photos or the account, but no screen had a way to delete all photos at once. He chose "Add Delete all my photos": at the bottom of the All my photos list, it asks first, and it takes down any posted comparisons. Words in quotation marks are the words on the card Ryan tapped.
- Screen 9a Progress photos, the All my photos list: a "Delete all my photos" button at the bottom of the list.
- Tapping it asks first, with a message that says every progress photo will be deleted and that this cannot be undone, and two buttons: Delete all and Keep them.
- Delete all removes every progress photo of the person from storage, takes down every posted comparison (GYM-171, GYM-205), and leaves the account and everything else as it was.
- It works on Free and on Pro, like deleting one photo (GYM-176).
- Data: the server deletes the files and the rows; nothing is kept for later.
- Wire diagram: the button carries this ticket's number. Mockup: add it to the All my photos list (third mockup pass).
- Mockup pass 3, 2026-12-06: drawn on the mockup and shown to Ryan with a picture. He confirmed it by tap: "Yes, that's right". The All my photos list is drawn for the first time: date, pose and body weight on each row with Delete, and Delete all my photos in red at the bottom.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: with several photos and a posted comparison, Delete all then Keep them changes nothing; Delete all then Delete all empties the list, removes the files from storage and takes the post down for a friend account.
- The account, workouts and stats are untouched. A new photo can be taken right after.
- Formatting checked 10 times at phone, tablet and desktop: the button sits at the bottom of a long list, the question fits with no text cut off.
**Function review** (each is checked before release, per GYM-80)
- A person can delete every progress photo at once from the All my photos list, after being asked, and posted comparisons come down.
**Acceptance**
- [ ] Delete all my photos sits at the bottom of the All my photos list, asks first, and cannot be undone. Right?
- [ ] It takes down posted comparisons and leaves the account as it was.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-207.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-207.1 skill:qa: on phone, tablet and web, run Delete all my photos 10 times with a friend account watching a posted comparison, confirm storage is empty, and check the layout at all three sizes.
- [ ] GYM-207.2 Function review: go through each function review line above and record the result.

---

## GYM-224 AI coach: suggestions can come from the whole exercise library, not only the first 400
**Layer:** 4 (Social and AI)
**Skills:** `skill:ai`, `skill:rust-service`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Found by server wave 2 (stream s4 and the integration note, 2026-12-08): the coach prompt lists only the first 400 library ids, so the coach can never suggest most of the 2,871 exercises. Wave 3 work, ticket number given by the ticket audit (GYM-211). Builds on GYM-19.1 (`docs/changes/GYM-19.1-server2-coach-api.md`), which says the coach suggests library exercises only.
- The coach route chooses which library exercises go into the prompt from what fits the question and the person: today's muscle groups, their equipment, their starred and recent exercises, then other exercises for the same muscles, within a fixed size so cost stays near 0.9 cents a message.
- A suggested exercise that is not in the library is still refused, as now.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: questions about muscle groups whose exercises sit past the first 400 ids get suggestions from those groups; the prompt size stays within its limit.
- Edge cases: a person with no history, no equipment set, a question about cardio or stretching ("Coming soon" groups).
**Function review** (each is checked before release, per GYM-80)
- The coach can suggest any library exercise that fits, and never one outside the library.
**Acceptance**
- [ ] The coach suggests exercises from the whole library. Right?
- [ ] Nothing in this ticket ships to production until GYM-224.1 has passed.
**Skill tasks**
- [ ] GYM-224.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-224.2 Function review: go through each function review line and record the result.

---

## GYM-225 Leaderboard weight class from the person's logged body weight
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard, 7a Weight class
**Build**
- Found by server wave 2 (stream s10 and the integration note, 2026-12-08): with the server on, the Leaderboard weight class still uses the stand-in body weight. Wave 3 work, ticket number given by the ticket audit (GYM-211). Builds on GYM-71, GYM-191 and GYM-68 (`docs/changes/GYM-20-server2-social-app.md`).
- With the server on, the person's weight class and the weight ratio come from their newest weigh-in in `body_weight_logs` (migration 9120), the same number the ranks job copies.
- With no weigh-in, the open question from the wave 2 note applies (0.00 ratio, or a prompt to log one): ask Ryan, do not guess.
- With the switch off, the stand-in stays.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: weigh-ins in lb and kg, a new weigh-in that moves the person to another class, the ratio after each.
- Edge cases: no weigh-in, a weigh-in hidden from friends by the Body weight switch, offline.
- Formatting checked 10 times at phone, tablet and desktop.
**Function review** (each is checked before release, per GYM-80)
- The weight class and ratio on the Leaderboard match the person's newest weigh-in.
**Acceptance**
- [ ] The weight class follows the logged body weight with the server on. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-225.1 has passed.
**Skill tasks**
- [ ] GYM-225.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-225.2 Function review: go through each function review line and record the result.

---

# Layer 5: Future
Ideas for later; explore before committing.

## GYM-50 Bring your own AI account for photos and videos (future idea)
**Layer:** 5 (Future)
**Skills:** `skill:research`, `skill:auth`, `skill:ai`, `skill:qa`
**Storyboard step:** Coach and Progress photos
**Build**
- Far down the line, an idea only: let a user connect their own Claude, ChatGPT or Grok account, so their progress photos (GYM-12) and coach videos (GYM-47) are sent to and handled by their own AI account with a prompt from the app, and not kept on our servers.
- This links back to the open decision on GYM-47 and GYM-19: where coach videos and photos are stored, for how long, and with what consent.
- Known snags to research before anything is built: these accounts are not storage (a clip can be analysed there but not pulled back later); a normal subscription cannot be plugged into another app, so users would need a developer key; and each provider has its own rules on images of people.
- An alternative with the same privacy benefit to compare against: keep the media on the user's phone or in their own iCloud or Google Drive, and only send a clip out when they ask for a check.
**Acceptance**
- [ ] A written recommendation: go ahead, use the on-device or own-cloud alternative, or drop the idea, with the reasons.
- [ ] Nothing is built until Ryan approves the recommendation.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-50.1 `skill:research` What each provider (Claude, ChatGPT, Grok) allows: connecting a user's own account or key from a third-party app, image and video limits, cost to the user, and privacy rules
- [ ] GYM-50.2 `skill:auth` Design sketch for connecting a user's own AI key safely, compared with on-device and own-cloud storage
- [ ] GYM-50.3 `skill:ai` Prompt design for photo comparison and video form checks that works across the providers
- [ ] GYM-50.4 `skill:qa` Follow-up validation, if built: a connected account receives the media, our servers keep none of it, and disconnecting removes access

---

## GYM-27 360° walkaround video turns into a new exercise (future)
**Layer:** 5 (Future)
**Skills:** `skill:3d-player`, `skill:ai`, `skill:research`
**Storyboard step:** suggestion box, new "Submit a new exercise" option
**Build (exploration first)**
- A user records a 360° walkaround video of someone doing an exercise on a machine and submits it as a new-exercise suggestion.
- AI checks whether the exercise is already in the library. If it's new, a pipeline estimates the body pose from the video, retargets it onto the Studio clay rig, and drafts an animation with a name and muscle map.
- Every draft goes to you for review in the admin view; nothing is added to the library automatically.
**Acceptance (for the exploration)**
- [ ] A written feasibility report: which pose-estimation and video-to-3D tools fit, accuracy on 5 test videos, cost per submission.
- [ ] A prototype that turns one test video into a draft Studio clay animation you can review.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-27.1 `skill:research` Feasibility: compare pose-estimation and video-to-3D tools on 5 test walkaround videos, with accuracy and cost per submission
- [ ] GYM-27.2 `skill:ai` Pipeline prototype: video → pose → duplicate check against the library → draft name and muscle map
- [ ] GYM-27.3 `skill:3d-player` Retarget an estimated pose onto the Studio clay rig as a draft animation for admin review
- [ ] GYM-27.4 `skill:qa` Follow-up validation: check every function in this ticket (360° walkaround video turns into a new exercise (future)) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

## GYM-64 Review ACSM as our main reference source (later in the project)
**Layer:** 5 (Future)
**Skills:** `skill:research`, `skill:gym-domain`, `skill:qa`
**Storyboard step:** 5 (Exercise page, "Why it works") and the coach
**Build**
- Asked for by Ryan on 2026-12-01: a physical therapist recommended the American College of Sports Medicine (ACSM, https://acsm.org/) as a really good website, and we should use it as references if we can. Ryan wants it used as a skill, written in the Claude notes, and reviewed later, way further into the project. This ticket is that later review.
- Already done on 2026-12-01: the skill `.claude/skills/acsm-references/SKILL.md` (look at ACSM first, then other peer-reviewed sources, then reputable websites, with the checking rules), a note in CLAUDE.md, and the skill added to the routing table for the research, gym-domain and AI lanes. CLAUDE.md, GYM-35 and GYM-39 already listed ACSM among the sources; the new part is that ACSM comes first.
- The review, when the project gets there:
  - Go through what ACSM publishes (position stands, guidelines, consensus statements, its journals, Exercise is Medicine) and list what applies to the app: which exercises, which set, rep, load and rest rules, which coach topics.
  - Measure how many exercises in the library have an ACSM source for the exact exercise, the closest movement, or general guidance only.
  - Check every ACSM reference already in the app still opens and still says what we say it says.
  - Check how ACSM lets its material be linked, quoted and summarized, and whether any of it needs permission.
  - Ask the physical therapist to look at a sample of "Why it works" summaries that use ACSM, and for any other sources she would put at the same level.
  - Update the `acsm-references` skill and the `exercise-science` skill (GYM-24.13) with what was learned.
- Related: GYM-35 (exercise guide), GYM-39 (research links for every exercise), GYM-58 (references for the four demo exercises), GYM-19 (AI coach).
**Acceptance**
- [ ] A written review lists what ACSM covers for the app and how many exercises have an ACSM source at each level of closeness.
- [ ] Every ACSM reference in the app has been reopened and confirmed.
- [ ] The rules for linking and summarizing ACSM material are written down.
- [ ] The physical therapist's feedback is recorded, and any change to the source order is put to Ryan for approval.
- [ ] The `acsm-references` skill is updated to match.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-64.1 `skill:research` Review what ACSM publishes, what applies to the app, the linking and quoting rules, and write the review
- [ ] GYM-64.2 `skill:gym-domain` Count how many library exercises have an ACSM source for the exact exercise, the closest movement, or general guidance only
- [ ] GYM-64.3 `skill:research` Collect the physical therapist's feedback on a sample of summaries and update the `acsm-references` and `exercise-science` skills
- [ ] GYM-64.4 `skill:qa` Follow-up validation: reopen every ACSM reference used in the app and confirm each loads and says what the app says it says

---

## GYM-153 Challenges move to a future layer, and the challenge card and button are hidden in the first build
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." On 2026-12-05 he confirmed this and added, about the challenge card and the Create a challenge button in the first build: "This should be hidden completely".
- This ticket records Ryan's final answer to open question 56 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- First build, Social (screen 8), all sizes: the challenge card and the Create a challenge button are not shown at all. No "Coming soon" note, no greyed out button, no empty heading. The parts above and below close up with the normal spacing.
- First build, Leaderboard (screen 7), tablet and desktop: the Create a challenge button is not shown at all.
- The phone jump link called Challenges is not shown either. It only scrolls to the challenge card, and the card is gone, so it would lead nowhere. The Activity jump link stays.
- No challenge table, service call or screen exists in the first build. GYM-01: take `Challenge` and `ChallengeEntry` out of and `challenges`, `challenge_entries` out of GYM-01.4. The tables are made by the future ticket.
- Write one new ticket in Layer 5 (Future) called "Challenges with friends". Move into it, word for word, GYM-21, the challenge half of GYM-21.1 and GYM-21.2, and build and review of the GYM-98 Social file. It carries Q56 to Q59 as open questions. Nothing in it is built until Ryan says so after the app is published. When it is built, the card, the button and the jump link come back.
- GYM-21: take out and acceptance. Change GYM-21.1 to "Leaderboard views" and GYM-21.2 to "Leaderboard screens per the mockup". Add a dated note: challenges moved to the future ticket, Ryan 2026-12-04, confirmed 2026-12-05. Line 2584 keeps badges for streaks only; badges for challenge wins move too.
- GYM-87: take "Create a challenge creates one" out of, delete, take "challenge" out of and "create a challenge" out of GYM-87.2. GYM-68: add a line that the Create a challenge button is hidden on the Leaderboard in the first build. GYM-98 Social file: move build and review to the future ticket, add one build line "the challenge card, the Create a challenge button and the Challenges jump link are hidden completely in the first build (Ryan, 2026-12-05)", mark questions 46 to 49 as put off, and correct the line count in GYM-98.10.
- GYM-02 and GYM-67: take out the word "challenges". Fix the NEW text of the GYM-99 clean-up item for GYM-02 the same way. GYM-11: take out "challenges" so the line can be tested.
- Open point: the menu line is called "Friends and challenges" (GYM-02, GYM-95, the storyboard steps, every desktop side menu). On 2026-12-05 Claude told Ryan it assumed the line reads "Friends" until challenges exist. That was Claude's assumption, not Ryan's words. Ryan must say yes or no before the name is changed. Until then the tickets keep the name as written.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: every function tested 10 times, and the layout of Social and Leaderboard checked 10 times at phone, tablet and desktop sizes. Checks: (1) on Social, 10 times at each size, there is no challenge card, no Create a challenge button, no Challenges jump link and no "Coming soon" text about challenges; (2) on Leaderboard, 10 times at tablet and desktop, there is no Create a challenge button; (3) search frontend-tickets.md and the GYM-98 files for "challenge"; every hit outside the future ticket is a menu name, a dated note or the hidden line, none builds a challenge; (4) the database has no challenges or challenge_entries table after the first migrations run; (5) the menu line still opens Social every time. Edge cases: the Social page has no gap, empty heading or leftover divider where the card was, at any size; the phone jump row still looks right with one link fewer; the Leaderboard header at tablet and desktop has no hole where the button was; a Free user and a Pro user both see nothing about challenges; a screen reader finds no hidden challenge control; a deep link or old route to a challenge opens Social, not an error; GYM-87's rule that no button is silent still holds because the button is not there.
**Function review** (each is checked before release, per GYM-80)
- No challenge function and no challenge control exists in the first build; the card and button are hidden completely, and every challenge build line, test line and table lives only in the Layer 5 ticket, with Q56 to Q59 still open there.
- ---
**Acceptance**
- [ ] Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-153.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-153.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times each that the challenge card, the Create a challenge button and the Challenges jump link are not shown anywhere, that no challenge can be created, joined or seen, that Social and Leaderboard lay out cleanly without them, and that every older ticket line listed above was changed.
- [ ] GYM-153.2 Function review: go through each function review line above and record the result.
---

## GYM-154 What a challenge measures: put off with challenges, question kept open
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." Confirmed on 2026-12-05, with the card and button in the first build: "This should be hidden completely". He gave no answer on what a challenge measures.
- This ticket records Ryan's final answer to open question 57 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Nothing is built for this in the first build. This is part of the Q56 ticket, not separate work.
- The challenge card and the Create a challenge button are hidden completely in the first build, so no metric picker and no ready-made example such as "most weight moved this week" is shown anywhere.
- In the new Layer 5 challenge ticket, add the question as it was asked, with both options: total weight moved only (all exercises or one chosen exercise), or the same four as the friends leaderboard (total weight moved, workout streak, most improved, personal records set).
- GYM-21: the words "choose a metric and a date range" move to the future ticket with the rest of the line.
- GYM-01: the `Challenge` table with its `metric` field moves to the future ticket. Its final shape depends on this answer.
- GYM-98 Social file review (totals match logged sets, held sets do not count) moves to the future ticket.
- Open point: what a challenge can measure. Ryan must choose before the future ticket is built.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule (every function 10 times; layout 10 times at phone, tablet and desktop). In the first build the check is that nothing exists: 10 times at each size, no metric picker and no challenge example text anywhere on Social or Leaderboard; no `metric` field or `challenges` table in the database. Edge cases: the friends leaderboard still shows its own four measures and is not changed by this move; the search for "metric" in the first build tickets finds no challenge line.
**Function review** (each is checked before release, per GYM-80)
- No challenge metric is built, shown or stored in the first build; the question stays open in the future ticket.
- ---
**Acceptance**
- [ ] What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-154.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-154.1 skill:qa: Follow-up validation: confirm the question on what a challenge measures is listed as open in the Layer 5 challenge ticket, and that no first build screen, ticket or table mentions a challenge metric.
- [ ] GYM-154.2 Function review: go through each function review line above and record the result.
---

## GYM-155 Joining a challenge: put off with challenges, question kept open
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." Confirmed on 2026-12-05, with the card and button in the first build: "This should be hidden completely". He gave no answer on how an invited friend joins.
- This ticket records Ryan's final answer to open question 58 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Nothing is built for this in the first build. This is part of the Q56 ticket, not separate work.
- In the new Layer 5 challenge ticket, add the question as it was asked, with both options: an invite card in the Challenges part of Social with Join and Not now plus a notification, or a notification only that opens the challenge with a Join button.
- Move GYM-98 Social file build and review to the future ticket. The rule "nobody is added to a challenge without choosing it" goes with them and stays as written.
- GYM-21: the words "invite friends" and "joined" move to the future ticket.
- GYM-01 and GYM-01.4: `ChallengeEntry` and `challenge_entries` move to the future ticket.
- First build: the challenge card and the Create a challenge button are hidden completely, so there is no challenge invite card, no Join or Not now button for a challenge, and no challenge type of notification. Friend requests in GYM-20 are not touched.
- Open point: how an invited friend joins. Ryan must choose before the future ticket is built.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule (every function 10 times; layout 10 times at phone, tablet and desktop). In the first build the check is that nothing exists: 10 times at each size, Social shows no challenge card, no challenge invite card and no challenge Join button; no notification of a challenge type can be sent; no `challenge_entries` table exists. Edge cases: friend requests and their notifications (GYM-20) still work after the challenge lines are taken out; the Friends' activity list shows no challenge posts; the notification list has no empty or broken row where a challenge invite would be.
**Function review** (each is checked before release, per GYM-80)
- No one can be invited to or join a challenge in the first build, and nothing about challenges is shown; the joining rule and its question live in the future ticket.
- ---
**Acceptance**
- [ ] How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-155.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-155.1 skill:qa: Follow-up validation: confirm the question on how a friend joins is listed as open in the Layer 5 challenge ticket, and that the first build has no challenge card, invite, Join button, challenge notification or challenge_entries table.
- [ ] GYM-155.2 Function review: go through each function review line above and record the result.
---

## GYM-156 Challenges on Free or Pro: put off with challenges, question kept open
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." Confirmed on 2026-12-05, with the card and button in the first build: "This should be hidden completely". He gave no answer on whether challenges are Free or Pro.
- This ticket records Ryan's final answer to open question 59 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Nothing is built for this in the first build. This is part of the Q56 ticket, not separate work.
- In the new Layer 5 challenge ticket, add the question as it was asked, with the three options: free for everyone; Pro, with a locked card and Go Pro for a Free user; or anyone can join but only Pro can create.
- GYM-94 is not changed: the Pro list stays at six features and no challenge entitlement is added to the plan tables in GYM-94.2.
- GYM-42: take "challenges" out of the example list, with a dated note that challenges moved to the future ticket (Ryan, 2026-12-04, confirmed 2026-12-05).
- GYM-21: "any user can create one" moves to the future ticket and is marked as waiting on this question.
- First build: the challenge card and the Create a challenge button are hidden completely for every user. A Free user sees no locked challenge card and no Go Pro prompt about challenges. Go Pro screen (2a): the Pro list shows only the six GYM-94 features, with no line about challenges.
- Open point: are challenges Free, Pro, or free to join and Pro to create. Ryan must choose before the future ticket is built.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule (every function 10 times; layout 10 times at phone, tablet and desktop). Checks: 10 times at each size, the Go Pro screen lists the six Pro features and no challenge line, for a Free user and for a Pro user; Social shows no challenge card, locked or open, to a Free user or a Pro user; the plan and entitlement tables hold no challenge entry. Edge cases: a user who goes from Pro to Free and back sees no challenge item at any step; the bracket placeholder text from the mockup ("decide which") never shows in the built app.
**Function review** (each is checked before release, per GYM-80)
- The first build has six Pro features, no challenge entitlement and no challenge card for any plan; Free or Pro for challenges is decided later in the future ticket.
**Acceptance**
- [ ] Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-156.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-156.1 skill:qa: Follow-up validation: confirm the Free or Pro question for challenges is listed as open in the Layer 5 challenge ticket, and that the Go Pro screen, the locked cards and the plan tables say nothing about challenges.
- [ ] GYM-156.2 Function review: go through each function review line above and record the result.

## GYM-250 Set logger stays in view, and section chips under the exercise name
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-09: he picked this from the ranked flow and design list ("the app flow should be number one and app design should be number one"). It comes from the flow review (docs/reviews/2026-11-30-flow-review.md, finding 4 and fix 5): the Exercise page is five to six screens long on a phone, and the open set and Next scroll out of view.
- Phone: while the Sets and reps card is mostly out of view, a compact bar is pinned at the bottom of the page, above the bottom bar: the set that is up next ("Set 2 of 4") with its weight and reps, Log set (checks that set off with those numbers, and starts the workout if none is going, the same as the card), and Next (the next exercise; not shown on the last exercise, where the floating Finish is). Tapping the set line goes back to Sets and reps with that set open to change weight and reps. When every set is done the bar says so and keeps Next. When the Sets and reps card is in view the bar goes away, so the same buttons are not on screen twice.
- Tablet and computer: no pinned bar. The page splits into two columns: the exercise (model, How to, Why it works, Videos, Your stats, Easier harder similar, Suggestion box, Comments) scrolls on the left, and the logger keeps its own column on the right (Start card, Sets and reps, Today's exercises, Save for offline), so the logger stays in view while the left side scrolls.
- Section chips sit under the exercise name and stay pinned there while the page scrolls, at all three sizes. They jump to each part, in the order and with the labels GYM-48 gave: Log sets, How to, Videos, Why it works, Comments, Your stats, Easier, harder, similar. (The item listed shorter labels, Log, How to, Videos, Why, Comments, Stats; GYM-48 is Ryan's earlier ticket, so its labels and its seventh chip are kept.)
- No rest timer: Ryan removed it on 2026-12-02 (GYM-85), which wins over the flow review's idea of a rest timer in the bar. If he wants it back, the bar has room for it.
- Unchanged: the Resume bar rules (GYM-48, GYM-92; the Workout screen itself never shows it), the sheet rule (GYM-130), the workout strip and the floating Finish (GYM-253 owns those; on a phone the floating Finish only moves up to sit above the pinned bar), Coach and Stats (GYM-251).
- **What GYM-283 changed (2026-12-11, Ryan's newer order for the Exercise page; recorded here 2026-12-12).** Where the two lines above disagree with GYM-283 (#977), GYM-283 wins, and that is what is built:
  - The chips are not pinned under the exercise name. They sit below the top sections (sets and reps, Picked for today, the 3D model, How to, Why it works, Your stats) in GYM-283's order: Log sets, How to, Why it works, Your stats, Easier harder similar, Videos, Comments.
  - There is no separate logger column on tablet and computer. GYM-283's two columns already put sets and reps first on the left, so the sets stay in view at the top and no pinned bar is needed there.
  - Kept from GYM-250: the pinned phone bar, its set line that reopens that set, Log set, Next, and the floating Finish lifting above the bar.
  - GYM-281's "Today: Chest and Back" line and Back to muscle groups stay at the very top, above the sets card and the chips.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Phone: scroll to the comments; the bar shows above the bottom bar and below the floating Finish, with the up next set. Log set checks it off and the bar moves to the next set. The set line opens that set in view. Next goes to the next exercise. Scrolling the Sets and reps card into view hides the bar.
- Tablet and computer: scroll the left column to the comments; Sets and reps is still in view on the right; no pinned bar.
- Chips: in the GYM-48 order; each one brings its section into view just under the pinned chips; the chips stay in view after scrolling.
- Edge cases: a viewed exercise that is not in today's workout has no bar; the last exercise has no Next in the bar; every button is at least 44 by 44 and named; no sideways scroll from 320 to 1440 wide.
**Acceptance**
- [x] On a phone the set that is up next, Log set and Next stay in view while you scroll the how-to, videos, why and comments.
- [ ] On tablet and computer the logger has its own column and stays in view.
- [x] The chips jump to each part (GYM-283 moved them below the top sections, so they are not pinned under the name).
- [ ] It holds on phone, tablet and web.
**Skill tasks**
- [x] GYM-250.1 `skill:expo-app` Pinned logger on phone, and the chips where GYM-283 put them (GYM-283 dropped the logger side column and the pinned chips)
- [x] GYM-250.2 `skill:qa` scripts/check-workout.py section 12b at phone, tablet and desktop, plus proof screenshots scrolled down (run 3 times at each of 390x844, 820x1180 and 1440x900 on 2026-12-12, 0 failed; `docs/changes/GYM-249-250-finish.md`)

---

## GYM-254 Home hierarchy: one main action, then the tiles, then your workouts, then a small stats glance
**Layer:** 1 (Browse and play)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Asked for by Ryan on 2026-12-09 (flow and design batch, "the app flow should be number one and app design should be number one"): Home reads top to bottom in order of importance: one obvious main action (Start workout, or Resume and Stop workout when one is in progress, per GYM-92), then the muscle group tiles with their pictures (GYM-236), then recent and saved workouts, then a small stats glance. Clear type sizes, spacing on a 4 point grid, orange only on things you can tap, black and white elsewhere. A brand new person (no history) gets a helpful message instead of empty boxes. Tablet and desktop use the width. Every existing Home behavior and link keeps working.
- Order on every size: search box (phone; in the top bar on tablet and computer), the Today card, the muscle group tiles with the banner ad straight after them (GYM-42), Recent workouts, Saved workouts, Favorites, then Last session and the Pro ends card.
- The Today card heading is the biggest line on Home (a new `type.hero` token, 32). Section headings stay at `type.title`; Last session is a step smaller (`type.heading`) because it is the glance.
- Orange only on tappable things: the goal tag becomes white on black (Change stays orange), the card frame, the Today message, the Next bar count and the Next bar frame become white and grey. The Last session Go Pro becomes a plain (secondary) button so Home has one orange main button at the top.
- Saved workouts on Home (new): up to three rows (the AI coach workout first), each with its exercise count and groups, and See all. A row or See all opens the Saved workouts list on Pick exercises, where loading asks first (GYM-125). With nothing saved, one line says how to save one.
- Brand new person (no history): one "Your first workout" card with the three steps in order replaces Recent workouts, Favorites and Last session. Favorites and Saved workouts still show if the person has starred or saved something.
- Wider screens: from 640 wide the Today card puts its buttons beside its words, the tiles take up to five per row and the lists sit in two columns. From 1100 wide (computer) Recent workouts sits beside the tiles and Saved workouts, Favorites and Last session share one row under them.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- `gymbro/scripts/check-home.py` (updated): order of the sections, Recent workouts beside the tiles on a computer, the first workout card, Saved workouts on Home and its links, no orange on the goal tag or the Next bar count, five tiles a row on tablet and computer.
**Function review** (each is checked before release, per GYM-80)
- With nothing picked, picks, a workout in progress and an unfinished workout, the one main action is the first thing under the search box.
- Every Home link still goes where it went before.
- A brand new person sees the first workout card and no empty boxes.
**Acceptance**
- [ ] Home reads: main action, tiles, recent and saved workouts, stats glance. Right?
- [ ] Orange shows only on things that can be tapped.
- [ ] A brand new person sees a helpful card, not empty boxes.
- [ ] Tablet and computer use the width (more tile columns, lists beside the tiles on a computer).
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-254.1 has passed.
**Skill tasks**
- [x] GYM-254.0 skill:expo-app: Built on branch flow-home (change note `docs/changes/GYM-254-home.md`).
- [ ] GYM-254.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-254.2 Function review: go through each function review line and record the result.

---

## GYM-251 Coach and Stats open as a sheet over your workout
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:design`, `skill:qa`
**Storyboard step:** 5 Exercise page, 6 Stats, 10 AI coach
**Build**
- Asked for by Ryan on 2026-12-09: he picked this item from the ranked top 20 of the flow review ("the app flow should be number one and app design should be number one"). Item 6 of docs/reviews/2026-11-30-flow-review.md: "Coach and Stats open as a sheet over the exercise during a workout, with a close button, so the set stays underneath."
- During a workout in progress, "Ask the coach about this exercise" (under Log sets) and "All your stats" (on the Your stats card) open the AI coach or Stats as a sheet over the Exercise page. The address stays on the Exercise page.
- The Exercise page stays mounted under the sheet, so Close returns exactly to it: the scroll position, the open set, the checked sets and a running rest timer (GYM-250) are all kept.
- The sheet has a header with its name ("AI coach" or "Your stats") and a Close button named "Close (name) and go back to your set". Escape and the phone's back button close it too.
- The coach sheet starts its message box with "About (exercise name): " (GYM-133). The Stats sheet starts Show for on the exercise on the page when the workout shown has it.
- GYM-130 holds: while the sheet is open, the bottom bar, rail, side menu, top bar and Resume bar are covered and cannot be used. The sheet uses the frame's one way to cover it (useCoverFrame in src/shell/frame-cover.tsx).
- Phone: the sheet fills the screen over the bottom bar. Tablet and desktop: a side sheet at the right edge (480 wide on tablet, 560 on desktop), the frame behind it dimmed. The coach and Stats use their phone layout inside it.
- A button inside the sheet that goes to another screen (Go Pro, Start workout) closes the sheet first, so it never stays over another screen.
- Outside a workout, both buttons open the AI coach and Stats screens as today. The bottom bar AI coach button and the menu lines are not changed.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- During a workout, open each sheet 10 times from its button and close it by Close and by Escape: the page is the same (address, scroll position, open set, sets done).
- While a sheet is open the frame is covered and cannot be used; after Close it works again.
- Outside a workout, each button opens its screen.
- Free: the coach sheet shows the locked card; its Go Pro closes the sheet and opens Go Pro.
- Edge cases: resize the window between phone and desktop with a sheet open; rotate the phone; finish the workout after closing a sheet.
**Function review** (each is checked before release, per GYM-80)
- Coach and Stats never take the person off their set during a workout, and closing always returns to it.
**Acceptance**
- [ ] During a workout, Coach and Stats open over the Exercise page and Close returns exactly to the set. Correct?
- [ ] Outside a workout they open as before.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-251.1 has passed.
**Skill tasks**
- [ ] GYM-251.1 skill:qa: Follow-up validation against the testing list above (scripts/check-flow-sheets.py covers the browser part).
- [ ] GYM-251.2 Function review: go through each function review line and record the result.

---

## GYM-248 Back goes where you came from, everywhere
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** every screen
**Build**
- Asked for by Ryan on 2026-12-09: picked from the ranked flow and design top 20 ("the app flow should be number one"). Every back arrow returns to the screen the person actually came from, not a fixed screen, and names it. The app tester found that Back from the "How to" page (the Workout screen opened from "How to do it" on the exercise list) landed on step 1 of Pick exercises. Builds on GYM-48 (labelled back buttons) and the trail Back from the joining pass (PR 833).
- The trail: the shell keeps the screens on the way to the one showing, each once. Going forward to a screen moves it to the end, so Back names the screen the person was really on just before (Leaderboard, Profile, Stats, Profile says "Stats"). Going back (the back button, a sheet's Close, an in-screen Back, the browser or phone back) cuts the trail back, so Back never loops between two screens.
- Pick exercises is one screen with three steps. It still goes back to Muscle groups when it is left any other way, but Back from a screen it opened returns to the step it was left on and names that step: "Exercises" from How to do it (GYM-83 keeps that word), "Your workout" after Start workout. Closing Search all exercises or the Menu lands on the same step.
- Fresh load or a link with no history: the screen's own parent, named (Workout: Exercises; Stats, Profile, Developer panel, Go Pro: Home; Progress photos and Workout settings: Profile). Main places (Home, Pick exercises, Leaderboard, Social, AI coach) have no back button.
- Go Pro always goes back Home whichever way the person came in (GYM-113 wins over this ticket).
- Sheets: consent goes back to where it was opened (Profile's Contacts switch or Social); Weight class to the Leaderboard; Search all to the exercise list.
- In-screen backs (Leaderboard "Back to Stats", Stats "Back to the workout", Workout settings Save) count as going back, so the next back button still names the right screen.
**Acceptance**
- [ ] Back from How to do it lands on the exercise list and reads "Exercises", with the button and with the browser back.
- [ ] Back from a workout started on Your workout lands on Your workout and reads "Your workout".
- [ ] Every back button names the screen the person came from and lands there, on phone, tablet and desktop.
- [ ] A fresh load of each address shows a sensible parent, named.
- [ ] Consent opened from Profile goes back to Profile.
- [ ] scripts/check-back.py passes at phone, tablet and desktop.
**Skill tasks**
- [x] GYM-248.1 `skill:expo-app` Trail moves forward and cuts back; Pick exercises remembers the step it was left on; sheets and in-screen backs go back through the trail.
- [x] GYM-248.2 `skill:qa` scripts/check-back.py walks every screen and sheet and asserts each Back target and label.
- [ ] GYM-248.3 `skill:qa` Follow-up validation on a phone build: the Android back button and the iOS back swipe do the same as the back button (built from the same trail; only checked on the web so far).

---

## GYM-249 Saved workout detail screen: Start, Edit and Share
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 Pick exercises (Saved workouts), new screens 4b Saved workout and 4c Edit workout
**Build**
- Asked for by Ryan on 2026-12-09: from the ranked top 20 of the flow review (docs/reviews/2026-11-30-flow-review.md, item 10) he picked the saved workout detail screen for the first flow and design batch. "The app flow should be number one and app design should be number one."
- Tapping a saved workout on Pick exercises opens its detail screen (4b) instead of loading it at once. This changes GYM-125, where the row tap loaded the workout: the load now sits behind Start, with the same rules.
- The detail screen shows the name (or its muscle groups and date when unnamed, GYM-51), the muscle groups, the number of exercises, when it was last done ("Last done 5 Dec" or "Not done yet"), the day it was saved, and every exercise in order with its sets, reps and weights in today's unit ("4 sets of 8 at 155 lb", "3 sets of 8, bodyweight", or each row when the rows differ). The AI coach workout carries its "From your AI coach" tag.
- Start loads it as today's workout exactly as the row tap did (GYM-125, GYM-126): blocked with "Finish or stop your workout first." while a workout is in progress, asks "Replace today's picks?" when exercises are already picked, else opens Your workout on Pick exercises. Start marks the workout as done today.
- Edit opens 4c: rename, move exercises up and down, remove them, and add exercises from the library search. Save keeps the changes and returns to the detail screen; Cancel and the back button drop them and return to it. Exercises already in the workout keep their sets; an added one starts with the standard sets and reps from Workout settings at weight 0. The muscle groups follow the exercises. Save with no exercises left is refused with a message.
- Share sends the workout as text (name, groups, each exercise with sets and reps, no weights, as GYM-25 asks), through the share sheet on a phone, or copied in a browser without one. STAND-IN until the GYM-25 share link and QR code exist.
- Back on 4b goes to the screen the person came from (the trail, GYM-48), Pick exercises when opened straight from its address. Back on 4c goes to 4b.
- Empty and missing state: a workout that is not in the list (removed, an old address, nothing saved) shows "This workout is not in your saved workouts" with a button to the Saved workouts list. The server build shows "Loading your saved workout." until the list has been read.
- Switch off: the stand-in list. Switch on: the server list through saved-store.ts; Edit writes the same row again through the sync engine (saveSavedWorkout keeps the new order as positions and marks dropped exercises deleted).
- Open point: "Last done" is kept on the device only. saved_workouts has no column for it; a server column (or reading it from finished workouts) needs Ryan's go-ahead and a migration.
- Open point: Start marks the day it was started, not finished. When the finish flow (GYM-253) lands it can mark the day on Finish instead.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- scripts/check-saved-detail.py: opening from the list, every line of the detail screen, Back, the unnamed and coach workouts, Edit (rename, reorder, remove, add, Save, Cancel, back, empty save), Share text without weights, Start and last done, the missing and empty states, tap target sizes and no sideways scroll from 320 to 1440 wide.
- scripts/check-saved-search.py: the old load checks now go row, detail screen, Start.
**Function review** (each is checked before release, per GYM-80)
- Every saved workout row opens its detail screen; Start, Edit and Share do what they say; Back always returns to where the person came from.
**Acceptance**
- [x] Tapping a saved workout opens its detail screen with name, muscle groups, exercises with sets and reps or weights, and last done.
- [x] Start loads it as today's workout with the GYM-125 and GYM-126 rules; Edit renames, reorders, removes and adds and returns to the detail screen; Share shares it without weights.
- [x] A missing or removed workout shows the missing state, never a blank page.
- [ ] It holds on phone, tablet and web, switch off and switch on.
**Skill tasks** (kept inside this ticket)
- [x] GYM-249.1 skill:expo-app: detail screen 4b, Edit 4c, routes, store functions (updateSaved, markStarted, setViewing, findSaved).
- [x] GYM-249.2 skill:qa: scripts/check-saved-detail.py at phone, tablet and desktop; check-saved-search.py updated. Run 3 times at each of 390x844, 820x1180 and 1440x900 on 2026-12-12, 0 failed (`docs/changes/GYM-249-250-finish.md`).
- [ ] GYM-249.3 skill:postgres: a last done column on saved_workouts (waits on Ryan).

GYM-285 to GYM-300 (tickets for the New items on the wire diagram, written 2026-12-12) are in docs/tickets/GYM-285-to-300-wire-diagram-new-items.md.

GYM-301 (where about 9,000 exercise models live: hosting research, written 2026-12-12) is in docs/tickets/GYM-301-model-hosting.md.
---

## GYM-278 Leaderboards shows Go Pro, but everyone is Pro for now
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:auth`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Asked for by Ryan on 2026-12-11 (voice, while testing main in Expo Go): on the Leaderboard tab the app shows "Go Pro". "We made everybody a pro, so we got to switch this account to a pro." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Ryan decided on 2026-12-11 that everyone gets Pro for now (docs/decisions.md, GYM-94, issue #662). The Free plan is kept, not deleted: its code, limits and paywall stay for later (issue #936).
- The signed-in account (and every account while the Pro-for-everyone switch is on) reads as Pro, so the Leaderboard shows no Go Pro prompt or locked parts.
- Do it with one switch that makes every account Pro, not by deleting the Free checks or the Go Pro screen, so issue #936 can turn Free back on.
- How it is built (on main, pull request 975, shared with GYM-279): one switch, `PRO_FOR_EVERYONE` in `gymbro/src/plan/everyone-pro.ts`, with `planFor(accountPlan)` returning `pro` while it is on and the account's own plan when it is off. Every screen asks that function, so the Leaderboard and screen 7a open fully with no Go Pro card and no locked card. The Free plan, its locked cards, the ads and the Go Pro screen all stay in the code for issue #936. A test build can still see Free with `?plan=free`.
- Left on main: the server's own entitlement rows still say Free. The Menu plan line and the Go Pro screen told everyone they were on "Pro, monthly" at 10 dollars a month while nobody was paying; GYM-278.3 in this batch changes that wording to "Pro, free for now". Change notes `docs/changes/GYM-278.md` and `docs/changes/GYM-278-menu-wording.md`.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Leaderboard opens with no Go Pro prompt for a new account, an old Free account and a Pro account.
- With the switch off (Free back on), a Free account still sees the Go Pro prompt as before.
- Formatting checked 10 times at phone, tablet and desktop: nothing cut off, nothing overlapping a button, no text bleeding over.
- Check script: `gymbro/scripts/check-leaderboard.py` (screen 7 and screen 7a) at phone 390x844, tablet 820x1180 and desktop 1440x900, 10 times at each size.
- Validation: the GYM-278.1 run of 2026-12-12 had not written its report when this section was filed (see `docs/reviews/validation-2026-12-12.md`), so no acceptance box is ticked here.
**Function review** (each is checked before release, per GYM-80)
- Leaderboard: no Go Pro prompt while everyone is Pro.
- Plan wording (GYM-278.3): the Menu plan line, the Profile plan line and the Go Pro screen read "Pro, free for now" while everyone is Pro, with no price, renewal date or Manage subscription; an account that bought Pro keeps the paid wording.
**Acceptance**
- [ ] Does the Leaderboard open with no Go Pro prompt on your account?
- [ ] Does the Menu plan line read "Pro, free for now" (Ryan, 2026-12-12)?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-278.1 has passed.
**Skill tasks**
- [x] GYM-278.0 skill:expo-app: Built on main in pull request 975 (change note `docs/changes/GYM-278.md`).
- [ ] GYM-278.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-278.2 Function review: go through each function review line and record the result.
- [x] GYM-278.3 skill:expo-app: plan wording while everyone is Pro. What Ryan said (2026-12-12, chat, about the Menu still saying "Pro, monthly" for everyone): "yes Change it to something like 'Pro, free for now'". How it is built: an account that has Pro only because of the switch (PRO_FOR_EVERYONE in gymbro/src/plan/everyone-pro.ts, read through proIsFreeForNow) reads "Pro, free for now" on the Menu plan line, the Profile plan line and the Go Pro screen, with no price, no renewal date, no Switch plan button, no store line and no Manage subscription. An account that bought Pro (its own entitlements row, a stand-in purchase, or ?plan=pro in a test build) keeps the paid wording, and with the switch off the paid wording is back for everyone, so nothing is lost for #936. How it is tested: unit test in src/auth/auth.test.ts (10 runs: no row, Free row, Pro row, switch on and off); scripts/check-shell.py, check-plan.py and check-profile.py at phone, tablet and desktop for the free for now state, the bought Pro state and Free (?plan=free); tsc, eslint, check-sync.py 3 --bundle on a fresh switch-off export, and the release check. Proof in docs/changes/GYM-278-menu-wording/.

---

## GYM-279 Stats shows Go Pro, but everyone is Pro for now
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:auth`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Asked for by Ryan on 2026-12-11 (voice, while testing main in Expo Go): the Stats page also shows "Go Pro". "Same with stats, so we got to make sure he's a pro." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Ryan decided on 2026-12-11 that everyone gets Pro for now (docs/decisions.md, GYM-94, issue #662). The Free plan is kept, not deleted: its code, limits and paywall stay for later (issue #936).
- Every Stats range and card that is locked for Free shows unlocked while the Pro-for-everyone switch is on; no Go Pro prompt.
- Use the same switch as GYM-278; keep the Free limits in the code for issue #936.
- How it is built (on main, pull request 975, shared with GYM-278): the same `PRO_FOR_EVERYONE` switch and `planFor` in `gymbro/src/plan/everyone-pro.ts`. Stats asks that function, so all 11 ranges, the tiles and the chart open with no locked card and no Go Pro words, for a new account, a Free account and a Pro account. A test build can still see the Free Stats limits with `?plan=free`, and the Developer panel's Pro switch still turns Pro off in a test build. Change note `docs/changes/GYM-278.md` (it covers both tickets).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Stats opens with every range unlocked and no Go Pro prompt, for a new, a Free and a Pro account.
- With the switch off, a Free account sees the Free limits and Go Pro as before.
- Formatting checked 10 times at phone, tablet and desktop: nothing cut off, nothing overlapping a button, no text bleeding over.
- Check script: GYM-279 has no script of its own; `gymbro/scripts/check-stats.py` is the script for the Stats screen, at phone, tablet and desktop, 10 times at each size.
- Validation: GYM-279.1 on 2026-12-12 is a FAIL, `docs/validation/GYM-279.1/GYM-279.1.md`. The Stats screen itself did what the ticket asks at the three browser sizes (30 runs of the validator's own check, 0 failures), but `check-stats.py` cannot run to the end on main, because its Free checks open `/stats` with no `?plan=free` and the account now reads as Pro. Real iPhone and Android were not tested, and a build with the switch set to false was not made, so the second testing line is not proven.
**Function review** (each is checked before release, per GYM-80)
- Stats: no Go Pro prompt and no locked range while everyone is Pro.
**Acceptance**
- [x] Does Stats show every range with no Go Pro prompt on your account? (Proven in a browser at phone, tablet and desktop on 2026-12-12, with a stand-in account and the server off; not yet on Ryan's own account.)
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-279.1 has passed.
**Skill tasks**
- [x] GYM-279.0 skill:expo-app: Built on main in pull request 975 (change note `docs/changes/GYM-278.md`).
- [ ] GYM-279.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above. First run 2026-12-12: FAIL, because `check-stats.py` cannot pass on main.
- [ ] GYM-279.2 Function review: go through each function review line and record the result.

---

## GYM-280 Home: plan workouts on coming days in the week calendar, show the last two days, and put Home in a new order
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Asked for by Ryan on 2026-12-11 (voice, while testing main in Expo Go; GitHub issue 970): "For the calendar, we should be able to put future days in, like Saturday and Sunday." "And it should show me the last two days." Home order: "the calendar and then muscle groups. And then after the muscle groups, it should go Friday, December 11th, shoulders, chest. And then favorites and then recents." Builds on the week calendar (GYM-272, issue 846, PR 959). Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Week calendar on Home: tapping a coming day (for example this Saturday or Sunday) lets a workout be planned for that day (pick muscle groups or a saved workout); the day then shows what is planned. A planned day carries an orange ring under its number.
- The calendar also shows the last two days, with what was done on each, as two buttons under the strip ("Yesterday, Chest" and "Thursday, Rest day"). Tapping one shows that day.
- Home order, top to bottom: the week calendar with the last two days, the muscle group tiles, the day's workout (the day and date with its muscle groups, for example "Friday, December 11 and Shoulders, Chest"), then favorites, then recents. GYM-254 works inside that order: the Today card, the banner ad on Free and Not trained lately sit between the day and favorites, and on a computer the Today card sits beside the calendar.
- Files: `gymbro/src/home/week-strip.tsx` (the strip, useWeek, the picked day), `gymbro/src/home/day-workouts.tsx` (the day's card and the plan chips), `gymbro/src/home/calendar.ts` and `gymbro/src/home/swipe.ts` (the date and gesture logic, no React), `gymbro/src/app/(main)/(home)/index.tsx` (the order and bringing the day's card into view).
- Taps and swipes: a tap selects the day it is on; a swipe pages one week only past a clear sideways distance (50 points, and more sideways than up and down), in the direction it was made. The point of a tap is read from whatever shape the event arrives in, because a web touch event carries no pageX of its own; a point that cannot be read never counts as a swipe.
- The day shown before any tap is today. Today moves to the new day on its own when midnight passes, with no reload.
- The picked day says so in the page (aria-selected), on the seven day cells and on the two last-two-days buttons.
- Weights on Home are in the person's own unit everywhere: the day's card, Favorites, Recent workouts and Last session all use the same conversion, so the same lift never reads lb in one place and kg in another.
- On a phone the day's card sits under the nine muscle group tiles, far below the fold, so a tap on a day or on a last-two-days button brings that card into view. The order itself does not change.
- Open point: where a planned workout is kept (on the phone only, or a new server table) needs Ryan's go-ahead before a migration. Until then a plan lives in the session and is gone on a reload.
- Design first: Jane updates the Home mockup at phone, tablet and desktop for Ryan's OK before more is built here.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- `gymbro/scripts/check-calendar.py` unit mode: the date functions, `selectedDay` (today shows before any tap), `msToNextDay` (today moves at midnight), `swipeStep`, `swipeBetween` and `pointOf` (a tap is never a swipe, a point that cannot be read never pages), `canPlan`, `togglePlanned`, `weekOffsetOf`, `lastTwoDays`, `recentDayName`, `fullDay`. Run 10 times in five time zones.
- `gymbro/scripts/check-calendar.py browser <size>`: in a real browser with real touch events, a tap on every day of the strip picks that day and keeps the week; a swipe pages one week each way; a 20 px move and an up and down move page nothing; the same with a mouse; the day shown with no tap is today; exactly one day carries aria-selected; the day's card is on screen after every tap, from the strip and from the last two days; the order calendar, muscle groups, day still holds. Run at phone 390x844, tablet 820x1180 and desktop 1440x900.
- `gymbro/scripts/check-home.py`: the order of the sections at every size, and Home's weights in the person's unit.
- Plan a workout on a coming day, change it, remove it. The last two days show what was done, and show empty days clearly.
- Edge cases: a brand new person with no history, Free and Pro, the arrows at their limits, a week with nothing in it, the turn of a month and a year, a tap on a day of another week, midnight while Home is open.
- Formatting checked 10 times at phone, tablet and desktop: nothing cut off, nothing overlapping a button, no text bleeding over.
- Validation: GYM-280.1 on 2026-12-12 was a FAIL, `docs/validation/GYM-280.1/GYM-280.1.md`. Two high defects (a tap on any day of the strip on a touch screen in a browser paged to next week; on a phone the tapped day's card sits about 1,300 px down, under the muscle group tiles, so nothing visible happened), plans lost on reload, planning a saved workout not built, and only 7 of the 30 browser check runs were done. The touch, the hidden card, which day Home opens on, the midnight change and the missing aria-selected are being fixed on branch `gym-280-calendar-fixes`. All six defects that report lists are fixed on branch `gym-280-calendar-fixes`, merged into this batch; the follow-up run and the 23 owed browser runs are still owed.
**Function review** (each is checked before release, per GYM-80)
- Week calendar: plan a coming day, change it, remove it, see the last two days.
- A tap on a day picks that day and never moves the week, by touch and by mouse, on the web and on a phone.
- A swipe moves one week in the direction it was made, and only past a clear distance.
- Home opens on today, and today moves at midnight with no reload.
- A screen reader can tell which day is picked.
- Every weight on Home is in the person's own unit.
- Home: calendar, muscle groups, the day's workout, favorites, recents, in that order, and the card that changes is on screen.
**Acceptance**
- [ ] Can you plan a workout on Saturday or Sunday from the calendar?
- [x] Does the calendar show the last two days? (Proven in a browser at phone, tablet and desktop on 2026-12-12, with the note that on a phone the day it shows is below the fold.)
- [ ] Is Home in the order calendar, muscle groups, the day's workout, favorites, recents?
- [ ] Does a tap on a day on a phone or tablet screen pick that day, and show you what changed?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-280.1 has passed.
**Skill tasks**
- [x] GYM-280.0 skill:expo-app: Built on main (PR 980): plan muscle groups on coming days, the last two days, the new Home order.
- [x] GYM-280.3 skill:expo-app: The six defects of the validation run fixed on branch gym-280-calendar-fixes (change note `docs/changes/GYM-280-calendar-fixes/`): taps and swipes by touch, the changed card brought into view, today shown first, today moving at midnight, aria-selected, one unit on Home.
- [ ] GYM-280.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-280.2 Function review: go through each function review line and record the result.
- [ ] GYM-280.4 skill:postgres: Plans survive a reload and a restart. Needs Ryan's go-ahead first (where a plan is kept), then a table with row-level security, a migration and the sync queue. Left for Ryan, not built.
- [ ] GYM-280.5 skill:expo-app: Plan a saved workout on a day, not only muscle groups, as Ryan's words ask ("pick muscle groups or a saved workout"). Waits on the storage answer in GYM-280.4, since a planned saved workout has to be kept somewhere. Left for Ryan, not built.
- [ ] GYM-280.6 skill:design: the Home mockup round for Ryan's OK that the build skipped. (was numbered GYM-280.3 in the paperwork branch; renumbered in this batch because the fix branch had already used GYM-280.3 for the fixes.)
---

## GYM-281 Pick exercises: today's plan at the top, with Back to muscle groups right under it
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 4 Pick exercises, 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-11 (voice, while testing main in Expo Go): "When you get to exercise, I think it would be best to have like today chest and back, and then right, back to muscle groups button." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- At the top of the exercise list: today's plan in one line (for example "Today: Chest and Back").
- Right under it: a Back to muscle groups button that returns to the muscle group step.
- Design first in the mockups for Ryan's OK.
- How it is built (on main, pull request 981, on top of GYM-283): `gymbro/src/workout/today-plan.tsx` is the card at the very top of the Exercise page in a workout: the line "Today: " in orange with the groups after it, held to two lines, then a Back to muscle groups button under it that opens Pick exercises on the muscle group step with today's picks kept. `gymbro/src/workout/today-plan-line.ts` builds the words: the groups in Home tile order, no repeats, and the groups of today's exercises when none were picked. Pick exercises itself has had the same line and button since GYM-06.
- Left on main: no mockup round or record of Ryan's OK; the ticket title and storyboard step say Pick exercises while the build (going by Ryan's words "when you get to exercise") put the card on the Exercise page. Change note `docs/changes/GYM-281.md`.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Today's plan line matches the muscle groups picked, and updates when they change.
- Back to muscle groups returns to the muscle group step with the picks kept.
- Formatting checked 10 times at phone, tablet and desktop: nothing cut off, nothing overlapping a button, no text bleeding over.
- Check scripts: `gymbro/scripts/check-today-plan.py` (the unit test of the line, 10 runs) and `gymbro/scripts/check-exercise-order.py` at phone, tablet and desktop, 10 times at each size (it checks the line, then the button, then sets and reps, and that the button opens the muscle group step).
- Validation: GYM-281.1 on 2026-12-12 is a PASS on web, `docs/validation/GYM-281.1/GYM-281.1.md`. 10 of 10 runs of both scripts at each of the three sizes, 0 failures, plus 30 round trips through the button by hand. Two low findings: at 320 px wide with all nine groups picked the end of the line is cut off, and the two screens word the same thing differently ("Back to muscle groups" against "Back to Muscle groups"). A real iPhone and a real Android were not tested, so the second acceptance box is left open.
**Function review** (each is checked before release, per GYM-80)
- Pick exercises and the Exercise page: today's plan line at the top, Back to muscle groups under it.
**Acceptance**
- [x] Does the exercise list start with today's muscle groups and a Back to muscle groups button? (Proven in a browser at phone, tablet and desktop on 2026-12-12.)
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-281.1 has passed.
**Skill tasks**
- [x] GYM-281.0 skill:expo-app: Built on main in pull request 981 (change note `docs/changes/GYM-281.md`).
- [ ] GYM-281.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above. Web half passed on 2026-12-12; a real iPhone and a real Android are still to do.
- [ ] GYM-281.2 Function review: go through each function review line and record the result.

---

## GYM-282 Workout: a suggested weight beside the suggested reps
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Exercise page (Workout), Sets and reps
**Build**
- Asked for by Ryan on 2026-12-11 (voice, testing the Workout screen on incline dumbbell press): "Can we put like a suggested weight and a suggested reps. We have reps of 10, but let's do weight." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Every set row on the Workout screen shows a "Suggested" line with a weight beside the reps, adjusted by the goal and the style in Workout settings.
- The reps of each set come from the standard the style writes (GYM-183): a pyramid gives 10, 8, 6, 4, 2 and 5x5 gives five fives, so each set has its own reps and never the first set's reps on every set. A row past the style's sets (a set added today) takes the style's last set.
- The weight is worked out from the person's own last time for that exercise: their estimated one-rep max (Epley, as Stats uses), the weight that comes to for that set's reps, then the goal's effort share (`effort` in `gymbro/src/workout-settings/options.ts`: one-rep max 1, strength 0.95, muscle size 0.9, HIIT 0.8, endurance 0.7). It is rounded to the plates of the person's unit, 5 lb or 2.5 kg. So each set of a pyramid gets its own weight, and changing the goal alone changes every weight.
- With no last time for that exercise the weight is the words "No weight yet": never a made-up number, and never a long dash (house rule).
- Last time at bodyweight stays "Bodyweight": there is no weight to work from.
- The suggestion never follows the row's own numbers or "Use what I did last time": the row says what the set is set to, the suggestion says what the goal and style ask for, and the line under the row says last time once ("Same as last time" while the row is still on last time's numbers). Changing a set's weight leaves the suggestion as it was.
- Files: `gymbro/src/workout/suggested.ts` (the rules), `sets-card.tsx` (the line), `workout-screen.tsx` (passes it), `workout-settings/options.ts` (the goal's effort).
- Open point: the very first suggested weight for an exercise with no history at all. Today it is words, not a number. See `docs/changes/GYM-282.1.md`.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- `gymbro/src/workout/suggested.test.ts` through `scripts/check-stats-server.py`: each case 10 times. Every style's reps per set, a pyramid's own weight per set, every goal changing the weight and never the reps, the Epley weight and the plate rounding in lb and kg, no last time, bodyweight, a set added today, and the line under the row.
- `gymbro/scripts/check-suggested-weight.py`: with history, with no history, a bodyweight exercise, changing the style (pyramid) and the goal (endurance, one-rep max) through the gear and Workout settings and asserting the suggestion changes, changing a set's weight, no long dash, nothing cut off and no sideways scroll, at 320, 390, 820, 1024 and 1440 px wide.
- Edge cases: an exercise never done, a cleared history, a half set, 1 to 10 sets, kg, a typed weight of 1,234.5, a weight at the 9,999 lb top.
- Check scripts: `gymbro/scripts/check-suggested-weight.py` at phone, tablet and desktop, 10 times at each size, and the unit tests `gymbro/src/workout/suggested.test.ts` through `gymbro/scripts/check-stats-server.py`. Gap found on 2026-12-12: no check switches to kg, and none tries the goal or the style.
- Validation: GYM-282.1 on 2026-12-12 was a FAIL, `docs/validation/GYM-282.1/GYM-282.1.md`. 30 of 30 script runs passed (650 checks each) and the layout holds, but with a last time on record no goal and no style changes the suggested weight or reps, which is one line of the testing list above, and neither the change note nor the ticket said it was left out. Three low problems: the suggestion repeats the numbers already on the row, at 320 px a bodyweight exercise wraps the reps under the weight, and the dash is an en dash. The goal and style line is being looked at on branch `gym-282-goal-style-fixes`. The four problems that report lists are fixed on branch `gym-282-goal-style-fixes`, merged into this batch; the follow-up validation run is owed.
**Function review** (each is checked before release, per GYM-80)
- Every set shows a suggested weight beside its suggested reps; changing the goal or the style in Workout settings changes what is suggested; an exercise with no history shows words, never a number.
**Acceptance**
- [x] Does each set show a suggested weight next to the reps?
- [x] Changing the goal or the style updates the suggestion.
- [x] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-282.1 has passed.
**Skill tasks**
- [x] GYM-282.0 skill:expo-app: Built on main in pull request 978 (change note `docs/changes/GYM-282.md`).
- [x] GYM-282.1 `skill:qa` Follow-up validation, run separately with fresh context, against the testing list above. First run failed; the four problems its report listed are fixed on `gym-282-goal-style-fixes` and need a second validation run.
- [ ] GYM-282.2 Function review: go through each function review line and record the result.
- [ ] GYM-282.3 Ryan's answer: a starting weight for an exercise never done. The goal and style adjustment is built (branch gym-282-goal-style-fixes, in this batch), so only the starting weight is still open; today it reads "No weight yet".

---

## GYM-283 Exercise page in a workout: sets and reps first, weight and reps side by side, and a new section order
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Exercise page
**Build**
- Asked for by Ryan on 2026-12-11 (voice, while testing main in Expo Go): "I'd like the weight and reps to be side by side on the phone. I think there's enough room. And the sets versus the weight and reps, they should be somehow different colors so they can be separated out." Opening an exercise in a workout: "can you make it so it goes right to sets and reps? Because that's the most important thing. That should be on top." Order: "sets and reps and then picked for today and then the 3D model. And then how to, why it works, your stats." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Section order on the Exercise page opened from a workout, top to bottom: sets and reps, Picked for today, the 3D model, How to, Why it works, Your stats.
- Opening an exercise lands on sets and reps at the top, not the buttons.
- On a phone, weight and reps sit side by side on one row.
- Sets are set apart from weight and reps by colour (within the black, orange and white look), so the set number reads separately from the numbers you enter.
- Design first: Jane updates the Exercise page mockup at phone, tablet and desktop for Ryan's OK before it is built.
- How it is built (on main, pull request 977): `gymbro/src/workout/workout-screen.tsx` puts the sections in Ryan's order under the exercise name and moves the jump buttons below Your stats; on tablet and desktop the page uses two columns that read left then right. `gymbro/src/workout/sets-card.tsx` puts the weight box and the reps box side by side on one row at every size, each with its minus and plus buttons under it, and colours the set count, the set names and the set numbers orange while the weight and the reps stay white.
- Left on main: no mockup round or record of Ryan's OK, because he asked to build straight away; the two column reading order on tablet and desktop has not had his yes. Change note `docs/changes/GYM-283.md`.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- The page opens with sets and reps in view.
- Sections appear in the new order on every size.
- Weight and reps fit side by side at 320 and 390 px wide with no clipping.
- Sets and the weight and reps entries are clearly different colours, with enough contrast.
- Formatting checked 10 times at phone, tablet and desktop: nothing cut off, nothing overlapping a button, no text bleeding over.
- Check script: `gymbro/scripts/check-exercise-order.py` at 320x700, phone 390x844, tablet 820x1180 and desktop 1440x900, 10 times at each size.
- Validation: GYM-283.1 on 2026-12-12 is a PASS on web, `docs/validation/GYM-283.1/GYM-283.1.md`. 10 of 10 runs at each of the brief's sizes and 40 of 40 at the script's own four sizes, 0 failures, with measurements of the section tops, the side by side boxes and the orange and white contrast. Two low problems, both on the set form this ticket rebuilt: an old error line stays after a correct number is entered, and a minus number gets the wrong message. Both are being fixed on branch `gym-283-small-fixes`. Three points for Ryan: sets and reps starts about 40 percent down a phone screen because the GYM-281 card and the Previous and Next buttons sit above it, a "Ready when you are" card sits between sets and reps and Picked for today, and on tablet and desktop the 3D model is beside sets and reps, so it reads higher than Picked for today. A real iPhone and a real Android were not tested, so that half of GYM-283.1 is still open.
**Function review** (each is checked before release, per GYM-80)
- Exercise page from a workout: sets and reps, Picked for today, 3D model, How to, Why it works, Your stats.
**Acceptance**
- [x] Does the exercise open straight to sets and reps? (Proven in a browser at phone, tablet and desktop on 2026-12-12; see the point for Ryan about how far down the card starts on a phone.)
- [x] Are weight and reps side by side on your phone? (Proven at 320 and 390 px wide on 2026-12-12.)
- [x] Are sets a different colour from weight and reps? (Orange against white, measured on 2026-12-12.)
- [x] Is the order sets and reps, Picked for today, 3D model, How to, Why it works, Your stats? (Measured on a phone on 2026-12-12; on tablet and desktop the six sections are split over two columns, which needs Ryan's yes.)
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-283.1 has passed.
**Skill tasks**
- [x] GYM-283.0 skill:expo-app: Built on main in pull request 977 (change note `docs/changes/GYM-283.md`).
- [ ] GYM-283.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above. Web half passed on 2026-12-12; a real iPhone and a real Android are still to do.
- [ ] GYM-283.2 Function review: go through each function review line and record the result.

---

## GYM-252 Menu: the same menu on phone, tablet and computer
**Layer:** 1 (Browse and play)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 13 Menu, the tablet rail and the computer side menu
**Build**
- Asked for by Ryan on 2026-12-09: "the app flow should be number one and app design should be number one." He picked this item from the ranked flow and design list (docs/reviews/2026-11-30-flow-review.md, finding 5 and the coder's notes): the three-bar Menu (phone), the tablet Menu and the computer side menu offer the same places in the same order. Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Order, from GYM-188, GYM-190 and GYM-02: identity header, Go Pro (or the plan line), Exercises, Profile, Workout settings, Saved workouts, AI coach, Friends, Stats, Settings, Privacy, Developer panel (developers only), Sign out. The computer side menu used to leave out the AI coach line because AI coach is also a main button; it now lists every line, as GYM-02 says ("the computer side menu lists the same lines in the same order"). The five main buttons stay in the bottom bar (phone), the rail (tablet) and under Go Pro in the side menu (computer).
- Stats: on the computer it is a side menu line; on tablet it is in the Menu opened from the rail's menu button. GYM-95 fixes the rail as the five main buttons, the menu button and the profile button, so Stats is not added to the rail itself.
- Settings and Privacy: GYM-95 decided both live in Profile. Settings now opens Profile at its Settings card (`/profile?part=settings`), and Privacy at its privacy part ("What friends can see"), instead of Settings opening the top of Profile.
- One lit row: exactly one control is lit for the screen showing. On the computer a screen in one of the five main places lights its main button and no menu line (Social used to light Social and Friends); other screens light their own line. In the phone and tablet Menu the line for the screen under the Menu is lit; Home and Leaderboard have no menu line, so none is.
- Every line is at least 44 px tall at all three sizes.
- One list in src/shell/routes.ts is drawn by all three, and one rule (activeNavKey in the same file) picks the lit row.
- Open point: Help and Safety have no menu line in any ticket (the flow review's doctor note asks for one). None is added; Ryan decides whether to have one and where it goes.
- Open point: on the computer the AI coach and Friends lines repeat the AI coach and Social main buttons just above them. GYM-02 asks for the same lines at all sizes, so they stay. Ryan decides whether to drop them from all three menus instead.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- scripts/check-menu.py opens the menu at phone (390x844), tablet (820x1180) and computer (1440x900), reads the lines in the order drawn, taps every line and records where it lands, and compares the three: same lines, same words, same order, same places.
- The same script checks the lit row on 12 screens (by aria-current and by the highlight colour), the 44 px heights of every line, main button, Close button and identity header, that Stats shows Stats, and that Settings and Privacy open at their own parts of Profile.
- scripts/check-shell.py at the three sizes, with the AI coach line now expected in the side menu.
- Edge cases: the Menu open over a screen with no menu line (Home, Leaderboard), a developer account and a plain account (Developer panel), Free and Pro (the plan line reads Go Pro or the plan), and a direct address such as /profile?part=settings.
- Formatting checked 10 times at phone, tablet and desktop: no line cut off, no line under 44 px, the Menu does not cover the Close button.
**Function review** (each is checked before release, per GYM-80)
- menuLines: one list, every line, in the decided order, with no size left out.
- activeNavKey(screen, part, lines, withMainButtons): returns one main place or one line key, never both, and nothing on a screen with no line.
- partOf(path): reads the part out of a path, and nothing when there is none.
- MenuLines: draws the list at both places and lights only the row activeNavKey names.
- Shell: keeps the screen and the part under the open Menu, so the Menu lights the right line.
- ProfileScreen: /profile?part=settings scrolls to the Settings card, ?part=privacy to the privacy part.
**Acceptance**
- [ ] The phone Menu, the tablet Menu and the computer side menu list the same lines in the same order and each line goes to the same place.
- [ ] Stats is reachable on phone, tablet and computer; Settings and Privacy open their own parts of Profile.
- [ ] Exactly one row is lit for the screen showing; every line is at least 44 px tall.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-252.3 has passed.
**Skill tasks**
- [x] GYM-252.1 `skill:expo-app` One menu list and one lit-row rule for all three sizes; Settings opens the Settings part of Profile.
- [x] GYM-252.2 `skill:qa` scripts/check-menu.py comparing the three menus; proof pictures at three sizes with the menu open.
- [ ] GYM-252.3 `skill:qa` Follow-up validation, run separately with fresh context: open the menu 10 times at each size and confirm the order, places and lit row.
- [ ] GYM-252.4 Function review: go through each function review line above and record the result.

---

## GYM-253 Workout finish, summary, then Save or Share, as one smooth path
**Layer:** 2 (Train and track)
**Skills:** `skill:expo-app`, `skill:qa`
**Storyboard step:** 5 Workout to 6 Stats to 7 Leaderboard
**Build**
- Asked for by Ryan on 2026-12-09: out of the ranked top 20 of flow and design items he picked this one to build first, saying "the app flow should be number one and app design should be number one".
- Builds on what GYM-48, GYM-72, GYM-73, GYM-76, GYM-145, GYM-146 and GYM-192 already built: every Finish (the floating Finish workout, the strip's Finish, Finish: see your stats, and Finish workout on the empty card) lands on Stats for the workout just done, with "Workout finished. Undo", the finish-up card (note, Share to friends' activity, Back to the workout, Save as a workout) and the floating Done on Pro, and the short summary on Free. This ticket fills the gaps; it does not rebuild those.
- Finish and unlogged sets: Ryan's GYM-72 says there is no "are you sure" step on Finish, because Undo and Back to the workout already cover a wrong tap. So no confirm was added; instead the Undo bar names what was left out: "Workout finished. 3 sets not checked off were left out." Where you left off still shows below.
- The summary opened from Finish: the tiles (weight moved, workouts, sets done, time training), the exercises table, and a new Records card listing each exercise whose heaviest checked set beats every earlier workout ("New best: Barbell Bench Press, 900 lb x 8, best before 165 lb x 6"), or "No new records this time". Stand-in: worked out on the device (src/stats/finish.ts); a server build should read set_records (GYM-226).
- Save as a workout: an optional "Name it (optional)" box above the button, filled with the Your workout name. Blank keeps the muscle groups and date name (GYM-192). After saving: "Saved as <name>" and an "Open Saved workouts" link to the Saved workouts list on Pick exercises, whose row opens the saved workout detail screen (GYM-249).
- Share this workout: React Native's own Share through the helper the saved workout detail screen already has (src/pick/saved/share.ts, GYM-249), so no package is added and every Share in the app says the same thing. The share sheet on a phone and in a browser that has one, else the text is copied. The text has the workout name, exercises and set counts, never weights. GYM-25's share link and QR code replace it later.
- Back from the summary goes Home, and never reopens the workout just finished: Finish dismisses the Workout screen and opens the summary on top of Home (openAfterFinish in src/shell/navigate.ts), so the top bar's Back says Home, and the browser's Back and the phone's Back go Home too. Back to the workout and Undo still reopen it on purpose (GYM-52, GYM-76).
- Finishing with nothing logged (no set checked off): a plain "Nothing logged yet" card in place of the summary, Free and Pro: "No sets were checked off, so this workout does not count toward your stats or the Leaderboard." with Back to the workout and Close without saving. Close takes it off today's finished list and goes Home. No floating Done, no tiles, no records, no Save.
- Done is kept as Ryan decided: it opens the Leaderboard (GYM-73, GYM-145 "Do not change it to Home during the build"), and the Leaderboard's own Finish goes Home (GYM-78). The workout is cleared at Finish, so the Resume bar is already gone on the summary, the Leaderboard and Home.
- The "Saved as" and share lines are white, not orange: orange is kept for things that can be tapped.
- Open point: everyone reads as Pro for now (GYM-278), so Records and Share are on the summary every signed-in person sees. GYM-145 and GYM-146 fix what the Free summary holds, so Records and Share were left off it; the name box for Save is on both. Ryan decides whether Free keeps them when #936 turns Free back on.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, in src/stats/finish.test.ts through scripts/check-stats-server.py: recordsIn (heavier, same weight more reps, same weight fewer reps, a first time, an unchecked set, a bodyweight set, only earlier workouts count, one record per exercise), unloggedSets, nothingLogged, undoBarText.
- Every screen path tested 10 times in a real browser, scripts/check-finish.py: Finish on the strip and the floating Finish, the Undo bar wording, the tiles, the exercises table, the Records card, the note, the floating Done, Share, Save with a name, Open Saved workouts and the saved row opening the detail screen, the top bar's Back, the browser's Back, Done to the Leaderboard, a workout with nothing logged, Close without saving, Back to the workout, and the Free summary.
- Edge cases: nothing checked off, every set checked off, a blank name, a 60 character name, a bodyweight exercise, a first-ever workout (no record), no clipboard and no share sheet, Free and Pro.
- Formatting checked 10 times at phone (390), tablet (820) and desktop (1440): nothing cut off, no sideways scroll, every control at least 44 px, every control named, no long dashes and no section sign.
**Function review** (each is checked before release, per GYM-80)
- recordsIn: the exercises whose heaviest checked set beats every earlier workout, and what it beat.
- unloggedSets, nothingLogged, undoBarText: the count on the Undo bar and its words.
- saveAsWorkout(workout, units, typedName): the typed name wins, blank keeps the Your workout name, else the groups and date.
- discardFinished: the empty workout leaves today's finished list and nothing is counted.
- finishedText, shareFinished: name, exercises and set counts, never weights.
- openAfterFinish: the summary opens on top of Home, so all three Backs go Home.
**Acceptance**
- [ ] Every Finish lands on the summary, and the Undo bar names the unchecked sets left out.
- [ ] The summary shows time, exercises, sets, weight moved, records and the note.
- [ ] Save as a workout with a name lists it under that name in Saved workouts, and its row opens the GYM-249 detail screen; blank uses the groups and date.
- [ ] Share opens the share sheet or copies the text, and says which.
- [ ] Back from the summary goes Home (top bar, browser, phone) and never reopens the finished workout.
- [ ] Finishing with nothing logged shows "Nothing logged yet" with a way back, and nothing is counted.
- [ ] Done opens the Leaderboard, as GYM-73 and GYM-145 decided.
- [ ] No Resume bar after Finish, on the summary, the Leaderboard or Home.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-253.3 has passed.
**Skill tasks**
- [x] GYM-253.1 `skill:expo-app`: the Undo bar count, the Records card, the name box on Save, the Open Saved workouts link, Share this workout, Back to Home, and Nothing logged yet.
- [x] GYM-253.2 `skill:qa`: src/stats/finish.test.ts and scripts/check-finish.py at phone, tablet and desktop.
- [ ] GYM-253.3 `skill:qa`: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-253.4 Function review: go through each function review line and record the result.

---

## GYM-255 Readability and tap targets on every screen
**Layer:** 1 (Flow and design)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** all screens (1 to 13, and 3a, 4a, 4b, 4c, 7a, 8a, 9a, 2a)
**Build**
- Asked for by Ryan on 2026-12-09: "the app flow should be number one and app design should be number one." He picked this item from the ranked top 20 of the flow and design review (docs/reviews/2026-11-30-flow-review.md).
- Every screen is audited at phone size, and the same checks run at tablet and desktop: text contrast against the colour behind it meets WCAG AA (4.5 to 1 for body text, 3 to 1 for large text and icons); every tappable control is at least 44 by 44 px (hitSlop is enough for a small icon on a phone); body text is at least 15 px and short labels at least 12 px; every icon-only button has an accessibility label and a role.
- Fixes go in the theme first (src/constants/theme.ts: the `textSize` floor, `type.small` at 15 px, `type.label` at 13 px, the new `type.fieldLabel` and `type.tag`, and `hitSlopFor`), then in each component that set its own smaller size or box.
- `gymbro/scripts/check-a11y.py` opens every screen of a test export in a real browser and reports text contrast, icon contrast, tap size, missing names or roles and text size. It reads src/shell/routes.ts and fails when a screen there is not in its own list, so a screen added later cannot slip out of the audit. It exits 1 on any failure.
- Kept as Ryan decided: the bright orange #FF7A1A (he chose it over a deeper, higher contrast one). Lettering on that orange stays black and bold (`colors.onAccent`), which gives 8 to 1; white on the same orange is 2.6 to 1 and fails AA.
- Open point: CLAUDE.md says all lettering is white. Lettering on orange is the one exception and needs Ryan's yes, with the two numbers above.
- Not in this ticket: the Home layout (GYM-254, GYM-280) and the Exercise page layout (GYM-250, GYM-283). Only token level and font size fixes reach them.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- scripts/check-a11y.py at phone, tablet and desktop over every screen in src/shell/routes.ts, plus the states that only open on a tap (a day of the week calendar, a workout idea, the Edit page of a saved workout, Workout with no last time): a before report and an after report.
- Edge cases: the 320 wide phone (no sideways scroll), the 360 wide phone (the bottom bar labels still fit on one line), an empty field (its placeholder is measured too), a disabled control (left out, as WCAG allows), text over the animation or a picture (listed as skipped, never passed silently).
- The check scripts of the touched screens: check-home, check-pick, check-profile, check-workout-settings, check-coach, check-stats, check-shell, check-leaderboard, check-saved-detail, check-suggested-weight, check-sync.
- Formatting checked at phone 390x844, tablet 820x1180 and desktop 1440x900, with screenshots in docs/changes/GYM-255-a11y/.
**Function review** (each is checked before release, per GYM-80)
- `textSize`, `type.small`, `type.label`, `type.fieldLabel`, `type.tag`, `hitSlopFor` in src/constants/theme.ts: every screen reads its sizes from them, and nothing sets a smaller size of its own.
- `check-a11y.py` `missing_screens`: adding a screen to routes.ts without adding it to the audit fails the check.
- `check-a11y.py` `behind`, `icon_ratio`: the colour behind a run of text and an icon's own colour are read from the page, and text over a picture is skipped rather than passed.
**Acceptance**
- [ ] `python3 scripts/check-a11y.py phone tablet desktop` on a test export reports 0 contrast, 0 tap size, 0 name or role and 0 text size failures, or every remaining one is named in the change note with the ticket that owns it.
- [ ] No screen gains sideways scroll from 320 to 1440 wide, and the bottom bar labels still fit on one line at 360 wide.
- [ ] tsc, eslint and the check scripts of the touched screens pass.
- [ ] Nothing in this ticket ships to production until GYM-255.4 has passed.
**Skill tasks** (kept inside this ticket)
- [x] GYM-255.1 `skill:design`: theme tokens for the readability floor and for text on orange.
- [x] GYM-255.2 `skill:expo-app`: per component fixes for small text, small tap areas and missing names.
- [x] GYM-255.3 `skill:qa`: scripts/check-a11y.py with a before and an after report, and screenshots at phone, tablet and desktop.
- [ ] GYM-255.4 `skill:qa`: follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-255.5 Function review: go through each function review line and record the result.
