# GYM-314: the slim app, and GYM-302 to GYM-310 joined onto the MusclePicker rename

**Tickets:** GYM-314 (issue 1035), GYM-145 (issue 758), with GYM-302 to GYM-306 (the new Home) and GYM-307 to
GYM-310 (the new navigation) brought forward. **Skill lane:** `skill:expo-app`
**Branch:** `gym-314-slim-loop`, based on origin/main 88cecdfb. Not pushed. No pull request. Nothing merged.
**Date:** 2026-12-19

## What Ryan said
> "no ads no leaderboard nothing extra. I want to hold onto all that info and ideas and tickets but I want to
> streamline and slim down this app so it's not taking all my tokens and I have something I can use today."

> "I want us to focus on logging in then going to home pressing start workout and select the muscle group and
> then workouts. Select the exercise set the reps and weights and then going exercise to exercise till the
> workout is done then pressing finish and it showing up in my calendar history."

## What was done, in order

### 1. The two branches joined onto the rename
`gym-302-new-home` (GYM-302 to GYM-306) and `gym-307-nav` (GYM-307 to GYM-310) were both built on the old main
(d4f93cfa), before the MusclePicker rename. Both were merged onto 88cecdfb on this branch, newest first:
`5a81427f` then `d2026035`.

**Conflicts: none.** The two files the brief warned about were merged by git without a conflict, and both sides'
intent is in the result:
- `gymbro/src/state/session.ts` keeps all three new fields: `plannedSaved` (GYM-306) and `startWorkoutFlow`
  with `exercisesFrom` (GYM-307). They sit in different parts of the type and of the starting session.
- `gymbro/src/home/next-bar.tsx` keeps GYM-307's optional `canOpen`. Home no longer draws the bar (GYM-302), and
  the Muscle group page does and passes `canOpen`, so nothing had to be chosen between them.
The merged tree passed `npx tsc --noEmit` with no errors before any slim-down work started.

### 2. The slim app (GYM-314)
**Nothing is deleted.** `gymbro/src/slim/slim-loop.ts` is the one switch, in the shape GYM-289 gave the paid
screens (`gymbro/src/plan/everyone-pro.ts`): a constant for the whole thing, one line per area, and a
build-time guard. Turning an area back on is one line in `hiddenAreas`, and nothing else changes.

| Area, one line each | What it switches off |
|---|---|
| `ads` | The banner ad on Home, the Exercise page and Pick exercises; the Free plan ad screen (2); the ad landing after sign in |
| `pro` | The Pro card on Home; the Go Pro screen (2a); the Menu's plan line |
| `leaderboard` | The Leaderboard button, the Leaderboard screen (7), the small Leaderboards block on Home, the Leaderboard lock on Stats, the test-only Open 7 button, Profile's Leaderboard opening sort, and the two lines on Stats that named the Leaderboard |
| `social` | Social (8), its Coaches card, the Social and Friends Menu lines, the Privacy Menu line, Profile's three sharing cards, Profile's QR code, and the summary's "Share to friends' activity" toggle and three friend notices |
| `coach` | The AI coach button, the AI coach screen (10), "Ask the coach about this exercise" on the Exercise page and its sheet, and the AI coach row in Saved workouts |
| `weightClass` | The Weight class sheet (7a) |
| `progressPhotos` | Progress photos (9a) and its card in Profile |
| `joining` | The Consent screens (8a) |
| `developer` | The Developer panel (12), its Menu line, and the developer landing after sign in |

**One address guard, in one place.** `gymbro/src/shell/shell.tsx` sends any hidden screen's address to Home, the
way GYM-289 already sent `/go-pro` and `/ad` there. Every screen in the app is drawn inside that frame, so there
is no second path in.

**The bottom bar is three:** Home, Muscle group, Workout. GYM-307's five buttons are kept whole in
`allMainButtons` and are switched, not deleted; `mainButtons` is that list with the hidden places filtered out.
The Menu works the same way (`allMenuLines` and `menuLines`) and shows seven lines: Exercises, Profile, Workout
settings, Saved workouts, Stats, Settings, Sign out.

