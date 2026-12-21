# GYM-65.5: The same eleven-stop slider on the Exercise page stats and the Leaderboard

**Ticket:** GYM-65 · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-61-exercise-stats-slider` (same pull request as GYM-61.3)
**Date:** 2026-12-11

## What changed
The Stats page, the Exercise page's Your stats and the Leaderboard now draw one and the same slider component (`gymbro/src/stats/range-slider.tsx`) with the eleven stops 1d, 7d, 30d, 90d, 180d, 275d, 1y, 2y, 3y, 4y and 5y. The Exercise page and the Leaderboard open on 90 days, the Stats page on 1 day, as before.

- The Leaderboard keeps its test ids (range-slider, range-label, range-1d to range-5y) and its spoken value ("90 days"), so check-leaderboard.py keeps working. Its pointer drag on the web, which keeps following after letting go outside the track, moved into the shared slider, so the Stats page and the Exercise page get it too.
- The Leaderboard card already says "Time range", so the slider's own small heading is hidden there.

Screenshots (including the Leaderboard), recording and tests: see [GYM-61.3.md](GYM-61.3.md).

## How to undo
Revert the pull request.
