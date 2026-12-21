# GYM-40.5: "Watch it done": one large player and a list of more videos, playing in the app

**Ticket:** GYM-40 · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-56-1-watch-it-done`, built together with GYM-56.1 in [pull request #957](https://github.com/TheBigOso/gym/pull/957)
**Date:** 2026-12-11

## What changed
"Watch it done" on the Exercise page shows one large video card with a "More videos" list under it. A tap on any card plays that video in the large place with YouTube's embedded player (web: inside the page; phones: in the in-app browser sheet until a web view package is approved). Videos are linked, never downloaded or re-hosted. Only exact matches and clearly labelled variations are shown (a "Variation" tag on the card); "unsure" research rows are left out.

## Proof, tests and files
Everything is in [GYM-56.1.md](GYM-56.1.md). GYM-56 is the newer decision where the two tickets differ (thumbnails, two channels).

## Not done
- Phones play in the in-app browser sheet, not inside the page itself (needs react-native-webview, a new package waiting for Ryan's approval).
- The "Add a YouTube link" admin list (GYM-40.6), the server table (GYM-40.1) and the weekly removed-video check (GYM-40.7) are separate tickets.

## How to undo
Revert the pull request.
