# GYM-84.2: Your stats on the Exercise page uses the shared chart, pounds and reps from the same set

**Ticket:** GYM-84 (Your stats chart: bars for pounds with a line for reps on top) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-84-2-stats-shared-chart`
**Date:** 2026-12-11

## What changed
Your stats on the Exercise page no longer draws its own small chart. It uses the same chart as the Stats page: an orange bar for the pounds of the top set, with the number above it, and a line with a dot and the rep count for the reps of that same set, in its own band above the bars. The legend under the title reads "Pounds (bars)" and "Reps (line)".

On 1 day there is one bar and one dot per set checked off today. On longer ranges there is one per session: last time (when it falls inside the range) and today. Today's bar and dot move together as soon as a set is checked off.

## Why
GYM-84 (Ryan, 2026-12-02): "a bar graph for the pounds, like we have now, and the reps as a line graph on top of the bar graph". This sub-task feeds the chart pounds and reps for the same set at every range and updates both as sets are checked off.

## Screenshots
Bench press with a workout in progress (stand-in history: last time 155 lb x 8 yesterday; today set 1 at 155 x 8 and set 2 at 165 x 6), 90 days:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-84.2/before-your-stats-90d-phone.png) | ![](media/GYM-84.2/before-your-stats-90d-tablet.png) | ![](media/GYM-84.2/before-your-stats-90d-desktop.png) |
| After | ![](media/GYM-84.2/after-your-stats-90d-phone.png) | ![](media/GYM-84.2/after-your-stats-90d-tablet.png) | ![](media/GYM-84.2/after-your-stats-90d-desktop.png) |
| Changed | ![](media/GYM-84.2/changed-your-stats-90d-phone.png) | ![](media/GYM-84.2/changed-your-stats-90d-tablet.png) | ![](media/GYM-84.2/changed-your-stats-90d-desktop.png) |

The same workout at 1 day (one bar and dot per set checked off today):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-84.2/before-your-stats-1d-phone.png) | ![](media/GYM-84.2/before-your-stats-1d-tablet.png) | ![](media/GYM-84.2/before-your-stats-1d-desktop.png) |
| After | ![](media/GYM-84.2/after-your-stats-1d-phone.png) | ![](media/GYM-84.2/after-your-stats-1d-tablet.png) | ![](media/GYM-84.2/after-your-stats-1d-desktop.png) |
| Changed | ![](media/GYM-84.2/changed-your-stats-1d-phone.png) | ![](media/GYM-84.2/changed-your-stats-1d-tablet.png) | ![](media/GYM-84.2/changed-your-stats-1d-desktop.png) |

The pictures are taken by the App proof check on GitHub and committed to this branch.

## Recording
[media/GYM-84.2/after-your-stats-90d-phone.mp4](media/GYM-84.2/after-your-stats-90d-phone.mp4): opening bench press, adding it, checking off two sets and scrolling to the chart.

## How it was tested
- [x] Looked at the App proof pictures: the chart shows yesterday 155 lb with 8 reps and today 165 lb with 6 reps at 90 days, and Set 1 and Set 2 at 1 day, with the reps line and both legend entries, at all three sizes.
- [x] `python3 scripts/check-stats-server.py 10`: {"checks": 371, "unit_tests_passed": 320, "runs": 10, "failed": 0} (includes the 8 new tests in src/workout/your-stats.test.ts, run 10 times)
- [x] `npx tsc --noEmit`: no errors. `npx eslint` on the touched files: no problems.
- [x] `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds.
- [ ] Checked on iPhone, Android and tablet: left to the validation run (no phones in this sandbox).

## Validation
Waiting for a separate validation run: docs/validation/GYM-84.2.md.

## Code diff in plain words
A small new file works out the chart's points from today's checked sets and last time, always taking the reps from the set whose pounds are shown. The Your stats section hands those points to the shared bar chart, which gained a switch to drop its own card frame when it sits inside another card.

## Files touched
- `gymbro/src/workout/your-stats.ts`: new. The chart points (1 day: each checked set; longer: one per session), the top set, the session count, bodyweight check.
- `gymbro/src/workout/your-stats.test.ts`: new. 8 unit tests.
- `gymbro/src/workout/sections.tsx`: YourStats draws the shared BarChart instead of its own bars and dots; old chart styles removed.
- `gymbro/src/stats/bar-chart.tsx`: optional `framed` prop (default true, so the Stats page is unchanged).
- `gymbro/scripts/check-stats-server.py`: runs the new test file too.
- `docs/changes/media/GYM-84.2/shots.json`: the screens for the App proof check.
- `.github/workflows/app-proof.yml`: the App proof check hosts the web build with Expo's own server (`expo serve`). The app exports with web output "server" (client/ and server/, no index.html), so the plain file server showed a folder list in every picture. Checked locally that `expo serve` needs a package.json in the folder.

## Not done / follow-ups
- The reps line colour is the shared chart's (white), not the teal named in GYM-84; that belongs to the chart sub-task GYM-84.1.
- The range chips and the stand-in history (one "last time" per exercise) stay as they were; the shared slider and the real per-exercise history come in GYM-61 (next pull request, built on this branch).
- Validation (GYM-84.3) and Steve's check have not run yet.

## How to undo
Revert this pull request. No data or migrations are involved.
