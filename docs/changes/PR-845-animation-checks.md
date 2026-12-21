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

| Squat | On main | Regenerated only | Now |
|---|---|---|---|
| Closest the bar gets to the arms | 1.0 cm | 4.2 cm inside | 1.1 cm clear |
| Fastest elbow movement relative to the shoulder | 58 cm/s | 3 cm/s | 1.5 cm/s |

## How it was tested
- [x] Both scripts exit 0; Seated Turn and Crunch regenerates with no change to its file
- [x] The 10 newly listed scripts exit 0 with no change to their files
- [x] `node build/validate.js`, and `tools/batch/vids.mjs` for both exercises: all pass
- [ ] Phone, tablet and desktop pictures in the app, and the 10 runs per size: owed before the merge

## Validation
Not done yet: independent validation and Steve's check are owed before the merge.

## Files touched
- `build/author-seated-turn-and-crunch.js`: turn angles kept in the script
- `build/author-smith-frankenstein-squat.js`: arm clearance and elbow position added to the arm solve, plus a new failure check
- `src/exercises/smith-frankenstein-squat.json`, `exports/smith-frankenstein-squat.glb`: regenerated
- `build/authors.txt`: 10 scripts added

## Not done / follow-ups
- If the squat model is already on the live server, the new `.glb` has to be uploaded there after the merge.

## How to undo
Revert PR 845.
