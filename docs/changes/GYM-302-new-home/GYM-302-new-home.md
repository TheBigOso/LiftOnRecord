# GYM-302 to GYM-306: the new Home

**Tickets:** GYM-302 (issue 1023), GYM-303 (issue 1024), GYM-304 (issue 1025), GYM-305 (issue 1026), GYM-306 (issue 1027) · **Skill lane:** `skill:expo-app` · **Branch:** gym-302-new-home (not pushed, no pull request)
**Date:** 2026-12-14
**Answers:** Ryan's voice notes of 2026-12-14, quoted under each ticket below.

## What changed
Home, top to bottom, is now: the week calendar, a small Stats block, a small Leaderboards block, Favorites, Recent
workouts, Saved workouts. The muscle group picker and the day section under the calendar are off Home. Tapping a
day of the calendar opens that day in a sheet over Home: a day gone by shows the workouts done on it, today and
days still to come can be scheduled.

| Ticket | Ryan's words | What was built | State |
|---|---|---|---|
| GYM-302 | "We need to remove the muscle groups." | Home no longer shows the picker, its Next bar ("N muscle groups picked, Next: pick your exercises"), the first workout steps card or Not trained lately (each only worked through the picker). The picker component `gymbro/src/home/muscle-groups.tsx` is not changed, so the Muscle group page (GYM-307) and Pick exercises can use it. Home has no Start workout button. | Done |
| GYM-303 | "remove the Monday no workout yet chest, back, shoulders, arms, legs, glutes, core. We need to remove that." | The day card under the calendar (day name, "No workout yet", the row of groups) is off Home, and Home no longer scrolls to it. The planned days (`session.plannedDays`, `togglePlan`) and the saved workouts' Last done data are kept. | Done |
| GYM-304 | "Stats and leaderboards. So stats goes first and then leaderboards." "the stats and leaderboards are going to be a small condensed version." | `gymbro/src/home/glance.tsx`: a small Stats block (workouts, weight moved and sets done over the last 7 days) and a small Leaderboards block (your rank and the top three). Each block is one button that opens the full Stats or Leaderboard screen. | Done |
| GYM-305 | "Favorites go at the bottom, recent workouts go at the bottom, save workouts go on the bottom." | Favorites, Recent workouts, Saved workouts, in that order, under the two blocks. Three rows each, See all when a list holds more, an empty line for each. | Done |
| GYM-306 | "The calendar will allow you to click and show you old workouts and schedule new workouts." "Home should have the calendar like we have it." | The week calendar keeps its place and look (strip, arrows, swipe, title to Workout history, the last two days under it). A tapped day opens `gymbro/src/home/day-sheet.tsx`: a day gone by lists its workouts (tap an exercise to open its Exercise page), today and days still to come can be scheduled with one saved workout plus muscle groups. A scheduled day gets the orange ring. | Done |

## Where the numbers come from (nothing is invented)
- **Stats block:** the same finished workouts and the same totals as the Stats screen (`allWorkouts`, `inRange`, `totalStats` in `gymbro/src/stats/data.ts`; `useLiveTotal` in a server build), over the last 7 days counted from today.
- **Leaderboards block:** the same ranking call as the Leaderboard screen (`useRanking` in `gymbro/src/leaderboard/store.ts`) with the choices that screen is on. When the app opens that is Friends, All exercises, the last 90 days. If the person changes the choices on the Leaderboard screen, the block follows them.
- **Favorites:** `session.starredExercises` (it existed). **Recent workouts:** `session.history` (it existed). **Saved workouts:** the saved workouts store `gymbro/src/pick/saved/saved-store.ts` (it existed).
- **Scheduling:** muscle groups go in `session.plannedDays` (GYM-280, unchanged). The saved workout goes in a new field beside it, `session.plannedSaved` (day to saved workout id). Like `plannedDays` it lives in the session only: it is not written to the server and it is gone after a reload. That was already true of the GYM-280 planned days.
- On the Free plan both blocks say they are part of Pro and show no numbers, the same as the full screens. Everyone reads as Pro for now (GYM-94), so nobody sees that today.

