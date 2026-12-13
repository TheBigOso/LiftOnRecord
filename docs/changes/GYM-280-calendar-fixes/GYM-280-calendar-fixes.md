# GYM-280.3: the Home calendar defects the validation run found

**Ticket:** GYM-280 (Home: plan workouts on coming days in the week calendar, show the last two days, and put Home in a new order) · **Skill lane:** `skill:expo-app` · **Branch:** gym-280-calendar-fixes
**Date:** 2026-12-12
**Answers:** the validation report `docs/validation` run of 2026-12-12 (verdict FAIL), defects 1, 2, 5, 6, 7 and 11.

## What changed
On a touch screen a tap on any day of the week strip now picks that day instead of jumping to next week, and a
swipe moves one week in the direction it was made. On a phone the day's card is brought into view when a tap
changes it, so something visibly happens. Home opens on today rather than on the last day trained, today moves to
the new day at midnight without a reload, the picked day is announced to a screen reader, and every weight on Home
is in the person's own unit.

## Why
The validation run of GYM-280 failed on four points and listed two more. These six are fixed. Two things it asked
for are left for Ryan and written up as open sub-tasks under GYM-280 (see "Not done" below).

## The six defects, and the fix for each
| Defect from the report | Fixed by |
|---|---|
| 1 High. Touch on the web: a tap on any day in the strip jumped to next week, and swipes only went forward. | The strip read `event.nativeEvent.pageX`, which a browser touch event does not carry, so the distance was not a number, every comparison was false and the code fell through to "page forward". New `gymbro/src/home/swipe.ts`: `pointOf` reads the point from any shape an event arrives in (a React Native touch event, a web TouchEvent where the point sits only in `changedTouches`, a PointerEvent or a MouseEvent) and gives null when it cannot find one; `swipeStep` pages only past 50 points sideways and only when the move is more sideways than up and down, and answers 0 whenever there is any doubt. A tap moves almost nothing, so it pages nothing and the day it is on is picked. Mouse drags on the web go through the same two functions by way of pointer events. |
| 2 High on a phone. Tapping a day changed a card 1,299 px down that nobody could see. | `useWeek` counts the taps that pick a day, and Home scrolls the day's card into view on a phone whenever that count goes up (`gymbro/src/app/(main)/(home)/index.tsx`). Ryan's order is untouched: the card still sits under the muscle group tiles. Tablet and computer already show the card, so nothing scrolls there. |
| 5 Medium. With no tap the day shown was the last day trained, not today. | New pure `selectedDay` in `calendar.ts` puts today before the newest trained day. A week gone by still opens on its newest trained day, a week ahead on its first day, and a tap still wins. |
| 6 Medium. "Today" did not move at midnight until a reload. | New `useToday` in `day-workouts.tsx` with the new pure `msToNextDay` in `calendar.ts`: it waits for the next local midnight and also reads today again every 20 seconds, so a clock the device moves is caught too. `useWorkoutDays` uses it instead of reading `todayKey()` once per render, which the React Compiler was free to keep. |
| 7 Low. The picked day was not announced. | `aria-selected` on the seven day cells and on the two last-two-days buttons. `accessibilityState` alone did not reach the page on the web. |
| 11 Note. The day's card said lb while Favorites and Recent workouts said kg. | `setsText` and `favoriteLine` in `history.ts` and the Last session card now take the person's unit and use the same conversion as the day's card, so the same lift reads the same everywhere on Home. |

## Screenshots
Real touch events, not a mouse: each "after" picture is a touch tap on Sunday in the strip.

| | Phone (390x844) | Tablet (820x1180) | Desktop (1440x900) |
|---|---|---|---|
| Before, Home as it opens | ![](before-phone-1-home-top.png) | ![](before-tablet-1-home-top.png) | ![](before-desktop-1-home-top.png) |
| Before, after a touch tap on Sunday | ![](before-phone-2-touch-tap-sunday.png) | ![](before-tablet-2-touch-tap-sunday.png) | ![](before-desktop-2-touch-tap-sunday.png) |
| After, Home as it opens | ![](after-phone-1-home-top.png) | ![](after-tablet-1-home-top.png) | ![](after-desktop-1-home-top.png) |
| After, after a touch tap on Sunday | ![](after-phone-2-touch-tap-sunday.png) | ![](after-tablet-2-touch-tap-sunday.png) | ![](after-desktop-2-touch-tap-sunday.png) |

