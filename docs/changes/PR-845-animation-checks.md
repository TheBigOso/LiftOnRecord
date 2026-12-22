# PR 845: fix the two failing exercise animation checks

**Ticket:** none (Ryan asked on 2026-12-21) · **Skill lane:** `skill:3d-player` · **Branch / PR:** https://github.com/TheBigOso/LiftOnRecord/pull/845
**Date:** 2026-12-21

## What changed
Two exercises were failing the animation checks on main. Both scripts are fixed. Seated Turn and Crunch moves exactly as it did before. In the Smith Frankenstein Squat the arms are now straighter and shoulder-width apart, the elbows no longer snap mid-rep, and the bar stays clear of the arms.

## Why
- **Seated Turn and Crunch** read its turn from a Russian Twist pose called `R`. The Russian Twist fix (GYM-239) renamed that pose, so the script crashed. The turn angles now live in the script itself. The first version of this PR pointed at the new pose instead, which would have deepened the trunk turn from 49 to 56 degrees.
- **Smith Frankenstein Squat** is built from the Barbell Front Chest Squat, which changed in GYM-242, so its saved file was out of date. Simply regenerating it put the bar 4.2 cm inside the upper arm (Devin's review comment). The script now keeps the bar clear of the arms, holds the elbows steady, and fails if the bar ever enters an arm.
- `build/authors.txt` was missing 10 existing scripts, so the checks never ran them. All 2,871 are now listed.

## Proof
Top row before, bottom row after: front standing, front at the bottom, side standing, side at the bottom.

![](media/PR-845-animation-checks/squat-before-after.jpg)

Recording, before on the left and after on the right: [squat-before-after.mp4](media/PR-845-animation-checks/squat-before-after.mp4)

Before, after and what changed (orange) in the library viewer. The list and the play button differ only because of what was clicked before each picture.

![Phone](media/PR-845-animation-checks/squat-phone-before-after-diff.jpg)
![Tablet](media/PR-845-animation-checks/squat-tablet-before-after-diff.jpg)
![Desktop](media/PR-845-animation-checks/squat-desktop-before-after-diff.jpg)

Seated Turn and Crunch (unchanged): [phone](media/PR-845-animation-checks/twist-phone.jpg) · [tablet](media/PR-845-animation-checks/twist-tablet.jpg) · [desktop](media/PR-845-animation-checks/twist-desktop.jpg)

| Squat | On main | Regenerated only | Now |
|---|---|---|---|
| Closest the bar gets to the arms | 1.0 cm | 4.2 cm inside | 1.1 cm clear |
| Fastest elbow movement relative to the shoulder | 58 cm/s | 3 cm/s | 1.5 cm/s |

## How it was tested
- [x] Both scripts exit 0; Seated Turn and Crunch regenerates with no change to its file
- [x] The 10 newly listed scripts exit 0 with no change to their files
- [x] `node build/validate.js`, and `tools/batch/vids.mjs` for both exercises: all pass
- [x] 10 runs of each exercise at each size in the exercise library viewer (`npm run app`), 2026-12-22, all in Chrome: phone 390x844, tablet 1024x1366, desktop 1440x900. Each run opens the exercise from search, plays and pauses it, draws the whole loop, presses every camera button, and checks that nothing is cut off. 10 of 10 on every check, both exercises, all three sizes; no page errors
- [x] The 178 other scripts in the group that stopped at the crash on main: all pass, no saved file changes
- Not run: Edge, or a real iPhone or Android phone. Neither exercise has a model in the phone app's list yet (`gymbro/src/data/model-manifest.json`), so nothing in the phone app changes

## Validation
Validated by a separate run: [docs/validation/PR-845-animation-checks.md](../validation/PR-845-animation-checks.md)

## Files touched
- `build/author-seated-turn-and-crunch.js`: turn angles kept in the script
- `build/author-smith-frankenstein-squat.js`: arm clearance and elbow position added to the arm solve, plus a new failure check
- `src/exercises/smith-frankenstein-squat.json`, `exports/smith-frankenstein-squat.glb`: regenerated
- `build/authors.txt`: 10 scripts added

## Not done / follow-ups
- Neither model is on the live server's list, so nothing has to be uploaded.
- Found by validation, already on main and not changed here: in the squat the bar floats about 9 to 10 cm above the arms while standing instead of resting on the shoulders; its first phase is labelled "bar on the upper back" though it is a front squat; and some labels overlap in the library viewer at 390 and 1024 px.

## How to undo
Revert PR 845.
