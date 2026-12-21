# GYM-33.2: Newest bar in orange, older bars in a quieter grey

**Ticket:** GYM-33 (Exercise stats by week, month, quarter and year) · **Skill lane:** `skill:charts` · **Branch / PR:** `claude/gym-33-2-bar-chart-latest` (issue #258)
**Date:** 2026-12-11

## What changed
On the Stats page, a chart of one exercise over time now shows the newest bar (the last one on the right) in bright orange, with its number and its date in white, and every older bar in a quieter grey. The legend gains an orange square, "Orange: newest session", and the bars' own legend square turns grey. The "Weight moved, by exercise" chart compares exercises, not time, so its bars all stay orange as before.

## Why
Issue #258 (GYM-33.2): "Period bar chart with labels and the latest period highlighted in orange", so your eye lands on the latest period first. The same chart will draw the Week, Month, Quarter and Year bars when GYM-33.3 adds those tabs; they only need to pass the same `latestLegend`.

## Screenshots
Taken by the App proof check on the pull request: the Stats page on Barbell Bench Press, last 7 days (yesterday and today, from the test build's stand-in data).

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-33.2/before-exercise-chart-7d-phone.png) | ![](media/GYM-33.2/before-exercise-chart-7d-tablet.png) | ![](media/GYM-33.2/before-exercise-chart-7d-desktop.png) |
| After | ![](media/GYM-33.2/after-exercise-chart-7d-phone.png) | ![](media/GYM-33.2/after-exercise-chart-7d-tablet.png) | ![](media/GYM-33.2/after-exercise-chart-7d-desktop.png) |
| Diff | ![](media/GYM-33.2/changed-exercise-chart-7d-phone.png) | ![](media/GYM-33.2/changed-exercise-chart-7d-tablet.png) | ![](media/GYM-33.2/changed-exercise-chart-7d-desktop.png) |

The "Weight moved, by exercise" chart, which should look the same before and after:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-33.2/after-total-chart-phone.png) | ![](media/GYM-33.2/after-total-chart-tablet.png) | ![](media/GYM-33.2/after-total-chart-desktop.png) |

## Recording
None: nothing moves. The bar colours change only with the data shown.

## How it was tested
- [x] Unit tests: `python3 scripts/check-stats-server.py 3` gives `{"checks": 106, "unit_tests_passed": 90, "runs": 3, "failed": 0}` (includes the new `src/stats/bar-tone.test.ts`: tones for 0, 1, 2 and 4 bars, highlight off, the spoken "newest", and the grey's contrast against the card, at least 3 to 1).
- [x] `npx tsc --noEmit`: no errors. `npx expo lint` on the touched files: no problems.
- [x] `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds.
- [x] Browser check `scripts/check-stats-latest-bar.py` in the App proof check on GitHub: 13 checks each at phone, tablet and desktop, 0 failures (`media/GYM-33.2/checks.txt`).
- [ ] Checked on: iPhone · Android (left for the validation run).
- [ ] Acceptance items in GYM-33: none of them is about this chart alone; they are ticked when GYM-33.3 and GYM-33.4 land.

## Validation
Validated by a separate run: [docs/validation/GYM-33.2.md](../validation/GYM-33.2.md) · Result: not run yet.

## Code diff in plain words
`BarChart` takes a new optional `latestLegend`. When it is given and there are two bars or more, the last bar is orange and the others grey (#6B6B6B), the newest value and date are white and bold, the legend shows both squares, the newest bar's spoken label ends in ", newest" and the chart summary ends "Newest: <date>.". The small rules live in `bar-tone.ts` so a node test can check them. The Stats page turns it on for the two one-exercise charts (top weight, and reps for bodyweight exercises).

## Files touched
- `gymbro/src/stats/bar-tone.ts`: new; which bar is newest, the grey, the spoken "newest".
- `gymbro/src/stats/bar-tone.test.ts`: new; its unit test.
- `gymbro/src/stats/bar-chart.tsx`: the `latestLegend` option, grey older bars, white newest value and date, new test ids `stats-chart-bar-fill`, `stats-chart-label`, `stats-chart-legend-bars`, `stats-chart-legend-latest`.
- `gymbro/src/stats/stats-screen.tsx`: two lines, `latestLegend="Orange: newest session"` on the one-exercise charts.
- `gymbro/scripts/check-stats-server.py`: runs the new unit test too.
- `gymbro/scripts/check-stats-latest-bar.py`: new browser check for the colours, legend and spoken labels.
- `.github/workflows/app-proof.yml`: the App proof check served the app's export (web output "server": client and server folders) with a plain static server, so every page it pictured was a 404. It now hosts that export with Expo's own server (`expo serve`) and waits until it answers. This is a fix to the GYM-28.1 check, needed for these pictures; it belongs in GYM-28.1 too.

## Not done / follow-ups
- The Week, Month, Quarter and Year tabs are GYM-33.3; when they are built they pass `latestLegend` (for example "Orange: this week") to get the same highlight.
- The Exercise page's Your stats card draws its own small bars (in `workout/sections.tsx`), not this chart, so it is not changed here; GYM-33.4 or GYM-61.2 can move it onto this chart.

## How to undo
Revert the pull request. No data or database change.