What the same script measured on each build, which is the defect and the fix in numbers:

```
Before (main at d0a3e8ad), a touch tap on Sunday 13 in "This week":
  phone    week title 'Next week' | day 'Sunday, December 20' | day card top 1299 of 844 | aria-selected [None x 7]
  tablet   week title 'Next week' | day 'Sunday, December 20' | day card top  762 of 1180 | aria-selected [None x 7]
  desktop  week title 'Next week' | day 'Sunday, December 20' | day card top  762 of 900 | aria-selected [None x 7]

After (this branch), the same touch tap:
  phone    week title 'This week' | day 'Sunday, December 13' | day card top  372 of 844 | aria-selected [false x 6, true]
  tablet   week title 'This week' | day 'Sunday, December 13' | day card top  762 of 1180 | aria-selected [false x 6, true]
  desktop  week title 'This week' | day 'Sunday, December 13' | day card top  762 of 900 | aria-selected [false x 6, true]

With no tap at all, the day under the muscle groups reads 'Friday, December 11' before (yesterday) and
'Saturday, December 12' after (today), on a sandbox clock of Saturday, December 12, 2026.
```

## How it was tested
All of these were run on this branch's test build (`EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`), served
locally and driven with Playwright and Chrome, headless, on a sandbox clock of Saturday, December 12, 2026. Every
browser run was held under the shared `/tmp/gym-heavy.lock`, one run per hold.

| Check | Size | Runs asked | Runs done | Checks a run | Result |
|---|---|---|---|---|---|
| `scripts/check-calendar.py 10` (unit, five time zones) | none | 10 | 10 | 20 unit tests (200 in all) | PASS, 0 failures |
| `scripts/check-calendar.py browser phone 3` (real touch events) | 390x844 | 3 | 3 | 184 | PASS, 0 failures |
| `scripts/check-calendar.py browser tablet 3` (real touch events) | 820x1180 | 3 | 3 | 184 | PASS, 0 failures |
| `scripts/check-calendar.py browser desktop 3` (real touch events) | 1440x900 | 3 | 3 | 184 | PASS, 0 failures |
| `scripts/check-home.py phone 3` | 390x844 | 3 | 3 | 535 | PASS, 0 failures |
| `scripts/check-home.py tablet 3` | 820x1180 | 3 | 3 | 540 | PASS, 0 failures |
| `scripts/check-home.py desktop 3` | 1440x900 | 3 | 3 | 540 | PASS, 0 failures |

- `npx tsc --noEmit`: clean.
- `npx expo lint`: clean, no errors and no warnings.
- `scripts/release/release-check.sh`: release export with no test flag, 389 web files, 64 bundles scanned, 0 hits.
  RELEASE CHECK PASSED.
- `design-source/wire-diagram/build/verify.py` after `build_data.py` and `build_html.py`: RESULT all checks passed
  (38 screens and lanes, 1000 controls, 276 tickets, 899 GitHub issues).
- The three Home weight lines read the same at all three sizes, which is what `check-home.py` now asks for:
  "Yesterday: 4 sets of 8 at 154.3 lb", "7 sets, 4,937.6 lb moved", "+1,300.1 lb from last time".
- Two of the new browser checks earned their keep while this was being built: they caught a mouse drag that ended
  off the strip and so never paged the week, and then a plain mouse click on a day that stopped picking it once
  pointer capture was used. Both are fixed.
- Not done: the new browser checks were not run against main itself. The run queued for it lost its build to a
  disk cleanup while it waited on the shared lock. The before screenshots and the numbers above were taken from
  main's own build and show all four defects, so the before side is proven by those instead.
- [x] Checked on: Chrome (headless, web export). Not checked: iPhone, Android, iPad or Android tablet hardware,
  Edge, Safari, Firefox, Expo Go.
