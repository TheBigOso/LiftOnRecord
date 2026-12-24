# Validation: GYM-327 to GYM-344 and GYM-248.3 [merge batch]

**Pull request:** none seen (branch claude/project-thread-atexw6) · **Validated on:** web (Chrome; one short Edge pass) · iPhone not run · Android not run · **Date:** 2026-12-23
**Validator:** Validator / Rachel (L2), separate run with fresh context, qa lane · **Result:** PASS on web for the fixed version (a2ddbc01). Problem 1, the only one held, is fixed. This is not a full validation: iPhone, Android and the 10 run repetitions were not done.

First pass: the everyday build before the fix (http://localhost:9303), from empty storage, compared with main (http://localhost:9302), at 390x844, 1024x768 and 1440x900, with a quick look at 320x568, 360x640 and 390x700. Recheck: the everyday build with the fix (http://localhost:9305): Problem 1, the names that must survive, the fix's diff, and one pass of the main path at tablet and desktop. The other rows and problems come from the first pass and were not repeated. The existing gymbro/scripts/check-*.py were not run here (run separately). Screenshot names below are files kept by this validation run, outside the repo.

| Check | Web | iPhone | Android | Notes |
|---|---|---|---|---|
| Every button the change touches works | Fails one case | not run | not run | Problem 2 (also on main) |
| Every link opens the right place | Pass | not run | not run | Recent, See all, Saved rows, How to do it, Search all |
| Every video loads and plays | Pass (one) | not run | not run | 3D model on the Exercise page: Play changes to Pause; no 4xx responses. YouTube videos are hidden |
| Every selection changes and stays changed after reload | Mostly | not run | not run | Picks, stars, sets, name, workout in progress stay. Muscle groups do not (Problem 3) |
| Forms accept good input and reject bad input clearly | Pass | not run | not run | Weight, reps, set count, search, workout name (blank, spaces, long, emoji) |
| Every function in the ticket run 10 times (GYM-100) | Not by the validator | not run | not run | The builder ran the check scripts 10 times at each size; see the change note |
| Screens fit phone, tablet and desktop, checked 10 times at each size (GYM-100) | Once per size, pass | not run | not run | No sideways overflow or cut text found. Not 10 times |
| Docs and change document links work | Pass | n/a | n/a | All local image links in the change notes exist |
| Nothing else broke | Pass | not run | not run | No page errors; only the THREE.Clock deprecation warning |

## Failures

### Problem 1. An unrelated workout got another workout's name. FIXED (a2ddbc01)
Before the fix, a saved workout loaded but not started left its name on the next workout, and so did data written by main after a named workout (u3-finish.png). Rechecked on 9305:

| Case | Result |
|---|---|
| Saved workout loaded, not started, opened 1 and 3 days later, Back workout built by hand | Fixed: name box blank, listed as "Back, Dec 23" |
| All four picks unticked by hand, another picked, finished | Fixed: blank |
| Clear, then pick by hand | Fixed: blank |
| Data written by main with a finished named workout, same day and a day old | Fixed: new workout blank, the old one keeps its name |

Names that must survive all did: a loaded plan started the same day (also after a reload before Start), a reload in the middle of the workout, a mid-workout copy 1 and 2 days old, Reopen then Finish (tablet and desktop), and a finished workout's own name on Home and in its day sheet (same day and 2 days old).

Diff read: setPicked now clears the name when the list is empty and no workout is going. Every place that changes picks either goes through it or is Finish and Stop, which already clear the name. The loaders that set a name (saved workout, idea, Reopen) then set a list that is not empty. I found nothing it breaks. One harmless effect: a plan loaded but not started on main keeps its picks and loses its name on the update. The new unit test was not run here.

Two narrow leftovers, confirmed on 9305, not blocking. The name shows in the box after Finish, where it can be changed:
- Load a saved workout, do not start, add another exercise first, then untick all of the saved ones. The finished workout still takes the saved name ("Push day" on a Back workout).
- Update the app in the middle of a workout that main started after a named one. That running workout keeps the old name.

### Problem 2. "Set 2 done" ignores the first press after typing a weight. Do not hold; fix soon
Steps: start a workout, press "Set 1 done", type a new weight in set 2, press "Set 2 done" straight away. The weight saves but the set is not checked. The message "Set 1 done. Set 2 is up next." disappears as the finger goes down, the button jumps up 52 px (11-before-press.png, 11-mid-press.png) and the press is lost. A second press works.
Main: has it too (same test, button moved 56 px). Not checked on a real phone.

### Problem 3. After an app restart, Pick exercises shows an empty list with exercises picked. Do not hold
Steps: pick two exercises, do not start, reload, Workout tab, Next. The page says "No muscle groups picked yet" and "Pick a muscle group first to see its exercises", while the bar says "2 exercises picked" (07-next-after-reload.png). Change gets out of it.
Main: does not reach this; by its code Next is refused until a group is picked. Muscle groups are not saved in either.

### Problem 4. Renaming after "Save as a workout" does not rename the saved copy. Do not hold
Steps: Finish, press Save as a workout, then type a name. Recent shows the new name; the saved workout keeps the old one and the button still reads Saved.
Main: not the same; main replaces the name box with Saved, so it cannot happen there.

### Problem 5. A workout with nothing checked still counts if you leave without Done. Do not hold
Steps: start, Finish with no set checked, tap Home in the bottom bar. Today reads "Chest", the week and the Stats "Workouts" count go up by one, and the day shows "No sets checked, 0 lb moved", although the page said it does not count.
Main: has it too (week count and Stats count seen on 9302). New and cosmetic on the same page: "Back to the workout" appears twice (the bar and the card), 19-nothing.png.

### Problem 6. Server build only, from reading the code, not run. Do not hold while the phone build has the server off
- Cancel, don't save workout removes the local copy but not the copy already read into pastWorkouts. It stays in Recent workouts and the calendar until the next successful history read; offline, it stays until then.
- Reopen workout does the same: the reopened workout still shows as finished in Recent, and offline it can show twice after the next Finish.
- Cancel and rename depend on an in-memory map (sessionByStart). If the app has lost it, they change only the phone.
Main: has no Cancel or naming.

## Saved data from the version now on the phone
I made real data with main (finished named workout, saved workouts, a workout in progress with a checked set) and loaded it into the new build four ways: same day, picks a day old, in progress today, in progress two days old. Finished and saved workouts, the checked set and the workout in progress all came through, with no errors. Day old idle picks were dropped, as intended. Two notes: the leftover name (Problem 1, fixed except the mid-workout update), and if the new build is opened the same day as the last use, the old picks still show as picked once.

Code read: saved-shape.ts adds the two optional star lists, with the schema number unchanged, and the fix adds workoutAtStart, which can only blank the name. saved-loop.ts applies both at start. sync/domain.ts marks rows removed rather than deleting them, and the history read skips removed sessions, sets and exercises. The name column exists with an 80 character limit. I found no data loss path in these files.

## Seen and not held
- Browser Back from Stats or Workout history opened from Home leaves the app. Main does the same.
- "Saved" goes back to "Save as a workout" after a reload, so it can be saved twice. The store that holds it is unchanged from main (not run on main).
- At 320 and 360 wide, Finish wraps to a second row in the Exercise strip (the GYM-343 note promises one row at 390 only, which it does).

## Not run
- iPhone, real Android, Android emulator, so GYM-248.3 (Android back) is not verified by me. I read its code only; the builder's emulator result is in its change note.
- Live server, and anything in gymbro/src/home/server.ts or gymbro/src/workout/server.ts.
- Native phone storage (the upgrade test used browser storage). Downgrade from new back to main.
- The 10 run repetitions, the check scripts and the unit tests, offline, sign-in.
- A screen recording and before and after proof (builder's items).

## For Steve
The branch also carries commits marked Temporary (GitHub merge check runner, under .github/). They need removing before the merge.

The folder rename to liftonrecord/ (8f191054) is on claude/project-thread-x4ttq4 and not on origin/main; this batch still uses gymbro/.
