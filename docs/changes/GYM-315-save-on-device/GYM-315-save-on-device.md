# GYM-315: the loop is kept on the device, so closing the app loses nothing

**Ticket:** GYM-315 (issue 1036). **Skill lane:** `skill:offline-sync`
**Branch:** `gym-315-save-on-device`, based on `gym-97-real-login` at `fba4995d`. Not pushed. No pull request. Nothing merged.
**Date:** 2026-12-20

## What Ryan said
> "select the exercise set the reps and weights and then going exercise to exercise till the workout is done then
> pressing finish and it showing up in my calendar history." (2026-12-19)

> "I thought it was on the cloud and the phone." (2026-12-20)

Both are wanted. The phone comes first, and that is all this ticket does: the cloud is GYM-256 part B, which this
is built to make easier rather than harder.

## What was wrong
The whole loop lived in three stores in memory, and closing the app emptied all three:

| Store | What it holds |
|---|---|
| `gymbro/src/state/today-workout.ts` | every set's weight and reps, which sets are checked, the exercise open, when the workout started, the standard sets and reps, the unit, and every finished workout with its exercises |
| `gymbro/src/state/session.ts` (five fields) | a workout in progress, today's picks, the planned days and the planned saved workout |
| `gymbro/src/pick/saved/saved-store.ts` (three fields) | the saved workouts, the recently removed ones and "Last done" |

`getSync()` (`gymbro/src/sync/index.ts`) hands back nothing while `EXPO_PUBLIC_USE_SERVER` is off, so the device
store the sync engine would have used was never opened at all.

## What was built
**One switch and one piece of wiring. No screen was touched and nothing was deleted.** The shape is the one the
project already uses for a narrow switch: `src/plan/everyone-pro.ts` (GYM-289), `src/slim/slim-loop.ts` (GYM-314)
and `src/server/sign-in-switch.ts` (GYM-97).

| File | What it is |
|---|---|
| `gymbro/src/save/save-on-device.ts` | **New.** The whole switch: `SAVE_ON_DEVICE`, and `saveOnDeviceOn()`, which is the one question the rest of the app asks. No imports, like its two siblings. |
| `gymbro/src/save/saved-shape.ts` | **New.** Pure: what is written, the version marker, `migrate`, and `unpackLoop`, which checks a copy part by part before any of it is used. Only `import type`, so node can load it. |
| `gymbro/src/save/saved-loop.ts` | **New.** The wiring: reads the copy at start, puts it into the three stores, then writes it again 200 ms after the last change, and at once when the app goes away (`pagehide` on the web, AppState on a phone). |
| `gymbro/src/save/saved-shape.test.ts` | **New.** Eleven unit tests for the shape. |
| `gymbro/scripts/check-save-on-device.py` | **New.** The restart proof in Chrome, and the shape tests. |

| File changed | What changed |
|---|---|
| `gymbro/src/app/_layout.tsx` | Calls `startSavedLoop()` once, and the splash now also waits for `useSavedLoopReady()`, exactly as it already waits for `useAuthReady()`, so Home is never drawn with the numbers missing and then filled in. |
| `gymbro/src/pick/saved/saved-store.ts` | Two new exports and nothing else: `subscribeSaved` (told after every change) and `hydrateSaved` (puts the three kept fields back). No behaviour changed. |
| `gymbro/src/sync/store/local-store.ts`, `local-store.native.ts`, `kv-store.ts` | An optional `area` on `makeLocalStore`. No area is exactly what it was (`gymbro-sync.db`, the `gymbro.sync.` keys); `makeLocalStore('save')` gives `gymbro-save.db` and the `gymbro.save.` keys. |
| `gymbro/src/sync/index.ts` | A comment only. `getSync()` itself is untouched: see below. |
| `gymbro/scripts/check-sync.py` | One name added to the list of imports allowed outside the server layer: `@/sync/store/local-store`. See "The one check that was widened". |
| `frontend-tickets.md` | The GYM-315 section, in the three parts of `docs/tickets/TEMPLATE.md`. There was none. |

### Where it is kept
The same device store the sync engine uses: an **expo-sqlite database on iPhone and Android**, the **browser's
localStorage on the web**, and memory when a browser gives no storage (a private window, or the static page
render during an export). It is opened in its **own area**: `gymbro-save.db` and the `gymbro.save.` keys, not the
sync engine's. That matters, because signing out of a server or sign-in-only build calls `SyncEngine.clear()`,
which empties the sync area. The loop saved on the device sits outside it, so **a sign-out cannot throw a
person's workout away**.