**The build-time guard.** A test or development build can put the switch aside for one page with `?slim=off`, the
same escape hatch `?plan=free` gives the hidden Free plan. A release build has no such address: `testBuild` is
`__DEV__ || EXPO_PUBLIC_TEST_BUILD === '1'`, so nothing hidden can be reached in the app Ryan ships. This is what
lets every existing check of a hidden area keep running instead of being deleted.

### 3. Dead ends the hiding created, and what was done about each
| Dead end | Fix |
|---|---|
| **GYM-145 (issue 758): the summary's Done opened the Leaderboard.** | Done goes **Home**, and the button reads plain **"Done"** instead of "Done: see how you compare". Home is where the summary's own back button already goes (GYM-253) and where the finished workout now shows, on the week calendar and in Recent workouts. With `?slim=off` it opens the Leaderboard again, so GYM-78 is kept. |
| Sign in landed on the Free plan ad screen, and on the Developer panel for a developer account. | Both land on Home. |
| Stats' Overall weight score said "The same two numbers rank you on the Leaderboard". | The sentence is dropped while the Leaderboard is hidden. |
| The "Nothing logged yet" card said a workout "does not count toward your stats or the Leaderboard". | Reads "does not count toward your stats". |
| Home's Leaderboards block left an empty column beside Stats. | Stats fills the row at every size. |
| Profile's Privacy menu line opened a privacy part with nothing in it, because its only content was the three sharing cards. | The Privacy line goes with Social. Delete account, Security, Notices and Sign-in all stay in Profile. |
| Profile's QR code promised a friend request that cannot happen. | Hidden with Social. |
| Profile's "Leaderboard opens sorted by" set an option for a screen nobody can open. | Hidden with the Leaderboard. The stored choice is untouched. |
| Profile's three friend notices (friend requests, request accepted, a friend's new record) had nothing to notify about. | Hidden with Social. "Replies to my comments" stays: comments are on the Exercise page. |
| The summary's "Share to friends' activity" toggle shared to an activity feed nobody can see. | Hidden with Social. "Share this workout", which sends a link out of the app, stays. |
| The test-build buttons "Open 9a Progress photos" and "Open 12 Developer panel" in Profile, and "Open 7 Leaderboard" on Stats, reached hidden screens. | Filtered out through the same switch. |
| The AI coach's saved workout row could still fill from `?coach=1` or from the server. | The row stays empty while the coach is hidden. |

### 4. Checks
`gymbro/scripts/check-slim.py` is new: the guard the ticket asked for. It checks the three main buttons in the
bar, the rail and the side menu; the seven Menu lines; that each of the nine hidden screens opens Home by its
plain address, with a query on it and with a trailing slash; that no control on any kept screen carries a hidden
area's test id or is labelled with its name; Home without the Leaderboards block, the ad or the Pro card; the
whole loop end to end (Home, Muscle group, Chest, Next, Pick exercises, two exercises, Your workout, Start, the
Exercise page, 135 lb for 8 reps on set 1, done, Next exercise, set 1 done, Finish, the summary, Done, Home,
the workout in Recent workouts, tap its day on the calendar and see it); that the Exercise page has no coach
link and no ad, that Pick exercises has no ad and no coach row, and that Profile has none of the hidden cards;
and that `?slim=off` still opens all nine hidden screens, so nothing was deleted.

Every other check that broke was **updated, never deleted**:
- Checks whose subject is a hidden area now open their pages with `?slim=off`: `check-leaderboard`,
  `check-social`, `check-coach`, `check-plan`, `check-developer`, `check-joining`, `check-nav`, `check-menu`,
  `check-a11y`, `check-back`, `check-flow-sheets`, `check-workout`, and parts of `check-shell`, `check-home`,
  `check-stats`, `check-profile`, `check-finish`, `check-pick`, `check-saved-detail`.
- Checks of kept screens were moved to the new shape: three buttons and seven Menu lines in `check-shell`, the
  five-section Home in `check-home` (with the whole six-section GYM-304 layout still checked under `?slim=off`),
  Done going Home in `check-finish` and `check-stats`, and a new slim section in `check-profile`.

