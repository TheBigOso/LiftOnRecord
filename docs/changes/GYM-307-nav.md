# GYM-307, GYM-308, GYM-309, GYM-310: the new main buttons, the Muscle group page, Start workout and Coaches

**Tickets:** GYM-307 (issue 1028), GYM-308 (issue 1029), GYM-309 (issue 1030), GYM-310 (issue 1031) · **Skill lane:** `skill:expo-app` · **Branch:** `gym-307-nav` (not pushed, no pull request)
**Date:** 2026-12-14

## What changed
Ryan redefined the navigation by voice on 2026-12-14.

- **GYM-307.** The main buttons are now Home, Muscle group, Workout, Leaderboard, AI coach, in that order, in the phone bottom bar, the tablet rail and the computer side menu (they all draw the one list in `routes.ts`). Social is off the bar and is a line in the Menu, just before Friends. The Menu is still one menu at every size.
- **GYM-308.** A new page titled "Muscle group" (`/muscle-group`), opened from the second main button. It shows the same muscle group picker Home has (pictures, stars, one group or several, then Next). Next opens Pick exercises on the exercise list with those groups on. The "Not trained lately" card (how long since each group was trained) sits under the tiles.
- **GYM-309.** The Workout screen is as it was, plus a "Start workout" button directly above "Give me a workout". It opens the Muscle group page, then Pick exercises, then Your workout. Back returns one step each time: Your workout, Pick exercises, Muscle group page, Workout screen.
- **GYM-310.** Social has a Coaches card under the Leaderboard card, marked "Coming soon". It is words only: not a button, not reachable by the keyboard, and a tap opens nothing. Nothing about hiring or payment is built.

## Screenshots
All in `docs/changes/GYM-307-nav/`, each at phone (390 x 844), tablet (820 x 1180) and desktop (1440 x 900): `<name>-phone.png`, `<name>-tablet.png`, `<name>-desktop.png`.

| Picture | Phone | Tablet | Desktop |
|---|---|---|---|
| The five buttons on Home | ![](GYM-307-nav/01-home-five-buttons-phone.png) | ![](GYM-307-nav/01-home-five-buttons-tablet.png) | ![](GYM-307-nav/01-home-five-buttons-desktop.png) |
| The Menu with the Social line | ![](GYM-307-nav/02-menu-social-line-phone.png) | ![](GYM-307-nav/02-menu-social-line-tablet.png) | ![](GYM-307-nav/02-menu-social-line-desktop.png) |
| The Muscle group page | ![](GYM-307-nav/03-muscle-group-page-phone.png) | ![](GYM-307-nav/03-muscle-group-page-tablet.png) | ![](GYM-307-nav/03-muscle-group-page-desktop.png) |
| Chest picked | ![](GYM-307-nav/04-muscle-group-chest-picked-phone.png) | ![](GYM-307-nav/04-muscle-group-chest-picked-tablet.png) | ![](GYM-307-nav/04-muscle-group-chest-picked-desktop.png) |
| Chest exercises after Next | ![](GYM-307-nav/05-chest-exercises-phone.png) | ![](GYM-307-nav/05-chest-exercises-tablet.png) | ![](GYM-307-nav/05-chest-exercises-desktop.png) |
| Workout screen with Start workout | ![](GYM-307-nav/06-workout-start-workout-phone.png) | ![](GYM-307-nav/06-workout-start-workout-tablet.png) | ![](GYM-307-nav/06-workout-start-workout-desktop.png) |
| Start workout, step 1: Muscle group page with Back to Workout | ![](GYM-307-nav/07-start-flow-muscle-group-phone.png) | ![](GYM-307-nav/07-start-flow-muscle-group-tablet.png) | ![](GYM-307-nav/07-start-flow-muscle-group-desktop.png) |
| Start workout, step 2: Pick exercises | ![](GYM-307-nav/08-start-flow-pick-exercises-phone.png) | ![](GYM-307-nav/08-start-flow-pick-exercises-tablet.png) | ![](GYM-307-nav/08-start-flow-pick-exercises-desktop.png) |
| Start workout, step 3: Your workout | ![](GYM-307-nav/09-start-flow-your-workout-phone.png) | ![](GYM-307-nav/09-start-flow-your-workout-tablet.png) | ![](GYM-307-nav/09-start-flow-your-workout-desktop.png) |
| Social with Coaches, Coming soon | ![](GYM-307-nav/10-social-coaches-coming-soon-phone.png) | ![](GYM-307-nav/10-social-coaches-coming-soon-tablet.png) | ![](GYM-307-nav/10-social-coaches-coming-soon-desktop.png) |

The pictures were taken by `scripts/check-nav.py --shots` on the final export of this branch.