### Why `getSync()` was left exactly as it is
An engine exists to hold an outbox and merge against a server. With no account and no server there is nothing to
send and nothing to merge, and an outbox that can never empty would only grow. So GYM-315 uses the **store** the
engine would have used, and leaves the **engine** alone. Turning `EXPO_PUBLIC_USE_SERVER` on later therefore
behaves exactly as it did before this ticket, and GYM-256 part B is free to read what is on the device and send
it up.

### The switch, in full
`saveOnDeviceOn()` is true when `SAVE_ON_DEVICE` is true **and** `EXPO_PUBLIC_USE_SERVER` is off. With the wide
server switch on, every one of the sixteen areas owns its own data through its own adapter, and this file does
nothing at all, so there is never a second writer and a stale device copy can never land on top of an account's
own rows. The device copy is still kept where it is.

**One thing worth knowing: a build made for the check scripts keeps saving off unless the address says
`?save=on`.** The sixty browser checks were every one of them written against an app that starts fresh on each
page load, and several of them set the starting state in the address (`?picked=`, `?workout=1`, `?history=0`,
`?saved=0`); a copy read back from the device would fight with both. "Made for the check scripts" means
`EXPO_PUBLIC_TEST_BUILD=1`, which is only ever set on an export command line. **Ryan's own development run
(`npx expo start`) has saving on**, and so does a release build. `?save=off` turns it off for one page in any
test or development build, and `?save=on` turns it on. This is why **not one existing check had to be changed,
deleted or weakened**, and the new check proves the real path with `?save=on`.

### The version marker
`savedSchema` is 1, written into every copy. A copy whose schema this build does not know is **refused and left
where it is**, never read wrongly and never deleted, and `migrate()` is where a later version turns an older copy
into the new shape. A copy that is unreadable, the wrong shape, or missing one of its three parts is refused
whole rather than applied in half.

### What is written, and what is not
Written: the three stores' own fields listed in the table above. Nothing else. Not kept, on purpose: who is
signed in, the plan, the profile, favorites, the stand-in history, every navigation field (the trail, the last
screen, the step Pick exercises is on) and every open question or message. None of them is the loop.

## The one check that was widened, and why it is not a weakening
`scripts/check-sync.py` step 2 proves that outside `src/sync`, `src/server` and files named `server.ts`, nothing
imports the server layer. Its allowed list already held `@/sync/network`, because that is only the device's online
flag. `@/sync/store/local-store` was added on the same ground: it is only the device's own storage, it picks
expo-sqlite or localStorage, it imports nothing from Supabase and it talks to no server. **Nothing else was
touched.** `@/sync/index` (getSync and the engine) stays off limits outside a `server.ts`, as before, and step 4,
which proves no file in a switch-off export contains the word "supabase" or "gotrue", still passes against this
branch's own export. The alternative was a second copy of the same twenty lines in `src/save/`, which would have
left two places to fix.

## What survives closing the app, and how it was proved
Proved by `gymbro/scripts/check-save-on-device.py`, which **opens the page again from scratch** between every
step. A full document load starts every module over and leaves nothing in memory, so on the web that is closing
and reopening the app.

| What | Proved |
|---|---|
| A finished workout on its day in the Home calendar, with its exercises, sets, reps and weights (GYM-306) | Yes. Picture 1: after reopening, "Sunday, December 20 - Chest", Barbell Bench Press "1 x 8 · 135 lb", Incline Dumbbell Press "1 x 12 · 95 lb", "2,220 lb moved". |
| Recent workouts on Home | Yes. Picture 2. |
| A workout in progress with its checked sets (GYM-92.3) | Yes. Picture 3: after reopening, "1 of 4 sets done, 925 lb moved", set 1 checked at 185 lb x 5. Home offers to carry it on. |
| The standard sets and reps (GYM-89.5) | Yes: the count is changed, the app is reopened, and it still reads the same. |
| Per-set results (GYM-89.5) | Yes: the weights and reps typed into each set come back, both in a finished workout and in one in progress. |
| A planned day (GYM-280.4) | Yes. Pictures 4 and 5: Legs planned on Wednesday, December 23, still planned and still marked on the strip after reopening. |
| The planned saved workout, the saved workouts and "Last done" | Written and read back, and covered by the shape tests. **Not** walked through in the browser: see "What is not proved". |
| The switch is a switch | Yes: with `?save=off` the app starts fresh, and the copy is still on the device afterwards (it was not thrown away by a run with the switch off). |

