# GYM-249 and GYM-250: the finish pass (the browser checks that never ran, and one stale check)

**Tickets:** GYM-249 (Saved workout detail screen: Start, Edit and Share, issue #882) and GYM-250 (Set logger stays in view, and section chips, issue #883) · **Skill lane:** `skill:qa` · **Branch:** `gym-249-250-finish`
**Date:** 2026-12-12 · **Earlier notes:** `docs/changes/GYM-249.md`, `docs/changes/GYM-250.md`

## What was already on main before this pass
Both tickets were built and merged in a first pass. Nothing in the app's screens was missing:

- GYM-249: the saved workout detail screen (4b) with Start, Edit and Share, the Edit page (4c), the routes, the store
  functions (`updateSaved`, `markStarted`, `setViewing`, `findSaved`), the share stand-in, `check-saved-detail.py` and the
  updated `check-saved-search.py` were all on main, with proof pictures at phone, tablet and desktop from the App proof
  check.
- GYM-250: the pinned phone logger (`log-bar.tsx`), its rules and unit tests, the `openRequest` way into the sets card,
  `layout.logBarHeight`, section 12b of `check-workout.py` and the proof pictures were all on main, already brought in
  line with GYM-283's newer Exercise page order.

What was genuinely missing was the proof that the browser checks pass: GYM-249's tablet and desktop runs and every
GYM-250 run had never been run anywhere. This pass runs them, fixes what they found, and records the result.

## What this pass changed
1. **`check-workout.py`: the stale "empty suggestion sent" check (failed at every size on main).** The check pressed
   Send with nothing filled in and expected "Say what should change first." The app asks for the kind first
   (`checkSuggestion` in `src/workout/suggestion-limit.ts` returns "Pick what's wrong first." when no kind is picked),
   so the check failed at phone, tablet and desktop. It now expects "Pick what's wrong first." with nothing filled in,
   then picks the kind and presses Send again to get "Say what should change first." The app's wording was not touched:
   the check was wrong, not the app.
2. **`check-workout.py`: picking exercises no longer races the page.** `pick_rows` read the exercise list the moment
   `networkidle` fired; on a busy machine the list was still rendering, so the check got no exercises and died with an
   `IndexError` instead of a readable failure. It now waits up to 8 seconds for the rows.
3. **The tablet size is 820x1180.** `check-workout.py`, `check-exercise-order.py` and `check-saved-search.py` used
   1024x768 for "tablet"; the newer checks (`check-saved-detail.py`, `check-back.py`, `check-flow-sheets.py`) and the
   away-run rules use 820x1180. They now all use 820x1180, and `check-workout.py` and `check-saved-search.py` keep the
   old size as a separate `tablet1024` for anyone who wants it. 820 wide is still a tablet (the frame's tablet range is
   600 to 1024), so the rail, the two columns and "no pinned bar on a wide screen" are all still checked.
4. **`scripts/proof/shots.mjs`: a `tablet820` size (820x1180)** beside the existing `tablet` (1024x768), so proof
   pictures can be taken at the size the away-run rules ask for. Older `shots.json` files are unchanged.
5. **The GYM-250 ticket now records what GYM-283 changed.** The ticket still asked for chips pinned under the exercise
   name and a logger column on tablet and computer. Ryan's newer order (GYM-283, 2026-12-11) moved the chips below the
   top sections and put sets and reps first in the left column instead, which is what is built. The ticket now says so,
   and that GYM-281's "Today: ..." line and Back to muscle groups stay at the very top.

No app code changed in this pass.

## Checks (runs on this machine, with the shared browser)
Every browser check ran 3 times at each of phone 390x844, tablet 820x1180 and desktop 1440x900, against the test build
(`EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear`) served on port 9590, with the shared browser lock taken for
each check in turn. Full output: [media/GYM-249-250-finish/checks.txt](media/GYM-249-250-finish/checks.txt).

| Check | Phone 390x844 | Tablet 820x1180 | Desktop 1440x900 |
|---|---|---|---|
| `check-workout.py` (GYM-250 section 12b and the whole Exercise page) | 3 runs, 613 checks, 0 failed | 3 runs, 595 checks, 0 failed | 3 runs, 595 checks, 0 failed |
| `check-saved-detail.py` (GYM-249 screens 4b and 4c) | 3 runs, 158 checks, 0 failed | 3 runs, 158 checks, 0 failed | 3 runs, 158 checks, 0 failed |
| `check-saved-search.py` (the old load checks, now row then detail screen then Start) | 3 runs, 317 checks, 0 failed | not part of this check | not part of this check |
| `check-exercise-order.py` (GYM-283's order and GYM-281's today line, one run over all its sizes) | 3 runs over narrow 320x700, phone, tablet and desktop: 204 checks, 0 failed | same run | same run |

Not browser checks:

- `python3 scripts/check-stats-server.py 3`: `{"checks": 271, "unit_tests_passed": 234, "runs": 3, "failed": 0}` (includes
  `log-bar-rules.test.ts` for the pinned logger and `suggestion-limit.test.ts` for the wording the stale check got wrong).
- `npx tsc --noEmit`: no errors. `npx eslint scripts/proof/shots.mjs`: no errors.
- `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear`: builds.

## What the checks confirm about the two tickets
- GYM-250 on a phone: the pinned bar shows once the Sets and reps card is out of view, above the bottom bar and below
  the floating Finish, with the up next set; Log set checks that set off and the bar moves on; the set line reopens that
  set in view and the bar then hides; Next goes to the next exercise.
- GYM-250 on tablet 820x1180 and desktop: no pinned bar, and the Log sets chip brings the sets card back into view.
- GYM-250 beside the newer tickets: the chips read Log sets, How to, Why it works, Your stats, Easier harder similar,
  Videos, Comments (GYM-283's order), they sit below the sets card, and `check-exercise-order.py` confirms GYM-281's
  "Today: Chest and Back" line and Back to muscle groups still sit at the very top, above the sets card.
- GYM-249: the row opens screen 4b at all three sizes; the name, groups, "4 exercises", "Last done 5 Dec", "Saved 1 Dec"
  and each exercise's sets line are right; Back, the unnamed and coach workouts, Edit (rename, reorder, remove, add,
  Save, Cancel, back, empty save), Share without weights, Start with its Replace question and last done, and the missing
  and empty states all hold; every button is at least 44 by 44; no sideways scroll from 320 to 1440 wide.

## Proof pictures
- `media/GYM-249-250-finish/checkshots/<size>-1-detail.png`, `-2-edit`, `-3-after-edit`, `-4-share`, `-5-missing`: taken by
  `check-saved-detail.py` itself during the runs above, at phone, tablet 820x1180 and desktop.
- `media/GYM-249-250-finish/after-*.png` and the phone recording: taken by `scripts/proof/shots.mjs` from
  `media/GYM-249-250-finish/shots.json` at phone, tablet820 and desktop (the saved detail screen, Edit, the Saved
  workouts list, the Exercise page scrolled down with the pinned bar, the chips, and Log set pressed twice).
- No new recording: this machine has no ffmpeg for Playwright, so the one shot in `shots.json` that records
  (`logger-log-set` on a phone) could not be saved here. The App proof check on GitHub records it, and the first pass's
  recordings are already in `media/GYM-250/`.
- The first pass's App proof pictures stay where they were: `media/GYM-249/` and `media/GYM-250/`.

## Files touched
- `gymbro/scripts/check-workout.py`: the suggestion check's wording and order, `pick_rows` waits for the rows, tablet is
  820x1180 with `tablet1024` kept.
- `gymbro/scripts/check-saved-search.py`, `gymbro/scripts/check-exercise-order.py`: tablet is 820x1180.
- `gymbro/scripts/proof/shots.mjs`: the `tablet820` size, and `PW_CHANNEL` to use the browser already on the machine.
- `frontend-tickets.md`: GYM-250 records what GYM-283 changed; the check boxes of GYM-249 and GYM-250 that this pass proved.
- `docs/changes/GYM-249-250-finish.md` (this note), `docs/changes/GYM-249.md`, `docs/changes/GYM-250.md` (a line pointing here).
- `docs/changes/media/GYM-249-250-finish/`: `shots.json`, `checks.txt`, `checkshots/` and the proof pictures.

## Not done / needs Ryan
- **GYM-249.3, a "last done" column on `saved_workouts`: still Ryan's call.** No migration was added, as the brief says.
  Today "Last done" lives on the device only, so it is lost when the app's storage is cleared and it is not shared
  between a phone and the web. Either a column on `saved_workouts` or reading the day from the person's finished
  workouts would fix it; both need Ryan's go-ahead.
- **"Last done" is still set when the workout is started, not finished.** GYM-253 (the finish path, issue #886, still
  open) owns Finish; marking the day there needs today's workout to remember which saved workout it came from, so it
  belongs in GYM-253 rather than in a check pass. `check-saved-detail.py` checks today's behaviour, so whoever moves it
  must change that check with it.
- No rest timer in the bar: Ryan removed it on 2026-12-02 (GYM-85). Unchanged on purpose.
- iPhone, Android and real tablets: not checked here (no devices). The independent validation run does that.
- Screens 4b and 4c are still not drawn on the wire diagram or in the mockups. No control or screen changed in this
  pass, so the wire diagram was not rebuilt.

## How to undo
Revert this branch's commits. Only check scripts, the ticket file and documents changed; no app code and no database change.