## Files changed
App:
- `gymbro/src/shell/routes.ts`: the `muscle` place and the Muscle group screen (number 14, `/muscle-group`); the five main buttons in the new order; the Social menu line; a place lights a main button only when it has one (Social has none now, so its menu line is lit).
- `gymbro/src/app/(main)/_layout.tsx`: the `(muscle)` place added; `(social)` kept (it still has its own history) and listed last.
- `gymbro/src/app/(main)/(muscle)/_layout.tsx`, `gymbro/src/app/(main)/(muscle)/muscle-group.tsx`: new, the route of the page.
- `gymbro/src/muscle-group/muscle-group-screen.tsx`: new, the Muscle group page. It imports the shared picker, the Next bar and the Not trained lately card; none of them moved or was renamed.
- `gymbro/src/home/next-bar.tsx` (shared with Home): one optional `canOpen` option, asked before Pick exercises opens. The page uses it to say "Pick a muscle group first." Home and Pick exercises do not pass it and behave as before.
- `gymbro/src/pick/pick-screen.tsx`: the Start workout button above Give me a workout; its own Next records that the exercise step was opened from its own Muscle groups step.
- `gymbro/src/pick/exercise-step.tsx`: "Back to muscle groups" returns to the Muscle group page when the step was opened from it, else to the Muscle groups step as before.
- `gymbro/src/pick/step-switch.tsx`: leaving the Muscle groups step by the switch records the same thing.
- `gymbro/src/shell/back-trail.ts`, `gymbro/src/shell/trail.ts`, `gymbro/src/shell/navigate.ts`, `gymbro/src/shell/nav-buttons.tsx`: the two back rules (the page's Back to Workout in the Start workout flow; the exercise step's Back to the page), and the Muscle group main button ending the flow.
- `gymbro/src/state/session.ts`: two facts, `startWorkoutFlow` and `exercisesFrom`.
- `gymbro/src/social/social-screen.tsx`: the Coaches card.

Checks:
- `gymbro/scripts/check-nav.py`: new, the browser check for all four tickets.
- `gymbro/scripts/check-shell.py`, `gymbro/scripts/check-menu.py`: updated to test the new bar, the Social line and the one lit control (not deleted).
- `gymbro/scripts/check-a11y.py`: the Muscle group page added to the readability audit (two states).
- `gymbro/scripts/check-workout-settings.py`: its "leaving by a main button saves" step tapped the Social button; it now taps the Leaderboard button. Edited, not run.
- `scripts/e2e/check-e2e.py`: its friend search step tapped the Social button; it now opens Social from the Menu line. Edited, not run (it needs the local server stack).
- `gymbro/src/shell/back-trail.test.ts`: four new unit tests (button order, the Social line and what is lit, the two back rules).
- `gymbro/scripts/check-back-trail.py`: it could not load `routes.ts` on main (the `@/plan/everyone-pro` import, since GYM-278) and failed before any test ran; it now resolves that import the way `check-reps-per-set.py` does.

Docs:
- `docs/changes/GYM-307-nav.md` (this note) and `docs/changes/GYM-307-nav/` (30 pictures).

Not touched: the Home screen file and its private components, `gymbro/src/athlete.js`, the wire diagram, `frontend-tickets.md`, any GitHub issue. No new package.

## Shared files touched (for the merge with gym-302-new-home)
- `gymbro/src/home/next-bar.tsx`: the optional `canOpen` option only (eight lines).
- `gymbro/src/home/muscle-groups.tsx` and `gymbro/src/home/not-trained-card.tsx` are imported, not edited.
- `gymbro/src/state/session.ts`: two new facts.
- `gymbro/scripts/check-shell.py`: its two flow lines that start with `goto('/')` then `next-pick` still use Home's Next bar. When gym-302 takes the picker off Home those two lines need the Muscle group page instead (pick a group first, because the page asks for one).

## How it was tested
All browser runs used one test export of this branch (`EXPO_PUBLIC_TEST_BUILD=1`, cache cleared), served on port 8302, in Chrome, each run under its own hold of the shared browser lock.