## What happens to work saved on the device when someone signs in later
**The choice made for Ryan: it is kept on the device and never deleted. It is not merged into the account by this
ticket.** Reasons, and what Ryan may want to change:

1. **Nothing is ever thrown away.** No path in the app deletes the copy. `forgetSavedLoop()` exists for whoever
   builds the account sync, and **nothing calls it**.
2. **Signing out does not touch it**, because it is in its own storage area, outside the one `SyncEngine.clear()`
   empties.
3. **Two people on one device do not see each other's work.** Every copy is written with the signed-in person's
   user id (empty while sign-in is a stand-in, which it is with the wide server switch off). A copy that belongs
   to somebody else is refused and left where it is, so person B never sees person A's workouts and person A's
   workouts are still there when they sign back in.
4. **Merging is GYM-256 part B.** When the account sync lands it should read this copy, send it up and only then
   clear it. The copy carries `savedAt` and `schema` so that work can tell what it is looking at.
5. **What Ryan may want instead:** merging the moment somebody first signs in, rather than waiting for part B.
   That is a decision about duplicates (the same workout logged twice, once on the device and once on another
   phone) and it has not been made, so it was not guessed at.

## Web only, phone only
- **Nothing is web only.** The same code runs everywhere; only the store underneath differs.
- **Phone only:** the store is an expo-sqlite file (`gymbro-save.db`). **This was not run on a real phone**: the
  sandbox has no iPhone or Android. The web side is proved end to end. The phone side rests on the same
  `makeLocalStore` the sync engine has used since GYM-18.6, with one new argument for the file name, and it is
  owed a run on a real device (GYM-315.3).
- **Web only:** the `?save=on` and `?save=off` addresses, and `pagehide` as the moment to write at once. A phone
  uses AppState instead. A browser that gives no storage (a private window) falls back to memory, so the loop
  works for that visit and is not kept, exactly as the sync engine already behaves.
