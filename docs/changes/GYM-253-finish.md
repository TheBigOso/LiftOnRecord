# GYM-253: Workout finish, summary, then Save or Share, as one smooth path

**Ticket:** GYM-253 (Workout finish, summary, then Save or Share, as one smooth path) - **Skill lane:** `skill:expo-app`, `skill:qa` - **Branch:** `gym-253-finish` (from origin/main d0a3e8a, 2026-12-12)
**Date:** 2026-12-12

Rebuilt on today's main. An earlier unfinished branch, `flow-finish`, had started this from main of 2026-12-09 (f03d88f); what still applied was carried over and what main had changed since was redone. See "What was taken from flow-finish, and what was redone" below.

## What changed

Finish now leads straight through one path: the summary, then Save as a workout or Share, then Done.

- **Finish, from anywhere.** The strip's Finish, the floating Finish workout, "Finish: see your stats" and Finish workout on the empty card all land on the summary, as they already did. Nothing was rebuilt there.
- **No confirm when sets are unlogged.** The Undo bar now names what was left out: "Workout finished. 3 sets not checked off were left out." One set reads "1 set not checked off was left out."
- **Records.** A new card on the summary lists each exercise whose heaviest checked set beats every earlier workout ("New best: Barbell Bench Press, 900 lb x 8, best before 165 lb x 6"), or says "No new records this time."
- **Save as a workout, named.** An optional "Name it (optional)" box above the button, filled with the Your workout name. Blank keeps the muscle groups and date name. After saving: "Saved as <name>" and an "Open Saved workouts" link to the list on Pick exercises, whose row opens the GYM-249 saved workout detail screen.
- **Share this workout.** Through the share helper the saved workout detail screen already has (`src/pick/saved/share.ts`, GYM-249), so no package was added and every Share in the app now says the same thing: the share sheet on a phone and in a browser that has one, else the text is copied. The text has the workout name, exercises and set counts, never weights.
- **Back from the summary goes Home.** Finish opens Home first and the summary on top of it, so the top bar's back button says Home, and the browser's back and the phone's back go Home too. The Workout screen of the finished workout is never reopened. Back to the workout and Undo still reopen it on purpose.
- **Nothing logged.** Finishing with no set checked off shows a plain "Nothing logged yet" card in place of the summary, Free and Pro: "No sets were checked off, so this workout does not count toward your stats or the Leaderboard." with Back to the workout and Close without saving. Close takes it off today's finished list and goes Home. No floating Done, no tiles, no records, no Save.
- **Done still opens the Leaderboard.** Unchanged, as Ryan decided (see below).
- The "Saved as" and share lines are white, not orange: orange is kept for things that can be tapped. This also changes the "Saved as" line on the plain Save card, which was orange before.

## Why

GYM-253's acceptance list, and Ryan's pick on 2026-12-09 of the flow item to build first.

## Ryan's earlier tickets won where they differ from the item

Said here, as asked:

1. **No confirm on Finish with unlogged sets.** The item asked for one. GYM-72 (Ryan, 2026-12-02) says there is no "are you sure" step, because Undo and Back to the workout already cover a wrong tap. GYM-72 was followed: no confirm; the Undo bar names the sets left out instead. The check asserts no confirm appears.
2. **Done opens the Leaderboard, not Home.** The item said Home. GYM-73 and GYM-145 (Ryan, 2026-12-05: "Do not change it to Home during the build") say the Leaderboard, whose own Finish then goes Home (GYM-78). The Leaderboard was kept.

## Everyone is Pro for now (GYM-278), and what that means for Share and Records

Checked rather than guessed. `src/plan/everyone-pro.ts` has `PRO_FOR_EVERYONE = true`, and `src/state/session.ts` passes the account plan through `planFor`, so **every signed-in person reads as Pro**. The Free plan is kept in the code for #936 but is only reachable in a test build with `?plan=free`.

So:
- **Records and Share this workout are on the Pro summary, which is the summary everyone sees today.** Nobody is missing them.
- They were **not** added to the Free summary, because GYM-145 and GYM-146 fix exactly what that short summary holds (weight moved, sets done, time, Save, Back to the workout, Done, and the two locked cards). Changing that list is Ryan's call, not a build decision.
- The **name box for Save is on both**, because Save as a workout is already on the Free summary (GYM-145) and the name only changes how the saved row is labelled.
- **For Ryan:** when #936 turns Free back on, does the Free summary keep Records and Share, or stay as GYM-145 and GYM-146 describe it? Listed as the open point in the ticket.

