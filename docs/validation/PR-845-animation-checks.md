# Validation: PR 845 fix the two failing exercise animation checks

**Pull request:** https://github.com/TheBigOso/LiftOnRecord/pull/845 · **Validated on:** web (Chrome only; Edge not run) · iPhone not run · Android not run · **Date:** 2026-12-22
**Validator:** Validator / Rachel (L2), separate run with fresh context, qa skill only · **Result:** PASS for what this pull request changes, on web in Chrome. Three problems that are also on main are listed below and need their own tickets.

**Code checked:** local `fix845` at 1af5981 (the pushed head 286aeb7 plus one docs commit), compared with main 4a2bb05.

| Check | Web | iPhone | Android | Notes |
|---|---|---|---|---|
| Every button the change touches works | PASS | Not run | Not run | Both exercises at 390x844, 1024x1366, 1440x900: play, pause, 3 speeds, both sides, 5 camera buttons, 5 tabs, a cue, previous and next, PNG, GLB and JSON downloads, Pass mark |
| Every link opens the right place | Partly | Not run | Not run | The reference and source links are well-formed https addresses; the outside pages were not opened |
| Every video loads and plays | PASS | Not run | Not run | No video files in the viewer. The 3D loop plays, pauses, scrubs by click and drag, and runs at 0.5, 1 and 1.5 times. The change note's MP4 reads as 6 s H.264 |
| Every selection changes and stays changed after reload | PASS | Not run | Not run | Last exercise, test mark and note survive a reload. Speed, side, camera and tab were not reload-tested |
| Forms accept good input and reject bad input clearly | PASS | Not run | Not run | Search, a nonsense search ("No exercises match"), reset filters, a bad import file (rejected with a message) |
| Every function in the ticket run 10 times (GYM-100) | Not re-run | Not run | Not run | One pass per size by the validator. The builder's 10 runs were not repeated or verified |
| Screens fit phone, tablet and desktop with nothing cut off, checked 10 times at each size (GYM-100) | PASS, one pass | Not run | Not run | No sideways scroll or cut-off control at any size. Header labels overlap (problem 3) |
| Docs and change document links work | PASS | n/a | n/a | All media links resolve locally, and this report fills the last one. They reach GitHub only once the local docs commit and this report are pushed |
| Nothing else broke (quick pass over neighbouring screens) | PASS | Not run | Not run | Previous and next exercises open, no page errors |

## What was checked in the change itself
- Both scripts and the 10 newly listed ones exit 0 and leave `git diff` clean. `build/authors.txt` holds 2,871 lines, one for each of the 2,871 `build/author-*.js` files, with no duplicates.
- `node build/validate.js` exits 0. `tools/batch/vids.mjs` passes for both exercises.
- Bar against arm, measured by the validator on the skin of the exported GLB at 121 moments of the loop: closest gap 1.0 cm (main's file: 0.5 cm). The same measure reports a hit when the bar is moved 3 cm down on purpose.
- Elbow against shoulder, on the exported bones: 0.8 cm/s at most (main 45.5 cm/s). Elbow bend holds at 34.0 to 34.4 degrees.
- At standing, shoulders are 44 cm apart, elbows 53 cm, hands 37 cm. The arms reach forward with a soft bend and the elbows slightly wide.
- The new failure check works: on a temporary copy with the arm clearance removed from the arm solve, the script exits 1 with "bar into the arms" (5.3 cm inside).
- Seated Turn and Crunch: JSON and GLB are the same as main, and a re-export is byte for byte identical.
- Squat GLB: a re-export from the current JSON has identical animation and mesh data. Only the random object ids in the file's extra data differ.
- Figures in the change note differ a little from the validator's (1.1 cm, 1.5 cm/s, main 58 cm/s, 4.2 cm inside) because the measuring methods differ. They point the same way.

## Failures
None caused by this pull request.

## Problems seen that are also on main (for Steve to hand out)
1. **The squat bar floats above the shoulders while standing.** It is about 9 to 10 cm above the arms, level with the mouth and chin, and comes down to about 1 cm only near the bottom. Main's file measures about the same. The page says "Bar on the front delts". Steps: open Smith Frankenstein Squat, pause, drag the timeline to 0, choose Front and look level at the bar.
2. **The first phase label of the same exercise is wrong.** It says "Stand tall, bar on the upper back", but this is a front squat. Steps: open it and drag the timeline to 0.
3. **Labels overlap at the top of the 3D view.** At 390 px the phase name runs into the "Both sides · right view" and breathing chips; at 1024 px the two chips overlap on the squat's first phase. The viewer code is the same as on main.

## Not covered
- No real iPhone, Android phone or Edge.
- The phone app (`gymbro/`) was not run.
- No touch gestures: the phone size was a narrow Chrome window driven by mouse. Drag-to-orbit was not tried.
- The 178 other scripts named in the change note were not re-run.
