# GYM-311: the wire diagram reworked for the 2026-12-14 app flow

**Ticket:** GYM-311 (issue #1032) - **Skill lane:** `skill:research`, `skill:qa` - **Branch:** `gym-311-wire-diagram`
**Date:** 2026-12-14 - **Base:** origin/main d4f93cfa

Ryan set out a new app flow by voice on 2026-12-14 and said: "we're going to need to rework the wire
diagram." This change draws that flow on the diagram and writes the ten tickets for it (GYM-302 to
GYM-311). It is the diagram and ticket paperwork only. No app code was touched and nothing in the
flow is built.

## What changed on the diagram
- **Home (GYM-302 to GYM-306).** As drawn: search and the goal tag (still above the calendar, as in
  the app today; their place is not settled), the week calendar (same look), a new section Stats
  (small), a new section Leaderboards (small), then the sections Ryan did not mention (Today card,
  Banner ad, Not trained lately, Last session), then Favorites, Recent workouts and Saved workouts
  at the bottom. The two small blocks lead nowhere on the diagram, because Ryan did not say what a
  tap on them does. Search, the goal tag and the banner ad each carry a Not settled yet note. The muscle group picker (10 controls) and the day section under the
  calendar (2 controls) are marked Removed. The old Home order note is marked Removed and a new one,
  Home order from 2026-12-14, sits at the top of the calendar section. Two new day tap controls for
  GYM-306: see the old workouts from that day, and schedule a new workout.
- **Bottom bar (GYM-307).** Every control that named the five main buttons now reads Home, Muscle
  group, Workout, Leaderboards, AI coach: 15 controls on 14 screens, plus the new Muscle group page. Five more lists of side menu lines gained
  Social after Friends.
  On Home and Leaderboard, where the five buttons are separate controls, Social is marked Removed, a
  Muscle group button is added after Home, and Leaderboard is renamed Leaderboards with a note.
- **Menu (GYM-307).** A new Social line after Friends, and the same line after Friends in the
  computer side menu on the 8 screens that draw Friends as its own line (Home, Pick exercises,
  Search all exercises, Leaderboard, Weight class, Social, Progress photos, Workout settings).
- **New screen 14 Muscle group (GYM-308).** In the Training lane after Workout history, with 6
  controls. It names the seven groups (Chest, Back, Shoulders, Arms, Legs, Glutes, Core); Cardio
  and Stretching are an open point. Reached from the Muscle group button and from Start workout;
  leads to Pick exercises.
- **Workout (GYM-309).** A Start workout control above the Give me a workout card on 4 Pick
  exercises, which is the screen the Workout button opens. It leads to Muscle group; the Muscle
  group page leads to Pick exercises; notes mark Exercise and Your workout as the next two steps.
- **Social (GYM-310).** A new Coaches section with one control, Coaches (Coming soon), that opens
  nothing.
- **Process lane.** GYM-311 sits in Planning and tickets.
- **Stamp.** "tickets as of 2026-12-14, reworked for GYM-311: the new app flow, GYM-302 to GYM-311.
  GYM-00 to GYM-284 are as checked against main on 2026-12-12. GYM-285 to GYM-301 are not on the
  diagram yet".
- **The page.** A Removed filter, a paragraph at the top about the rework, and a line on each older
  ticket the flow changes ("Changed by the new app flow of 2026-12-14"). The note at the top can be
  folded, and starts folded on a small screen. On a phone the page now scrolls and the diagram gets
  a full screen of height (it had 79 px on main and 0 px after the first pass).

## How removed and changed controls are kept
The base diagram already had a state for this, `to_remove`: the page strikes the name through and
tags it Removed. The rework uses it and adds three things, all written down at the top of
`build_data.py` and in the `about` line of `rework-2026-12-14.json`:
- A removed control keeps its place and its ticket tags, gets the ticket that removes it, and its
  text starts "Removed on 2026-12-14 by GYM-n, not built yet", says why in Ryan's words, where it
  used to lead, and then "Before:" with the text it had. Its arrow is taken off the diagram
  (`was_goes_to` keeps it in `data.json`).
- A changed control gets a note in front of its old text, which follows "Before 2026-12-14:".
- A renamed control keeps its old name in `was_label` and in the note.
Nothing was deleted from any input. `base-screens.json` and the older dated files are untouched.