## What was taken from flow-finish, and what was redone

Taken: the shape of the work (the Undo bar count, the Records card, the name box, the Open Saved workouts link, Share, the Nothing logged card), its wording, and the two calls above.

Redone, because main had moved:
- **Back from the summary.** flow-finish cut the back trail by hand and listened for react-navigation's `beforeRemove`. That event **was removed in Expo Router SDK 58** (the repo is on expo-router ~58.0.33), so on today's main it would never have fired and the browser's and the phone's back would still have gone to the finished workout. Instead Finish now opens Home and then the summary (`openAfterFinish` in `src/shell/navigate.ts`), which fixes all three back routes at once, and the summary also cuts the trail back to Home so the top bar's label is right whatever order the router settles in. `usePreventRemove`, SDK 58's replacement for `beforeRemove`, was deliberately not used: on the web it also blocks the browser from unloading the page, so a reload on the summary would ask "leave site?".
- **Share.** flow-finish wrote its own copy of the share sheet and clipboard code. Main has had GYM-249's `src/pick/saved/share.ts` since then, so that was given a `shareAsText` entry point and both Shares now go through it. One wording, no duplication, still no new package.
- **Records on the device.** Moved out of `./data` so `src/stats/finish.ts` has no imports and can be unit tested the way `bar-tone.ts` and `adapter.ts` are. It returns the sets as numbers and the card words them.
- **The sheet over a workout (GYM-251), the back trail (GYM-248), `useGoBack` and the Not trained card** are all new on main since flow-finish; the finish path was fitted around them (the finish path never runs in the sheet, since the sheet has no `?from=finish`).

## Screenshots

At phone (390x844), tablet (820x1180) and desktop (1440x900). Before shots are an export of plain main (d0a3e8a) taken through the same script, in `GYM-253-finish/before/`; after shots are this branch, in `GYM-253-finish/after/`. No recording was made: the shared browser lock queue was the bottleneck and the screenshots cover each step of the path.

| | Phone | Tablet | Desktop |
|---|---|---|---|
| Before: the summary on plain main | ![](GYM-253-finish/before/phone-1-summary.png) | ![](GYM-253-finish/before/tablet-1-summary.png) | ![](GYM-253-finish/before/desktop-1-summary.png) |
| Before: after Save, on plain main | ![](GYM-253-finish/before/phone-2-saved.png) | ![](GYM-253-finish/before/tablet-2-saved.png) | ![](GYM-253-finish/before/desktop-2-saved.png) |
| Before: Finish with nothing logged, on plain main | ![](GYM-253-finish/before/phone-3-nothing-logged.png) | ![](GYM-253-finish/before/tablet-3-nothing-logged.png) | ![](GYM-253-finish/before/desktop-3-nothing-logged.png) |
| Before: the Free summary on plain main | ![](GYM-253-finish/before/phone-4-summary-free.png) | ![](GYM-253-finish/before/tablet-4-summary-free.png) | ![](GYM-253-finish/before/desktop-4-summary-free.png) |
| The summary after Finish | ![](GYM-253-finish/after/phone-1-summary.png) | ![](GYM-253-finish/after/tablet-1-summary.png) | ![](GYM-253-finish/after/desktop-1-summary.png) |
| Saved, with Open Saved workouts | ![](GYM-253-finish/after/phone-2-saved.png) | ![](GYM-253-finish/after/tablet-2-saved.png) | ![](GYM-253-finish/after/desktop-2-saved.png) |
| Nothing logged yet | ![](GYM-253-finish/after/phone-3-nothing-logged.png) | ![](GYM-253-finish/after/tablet-3-nothing-logged.png) | ![](GYM-253-finish/after/desktop-3-nothing-logged.png) |
| The Free summary (test build only) | ![](GYM-253-finish/after/phone-4-summary-free.png) | ![](GYM-253-finish/after/tablet-4-summary-free.png) | ![](GYM-253-finish/after/desktop-4-summary-free.png) |

## How it was tested

