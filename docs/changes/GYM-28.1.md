# GYM-28.1: proof pictures taken automatically for every app change

**Ticket:** GYM-28 (Independent validation and a daily full-app walkthrough), sub-task GYM-28.1 (issue #167) · **Skill lane:** `skill:qa`
**Date:** 2026-12-11

## What changed
A new GitHub check, "App proof", takes the screenshots for a pull request by itself. A change lists the screens to show in `docs/changes/media/<id>/shots.json`; the check builds the app's web test build for the pull request and for main, photographs each screen at phone (390 px), tablet (1024 px) and desktop (1440 px), marks what changed in orange, turns any recording into an MP4, runs any listed check scripts, and commits the pictures back into `docs/changes/media/<id>/` on the same branch.

## Why
Ryan asked for a screenshot or video with every change before he approves it (2026-12-11), and CLAUDE.md asks for before, after and a highlighted diff at three sizes. The build sandbox has no browser, so the pictures are taken on GitHub's machines, which do.

## Screenshots
The check's own first run photographs Home and Pick exercises on this branch; the pictures land in `docs/changes/media/GYM-28.1/` and are linked from the pull request.

## How it was tested
- The workflow runs on this pull request itself (it adds a `shots.json`).
- `node --check gymbro/scripts/proof/shots.mjs` passes.

## Code diff in plain words
- `.github/workflows/app-proof.yml`: the check (build after and before, pictures, marked changes, videos, checks, commit back).
- `gymbro/scripts/proof/shots.mjs`: opens each listed screen at the three sizes, runs the listed taps and typing, and saves the picture (and a video when asked).

## Files touched
- `.github/workflows/app-proof.yml` (new)
- `gymbro/scripts/proof/shots.mjs` (new)
- `docs/changes/GYM-28.1.md`, `docs/changes/media/GYM-28.1/shots.json` (new)

## Not done / follow-ups
- Phone recordings with Maestro (GYM-28.5) are separate.

## How to undo
Revert the pull request; nothing else depends on it.