- [ ] Acceptance items in GYM-280: four of the five can be ticked from this run; the fifth, planning a saved
  workout, is left for Ryan (GYM-280.5).

## Code diff in plain words
The gesture reading moved out of the component into two pure functions that can be tested without a browser, and
they now refuse to page the week unless they can actually read a clear sideways move. Which day the strip shows
with no tap, and when today changes, also moved into pure functions. Home gained a scroll to the day's card on a
phone, the day buttons gained one accessibility attribute, and three places on Home that printed kilograms now
take the person's unit.

## Files changed
- `gymbro/src/home/swipe.ts`: new. `pointOf`, `swipeStep`, `swipeBetween` and the two thresholds.
- `gymbro/src/home/week-strip.tsx`: the swipe and tap handling uses them (touch and mouse, web and native); `aria-selected` on the day cells and the last-two-days buttons; `useWeek` uses `selectedDay` and counts the taps that pick a day.
- `gymbro/src/home/calendar.ts`: new `msToNextDay` and `selectedDay`.
- `gymbro/src/home/day-workouts.tsx`: new `useToday`, used by `useWorkoutDays`.
- `gymbro/src/app/(main)/(home)/index.tsx`: brings the day's card into view on a phone after a tap; the ScrollView and the card's place are measured for it.
- `gymbro/src/home/history.ts`: `setsText` and `favoriteLine` take the person's unit.
- `gymbro/src/home/exercise-lists.tsx`: Favorites and Recent workouts pass that unit.
- `gymbro/src/home/last-session.tsx`: the Last session numbers and the change are in the person's unit.
- `gymbro/src/coach/side-panel.tsx`: follows the new `lastSessionNumbers` signature.
- `gymbro/src/home/calendar.test.ts`: four new unit tests (20 tests a run, up from 16).
- `gymbro/scripts/check-calendar.py`: new browser mode driving real touch events; the unit mode is unchanged.
- `gymbro/scripts/check-home.py`: tablet is now 820x1180 (the old 1024x768 is `tablet1024`); the Home weight lines are lb.
- `frontend-tickets.md`: the GYM-280 section, in the three parts of `docs/tickets/TEMPLATE.md`, with Ryan's words of 2026-12-11 and the two open sub-tasks.
- `design-source/wire-diagram/build/ticket-status-2026-12-12.json`: the GYM-280 record and two of its controls say what the strip does now.
- `design-source/wire-diagram/build/tickets-extra.json`: the GYM-280 stand-in text dropped, because the ticket is in `frontend-tickets.md` now.
- `design-source/wire-diagram/data.json`: rebuilt from those inputs (`build_data.py`, `build_html.py`, `verify.py` passes).
- `docs/changes/GYM-280-calendar-fixes/`: this note and the before and after screenshots.

Not touched: `gymbro/src/athlete.js`, and nothing was added to `package.json`.

## Not done, left for Ryan (open sub-tasks under GYM-280)
- **GYM-280.4** Plans survive a reload and a restart. A plan made on Friday for Sunday is still gone when the app is
  closed, which is defect 3 of the report. It needs Ryan's answer first on where a plan is kept (the phone only or a
  new server table), then a table with row-level security, a migration and the sync queue. Not built.
- **GYM-280.5** Planning a saved workout on a day, not only muscle groups, which Ryan's own words ask for ("pick
  muscle groups or a saved workout"); defect 4 of the report. It waits on the same storage answer. Not built.
- Also still open from the report, and not part of this change: the extra blocks between the day and favorites
  (defect 9), the wording of the day's muscle groups (defect 8), and the Home week title opening Workout history
  without a browser history entry (note 10, a GYM-272 matter).
- A real iPhone and a real Android phone were not used here, only the web export in headless Chrome. The gesture
  code takes the point from a native touch event as well, and the unit tests cover that shape, but the feel of a
  swipe on a phone is still unproven.

## How to undo
Revert the commits on branch gym-280-calendar-fixes. Nothing outside the app and the documents changed, and there
is no migration or data change to undo.