- `npx tsc --noEmit`: clean.
- `npx eslint . --max-warnings 0`: clean apart from one warning that is already on main and not from this change (`gymbro/scripts/proof/shots.mjs:9`, an unused eslint-disable).
- `python3 scripts/check-stats-server.py 10` (the node unit tests, including the new `src/stats/finish.test.ts`): 991 checks, 860 unit test runs, 0 failed (10 runs of all 13 test files).
- `GYM_BASE=http://localhost:9570 python3 scripts/check-finish.py <size> 1` on a test build export, at phone, tablet and desktop: 60 checks each, 0 failed at all three sizes. The same check against plain main, with none of this work, fails 18 of its 60 checks at every size (the Undo bar count, the Records card, Share, the name box, Open Saved workouts, the top bar back, the browser back). Both sets of results are saved beside the screenshots as check-finish-<size>.json..
- **Owed:** the browser check was run once per size, not the ten times GYM-100 asks for. The shared browser lock queue was the bottleneck (waits of 25 to 30 minutes for each hold), so four holds went to: the first run, the rerun after the Back fix, the after screenshots at three sizes, and the before screenshots at three sizes. The run still owed is `python3 scripts/check-finish.py <size> 10` at phone, tablet and desktop.
- **Not run:** `check-stats.py` and `check-workout.py` (see below), and `release-check.sh`.

## Code diff in plain words

`openAfterFinish` opens Home and then the summary, so Home is the screen underneath it. The summary works out, on the device, which exercises set a record, how many sets were left unchecked, and whether anything was logged at all, and shows a Records card, a name box with a link on to Saved workouts, a Share button, or a "Nothing logged yet" card in place of everything. `saveAsWorkout` takes an optional typed name, `discardFinished` drops an empty workout from today's list, and the share helper GYM-249 already had now takes any text.

## Files touched

- `gymbro/src/stats/finish.ts` (new): the records, the unchecked set count, the empty check, the Undo bar words. No imports, so it is unit tested on its own.
- `gymbro/src/stats/finish.test.ts` (new): 8 node tests of those four functions.
- `gymbro/src/stats/share.ts` (new): the share text for a finished workout, through GYM-249's helper.
- `gymbro/src/stats/stats-screen.tsx`: the Records card, the name box, Share, the Nothing logged card, the Undo bar count, the trail cut back to Home.
- `gymbro/src/stats/cards.tsx`: `SaveAsWorkout`, `RecordsCard`, `NothingLoggedCard`; the finish-up card and the Free summary take the Save block as a child; the "Saved as" line is white.
- `gymbro/src/stats/actions.ts`: `saveAsWorkout` takes a typed name; new `discardFinished`.
- `gymbro/src/pick/saved/share.ts`: `shareAsText` split out of `shareSaved`, so both Shares use one helper and one wording.
- `gymbro/src/shell/navigate.ts`: new `openAfterFinish`.
- `gymbro/src/workout/workout-screen.tsx`: Finish uses `openAfterFinish` (one line plus the import).
- `gymbro/scripts/check-finish.py` (new): the browser check of the whole path, Pro and Free, at three sizes.
- `gymbro/scripts/check-stats-server.py`: `stats/finish.test.ts` added to its list.
- `frontend-tickets.md`: the GYM-253 section, in the three parts of `docs/tickets/TEMPLATE.md`.
- `design-source/wire-diagram/build/ticket-status-2026-12-12.json` and `design-source/wire-diagram/data.json`: GYM-253's status, evidence and controls; rebuilt with `build_data.py` and `build_html.py`, and `verify.py` passes (RESULT: all checks passed).

## Not done, and what needs Ryan

- **Needs Ryan:** whether the Free summary keeps Records and Share once #936 turns Free back on (see above).
- **check-stats.py was not run.** A validator found it broken on main and another builder is fixing it on branch `gym-283-small-fixes`; it is not fixed twice here. It will need a small update for this change anyway: the finish-up card's order changed and Save now has a name box. Its `not-trained-more` failure (a control with no accessible name, GYM-906) is the same pre-existing gap, so `check-finish.py` leaves that one control out by name rather than fixing it here.
- **Records come from the device**, not the server's `set_records` (GYM-226). The stand-in is marked in `src/stats/finish.ts`.
- **Share is plain text.** GYM-25's share link and QR code replace it, the same note GYM-249 carries.
- **Close without saving removes the empty workout on the device only.** In a server build Finish has already marked the session finished with no sets, so the server keeps that empty row.
- **Independent validation (GYM-253.3) has not run.** Nothing here has been checked by a second pair of eyes yet.
