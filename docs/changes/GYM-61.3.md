# GYM-61.3: Exercise page Your stats shows your real stats for that exercise, with the shared slider

Also covers GYM-61.2 (chart: today's bar highlighted, labels that fit each range, not enough history) and GYM-65.5 (the same eleven-stop slider on the Exercise page and the Leaderboard). See also docs/changes/GYM-61.2.md and docs/changes/GYM-65.5.md.

**Ticket:** GYM-61 (Live stats for the current exercise, with the time slider) and GYM-65 · **Skill lanes:** `skill:expo-app`, `skill:charts` · **Branch / PR:** `claude/gym-61-exercise-stats-slider`, built on `claude/gym-84-2-stats-shared-chart` (GYM-84.2)
**Date:** 2026-12-11

## What changed
- Your stats on the Exercise page now shows the person's own stats for the exercise on screen: every finished workout and the history (the same list the Stats page uses), plus the sets checked off in the workout in progress. Switching exercise switches the stats; checking off a set updates everything at once.
- The range chips are replaced by the shared time slider, the same one as the Stats page: eleven stops, 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 3 years, 4 years and 5 years. Slide it or tap a stop. It opens on 90 days and keeps its stop while the app is open, also when switching exercise.
- A line at the top says where today stands, for example "Today you are 10 lb above where this range started." It compares today's top set with the top set of the first part of the range (on 1 day, today's first set).
- Three numbers for the range: Best set, Est. one-rep max (Epley, the same formula as the Stats page) and Sessions.
- The chart shows the top set in each part of the range: each set on 1 day, days on 7 and 30 days, weeks on 90 and 180 days, months on 275 days and 1 year, quarters on 2 and 3 years, years on 4 and 5 years. Today's bar is orange, the others grey; the reps line stays on top (GYM-84).
- Not enough history: an exercise never done before shows today's sets and says "Do this exercise again to see your progress" instead of an empty chart.
- The Leaderboard's time range now uses the same shared slider component (GYM-65.5). It keeps its own test ids, still opens on 90 days, and its drag still follows the pointer after letting go outside the track (that drag code moved into the shared slider, so the Stats page gets it too).

## Why
GYM-61 (Ryan, 2026-12-01): "make sure the stats are live and working correctly. When I do a current workout, they show the progress of where I am compared to the rest of the weeks I have been doing it." GYM-65 (Ryan, 2026-12-02): the time range is the same eleven-stop slider on the Stats page, the Exercise page and the Leaderboard.

## Screenshots
Barbell Bench Press with a workout in progress (two sets checked off: 155 lb x 8 and 165 lb x 6; the stand-in history has 4 sets of 8 at 70 kg yesterday), opening on 90 days:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-61.3/after-exercise-stats-90d-phone.png) | ![](media/GYM-61.3/after-exercise-stats-90d-tablet.png) | ![](media/GYM-61.3/after-exercise-stats-90d-desktop.png) |
| Before | ![](media/GYM-61.3/before-exercise-stats-90d-phone.png) | ![](media/GYM-61.3/before-exercise-stats-90d-tablet.png) | ![](media/GYM-61.3/before-exercise-stats-90d-desktop.png) |
| Changed | ![](media/GYM-61.3/changed-exercise-stats-90d-phone.png) | ![](media/GYM-61.3/changed-exercise-stats-90d-tablet.png) | ![](media/GYM-61.3/changed-exercise-stats-90d-desktop.png) |

7 days (one bar per day, today orange):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-61.3/after-exercise-stats-7d-phone.png) | ![](media/GYM-61.3/after-exercise-stats-7d-tablet.png) | ![](media/GYM-61.3/after-exercise-stats-7d-desktop.png) |

1 day (one bar per set checked off today):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-61.3/after-exercise-stats-1d-phone.png) | ![](media/GYM-61.3/after-exercise-stats-1d-tablet.png) | ![](media/GYM-61.3/after-exercise-stats-1d-desktop.png) |

No history yet (Dumbbell Lateral Raise, two sets checked off):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-61.3/after-exercise-stats-new-phone.png) | ![](media/GYM-61.3/after-exercise-stats-new-tablet.png) | ![](media/GYM-61.3/after-exercise-stats-new-desktop.png) |

