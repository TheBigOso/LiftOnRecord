# gymbro compared with the openGym repo

**Ticket:** #848 (Research: compare gymbro with openGym repo)
**Date:** 2026-12-11
**Scope:** the openGym GitHub repo (github.com/DuarteSantos8/openGym, AGPL-3.0, shallow clone of the last 50 commits). The openGym website is a separate ticket.
**How:** 20 helpers in parallel. 10 analysts read openGym's code (architecture, data model, logging flow, exercise library, history and stats, routines and ideas, UX flow, running cost, offline and sync, import and export). 10 researchers read its README, docs, roadmap, changelog, licence, cost model, competitor context, discovery and outside reviews. Every idea was checked against the gymbro repo and the 793 GitHub issues.
**Judged against Ryan's goal (2026-12-11):** keep the app as cheap as possible, basically free. Number one: browse exercises and workouts for ideas when tired of the routine, and track what he has done over time.

## The short version

openGym is a free, local-first tracker that costs its maintainer close to nothing to run. It proves a good tracker is three things: browse with animations, log with last time's numbers filled in, and see history and records. Social and AI came months later and stayed optional.

gymbro already beats it on the thing that matters most: Ryan owns 2,871 3D Studio clay animations with highlighted muscles. openGym rents 180 px flat clips from Gym visual that nobody else may reuse.

gymbro's biggest gaps for the core goal:
1. No rule-based "give me ideas" (shuffle, not trained lately, variations of this). Today the only idea engine is the paid AI coach.
2. No list of past workouts to look at, edit or backfill, no year calendar, and no export or import.
3. Running cost: the plan has Supabase Pro, Fly.io, the Claude coach, RevenueCat and AdMob, roughly 30 to 45 dollars a month before AI. openGym runs the same core for about 0 dollars.
4. Three of five tabs (Social, Leaderboard, AI coach) and the Pro locks serve things outside the core goal. GYM-121 locks Last session behind Pro.

## What openGym does that gymbro lacks (ranked by value for the core goal, then cost)

Status: **new** = no GYM ticket; **partly** = a ticket covers some of it; **covered** = already planned.

### A. Ideas when bored of the routine
| # | Idea | openGym source | gymbro status | Value | Cost |
|---|---|---|---|---|---|
| 1 | **Give me a workout / Shuffle**: pick muscle groups (and 20/40/60 minutes); the app fills the session from the library with simple rules (favour exercises not done in 30+ days, one variant per movement, a fixed count per group, GYM-180 numbers). Swap any exercise; Shuffle rerolls. openGym ranks done-before first; gymbro should flip that. | frontend/src/lib/session-builder.js, components/SessionBuilder.jsx | new (GYM-86 and GYM-83 are picking by hand) | High | Free (on the phone) |
| 2 | **Not trained lately** card on Home and Stats: groups ranked by days since last trained, tap opens that group's exercises. | views/Stats.jsx, lib/muscles.js, lib/recovery-hint.js | partly (GYM-143 is favorites only; IDEA-03 related) | High | Free |
| 3 | **Variations of this** for all 2,871 exercises: same target muscle and same equipment first, then other equipment, then the next difficulty level. gymbro's difficulty field is filled on every exercise but unused. | lib/similar-exercises.js, lib/exercise-substitutes.js | partly (GYM-45, GYM-62 cover 4 demo exercises) | High | Free |
| 4 | **Fresh ideas** row and a **Never tried** filter in every muscle group list. Neither app has it. | (gap in both) | new | High | Free |
| 5 | **Workout ideas list**: 15 to 20 ready workouts in our own words (push-pull-legs, upper/lower, full body, 5x5, dumbbells only, hotel), one static JSON file with group, equipment and minutes filters; tap one to load it into Pick exercises. | routines/, docs/ROUTINES_LIBRARY.md | partly (GYM-38, GYM-180 set numbers only) | High | Free (static file) |
| 6 | **Equipment**: split the 681 exercises (24 percent) sitting in "Other" into real types (bands, kettlebell, landmine, Smith, suspension), allow several picks, optional "my gym" kit list. | lib/equipment.js, lib/exercises.js | partly (GYM-06.2, GYM-51.2; IDEA-04) | Medium | Free to Low |
| 7 | **Search** that forgives typos and knows gym shorthand (db, bb, rdl, ohp), and ranks staple lifts first. | lib/exercises.js (synonyms, search score) | partly (GYM-13.1 nicknames) | Medium | Free |