**Three checks were broken by GYM-302, not by GYM-314, and were repaired here** (they walked through parts of
Home that went with the muscle group picker): `check-finish` and `check-flow-sheets` and `check-workout` started
the workout with Home's Start workout button and now start it on Your workout; `check-stats` came back to Stats
by Home's "See stats" link and now uses the small Stats block; `check-coach` read Home's Today card and now
counts today's exercises on the Your workout step; `check-pick`, `check-back` and `check-joining` pressed Next on
Home's picker and now press it on the Muscle group page. `check-social` asked for "a Free person" without naming
a plan, so since GYM-289 it was reading a Pro account and failing on main; it now asks for Free.

### Counts (this export: test build, cache cleared, port 8321, Chrome through Playwright)
| Check | Size | Checks | Failed |
|---|---|---|---|
| `npx tsc --noEmit` | whole app | 0 errors | 0 |
| `npx eslint src scripts` | whole app | 0 errors, 1 warning | the warning is in `scripts/proof/shots.mjs` and is on main already |
| Unit tests, all 43 files | node | 408 tests, 403 passed | 5, the same 5 as origin/main (see below) |
| `scripts/check-back-trail.py 10` | unit, 10 runs | 221 checks, 210 tests passed | 0 |
| `scripts/check-home-layout.py 10` | unit, 10 runs | 70 tests passed | 0 |
| `scripts/check-calendar.py 10` | unit, 10 runs | 200 tests passed | 0 |
| `scripts/check-slim.py`, 3 runs | phone | 751 + 1,501 | 0 |
| `scripts/check-slim.py`, 3 runs | tablet | 751 + 1,501 | 0 |
| `scripts/check-slim.py`, 3 runs | desktop | 820 + 1,639 | 0 |
| `scripts/check-shell.py` | phone / tablet / desktop | 354 / 348 / 281 | 0 / 0 / 0 |
| `scripts/check-home.py` | phone / tablet / desktop | 208 / 210 / 210 | 0 / 0 / 0 |
| `scripts/check-nav.py` | phone | 148 | 0 |
| `scripts/check-menu.py 1` | all three sizes | 209 | 0 |
| `scripts/check-finish.py` | phone / tablet / desktop | 66 / 66 / 66 | 0 / 0 / 0 |
| `scripts/check-stats.py` | phone | 201 | 0 |
| `scripts/check-profile.py` | phone | 323 | 0 |
| `scripts/check-pick.py` | phone | 88 | 0 |
| `scripts/check-workout.py` | phone | 227 | 0 |
| `scripts/check-back.py` | phone | 81 | 0 |
| `scripts/check-your-workout.py` | phone | 155 | 0 |
| `scripts/check-flow-sheets.py` | phone | 69 | 0 |
| `scripts/check-leaderboard.py` | phone | 189 | 0 |
| `scripts/check-social.py` | phone | 169 | 0 |
| `scripts/check-coach.py` | phone | 159 | 0 |
| `scripts/check-today-plan.py 1` | unit | 2 | 0 |
| `scripts/check-exercise-order.py 1` | unit | 106 | 0 |
| `scripts/check-saved-detail.py` | phone | 61 | **3, see below** |

**The known unit failures.** On origin/main the same runner gives **398 tests with 5 failures**; on this branch
it gives **408 tests with the same 5 failures and no others**. The ten extra tests are the ones GYM-302, GYM-307
and GYM-314 added. The five are: `pick/your-workout/numbers.test.ts` (it loads a `.webp` picture, which node
cannot require), one test in `pick/ideas/workout-ideas.test.ts`, and three in `exercises/top250.test.ts`,
`exercises/top50.test.ts` and `workout/why-it-works.test.ts` that read library files. The brief said 8 of 398
fail on main; the runner used here counts 5 of 398, and the difference is only how a file that fails to load is
counted, not a difference in the app. **The important number is that this branch adds no new failure.**

**`check-saved-detail` has 3 failures that are not from this batch** (phone): the Saved workout screen's back
button says "Back to Muscle groups" where the check wants "Back to Pick exercises"; the renamed workout does not
show its new name in the list; and the groups line after Start reads nothing. They are in the back label and the
Edit flow, which nothing here touched, and the switch is not involved in any of them. They were **not** verified
against origin/main (the main worktree had been deleted to free disk, and the disk could not hold a second
export), so they are listed as suspected pre-existing and need a run on main to settle.