## Counts, before and after
| | Before (2026-12-12) | After (2026-12-14) |
|---|---|---|
| Tickets | 276 | 286 |
| Boards and lanes | 38 | 39 |
| App screens (the page's own count, which includes the Future lane) | 22 | 23 |
| Controls | 1004 | 1034 |
| Controls added by tickets | 174 | 195 |
| Controls marked Removed | 12 | 28 |
| Controls marked changed or added on the stamp's day | 74 (2026-12-12) | 92 (2026-12-14) |
| GitHub issues in the issues file | 899 | 909 |
| Not started | 11 | 20 |
| Process tickets still open | 17 | 18 |

Built 140, partly 85, on a branch 7, process done 13 and folded into another ticket 3 did not change.
The 30 new controls are 21 from the new tickets, 8 Social lines in computer side menus and 1 process
lane entry for GYM-311. The 92 are 29 new, 16 removed, 28 with a note, and 19 renamed (15 bars, 5
side menu lists, one control being both). After the first pass the controls stood at 1026 and the
day's count at 73.

`verify.py` holds no fixed expected counts, so none were changed. It gained checks for a rework day:
earlier ticket records carried forward unchanged, every new ticket on a control or lane, every new
ticket not started or open, every removal present and keeping its old text, no control still naming
the old five buttons, the new screen reachable and not empty, and no older ticket's status changed.

## Older tickets this flow overrides or changes
None of these had its status changed. Each has a note on its ticket panel on the diagram, from
`ticket_notes` in `rework-2026-12-14.json`. Found by searching every ticket body for Home's muscle
groups and tiles, the day section, the Home order and the bottom bar.

Named in the task:
- GYM-280 and GYM-254: the old Home order. GYM-280's day section and planning chips are removed by GYM-303.
- GYM-276 and GYM-236: the muscle group tiles, now on the Muscle group page.
- GYM-281: Back to muscle groups.
- GYM-252: the one menu, which gets a Social line.

Also found:
- Home's muscle groups: GYM-05 (Home layout), GYM-14 (Home order for Favorites, stars on tiles),
  GYM-42 (banner ad placed after the muscle groups), GYM-67 ("Home keeps its muscle group tiles"),
  GYM-81 (removed the separate muscle group page; Home tiles open Pick exercises), GYM-86 (the Home
  picker itself), GYM-92 and GYM-93 (muscle groups selected on Home during a workout), GYM-118
  (Today card: "Pick your muscle groups below"), GYM-119 (the question asked when tiles are selected).
- The day section and the calendar: GYM-272 (the tapped day shown on Home), GYM-277 (past workouts
  list, close to GYM-306).
- The bottom bar with Social: GYM-02, GYM-67, GYM-81, GYM-95 (the five main buttons), GYM-72 and
  GYM-49 (name the old bar in passing), GYM-188 (the Friends menu line opens Social), GYM-255 (the
  bar labels must fit on one line at 360 wide, and Muscle group is longer).
- Other: GYM-69 (screen numbers; the new page needs one), GYM-274 (Give me a workout, which Start
  workout goes above).

Added in the second pass, after the validator's list (all nine were checked and all nine are affected,
none left out): GYM-34 (asks for a Cardio tile on Home), GYM-36 (its Stretching tile was a Home
tile), GYM-123 (Cardio and Stretching tiles say Coming soon), GYM-87 (the star on each Home tile),
GYM-83 (picks kept along the path; its Next button on Home is removed), GYM-98 (follows "Home stays
as the mockup shows it"), GYM-120 (a muscle group result in the Home search opens Pick exercises),
GYM-13 (search at the top of Home), GYM-99 (its clean-up list treats the muscle group page as
removed and names the bar).

That is 35 tickets: GYM-02, 05, 13, 14, 34, 36, 42, 49, 67, 69, 72, 81, 83, 86, 87, 92, 93, 95, 98,
99, 118, 119, 120, 123, 188, 236, 252, 254, 255, 272, 274, 276, 277, 280, 281.

## Files changed
- `frontend-tickets.md`: a new part at the end, "The 2026-12-14 app flow", with sections for
  GYM-302 to GYM-311 in the form `docs/tickets/TEMPLATE.md` asks for. Nothing above it was edited,
  and no ticket body from main changes in `data.json` (checked against origin/main).
- `design-source/wire-diagram/build/ticket-status-2026-12-14.json` (new): the 276 records of
  2026-12-12 carried forward unchanged, plus 10.
- `design-source/wire-diagram/build/issues-2026-12-14.json` (new): the 899 records of 2026-12-12,
  plus issues #1023 to #1032.
- `design-source/wire-diagram/build/rework-2026-12-14.json` (new): the new screen, 16 removals, 28
  notes, the two renames, the Social side menu lines, the Home section order and the 35 ticket notes.
- `design-source/wire-diagram/build/build_data.py`: reads the 2026-12-14 files and the rework file;
  `before` and `after` on a new control; the new stamp; GYM-311 in the process lane; `rework_note`
  on tickets.
- `design-source/wire-diagram/build/build_html.py`: Muscle group in the Training lane, an arrow
  from it to Pick exercises, the Removed filter, the rework paragraph, the note on a ticket panel.
- `design-source/wire-diagram/build/verify.py`: the rework checks listed above.
- `design-source/wire-diagram/data.json` and `index.html`: generated, not edited by hand.
- `docs/changes/GYM-311-wire-diagram.md`: this note.

## How it was checked
`python3 design-source/wire-diagram/build/build_data.py`, then `build_html.py`, then `verify.py`.
Before any change the three were run on the untouched checkout and reproduced the committed
`data.json` and `index.html` exactly. Last lines of `verify.py` after the change:

```
ok   node --check of the viewer script
ok   viewer smoke run (fake DOM): elements made 12254 / counts:  23 screens 1034 features 21 with no ticket 286 tickets 153 built 85 partly 7 on a branch 38 not started or open 0 with no GitHub issue 
RESULT: all checks passed
```

`smoke.js` needs no server and no browser, so it ran, as part of `verify.py`.

## What is done
- The ten tickets are written, and each is on at least one control or lane.
- The diagram shows the new flow, with what it removes kept and marked.
- Build and verify pass.

## What is left
- The page was opened in headless Chrome in the second pass, from the files, in frames of 390x844,
  820x1180 and 1440x900: all 39 boards and 1034 controls drew, and the diagram area measured 844,
  646 and 623 px tall. One phone screenshot was looked at. No screenshots are kept in the repo, no
  real phone was used, and taps, filters and the ticket panel were not exercised by hand.
- The published copy of the diagram was not updated. Nothing was pushed.
- GYM-285 to GYM-301 are still not on the diagram. They were not on it before this change either.
- The issues file was not refreshed from GitHub (no access in this run). The ten new records carry
  the issue numbers and the real issue titles given with the task and state OPEN; they have no
  created time. Issues #994 to #1022 are not in the file.
- The ticket status of GYM-00 to GYM-284 is the 2026-12-12 check, carried forward, not checked again.
- `dispatch-prompts.md` has no prompts for the ten tickets.
- A separate validation run (GYM-311.1).

## Second pass, after the independent validation failed the first
1. Phone view: fixed and measured, as above.
2. Board 14 names the seven groups; Cardio and Stretching stay an open point.
3. Nine more affected tickets, listed above.
4. GYM-304: "tapping a block opens the full screen" was not said by Ryan. It is now an open point in
   the ticket (How to build it, Testing, Function review, Acceptance), in the ticket record, and on
   the two controls, which no longer lead anywhere.
5. GYM-308: the same quote everywhere, in Ryan's actual words: "what we need to do is create a new
   page called muscle group." Then: "And that should put all our muscle groups in, in uh, like an
   explore, like uh, an explorer option."
6. Home: Not settled yet notes on the search controls, the goal tag and the banner ad; the Home
   order control lists the banner ad and the last two days buttons as open; the Home purpose says
   what is drawn.
7. Board 14: the picture and days since controls carry only GYM-308, so they read Not started.
8. The ten issue titles are the real ones.
9. The line of three dashes before the new part of `frontend-tickets.md` is gone, so the body of
   GYM-255 is the same as on main. The first pass had changed it by that one line.
10. Social line in the computer side menu: 8 new controls and 5 renamed lists.

## Decided here without Ryan, to be confirmed
- The Start workout control sits on 4 Pick exercises, not on 5 Workout, because the Workout button
  opens Pick exercises and that is where Give me a workout is.
- The Muscle group page is numbered 14, the next free number.
- The sections Ryan did not mention (Today card, Banner ad, Not trained lately, Last session) are
  drawn between the small Leaderboards block and Favorites, each with a Not settled yet note.
  Search stays above the calendar, where it is today.
- The bar label is drawn as Leaderboards, as Ryan said it. The app says Leaderboard.
- The frontend-tickets.md headings for GYM-302, 303, 307, 308, 309, 310 and 311 are worded a little
  differently from the GitHub issue titles; the issues file holds the real titles.
- The two buttons for the last two days are kept, with a note, since Ryan did not name them.
- GYM-311 is shown as open, on a branch, not as done.

## Needs Ryan
1. Which numbers go in the small Stats block, what the small Leaderboards block shows, and what a
   tap on each does.
2. The order of Favorites, Recent workouts and Saved workouts, and how many items each shows.
3. Where a calendar day opens when tapped, and what is picked when scheduling a workout.
4. Do search, the goal tag, the Today card (with its Start workout and Give me a workout), the
   banner ad, Not trained lately, Last session and the last two days buttons stay on Home, and where?
5. On the Muscle group page: what a tap does beyond leading to exercises; one group or several;
   stars, pictures and the days since line; Cardio and Stretching.
6. Does Pick exercises keep its own muscle groups step, and where does Back to muscle groups go?
7. What Start workout reads while a workout is running.
8. Leaderboard or Leaderboards on the button.
9. Social and Friends in the menu: two lines or one, and where Social sits.
10. Everything about hiring coaches.