Leaderboard with the shared slider, 1 year picked:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-61.3/after-leaderboard-range-phone.png) | ![](media/GYM-61.3/after-leaderboard-range-tablet.png) | ![](media/GYM-61.3/after-leaderboard-range-desktop.png) |
| Before | ![](media/GYM-61.3/before-leaderboard-range-phone.png) | ![](media/GYM-61.3/before-leaderboard-range-tablet.png) | ![](media/GYM-61.3/before-leaderboard-range-desktop.png) |
| Changed | ![](media/GYM-61.3/changed-leaderboard-range-phone.png) | ![](media/GYM-61.3/changed-leaderboard-range-tablet.png) | ![](media/GYM-61.3/changed-leaderboard-range-desktop.png) |

The pictures are taken by the App proof check on GitHub and committed to this branch.

## Recording
[media/GYM-61.3/after-exercise-stats-slider-phone.mp4](media/GYM-61.3/after-exercise-stats-slider-phone.mp4): dragging the slider back and forth and tapping a stop; the numbers, the comparison line and the chart redraw for each range.

## How it was tested
- [x] Looked at the App proof pictures: 90 days opens with "Today you are 10.7 lb above where this range started." and one orange "This week" bar; 7 days shows a grey bar for yesterday (154.3 lb, 8 reps) and an orange bar for today (165 lb, 6 reps); 1 day shows Set 1 and Set 2; Dumbbell Lateral Raise shows today's sets with "Do this exercise again to see your progress"; the Leaderboard shows the same slider on Last 1 year.
- [x] App proof checks.txt: check-stats-server 421 checks, 0 failed; check-workout.py phone: 200 checks, no fails; check-leaderboard.py phone: 187 checks, no fails.
- [x] `python3 scripts/check-stats-server.py 10`: {"checks": 421, "unit_tests_passed": 370, "runs": 10, "failed": 0}. Includes 13 tests in src/workout/your-stats.test.ts, each run 10 times: sessions from the workout list plus the workout in progress, part size for all eleven stops, labels (Today, Dec 10, This week, Nov, Nov '25, Q4, Q3 '25, 2025), bars per part with pounds and reps from the same set, today's bar marked, update on check-off, best set, one-rep max and sessions, the comparison line (above, below, level, kg, bodyweight reps, only session, nothing checked yet), not enough history.
- [x] `npx tsc --noEmit`: no errors. `npx eslint` on every touched file: clean.
- [x] `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds.
- [x] scripts/check-workout.py: new checks that Your stats opens on 90 days, has eleven stops and that a tap moves the slider (run on GitHub by the App proof check; no browser in this sandbox).
- [ ] iPhone, Android and tablet: left to the validation run (GYM-61.6, GYM-65.6).

## Validation
Waiting for a separate validation run: docs/validation/GYM-61.3.md.

## Code diff in plain words
A pure file (src/workout/your-stats.ts) turns the workout list and the checked rows into the sessions of one exercise, then into the bars, numbers and comparison line for a range. Your stats reads the finished workouts and the history itself and draws the shared slider and chart. The chart learned to colour today's bar, show a note and use other empty words. The slider learned other test ids, a value text, an optional heading and the Leaderboard's pointer drag; the Leaderboard's own slider became a thin wrapper around it.

## Files touched
- `gymbro/src/workout/your-stats.ts`: the sessions, parts, bars, numbers, comparison line and not enough history (replaces the GYM-84.2 helpers).
- `gymbro/src/workout/your-stats.test.ts`: 13 unit tests.
- `gymbro/src/workout/sections.tsx`: YourStats uses the shared slider, the real per-exercise stats, the comparison line and the three numbers; takes the exercise id.
- `gymbro/src/workout/workout-screen.tsx`: passes the exercise id to Your stats instead of last time.
- `gymbro/src/stats/bar-chart.tsx`: optional today highlight per bar, a note line and the empty words.
- `gymbro/src/stats/range-slider.tsx`: test ids, value text and heading as options; the web drag follows the window (from the Leaderboard).
- `gymbro/src/leaderboard/time-range.tsx`: now the shared slider with the Leaderboard's ids.
- `gymbro/scripts/check-workout.py`, `gymbro/scripts/check-stats-server.py`: the checks above.

## Not done / follow-ups
- Server builds: the Exercise page adds up the stats on the device from the finished workouts and the history the app holds, as the Stats page does before the server answers. Reading the per-exercise numbers from the server (GYM-61.1) and offline matching after sync (GYM-61.5) are separate sub-tasks.
- The Workout done screen (GYM-61.4) is not part of this change.
- The stand-in history converts 70 kg to 154.3 lb for stats (the same as the Stats page), while the sets card prefills last time rounded to the plates (155 lb).
- The reps line colour is the shared chart's (white); teal belongs to GYM-84.1.
- Validation and Steve's check have not run yet.

## How to undo
Revert this pull request. No data or migrations are involved.
