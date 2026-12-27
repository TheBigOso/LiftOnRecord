# GYM-389 (#1123): open an exercise in more detail, then return to the same search

Ryan, 2026-12-26 (chat): "There should be a button to select the excerise in more detail and be able to see the 3d model of that excerise and be able to return back to the search we were at. Almost like an expansion button. Shows the how to do the workout articles videos and my stats on the excerise"

On the estimate card Ryan chose "Build it with videos too".

## What changed
- Each exercise on the list has a Details button with an expand sign, in place of "How to do it".
- Details opens over the list: Pick this exercise, the 3D model, how to do it, Why it works (studies and articles), Watch it done (videos) and Your stats.
- Closing it, with the button, Escape or the phone's back button, leaves the typed words, filters, picks and place in the list as they were.
- Looking at an exercise no longer moves a workout to it.

![](details-phone.jpg)

A recording is in the project files: gym-389/details-and-back.mp4.

## Our choices, not Ryan's words
- Details replaces "How to do it" instead of sitting beside it.
- "Pick this exercise" is inside Details too.
- The "All your stats" link is left out there, because it would lose the place in the list.

## Content still missing
- The how-to steps are the same three sample steps for every exercise.
- 14 exercises have studies and articles, and the same number have videos. The others say so. No person has watched the videos yet.

## How it was tested
Phone size, on a test build in Chrome.
- New: `scripts/check-exercise-details.py`, one run and then three (75 checks), all pass.
- One run each, all pass: pick (89), back (78), workout (226), straight-to-workout (54), TypeScript and lint.
- check-top50 on push-up and barbell bench press: the 3D model opens, plays and turns to the side. It fails on Home tile pictures and on dragging with the mouse to turn the model. This branch does not change either part, but main itself was not run.
- check-pick, check-back, check-workout, check-top50, check-top250 and check-model-storage no longer use "How to do it"; the last two were changed and not run.

## Not done yet
- Not tried on a real phone: the 3D model inside the sheet, and the phone's back button. Video pictures and playing could not be tried here, because this network blocks YouTube.
- Owed before the merge: tablet and desktop, the full 10 runs, independent validation and Steve's review. The mockups do not show this yet.

## How to undo it
Revert the commit.