- **A device that will not hold the whole copy** (the browser's storage limit): the copy is written again with
  only the newest 400 finished workouts and marked `trimmed`, and a warning is written to the console. Nothing is
  dropped quietly in any other case.

## Counts
Export: test build, cache cleared, port 8341, Chrome through Playwright. One export, every browser check run
against it.

| Check | Size | Checks | Failed |
|---|---|---|---|
| `npx tsc --noEmit` | whole app | 0 errors | 0 |
| `npx eslint src scripts` | whole app | 0 errors, 1 warning | the warning is in `scripts/proof/shots.mjs` and is on the base already |
| Unit tests, all 45 files | node | 411 tests, 403 passed | 8, the same 8 as the base |
| `scripts/check-save-on-device.py phone 1` | phone | 46 (11 shape tests) | 0 |
| `scripts/check-sync.py 1 --bundle dist` | switch off | 833 (39 unit tests) | 0 |
| `scripts/check-finish.py phone 1` | phone | 66 | 0 |
| `scripts/check-home.py phone 1` | phone | 221 | 0 |
| `scripts/check-workout.py phone 1` | phone | 227 | 0 |
| `scripts/check-slim.py phone 1` | phone | 755 | 0 |
| `scripts/check-calendar.py 1` | unit | 2 (20 unit tests) | 0 |
| `scripts/check-today-plan.py 1` | unit | 2 (1 unit test) | 0 |

**The known unit failures.** The base commit `fba4995d`, on this runner, gives 44 files, 400 tests, 392 passed
and 8 failing files: `exercises/model-source.test.ts`, `exercises/top250.test.ts`, `exercises/top50.test.ts`,
`pick/ideas/workout-ideas.test.ts`, `pick/your-workout/numbers.test.ts`, `workout/why-it-works.test.ts`,
`workout/youtube-embed.test.ts` and `workout/youtube.test.ts`. They read `.webp` pictures and library files that
node cannot require. This branch gives 45 files, 411 tests, 403 passed and **the same 8 failing files and no
others**. The eleven extra tests are the new ones for the shape. The earlier notes counted five rather than
eight; that is how each runner counts a file that fails to load, not a difference in the app. **The number that
matters is that this branch adds no new failure.**

## Runs still owed
GYM-100 asks for ten runs per check at phone, tablet and computer; Ryan asked on 2026-12-20 for one run at phone
only while building, with the rest done when the batch is about to be merged. Owed before this is merged:

1. `scripts/check-save-on-device.py` at tablet 820x1180 and desktop 1440x900, and ten runs at each of the three sizes.
2. Ten runs per size of each of `check-finish`, `check-home`, `check-workout` and `check-slim`, and the tablet and desktop sizes of all four.
3. `scripts/check-saved-detail.py`, `check-pick`, `check-your-workout`, `check-stats` and `check-profile`: not run at all on this branch. The saved workouts store gained two exports and no behaviour, but these walk the screens that read it.
4. A run on a real iPhone and a real Android (GYM-315.3). The sandbox has no phone, so the expo-sqlite side is not proved by anything here.
5. Browser proof of the planned saved workout, the saved workouts list and "Last done" surviving a reopen. All three are written and read back and are covered by the shape tests, but no browser check walks them.
6. A run across midnight, to show that a workout finished before midnight stays on the day it was finished on. The moment it was finished is what is saved and `dayKeyAt` reads it, which the shape test covers, but no run has crossed a real midnight.
7. Proof pictures at tablet and computer sizes. Only phone 390x844 was taken, as Ryan asked.

## Pictures
Phone 390x844, taken by `check-save-on-device.py --shots` on the final export. Every one of them is **after the
app was closed and opened again**, except picture 4, which is the day being planned.

| | Phone 390x844 |
|---|---|
| The finished workout on its day in the calendar, after reopening | ![](01-calendar-day-after-reopening-phone-390x844.png) |
| Home after reopening | ![](02-home-after-reopening-phone-390x844.png) |
| The workout in progress, after reopening | ![](03-workout-in-progress-after-reopening-phone-390x844.png) |
| Legs planned on a coming day | ![](04-day-planned-phone-390x844.png) |
| The same day after reopening, still planned | ![](05-day-planned-after-reopening-phone-390x844.png) |

No before pictures and no highlighted visual diff: only one export fits on the disk, so the base could not be
built beside this branch. No screen recording, for the same reason.

## Every choice made for Ryan
1. **The device copy is kept and never deleted when someone signs in later**, and merging it into the account is
   left to GYM-256 part B. Reasons above. Say if it should merge at the first sign-in instead.
2. **The wide server switch wins.** With `EXPO_PUBLIC_USE_SERVER=1` this does nothing, so there is never a second
   writer. The device copy is kept, not deleted.
3. **A build made for the check scripts keeps saving off unless `?save=on`.** It is the one thing that let sixty
   existing checks stay exactly as they were. Ryan's own development run and a release build both have it on.
4. **Three stores are saved, not one.** The ticket named the finished workout, the workout in progress, the
   planned days, "Last done" and the per-set results and standard. "Last done" and the planned saved workout live
   in the saved workouts store, and a planned saved workout would point at nothing if the saved workouts
   themselves were lost, so the saved workouts and the recently removed ones are kept with them.
5. **Favorites and the starred muscle groups are NOT kept.** They are not in the loop Ryan named, and the ticket
   says to keep it to the loop. A star set today is still lost when the app closes. One line adds them if he wants.
6. **Today's picks are kept**, because a workout in progress cannot be carried on without them. A side effect
   worth knowing: Finish deliberately leaves today's picks in place (`src/workout/store.ts`, so Home keeps the
   groups), and they now survive a reopen too, so the picks from the last workout are still ticked on Pick
   exercises the next morning until Clear is tapped. Say if the picks should be cleared at Finish instead.
7. **The copy is written 200 ms after the last change**, and at once when the app goes away. Typing into a weight
   box therefore writes once, not once a keystroke.
8. **A copy that will not fit keeps the newest 400 finished workouts** and says so in the console, rather than
   losing the one just finished.
9. **The schema is 1 and is written now**, so a later change migrates. An unreadable or newer copy is refused and
   kept, never deleted.
10. **`forgetSavedLoop()` exists but nothing calls it.** A person's workouts are never thrown away without being
    asked.

## How to undo it
Set `SAVE_ON_DEVICE` to `false` in `gymbro/src/save/save-on-device.ts`. The app is then exactly what it was at
`fba4995d`: nothing is read, nothing is written, and whatever is already on a device is left there untouched.