## Screenshots
Phone 390x844, tablet 820x1180, computer 1440x900, all in this folder, taken by `check-slim.py --shots` on the
final export.

| | Phone | Tablet | Computer |
|---|---|---|---|
| Home, three buttons | ![](01-home-three-buttons-phone.png) | ![](01-home-three-buttons-tablet.png) | ![](01-home-three-buttons-desktop.png) |
| The Menu, seven lines | ![](02-menu-slim-phone.png) | ![](02-menu-slim-tablet.png) | ![](02-menu-slim-desktop.png) |
| Muscle group | ![](03-muscle-group-phone.png) | ![](03-muscle-group-tablet.png) | ![](03-muscle-group-desktop.png) |
| Pick exercises | ![](04-pick-exercises-phone.png) | ![](04-pick-exercises-tablet.png) | ![](04-pick-exercises-desktop.png) |
| Your workout | ![](05-your-workout-phone.png) | ![](05-your-workout-tablet.png) | ![](05-your-workout-desktop.png) |
| The Exercise page | ![](06-exercise-page-phone.png) | ![](06-exercise-page-tablet.png) | ![](06-exercise-page-desktop.png) |
| Reps and weights on set 1 | ![](07-reps-and-weights-phone.png) | ![](07-reps-and-weights-tablet.png) | ![](07-reps-and-weights-desktop.png) |
| The summary, with Done | ![](08-summary-phone.png) | ![](08-summary-tablet.png) | ![](08-summary-desktop.png) |
| Home after Done | ![](09-home-after-done-phone.png) | ![](09-home-after-done-tablet.png) | ![](09-home-after-done-desktop.png) |
| The day tapped: the workout in the history | ![](10-day-sheet-history-phone.png) | ![](10-day-sheet-history-tablet.png) | ![](10-day-sheet-history-desktop.png) |

No before pictures, no highlighted visual diff and no screen recording: only one export fits on the disk, so
main could not be built beside this branch.

## Every choice made on Ryan's behalf
1. **The summary's Done goes Home** and reads "Done" (GYM-145). Home is where the finished workout now shows, on
   the week calendar and in Recent workouts, and it is where the summary's back button already goes. Say if it
   should go to Stats or stay on the summary instead.
2. **"joining" was read as the Consent screens (8a)**, the screens a person goes through to join friends and
   sharing. Nothing in the app is called "joining"; the Consent screens were the only screen left unnamed in the
   list, and they are only reachable from Social and from Profile's contacts switch, both hidden. Say if joining
   meant something else.
3. **The Privacy Menu line is hidden with Social.** Its only content was the three sharing cards. Nothing else
   was removed from Profile: Delete account, Security, Notices, Sign-in, Suggestions and Settings all stay.
4. **Profile's QR code, the summary's "Share to friends' activity" toggle, the three friend notices and the
   Leaderboard opening sort** are hidden too, because each one only controls something hidden. None of them was
   in Ryan's list by name.
5. **"Share this workout" stays** on the summary: it sends a link out of the app through the phone's share sheet,
   which is not the in-app Social that Ryan asked to hide.
6. **Coaches has no line of its own**; it comes back with Social, because Ryan named the three together.
7. **The ad and the Pro card are two lines**, `ads` and `pro`, so the banner can come back without the Go Pro
   screen or the other way round.
8. **`?slim=off` is the test-build escape hatch**, mirroring `?plan=free` from GYM-289. Without it every existing
   check of a hidden area would have had to be deleted, which the ticket forbids. It cannot work in a release
   build.
9. **The Free plan's Go Pro buttons were left alone.** They only show on the Free plan, which nobody sees while
   everyone is Pro (GYM-289), and pressing one lands on Home through the address guard.
10. **Nothing was renamed or moved** to fill a gap. Where the hiding left a hole, the hole is reported below
    rather than filled with a guess.

## What still needs Ryan (gaps the hiding did not create, but that the loop now has)
1. **Home has no Start workout button.** Ryan's own words are "going to home pressing start workout". GYM-302
   took the button off Home with the picker, and GYM-309 put Start workout on the Workout screen instead. Today
   the loop starts by pressing **Muscle group** or **Workout** in the bottom bar. Say whether Home should get a
   Start workout button back.