### B. Tracking what he has done
| # | Idea | openGym source | gymbro status | Value | Cost |
|---|---|---|---|---|---|
| 8 | **Past workouts list**: open, edit, change the date, log a forgotten day; type a workout as text ("Bench 60x8, 60x8, 62.5x6"). Records recalculate after an edit. | views/History.jsx, lib/session-edit.js, lib/backfill.js, lib/typed-workout.js | new (only undo of the last finish) | High | Free to Low |
| 9 | **Year calendar heatmap** (tap a day to open it) and a **per-exercise history** (last 10 sessions plus a curve). | components/Heatmap.jsx, lib/exercise-history.js | new / partly (GYM-61, GYM-84) | High | Free |
| 10 | **Export and import**: CSV of every set (with exercise id so it imports back) plus body weight; JSON backup; import from Strong, Hevy, FitNotes and any loose CSV, skipping days already logged, with a "check and choose" screen that maps names to the library and remembers each pick. | frontend/src/lib/import-csv.js, import-apps.js, import-choices.js, export-csv.js, docs/DATA_IMPORTS.md | partly (IDEA-09, needs approval, Strong and Hevy only) | High | Free (on the phone) |
| 11 | **Set data**: a warm-up flag left out of weight moved, records and the 20 lb cheat hold; four record kinds (heaviest, most reps at a weight, best estimated 1RM, biggest set); a superset group column so the Supersets style is saved; raise the 10-set cap to 20; a seconds column for planks and holds. | types/model.ts, lib/set-records.js, lib/onerm.js | partly (GYM-10.1, GYM-61.1, GYM-89) | High | Free |
| 12 | **Faster logging**: tick and +/- right on the set row (1 tap per unchanged set instead of 2); each set opens at last time's numbers for that set with a "Last time" line; keep the screen awake during a workout. | views/Workout.jsx, lib/session-start.js, lib/wakelock.js | partly (GYM-90, GYM-138, GYM-89); keep awake new | High | Free |
| 13 | **Trustworthy numbers**: accept a decimal comma on iPhone keypads, a Done key, ask before saving a weigh-in or set more than 15 percent off the last, stats tests across time zones and midnight, workout length across long breaks. | CHANGELOG fixes (#242, #926, #1021, #497) | new | High | Free |

### C. Cost and rollback (these change existing decisions, so they are Ryan's call)
| # | Idea | openGym source | gymbro status | Value | Cost |
|---|---|---|---|---|---|
| 14 | **Local-only mode by default**: no account, no server, logs on the phone (gymbro's SQLite store and outbox already exist; today the server-off build keeps nothing between sessions). Sign-in and sync become an optional upgrade, and guest data carries over. | lib/mobile.js, views/MobileOnboarding.jsx | new | High | saves server cost |
| 15 | **Modules switch**: Social, Leaderboard, AI coach and Pro off by default, hidden not deleted. Tab bar becomes Home, Exercises, Workout, Stats. | lib/modules.js, docs/MODULES.md | new (reopens GYM-67) | High | Low |
| 16 | **Free history**: remove the Pro lock on Last session (GYM-121), park the daily ad and Pro (GYM-74, GYM-42, GYM-94), end Finish on the summary instead of the Leaderboard (GYM-145). | README "Support", sheets.jsx finish flow | conflicts with GYM-121, 74, 42, 94, 145 | High | saves money |
| 17 | **Cheap hosting**: stay on Supabase free and skip Fly.io and Supabase Pro for now (GYM-214); put the 4.3 GB of GLB models on Cloudflare R2 (no download fees); browse on small stills and looping clips, load the 3D model only on the Exercise page; finish GYM-54.1 to shrink models. | catalogue/media, cloudflare/, docs/APP_STORES.md | partly (GYM-54, GYM-18.2) | High | saves about 30 to 40 dollars a month |
| 18 | **AI optional**: coach off by default, or bring-your-own-key, or Ryan asks his own Claude about his logs through a small read-only MCP server. | docs/AI_COACH.md, mcp/ | partly (GYM-19, GYM-50) | Medium | removes AI spend |
| 19 | **Lighter process**: pause the daily walkthrough and meetup (GYM-28, GYM-37) and the EAS build on every pull request (GYM-22.4) until there are users; build locally. | CLAUDE.md, CONTRIBUTING.md | conflicts with GYM-28, 37, 22.4 | Medium | saves money |

### Skip for now (low value for the core goal or high cost)
Watch apps, Apple Health and Health Connect, webhooks, Strava and Garmin export, multi-week programmes and progression rules, deload cycles, plate calculator, rest timer (removed in GYM-85), Repeat today (removed in GYM-81), 23 languages, themes, passkeys, photo EXIF stripping (worth doing later as a privacy fix).

## What gymbro does better
- Ryan's own 2,871 3D Studio clay animations with mesh-level muscle highlights. openGym's 5,632 clips are 180 px, licensed from Gym visual and locked to openGym.
- A difficulty field on every exercise and nicknames in the data.
- Normalized Postgres with row-level security and a per-row sync outbox (simpler and stronger than openGym's whole-document merge).
- Ticking the first set starts the workout; Finish can be undone; the 3D player is on the same screen.
- Strength divided by body weight and the 11-range time slider.
- Exercise guide with checked research, comments and the suggestion box.

## Licence rules (not legal advice)
- **Don't** copy openGym code, catalogue JSON, translations or anything in `catalogue/media/` (Gym visual licence, openGym only, no AI use). AGPL would force gymbro open.
- **Do** take ideas, flows and screen concepts; they are not ownable.
- openGym's 21 routine files are CC-BY-4.0: usable with credit, but writing our own is simpler.
- free-exercise-db (yuhonas) is public domain and useful for cross-checking names and muscles (already in GYM-24.13).
- Keep a THIRD_PARTY_NOTICES file from day one.

## Limits of this review
- openGym's GitHub issues could not be read (HTTP 403 for this session). Feature demand was taken from CHANGELOG entries, which cite issue numbers.
- Little outside discussion exists: no Reddit or Hacker News threads could be opened; 3 user reviews on AlternativeTo plus blog write-ups.
- Supabase, Cloudflare and Fly prices are from general knowledge, not checked today.
- Nothing from openGym was run, installed or copied.

## Proposed next step
File tickets for ideas 1 to 19 with the `needs-approval` label once Ryan approves. Ideas 14 to 19 change existing tickets, so each would be written as a decision for Ryan rather than a build ticket.
