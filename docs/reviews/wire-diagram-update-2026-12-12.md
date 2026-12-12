# Wire diagram update, 2026-12-12

**Ticket:** GYM-271 (wire diagram: confirm what is done, attach every ticket) · **Branch:** `wire-diagram-2026-12-12` · **Date:** 2026-12-12

The diagram was last rebuilt on 2026-12-11. This update brings it in line with every GitHub issue (899) and with everything merged to `main` since then. The files `data.json` and `index.html` were made by the build scripts, not edited by hand.

## What was missing

1. **Seven tickets had issues but were not on the diagram:** GYM-272 (week calendar), GYM-273 (workout ideas), GYM-274 (surprise me), GYM-275 (new to you filters), GYM-276 (due for a turn), GYM-277 (workout history) and GYM-284 (talk about open-sourcing).
2. **Statuses were a day old.** 32 ticket branches were merged after the rebuild, so tickets shown as "on a branch" or "not started" were in fact on main.
3. **Five built ideas had no home as built work:** issues #905, #906, #909, #929 and #933 were shown as "Planned, needs your approval" although they are merged.
4. **56 tickets still said "No GitHub issue"** although issues #849 to #904 were made for them on 2026-12-11.
5. **Three open issues with no GYM id were not named anywhere:** #713, #847 and #848. The 77 old exercise animation issues were not mentioned either.
6. **The build could not be rerun.** The scripts read a scratch folder that no longer exists, and GYM-278 to GYM-283 had been added to `data.json` by hand.

## What changed

**Tickets (269 to 276).** The seven missing tickets were added with their full text from the issues. GYM-273 to GYM-277 were each closed as a repeat of an idea issue, so the diagram shows both numbers:

| Ticket | Closed as a repeat of | What is on main | Status |
|---|---|---|---|
| GYM-272 | (own issue #846, still open) | Week strip on Home and the Workout history screen (PR 959) | Partly: the per-day server query (272.4) and validation are left |
| GYM-273 | #909 Workout ideas list | 36 workouts, filters, one tap load (PR 987) | Partly: no Home row, no star, no previews, no mockups |
| GYM-274 | #905 Give me a workout | Card on Pick exercises and a button on Home (PR 986) | Partly: it picks the groups itself and has no equipment choice |
| GYM-275 | #908 Fresh ideas and Never tried | Nothing | Not started |
| GYM-276 | #906 Not trained lately | Card on Home and Stats (PR 984) | Partly: the line on each muscle group tile is not built |
| GYM-277 | #912 Past workouts list | Nothing of its own (the calendar belongs to GYM-272) | Not started |
| GYM-284 | (own issue #979, open) | A discussion ticket | Open, in Future and decisions |

**Statuses.** Each merged pull request was read (code and `docs/changes`), and the status says what is left. A ticket is only "built" when all its build work is on main and only checks are open.

| Ticket | Was | Now | What is left |
|---|---|---|---|
| GYM-248 | branch | built | phone back button and back swipe check (248.3) |
| GYM-249 | branch | partly | Last done on the server (249.3) waits on you |
| GYM-250 | branch | partly | section chips are not pinned under the name; device check |
| GYM-251 | branch | built | real phone check |
| GYM-254 | branch | built | validation |
| GYM-278, GYM-279 | branch | built | validation; the server still says Free |
| GYM-280 | not started | partly | planning a saved workout; plans are kept for the session only |
| GYM-281, GYM-282, GYM-283 | not started | built | validation |
| GYM-39 | not started | partly | tables only (39.1) plus the lists; sources for 2,857 exercises and link checks |
| GYM-58 | not started | partly | 14 exercises have sources; no expert review |
| GYM-65 | partly | built | validation |
| GYM-107, GYM-108 | partly | built | validation and your yes on the words |
| GYM-03, 09, 15, 16, 19, 33, 40, 52, 56, 61, 84 | partly | partly | one or two sub-tasks merged each (for example 61.2 and 61.3, 56.1 to 56.3, 03.9); the ticket panel lists what is left |
| GYM-92 | built | built | Stop now saves checked sets (92.2) |
| GYM-28 | open | open | 28.1 App proof check merged; 10 of 11 tasks open |

**Screens and controls (953 to 1,000 controls, 37 to 38 boards).**
- New screen **3a Workout history**, opened from the This week title on Home, with links to Home and the Exercise page.
- **Home:** the week calendar (strip, title, arrows, tap a day, plan a coming day, last two days), the Not trained lately card, Give me a workout on the Today card, the stop message, the body picture on Recent workouts rows. Sections now follow the order on main.
- **Pick exercises:** Give me a workout (groups, minutes, Swap, Shuffle, Use this workout), Workout ideas (36 workouts, filters, load, See exercises), body picture and Push, Pull, Legs tag on saved workout rows.
- **Exercise page:** Today line and Back to muscle groups (moved here from Pick exercises, where GYM-281 really built them), section order, suggested weight, video playing, App team reply, See My suggestions. Sections now follow the GYM-283 order.
- **Workout settings:** a Tags section with the Push, Pull, Legs switch (issue #933).
- **Sign in, Profile, Stats, Leaderboard, AI coach, Go Pro:** the sign-in link wait, the wrong password test button, the Security card, the newest bar in orange, the 48 hour rest rule, and "everyone is Pro for now" notes.
- **Future and decisions (F1):** now has Decided, Waiting for your answer (GYM-284, #918, #919, #920, #922, #713), Later (adds #936), Research still open (#847, #848) and Old issues.
- A **Changed today** filter, and the New tag now marks only what changed on 2026-12-12 (67 controls).

**Build.** `design-source/wire-diagram/build/` now holds everything the scripts read, so the diagram can be rebuilt from the repo: `build_data.py`, `build_html.py`, `verify.py`. Before today's changes went in, a rebuild from the old inputs matched the 2026-12-11 `index.html` exactly and `data.json` in every screen and control; only the issue links on 57 tickets differed, because those issues were made after that build.

## Status counts

| Status | 2026-12-11 (269 tickets) | 2026-12-12 (276 tickets) |
|---|---|---|
| Built on main, needs your check | 129 | 140 |
| Partly built | 79 | 85 |
| Only on an unmerged branch | 14 | 7 |
| Not started | 15 | 11 |
| Process tickets done | 13 | 13 |
| Process tickets open | 16 | 17 |
| Folded into another ticket | 3 | 3 |

## Checks (from `build/verify.py`)

- GYM ids with a GitHub issue but no ticket entry: **0** (was 7).
- Ticket entries with no GitHub issue: **0** (the diagram said 56).
- Ticket entries on no control or lane: **0**.
- Control tickets that do not exist: **0**. `goes_to` links that do not resolve: **0**.
- Valid JSON: 8 files. Node syntax check of the viewer script: passed. The viewer also ran against the new data with a stand-in page and built all lanes with no error.
- No em dash, en dash or section symbol in the outputs.

**Controls with no GYM ticket: 21 (was 19).** Every one is an issue that has no GYM id, and each carries its issue number in its name:
- Built: #929 body picture (2 controls), #933 Push, Pull, Legs tags (3 controls, one in F1).
- Planned, needs your approval: #910, #915, #916, #917, #918 (2 controls, one in F1), #920, #931 (2 controls).
- Approved, planned: #930. Later: #914 (2 controls), #932.
- Open questions and research: #713, #847, #848.

Of the 19 from before, 6 now carry a GYM ticket: the week strip and the history calendar (GYM-272), Not trained lately (GYM-276), past workouts list (GYM-277), Fresh ideas (GYM-275) and ready-made workouts (GYM-273).

## Issues with no GYM id (110)

- **33 ideas, decisions and research issues** (#713, #847, #848, #905 to #933, #936): all named on the diagram. 30 already were; #713, #847 and #848 were added to F1.
- **77 old exercise animation issues** (#1 to #62 and #74 to #88): 26 closed, which need no home, and 51 still open. They are fetch, video and research steps for the first ten exercises, six platform, six release and fifteen player fixes. They are not app ideas, so they have no control; one note in F1 lists them.
- I could not match the handoff's split of 46 named and 64 not named. My count of issues named in the screens was 30 before this update.

## Could not place

Nothing was left off. Three things are thinner than I would like:
- The "Push workout in progress" bar label (#933) is described in the tag control, not as its own control.
- Issues #989 to #993 are follow-ups titled GYM-39 or GYM-40. They are kept on those tickets as other issues and named in GYM-39's status, but have no control of their own.
- GYM-42 has two issues with the same title (#349 open, #363 closed). The diagram now links the open one.

## Questions for Ryan

1. GYM-273 to GYM-277 are closed as repeats, but the diagram tracks the work under those GYM ids with the idea issue beside them. Is that how you want it, or should the idea issues (#905, #906, #908, #909, #912) be the tickets?
2. Should built ideas with no GYM id (#929 body picture, #933 tags) get GYM ids so they show a status colour like the rest?
3. Close the 51 open old exercise animation issues (#1 to #88)?
4. Close #847 and #848 (the openGym comparisons are written up) and #713 (the 101 questions), or keep them open?
5. GYM-276: do you also want the days-ago line on each muscle group tile, and is 7 days right for orange?
6. GYM-280: may planned days be saved to your account (needs a migration), and do you want to plan a saved workout on a day?
7. GYM-272: go ahead with the per-day server query (272.4)? Do you want a weekly target ("2 of 3 left this week")? Issue #846 is still open although the screens are merged.
8. GYM-249.3: go ahead with a Last done column on saved workouts?
9. GYM-56: playing videos inside the page on phones needs one new package (react-native-webview). OK to add?
10. GYM-278: the Menu still says "Pro, monthly" for everyone. Change it to something like "Pro, free for now"?
11. GYM-250 and GYM-251: keep the section chips where GYM-283 put them, and keep the right side sheet on tablet and desktop?
12. Issues #968 to #973 (GYM-278 to GYM-283) are closed, but their validation runs have not happened. Is closed on merge what you want?

## How to rebuild

```
python3 design-source/wire-diagram/build/build_data.py
python3 design-source/wire-diagram/build/build_html.py
python3 design-source/wire-diagram/build/verify.py
```

Change `ticket-status-2026-12-12.json` (statuses and controls), `future.json` (the F1 lane), `tickets-extra.json` (ticket text that is not in `frontend-tickets.md`) or `issues-2026-12-12.json` (issue list), then run the three scripts.

## Not done

- The published page was not updated: nothing was pushed.
- No pictures: no browser in the sandbox.
- Statuses of tickets that were not in the merge list were not re-checked against the code.