## Needs Ryan (every choice made for him, simplest first)
1. **Stats block numbers:** Workouts, Weight moved, Sets done, over the **last 7 days**. The Stats screen also has Time training and best lift; say if one of those should replace one of the three, or if the range should be another one.
2. **Leaderboards block:** "You are number 2 of 7", then the top three with weight moved, for whatever the Leaderboard screen is set to (Friends, All exercises, 90 days at first). The heading says "Leaderboards" (his word); the full screen and the bottom bar say "Leaderboard".
3. **Order of the bottom three:** Favorites, Recent workouts, Saved workouts (the order he said them).
4. **How many rows:** three each. See all only shows when a list holds more than three.
5. **Where See all goes:** Favorites opens out in place (there is no Favorites screen) and turns into Show fewer. Recent workouts opens Workout history (it used to say "All history" and open Stats; Stats now has its own block right above). Saved workouts opens the Saved workouts list on Pick exercises, as before.
6. **Empty wording:** Stats "No workouts yet. Finish your first workout to see your numbers here." Favorites "Star an exercise and it stays here." Recent workouts "Your workouts show up here once you finish your first one." Saved workouts "Finish a workout and tap Save as a workout to keep it here." Leaderboards "No one is on this board yet" / "You are not on this board yet".
7. **A brand new person** now sees all six sections with those empty lines, in the same order as everyone else. The "Your first workout" three step card is no longer shown, because its steps were "tap a muscle group, press Next".
8. **Where a day opens:** a sheet over Home, the app's own sheet (`gymbro/src/social/sheet.tsx`): full screen on a phone, a pop-up in the middle on tablet and computer. Closed by X, Done, Escape or the phone's back button.
9. **What can be scheduled:** one saved workout plus any muscle groups, on today and on days still to come (this week and next week, the GYM-280 limit). Tapping the planned saved workout again takes it off. Once today has a finished workout its sheet shows that workout and no longer offers scheduling (the GYM-280 rule for groups, kept).
10. **Scheduling does nothing else yet:** a scheduled day shows the ring and remembers the plan while the app is open. It does not start a workout, remind anyone, or survive a reload. Say if it should be saved to the server, and what should happen on the day.
11. **The last two days buttons** under the strip still move the strip to that day's week (as before) and now also open the day's sheet. Today is a Monday, so tapping Yesterday leaves the strip on "Last week" after the sheet closes.
12. **The Resume card stays, only when needed:** while a workout is in progress, or one from an earlier day was left unfinished, a card with Resume and Stop (or Finish it now) sits between the calendar and Stats. The frame's own Resume bar is hidden on Home by design (GYM-92), and the unfinished workout card exists nowhere else, so removing it would have left no way to resume from Home. It never shows a Start workout button. Say if it should go, or sit somewhere else.
13. **Things that left Home with the picker and are not in his list:** the goal tag ("Your goal: muscle size", Change), "Build today's workout", Give me a workout, Not trained lately (still on the Stats screen), the Last session card (the Stats block replaces it), the "Your first workout" card. Their code is kept. Give me a workout is still on Pick exercises.
14. **Things kept that are not in his list:** the search box (above the calendar on a phone, in the top bar on tablet and computer; picking a muscle group there still opens Pick exercises), the banner ad on the Free plan and the Pro ends card. The ad and the Pro ends card now come after Saved workouts so they do not break his order.
15. **Wide screens:** tablet and computer put Stats beside Leaderboards. A tablet puts Favorites beside Recent workouts with Saved workouts under them; a computer puts all three in one row. The calendar is full width at every size.

## Files changed
| File | What |
|---|---|
| `gymbro/src/app/(main)/(home)/index.tsx` | Home in the new order; picker, Next bar, day section, Not trained lately, first workout card and Last session no longer rendered; the day sheet mounted; Home's short message cleared on leaving |
| `gymbro/src/home/glance.tsx` | New: the small Stats and Leaderboards blocks |
| `gymbro/src/home/day-sheet.tsx` | New: the sheet for a tapped calendar day |
| `gymbro/src/home/week-strip.tsx` | A tap opens the day; a saved workout counts as planned; `PickedDay` and the scroll counter removed |
| `gymbro/src/home/exercise-lists.tsx` | Three rows, See all, empty wording |
| `gymbro/src/home/home-layout.ts`, `home-layout.test.ts` | Layout rules for the new Home, list limits, the Leaderboards block's rows; unit tests rewritten (7 tests) |
| `gymbro/src/home/today-card.tsx` | `resumeOnly`: only the Resume card on Home |
| `gymbro/src/state/session.ts` | **Shared file, tiny change:** the `plannedSaved` field (its type, its empty start value, and emptied on sign out beside `plannedDays`) |
| `gymbro/scripts/check-home.py` | Rewritten for the new Home (it tested the picker and the day section) |
| `gymbro/scripts/check-calendar.py` | Browser mode: a tapped day now opens the sheet; the order check is the new order |
| `docs/changes/GYM-302-new-home/` | This note and the proof pictures |

