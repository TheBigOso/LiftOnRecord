# GYM-310: Coaches taken out of Social

**Ticket:** GYM-310 (issue 1031, now backlog) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-310-remove-coaches`
**Date:** 2026-12-21

## What changed
The Coaches card marked "Coming soon" is gone from Social. The Leaderboard card, Friends' activity and Find friends are unchanged. Social itself is still hidden by the slim switch (GYM-314), so the app looks the same to anyone using it today.

## Why
Ryan, by voice, 2026-12-21: "So the coach should be just taken out of the project right now. And backlogged." This was read as Coaches (real people to hire), not the AI coach. The AI coach is not touched.

## Screenshots
Social, opened with the test-only `?slim=off`.

| Phone (390 px): before | After | What changed |
|---|---|---|
| ![](media/GYM-310-remove/before-phone.png) | ![](media/GYM-310-remove/after-phone.png) | ![](media/GYM-310-remove/diff-phone.png) |

## How it was tested
One run each at phone size, against one test build:
- `check-nav.py`: 140 checks, 0 failures. Its GYM-310 part now checks that Social has no Coaches card and never says Coaches. Run against the old build, it fails on exactly those two checks, as it should.
- `check-social.py`: 169 checks, 0 failures.
- `check-slim.py`: 755 checks, 0 failures.
- Type check passes; lint passes on the changed screen.

## Files touched
- `gymbro/src/social/social-screen.tsx`: the card and its styles removed.
- `gymbro/src/slim/slim-loop.ts`: one comment that named the card.
- `gymbro/scripts/check-nav.py`: the Coaches part now checks that it is gone.
- `docs/decisions.md`, `frontend-tickets.md`: the decision, and GYM-310 marked as backlog.

## Not done / follow-ups
- Owed before the merge: tablet and desktop sizes, the 10 runs, independent validation and Steve's check.
- The wire diagram still shows Coaches (Coming soon) on the Social board. It is generated, so it changes at its next rebuild.

## How to undo
Revert this pull request. The card comes back as it was.
