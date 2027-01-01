# Lift On Record: project report

A workout logging app built around our own library of custom 3D exercise animations, each performed by the light-gray **Studio clay** athlete with the working muscles highlighted. Pick exercises, watch them from any angle, log your sets, and see your history and stats.

> **Status (January 1, 2027):** the app is built and in daily use on Ryan's own Android phone, through test builds. It is not in the app stores and has no public users yet.

## Where it stands

| Part | Status |
|---|---|
| Exercise library | 12,034 exercises with a 3D model in the app |
| Home, muscle groups, picking exercises, logging sets, Finish, Stats, history, saved workouts, Profile, Workout settings | Built and on |
| Export and import of workout history, sauna and cold plunge, cardio logged by time, workout timer | Built, in Pixel build 1.7, not on `main` yet |
| Saving | On the phone only |
| Real accounts, online saving, app stores | Waiting: Ryan wants the app itself right first (#889, #879, #878) |
| Social, Leaderboard, AI coach, Pro and ads, progress photos | Hidden and in the backlog since December 21, 2026. Everything is free |

What has been decided since is in [`decisions-summary.md`](decisions-summary.md), which wins over anything below.

**Everything below is the original plan from November 29, 2026**, kept as a record. Names, counts, fonts, steps and features in it may be out of date.

---

## Contents
- [What we're building](#what-were-building)
- [The exercise library (built)](#the-exercise-library-built)
- [How the app flows](#how-the-app-flows)
- [Features](#features)
- [Look and feel](#look-and-feel)
- [Technology](#technology)
- [Build plan](#build-plan)
- [How the work is done](#how-the-work-is-done)
- [What's in this repo](#whats-in-this-repo)
- [Getting started](#getting-started)
- [Open questions](#open-questions)

---

## What we're building

**The problem:** workout apps either log sets well or show exercises well, rarely both. Their exercise demos are filmed from fixed angles, and none of them show which muscles are working on a 3D body.

**Our edge:**
- **The library.** 2,871+ original 3D animations. Competitors claim 400 to 1,600 exercises (their own figures).
- **Muscles you can see.** The Studio clay figure highlights the muscles that fire on every exercise.
- **Everywhere, even offline.** One app for the web, iPhone, Android and tablets, with downloads for gyms that have no signal.
- **Friends and competition** without paying extra, private by default.
- **A library that keeps getting more accurate.** Users flag mistakes, AI researches them daily, and fixes ship without an app update.

Full competitor research is in [`research/`](research/).

## The exercise library (built)
- **2,871+ original 3D animations** (November 2026), worked through using the 1,600+ GymVisual exercise list as a to-do list; every animation is our own.
- **Studio clay athlete:** realistic body and muscle definition, no shirt so the muscles show, working muscles highlighted per body group. Male for now; a male/female switch comes later.
- Separate exercises whenever the movement differs.
- **Daily review** ("Gym app daily review") checks the models for correct naming, correct movement and correct muscles firing, with fix prompts ready to paste.
- **Faster batches:** 20 parallel helpers end to end, including packaging and video rendering; videos render on Ryan's PC; CI split into parallel jobs.
- Lessons, the 20+ helper playbook, rollback tag, status file and new-chat starter prompt live in `skills.md` and `memory.md`.

## How the app flows

Storyboard: https://claude.ai/artifact/Twsrp2JE8y8xZVzdYgzkHC · Clickable mockups of every screen: https://claude.ai/artifact/Ch5f4PkAY4xZsDX1di8zpT

1. **Sign in:** email and password, magic link, and OAuth sign-in with Apple, Facebook and Google. Two-factor authentication is optional for users and required for admin accounts.
2. **Workout settings (not asked at sign-in):** in Profile and the ☰ menu. "What are you looking for?" Strength, Endurance, HIIT, One-rep max, Muscle size; then a style: push-pull-legs, upper/lower, full body, bro split, pyramid 10-8-6-4-2, reverse pyramid, 5x5, straight sets, drop sets, supersets. A **This week's focus** switch at the top of the Workout tab changes the goal week to week. Goal and style decide what comes next and the reps per set.
3. **Home**, one endless scroll: ☰ menu and search bar, the seven muscle group tiles (★ favorites first), ★ favorite exercises, recent workouts, and a last-session stats card. Everything is tappable.
4. **Muscle group list:** every exercise in the group, each with a small looping animated preview.
5. **Exercise page** (opens the exercise you picked): the Studio clay animation with muscle highlights; sets and reps from the routine; quick weight and reps entry, prefilled with what you lifted last time. Below that: the forum (open comments), the suggestion box, and your stats for that exercise.
6. **Next exercise:** the routine picks it and the app flows straight into the player.
7. **Stats:** for each exercise, Week · Month · Quarter · Year views (top weight, sessions, change, chart), plus this session against the last one and where you left off.

**On every screen:** a ☰ menu (Profile, Workout settings, Saved workouts, AI coach, Friends & challenges, Settings, Privacy) and a bottom tab bar: **Home · Social · Workout (with This week's focus at the top) · Exercises** (Exercises goes back to the muscle group you're working on).

## Features

### Browse and play
- Seven everyday muscle groups: **Chest, Back, Shoulders, Arms, Legs, Glutes, Core**. Scientific muscle names appear only in the player's highlights.
- Search at the top of Home finds muscle groups first, then exercises, and understands nicknames (pecs, lats, abs).
- Exercises stream from our server, so the app stays small (under 50 MB). Fixes reach users without an app update.
- **Offline:** download a muscle group, your favorites or your next workout before the gym; logging works offline and syncs later.

### Train and track
- Routines drive the workout: push-pull alternation, pyramid and reverse pyramid rep targets.
- Quick weight and reps entry with +/− steppers; the app remembers previous weights and prefills them.
- Stats per exercise by week, month, quarter and year, plus this session against the last.
- An overall weight score (total weight moved) and strength ÷ body weight for 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time, the same ranges as the leaderboard.
- **Favorites:** star exercises and muscle groups; they go to the top everywhere.
- **Profile:** a profile name with a #tag number, like TheBigOso#7777 (names can repeat, the name and number together are unique, and users can pick their number), which is what others see, first and last name kept private, login email, optional phone, custom profile picture, height, body weight tracked over time with a trend chart, and a private progress photo timeline with side-by-side compare.

### Quality loop
- **Open comments** on every exercise, visible to all users. Nothing is hidden automatically: reports notify the app team, who can reply with an "App team" badge.
- **Suggestion box** on every exercise ("Something wrong with this exercise?"), private to the app team. Users pick what's wrong (name, movement, muscles, glitch), describe it and can mark the moment in the animation. The team replies; users see the reply and whether it was fixed.
- **Daily AI feedback report:** every morning AI groups new suggestions by exercise, researches each one, gives a verdict, a recommended fix, a paste-ready prompt and a drafted reply.

### Social and AI
- **AI coach:** talk or type; suggests today's exercises, sets and reps from your own history and routine; "Apply to workout" fills the player. Only suggests library exercises, and tells anyone mentioning pain to stop and see a professional.
- **Friends:** add by name, email, invite link, QR code, Facebook friends who use the app, or phone contacts (hashed on the phone, never uploaded). **Sharing is off by default**; each person picks exactly what friends see, through short, plain consent screens.
- **Competitions:** friend leaderboards (volume, streaks, most improved, personal records), leaderboard columns for **total weight moved** (weight × reps × sets) and **strength ÷ body weight**, an opt-in **world ranking** (per exercise and overall, with weight-class and age filters, showing only profile name#tag), and challenges. Every board offers 30 days to all time and opens on the last 90 days. Everything is opt-in. No cheating: any lift more than 20 lb over the user's previous best is held from leaderboards until reviewed (a video can clear it faster).
- **Share workouts, routines and rep schemes** by link or QR code; others save an editable copy. Your weights stay private unless you include them.
- **Form videos:** add a YouTube link or a 60-second video of yourself on any exercise.

### Exercise guide and stretching
- Every exercise has numbered steps tied to the animation (tap a step to jump there), common mistakes, a safety cue, and **Why it works**: a plain-words summary backed by real, checked kinesiology, sports science and physical therapy research, with links. If no good study exists, it says so.
- **Stretching (done later, before cardio):** a Stretching tile with every stretch by body area, hold timers with left and right sides, warm-up and cool-down routines, and suggested stretches for the muscles you just trained.

### Cardio (built last)
- Timed runs (quarter mile, mile, 5K), treadmill, StairMaster, stationary and outdoor bikes, rowing machine and elliptical, from a Cardio tile on Home.
- Easy logging (timer or manual: distance, time, pace, level, incline), optional GPS for outdoor runs and rides, best times and distance totals for every time range, and cardio leaderboards with pace-based cheat checks.

### Future
- **360° walkaround to new exercise:** a user films a new exercise from all sides; AI checks it isn't a duplicate and drafts a Studio clay animation for the app team to review. Nothing joins the library automatically.

### Ideas waiting for approval
Twelve ideas from the competitor research (tap a muscle on the 3D body, rotate and slow the model, recovery heat map, equipment profiles, rest timer, set types, personal-record alerts, plate calculator, import from Strong and Hevy, kudos, "most consistent" leaderboard, entering your maxes for the coach). See [`research/idea-tickets.md`](research/idea-tickets.md).

## Look and feel
- **Black, orange and white.** Black is the main background, all lettering is white, and bright orange sits behind the lettering on buttons, selected options, tabs and badges.
- Space Grotesk headings, Inter body text.
- Responsive: phone (one column, bottom tab bar), tablet (two panes, such as the list beside the player), desktop (wider layout, optional sidebar).
- Accessible: real buttons and labels, 44 px touch targets, clear focus states.

## Technology
| Area | Choice |
|---|---|
| App | React Native with Expo (Expo Router), one codebase exported to the web |
| Platforms | Chrome and Edge on Windows and Mac; iPhone (iOS 16+); Android (8.0+); iPad and Android tablets |
| Backend | Postgres on Supabase: Auth, Storage, edge functions, cron; row-level security on every table |
| Content | Animations in Supabase Storage behind a CDN, two sizes (preview and player), versioned catalog |
| AI | Claude API, called only from server-side edge functions; per-user daily limits |
| 3D | Studio clay GLB models with muscle-highlight materials |
| Testing | Unit tests, Maestro on phones, Playwright on Chrome and Edge, visual diffs |
| CI/CD | GitHub Actions and EAS builds |

## Build plan
Work goes in layers, most important first. Each layer ships before the next starts. Full details are in [`frontend-tickets.md`](frontend-tickets.md): 38 tickets, 191 tasks.

| Layer | Goal | Tickets |
|---|---|---|
| 0 · Foundation | **Start here, in order:** update Claude plugins (GYM-30) → GitHub issues (GYM-00) → update tickets (GYM-31) → Workout settings design and all three screen sizes (GYM-38) → approve the flow and mockups (GYM-32). Then: skills and the named team (GYM-24), Steve (GYM-29), daily team meetup (GYM-37), database (GYM-01), every device (GYM-22), validation and daily walkthrough (GYM-28), research (GYM-23) | 12 |
| 1 · Browse and play | Show off the library: menus and tab bar, server content and offline, Home, group lists, Exercise page, exercise guide and the science (GYM-35), search | 7 |
| 2 · Train and track | A reason to come back: sign-in (OAuth, two-factor; no workout questions), build of Workout settings and weekly focus (GYM-38), profile (name#tag), logging, next exercise, stats (30 days to all time), favorites | 7 |
| 3 · Quality loop | Keep the library correct: suggestion box, daily AI report, comments | 3 |
| 4 · Social and AI | Growth: progress photos, friends, competitions and world ranking, AI coach, sharing, form videos, then stretching (GYM-36) and cardio (GYM-34) last | 8 |
| 5 · Future | 360° walkaround to new exercise | 1 |

## How the work is done
- **Design before build.** Screens change in the mockups first; building starts only after Ryan signs off (GYM-32).
- **Small, specific tasks, one skill lane per run.** Every task has one `skill:` label (postgres, expo-app, auth, devops, 3d-player, gym-domain, offline-sync, device, charts, ai, qa, research). A build run loads only that lane's skills, finishes its tasks, then moves on. The routing table is in [`CLAUDE.md`](CLAUDE.md), and the researched skill picks are in [`docs/skills-shortlist.md`](docs/skills-shortlist.md).
- **Proof of every change.** Screenshots on phone, tablet and desktop; before, after and a highlighted diff; a short recording for anything that moves; and a change document in `docs/changes/`.
- **Independent validation.** A separate run that didn't write the code physically checks every button, link, video, selection and document the change touches before anyone else sees it.
- **A named team.** One specialist per lane, each doing only their job: Project Manager / Steve, Note Taker / Nancy, Designer / Jane, Database / Dave, App Screens / Amy, Sign-in and Security / Sam, Builds and Releases / Mike, 3D Animation / Tom, Exercise Expert / Kate, Offline and Sync / Ben, Phone Features / Lisa, Charts and Stats / Emma, AI Coach / Max, Tester / Jill, Validator / Rachel, Researcher / Rob. Each has three levels: **L1** (Haiku) for simple tasks, **L2** (Sonnet, high effort) for most building, and **L3** (Fable) for design, groundwork and making sure every ticket is right, working with Steve so no one sits idle. Their files are in `.claude/agents/`.
- **Daily meetup.** Every morning the specialists meet, review research that goes deeper each day (other apps, the web, forums), sketch storyboard ideas, and send Ryan a short summary of ideas to approve.
- **Steve, the project manager.** Steve checks every change against what Ryan has asked for ([`docs/decisions.md`](docs/decisions.md)). If something hasn't been decided, he asks Ryan with a one-tap GitHub question (push notification), logs the answer and tells the builder.
- **Review order:** builder → validation (`validated`) → Steve (`steve-approved`) → Ryan approves → merge. Only Ryan merges.
- **Daily walkthrough.** Every morning the whole app is checked on web, iPhone and Android: every screen, button, link and video, the AI coach, comments, the suggestion box, every selection, search, offline and sign-in. Failures become `bug` issues.
- **Big batch jobs** (exercise animations) use 20 parallel helpers end to end; videos render on Ryan's PC.
- **Dispatch.** Every ticket has a ready-to-paste prompt in [`dispatch-prompts.md`](dispatch-prompts.md), so work can be started from a phone.

## What's in this repo
| Path | What it is |
|---|---|
| `docs/project-report.md` | This report |
| `CLAUDE.md` | Rules and context every build run reads first |
| `docs/decisions.md` | Everything Ryan has said he wants, dated (Steve's source of truth) |
| `docs/skills-shortlist.md` | Researched Claude skills for each lane: UI, Postgres, exercise science, project management, validation, research |
| `frontend-tickets.md` | The 38 tickets and 191 skill-tagged tasks, in layers |
| `create-issues.sh` | Creates every ticket and task as GitHub issues with labels and milestones |
| `dispatch-prompts.md` | Ready-to-paste Dispatch prompts, one per ticket, plus quick prompts |
| `research/` | Competitor matrix, ideas, what users hate, idea tickets and their import script |
| `.claude/agents/steve.md` | Steve, the project manager |
| `.github/` | Issue templates (gym ticket, Steve asks) and the pull request template |
| `docs/changes/`, `docs/validation/` | Templates for change documents and validation reports |
| `skills.md`, `memory.md` | Lessons from building the animation library |

## Getting started
1. **Update Claude and every Claude plugin** (GYM-30).
2. **Create the GitHub issues** (GYM-00). From this folder, with the GitHub CLI signed in:
   ```bash
   gh auth status
   bash create-issues.sh
   ```
3. **Update the tickets** (GYM-31): cross-check them against `docs/decisions.md` and sync GitHub.
4. **Workout settings design and all three screen sizes** (GYM-38 design tasks): already done in the mockups; capture the before/after screenshots.
5. **Review and approve the flow and mockups** (GYM-32) at phone, tablet and desktop sizes, using the storyboard and mockups links above.
6. Then building starts with GYM-24 (skills), GYM-29 (Steve) and GYM-01 (database).

## Open questions
- App name. (The player screen is now called the Exercise page.)
- Pricing and free-tier limits (must be honest: plain limits, a reminder before any trial charge, one-tap cancel).
- Which of the 12 research ideas to approve.
- Whether to support phones older than iOS 16 / Android 8 (would need lighter animations).
- Optional sign-in with GitHub, ChatGPT or Claude so user data doesn't have to be stored (parked).