Not changed, on purpose: `gymbro/src/home/muscle-groups.tsx` (the shared picker), `next-bar.tsx`, `search-box.tsx`, `not-trained-card.tsx`, `welcome-card.tsx`, `last-session.tsx`, `day-workouts.tsx`, anything under `src/shell`, `src/workout`, `src/social`, `src/pick`, `src/athlete.js`, the wire diagram and `frontend-tickets.md`. `src/social/sheet.tsx` is imported, not edited.

## How it was tested
Web only, on a test build (`EXPO_PUBLIC_TEST_BUILD=1`, cache cleared) served on port 8301, in Chrome through Playwright.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npx eslint .` | 0 errors, 1 warning. The warning is in `gymbro/scripts/proof/shots.mjs`, is on main already, and is not from this branch |
| `scripts/check-home-layout.py` (unit, 10 runs) | 7 tests, 70 passed, 0 failed |
| `scripts/check-calendar.py` (unit, 10 runs, 5 time zones) | 200 passed, 0 failed |
| `scripts/check-not-trained.py` (unit, 10 runs) | 40 passed, 0 failed |
| `scripts/check-home.py phone 2` | 333 checks, 0 failed |
| `scripts/check-home.py tablet 2` | 339 checks, 0 failed |
| `scripts/check-home.py desktop 2` | 339 checks, 0 failed |
| `scripts/check-a11y.py phone tablet desktop --only /` (the readability check, GYM-255: Home, Home with a workout in progress, Home with a day opened, Home with an unfinished workout) | 1,672 checks, 0 failed |
| `scripts/check-calendar.py browser <size> 1` (real touch events) | phone 78 checks, tablet 78, desktop 78, 0 failed at each |
| `scripts/release/release-check.sh` (release export, no test flag, scanned for test code and secrets) | 389 files exported, 64 scanned, 0 hits, passed |

What `check-home.py` covers at each size: everything that left Home is gone (16 parts and 6 phrases); the order of the six
sections and how they sit side by side; the Stats numbers against the stand-in history worked out by hand (3 workouts,
13 sets, 10,294.1 lb); the Leaderboards block against the rows the Leaderboard screen itself shows; three rows per
list, See all and Show fewer on Favorites, See all on Recent workouts, starring and opening rows; every empty line;
the day sheet for yesterday, a rest day, today and next week (open, close by X, Done and Escape, focus back on the
day, exercise row opens the Exercise page, plan and unplan groups and a saved workout, only one saved workout per
day, the ring on the strip); the Resume card; the Free plan; the Pro ends card; the search box; and no sideways
scroll or cut words at 12 widths from 360 to 1440.

Two failures were found on the way and fixed: the Stats and Leaderboards blocks cut their words on a phone (the note
now has its own line and Stats shows three plain columns), and Home's "Workout stopped" line had nothing left to
clear it (it now clears when another screen opens).

## Screenshots
Phone 390x844, tablet 820x1180, computer 1440x900. The Home pictures are the whole page (the window is grown to the content for the picture).

| | Phone | Tablet | Computer |
|---|---|---|---|
| Home | ![](home-phone.png) | ![](home-tablet.png) | ![](home-desktop.png) |
| A brand new person, nothing saved | ![](home-new-person-phone.png) | ![](home-new-person-tablet.png) | ![](home-new-person-desktop.png) |
| Workout in progress (the Resume card) | ![](home-workout-in-progress-phone.png) | ![](home-workout-in-progress-tablet.png) | ![](home-workout-in-progress-desktop.png) |
| Free plan (test address `?plan=free`) | ![](home-free-plan-phone.png) | ![](home-free-plan-tablet.png) | ![](home-free-plan-desktop.png) |
| Yesterday tapped: the workouts done | ![](day-past-phone.png) | ![](day-past-tablet.png) | ![](day-past-desktop.png) |
| Today tapped: Legs and Push day scheduled | ![](day-schedule-phone.png) | ![](day-schedule-tablet.png) | ![](day-schedule-desktop.png) |
| Back on Home: today has the planned ring | ![](home-day-planned-phone.png) | ![](home-day-planned-tablet.png) | ![](home-day-planned-desktop.png) |

No before pictures, no highlighted visual diff and no screen recording were made (see Not done).

## What the wire diagram needs (not edited here: GYM-311 owns it)
- **Screen 3 Home, remove:** the nine muscle group tiles with their stars, the Next bar (count, Clear, "Next: pick your exercises") and its resume or stop question, the picked day card with its plan chips, the Today card's "Build today's workout" state with Start workout, Give me a workout and the add exercises question, the goal tag and Change, Not trained lately, the "Your first workout" card, the Last session card and See stats.
- **Screen 3 Home, add:** the small Stats block (one button, opens screen 6 Stats); the small Leaderboards block (one button, opens screen 7 Leaderboard); See all on Favorites (opens out in place); See all on Recent workouts (opens screen 3a Workout history; the old "All history" link to Stats is gone); the day sheet.
- **New sheet on screen 3, "day sheet":** opened by any of the seven day cells and by the two last-two-days buttons. Controls: close X, Done, each exercise row of a day gone by (opens screen 5, the Exercise page), seven muscle group chips (plan-group-chest to plan-group-core), one row per saved workout (plans it on the day), nothing else.
- **Screen 3 Home, changed:** the Today card is now only the Resume card (Resume workout, Stop workout; Resume workout, Finish it now) between the calendar and Stats, shown only with a workout to resume. The banner ad and the Pro ends card moved under Saved workouts.
- **Edges that no longer start on Home:** Home to Pick exercises through the Next bar and through Not trained lately; Home to Workout through Start workout; Home to Workout settings through Change. Home to Pick exercises is still reached from the search box (a muscle group result) and from Saved workouts.
- **Order of Home in the diagram:** week calendar, Stats, Leaderboards, Favorites, Recent workouts, Saved workouts.

## Not done
**Runs owed** (the shared browser lock was busy; these were not run, or run fewer times than GYM-100 asks):
- `check-home.py` 10 times at each of the three sizes. It ran 2 times at each.
- `check-calendar.py browser` 10 times at each size. It ran once at each.
- `check-a11y.py` over every screen. Only the four Home entries ran (`--only /`).
- **Other checks that still expect the old Home and were neither updated nor run.** They start a flow by tapping a muscle group tile and Next on Home, or read Home's goal tag, Start workout, Last session or Not trained lately, so they will fail until they start from the Muscle group page (GYM-307) or are re-pointed: `check-shell.py` (lines 160 and 164), `check-back.py` (line 115), `check-workout-settings.py` (the goal tag and message on Home), `check-coach.py`, `check-joining.py`, `check-pick.py` (its Home steps), `check-finish.py`, `check-not-trained.py` browser part (the card on Home), `check-stats.py`, `check-today-plan.py`, `check-your-workout.py`, `check-saved-search.py`, `check-exercise-order.py`, `check-flow-sheets.py` and `scripts/e2e/check-e2e.py`. This is best done when this branch and gym-307-nav are put together.
- A server build (`EXPO_PUBLIC_USE_SERVER=1`): the two blocks call the same server functions as the Stats and Leaderboard screens, but that path was not run in a browser here.
- iPhone and Android. Only the web export was run.

**Not built or not written:**
- No before pictures, no highlighted visual diff and no screen recording.
- Saved workouts' See all cannot show with the stand-in data (it holds at most three saved workouts); its rule is covered by the unit test only.
- The plan for a day (`plannedDays`, `plannedSaved`) is not saved to the server and does nothing on the day itself (see Needs Ryan 10).
- `frontend-tickets.md` has no sections for GYM-302 to GYM-306 yet and the wire diagram is not updated: GYM-311 owns both right now. What the diagram needs is listed above.
- `docs/decisions.md` and CLAUDE.md still describe the old Home (seven tiles, Today card). Not edited here.
- No GitHub issue was created, edited or closed. Nothing was pushed.

## How to undo
`git revert` the commits of this branch, newest first. Nothing in the database, the server or the packages changed.