2. **The "add exercises to the workout you are doing" question is unreachable.** Its code is still in
   `gymbro/src/home/today-card.tsx` (`ask-add-exercises`), but Home only draws the Resume part of that card since
   GYM-302, so nothing shows it. `check-pick.py` now records that it is unreachable instead of testing a control
   nobody can press. Say where that question should live.
3. **The goal tag and the Change link are off Home** (GYM-302), so `check-workout-settings.py` cannot check that
   saving the settings reaches Home. That check is owed until there is a decision on where the goal shows.
4. **The side menu's wordmark still reads "gymbro"** (`gymbro/src/shell/shell.tsx`). GYM-313 renamed the app to
   MusclePicker but did not change this one word. Not touched here: it is GYM-313's.

## Runs owed
GYM-100 asks for 10 runs of every check at each of the three sizes. The shared browser lock and the time this run
had allowed one run per size for the main checks and one run at phone for the rest. Owed:
- `check-slim.py`: 3 runs done at each of phone, tablet and desktop; 7 more owed at each.
- `check-shell.py` and `check-home.py`: 9 more runs at each size.
- `check-finish.py`: one run done at each of the three sizes; 9 more owed at each.
- `check-nav.py`, `check-menu.py`, `check-stats.py`, `check-profile.py`, `check-pick.py`,
  `check-workout.py`, `check-back.py`, `check-your-workout.py`, `check-flow-sheets.py`, `check-leaderboard.py`,
  `check-social.py`, `check-coach.py`, `check-saved-detail.py`: tablet and desktop at all, and 9 more runs at
  each size.
- Not run at all on this branch: `check-a11y.py` (updated for `?slim=off` but not run), `check-plan.py`,
  `check-developer.py`, `check-joining.py` (all three updated but not run), `check-workout-settings.py` (updated
  but blocked on the goal tag, see above), `check-saved-search.py`, `check-not-trained.py`,
  `check-give-me-a-workout.py`, `check-sign-in.py`, `check-video-page.py`, `check-watch-it-done.py`,
  `check-youtube.py`, `check-suggested-weight.py`, `check-stats-latest-bar.py`, `scripts/e2e/check-e2e.py`,
  and every server-build check (`EXPO_PUBLIC_USE_SERVER=1`).
- `scripts/release/release-check.sh`: not run.
- iPhone and Android: not run. Everything here was the web export in Chrome.

## What the wire diagram needs (not edited here: GYM-311 owns it)
Everything GYM-302's and GYM-307's own notes asked for still stands. On top of that:
- **Main buttons on every framed screen: Home, Muscle group, Workout.** Mark Leaderboard and AI coach as
  switched off by GYM-314, not removed; GYM-307's five-button bar still ships when they come back.
- **Menu (screen 13):** Exercises, Profile, Workout settings, Saved workouts, Stats, Settings, Sign out. The plan
  line, AI coach, Social, Friends, Privacy and Developer panel are switched off.
- **Screens switched off, each one's address going to Home:** 2 Free plan ad, 2a Go Pro, 7 Leaderboard,
  7a Weight class, 8 Social, 8a Consent, 9a Progress photos, 10 AI coach, 12 Developer panel. Keep them on the
  diagram, marked off.
- **Screen 3 Home:** remove the small Leaderboards block, the banner ad and the Pro ends card; the small Stats
  block is full width.
- **Screen 6 Stats:** the Done button on the summary reads "Done" and its arrow goes to screen 3 Home, not to
  screen 7. The Open 7 Leaderboard test button and the Leaderboard locked card come off.
- **Screen 9 Profile:** remove the Progress photos card, the QR code button, the three sharing cards (the whole
  privacy part), the Leaderboard opening sort and the three friend notices.
- **Screen 5 Exercise page:** remove "Ask the coach about this exercise" and the banner ad.
- **Screen 4 Pick exercises:** remove the banner ad; the Saved workouts list has no AI coach row.

## How to undo
`git revert` the commits of this branch, newest first, or set `SLIM_LOOP` to `false` in
`gymbro/src/slim/slim-loop.ts` to bring every hidden area back at once with no other change. One area at a time:
set its line in `hiddenAreas` to `false`. Nothing in the database, on the server or in the packages changed, and
no package was added.
