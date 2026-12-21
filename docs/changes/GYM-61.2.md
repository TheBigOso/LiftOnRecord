# GYM-61.2: Bar chart with today's bar highlighted, labels that fit each range, and the not-enough-history state

**Ticket:** GYM-61 · **Skill lane:** `skill:charts` · **Branch / PR:** `claude/gym-61-exercise-stats-slider` (same pull request as GYM-61.3)
**Date:** 2026-12-11

## What changed
The shared bar chart (`gymbro/src/stats/bar-chart.tsx`) can mark today's bar orange and draw the other bars grey, show a note above the bars, and say something other than "Nothing logged in this range." when it is empty. On the Exercise page the labels fit each range: Set 1, Set 2 on 1 day; Today and Dec 10 on 7 and 30 days; This week and the start day of each week on 90 and 180 days; Nov or Nov '25 on 275 days and 1 year; Q4 or Q3 '25 on 2 and 3 years; 2025 and 2026 on 4 and 5 years. A new exercise shows today's sets with "Do this exercise again to see your progress".

The Stats page passes none of the new options and looks the same as before.

Screenshots, recording and tests: see [GYM-61.3.md](GYM-61.3.md).

## How to undo
Revert the pull request.
