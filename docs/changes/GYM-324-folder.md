# GYM-324 follow-up: the app folder and the last on-screen "gymbro"

**Ticket:** GYM-324 (issue 1050) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/project-thread-9cjma7`
**Date:** 2026-12-21

## What changed
The app's folder is now `liftonrecord/` instead of `gymbro/`, and the lines in the app that still said gymbro say Lift On Record.

## Why
Ryan, 2026-12-21: "ok can we change the name from gymbro to liftonrecord", then "Yeah, go ahead and do that." to the plan.

## Files touched
- `gymbro/` moved to `liftonrecord/` with git, so each file keeps its history.
- GitHub workflows, check scripts, release and storage scripts, README, CLAUDE.md and tickets: the new path. The App proof workflow accepts either folder name for the "before" build.
- On-screen wording: contacts, Facebook and Google consent, Find friends, invites, shared workouts, the progress photo note, the microphone notice and the two-factor labels.
- `src/auth/rules.ts`: "liftonrecord" is a reserved profile name; "gymbro" stays reserved.
- `supabase/config.toml`: project id, sign-in link and email sender. The file only; the live project was not touched.

- 2026-12-22, after pull requests 1057 and 1058: main merged in. The short CLAUDE.md from main is kept, with the new folder path in it, in `docs/guide/product.md` and in the wire diagram build script.

## Left as gymbro on purpose
- Storage names on phones (`gymbro-save.db`, `gymbro.save.`, `gymbro.sync.`): renaming them would hide saved workouts.
- Server packages, the `gymbro_service` database login, `gymbro-dev`, and subscription product names.
- The EAS slug: the project has to be renamed in the Expo dashboard first.
- Old change notes, reviews, dated decisions, applied migrations, archives and the mockup sources.

## How it was tested (once, 2026-12-21)
- Type check: passed. Web test build: exported.
- `check-auth-server`, `check-social-server`, `check-stats-server`, `check-profile-server`: 0 failures.
- `check-sign-in-switch`: 4 failures, and the same 4 appear on the code before this change.
- The contacts consent screen and Find friends looked at in a browser at 390 x 844.
- `check-social.py` (169 checks) and `check-sign-in.py` (200 checks), once at phone size in the App proof workflow on 2026-12-21: 0 failures.

## Not done / follow-ups
- Owed before the merge: tablet and desktop sizes, the 10 runs, independent validation and Steve's check.
- The server's own wording still says gymbro (the Pro ending notice and the AI coach's instructions).
- The database's reserved name list does not have "liftonrecord" yet; that needs a migration.
- Open pull requests that add files under `gymbro/` may need those files moved.

## How to undo
Revert the pull request. No live service or stored data was changed.