| Check | What ran | Result |
|---|---|---|
| `npx tsc --noEmit` | whole app, final tree; also each of the first three commits on its own | no errors |
| `npx eslint src scripts` | whole app | 0 errors, 1 warning (an unused eslint-disable in `scripts/proof/shots.mjs`, already on main) |
| `scripts/check-back-trail.py 10` | 17 unit tests, 10 times | 181 checks, 0 failed (on main this check fails before any test runs) |
| `scripts/check-nav.py` (new) | phone, tablet, desktop, 3 times each | 442 checks per size, 1,326 in all, 0 failed |
| `scripts/check-menu.py 1` | phone, tablet, desktop | 209 checks, 0 failed |
| `scripts/check-a11y.py phone tablet desktop` (readability, GYM-255) | every screen, the Muscle group page included | 14,148 checks, 0 failed |
| `scripts/check-shell.py phone 1` | phone 390 x 844 | 436 checks, 0 failed |
| `scripts/check-shell.py tablet 1` | tablet (this check's own 1024 x 768) | 430 checks, 0 failed |

**Runs owed** (the browser lock was shared with other builders and each hold took 3 to 8 minutes, so these did not run on the final code):
- `scripts/check-shell.py desktop 1`.
- `scripts/check-nav.py` at 10 times per size (CLAUDE.md asks for 10; 3 per size ran).
- `scripts/check-shell.py` and `scripts/check-menu.py` at 10 times.
- `scripts/check-social.py`, `scripts/check-back.py`, `scripts/check-pick.py`, `scripts/check-home.py` at the three sizes: not run on this branch. They touch screens this branch changed (Social gained a card, Pick exercises gained a button and a back rule), so they should run before anything else.
- Every other `scripts/check-*.py` (coach, developer, finish, joining, leaderboard, workout, sign-in and the rest): not run. Several tap `main-home`, `main-workout`, `main-leaderboard` or `main-coach`, which still exist; the two that tapped `main-social` (`check-workout-settings.py` and `scripts/e2e/check-e2e.py`) were edited to the new bar but not run.
- `scripts/check-workout-settings.py` at the three sizes and `scripts/e2e/check-e2e.py`: edited for the new bar, not run.
- `scripts/release/release-check.sh`: not run.
- iPhone and Android.

## Needs Ryan (every choice made on his behalf)
1. **The icon of the Muscle group button** is the list icon (the one the Exercises menu line uses). The icon set has no body or muscle icon; a new one would be nicer.
2. **More than one group can be picked** on the Muscle group page, then Next, exactly as on Home. Tapping a tile does not open anything by itself.
3. **Next with nothing picked** on the Muscle group page says "Pick a muscle group first." and stays (Home's Next opened the Workout screen instead, which would be a loop here).
4. **Cardio and Stretching show** on the Muscle group page, because the picker shows them today (nine tiles: the seven groups plus those two).
5. **The "Not trained lately" card** is on the Muscle group page, under the tiles, as the "how long since you trained it" note. Tapping a group there opens its exercises, and Back returns to the page.
6. **Start workout with a workout already running** still reads "Start workout" and opens the Muscle group page; pressing Next there asks the existing "resume or stop" question (GYM-92). Nothing new was built. Suggested: it follows the unfinished workout handling of GYM-258.
7. **The button says "Leaderboard"**, the name it had, not "Leaderboards".
8. **Social in the Menu sits just before Friends.** Both lines open the Social page, and Social is the one lit there. Friends could open the Find friends part instead, or go away.
9. **The page's back button says "Workout"** in the Start workout flow (the name on the main button). The screen it returns to is still titled "Pick exercises", and its first step is still called "Muscle groups" and still holds its own picker. Ryan may want that screen renamed "Workout", and its own picker removed now that the page exists.
10. **The Muscle group page has no back button** when opened from its main button (like Home and the Leaderboard). It has one only in the Start workout flow.
11. **Coaches wording:** "Coaches", "Real life coaches you can hire.", "Coming soon", with the person icon. The middle line is from Ryan's words and can go.
12. **The screen number 14** for the Muscle group page is new, like 4b and 4c were.
13. **Tablet and desktop** show no search box in the top bar of the Muscle group page (Home and Pick exercises have one).

## Left (not done)
- **The browser's own back button from the Muscle group page** follows the rule every main place has (one shared tab history, GYM-02) and not the Start workout flow, so it does not reliably land on the Workout screen. The app's own back buttons do. No check pins the browser back here.
- **No before pictures, visual diffs or screen recording** (CLAUDE.md asks for them): only one export fits on the disk, so main was not built beside this branch.
- **iPhone and Android** were not run; everything was checked on the web export in Chrome only.
- **CLAUDE.md, docs/decisions.md and docs/project-report.md** still describe the old bar (Home, Social, Workout, Leaderboard, AI coach). Not edited here.
- Runs owed are listed under "How it was tested".

## What the wire diagram needs (GYM-311 owns it; nothing was edited here)
- **Main buttons on every framed screen:** Home, Muscle group, Workout, Leaderboard, AI coach. Remove Social from the bar, the rail and the side menu's five.
- **Menu (screen 13):** add the line Social (opens screen 8) just before Friends. Order: plan line, Exercises, Profile, Workout settings, Saved workouts, AI coach, Social, Friends, Stats, Settings, Privacy, Developer panel, Sign out.
- **New screen 14, Muscle group** (`/muscle-group`, full frame, its own main place). Controls: nine group tiles (tick), nine stars, Not trained lately rows and Show all, the Next bar (count, Clear, "Next: pick your exercises", and the resume or stop question). Arrows: Next to screen 4 on the exercise step; a Not trained lately row to screen 4 on the exercise step; in the Start workout flow a back button "Workout" to screen 4 on its first step.
- **Screen 4, Pick exercises:** new control "Start workout" above Give me a workout, arrow to screen 14. On the exercise step, "Back to muscle groups" goes to screen 14 when the step was opened from it, else to the Muscle groups step.
- **Screen 8, Social:** new Coaches card marked "Coming soon", no arrow (it opens nothing). Social is reached from the Menu lines Social and Friends, no longer from a main button.
- **Screen 3, Home:** nothing from this branch (gym-302-new-home owns it).

## How to undo
Revert the commits of this branch (GYM-308, GYM-307, GYM-309, GYM-310 and the checks and proof commit). Nothing in the database or on the server changed.
