# RepRig memory: lessons and pitfalls

What bit us building batches 6 to 8, and the fix for each. Read this before planning a batch. The how-to is in `skills.md`.

## Pipeline and CI

- **128 KB shell limit.** The `author` npm script reached 154 KB with 2,861 entries, and Linux refuses a single command over 128 KB, so `npm run author` died at once and CI failed in 2 minutes with no useful error. Fix: the list lives in `build/authors.txt`, run by `build/run-authors.mjs`. Never put long lists in a single command line.
- **CI re-runs every author.** It runs `npm run author` in `authors.txt` order, re-exports every GLB and fails if any `src/exercises` file changed. With 2,871 exercises a full run took about 2.5 to 3 hours (batch 7, 1,460 exercises: about 1 hour). The job timeout went from 20 to 180 to 360 minutes; the real fix is the shard matrix and incremental CI.
- **CI timing after the split (tested on branch ci-test/library-playbook, full mode):** 10 contiguous shards took 56 min, because one slice held the slow Olympic-lift authors (47 min against 9 to 27 for the rest). Round-robin across 16 shards brought it to 30 min: plan 1, shards 8 to 21, verify 9. The slowest single authors are the barbell Olympic lifts (muscle snatch 86 s, clean and press 65 s, hang power clean 61 s).
- **Authors must be order-stable.** Some authors derive their meta from another meta, or copy citation titles from it. Running them in a different order (alphabetical in the sandbox, `authors.txt` order in CI) can give different text. Batch 8b failed CI once on 7 citation titles for this reason. Before a PR, re-run the batch's new authors in `authors.txt` order and commit what changes. After batch 8 both orders produce no changes.
- **Worktree output can drift from what the author now produces.** A helper changed a family file after generating a module, so the committed JSON no longer matched. The wall walk (b8-62) passed in its worktree but failed when re-run. Always re-run every new author in the merged tree before review.
- **`git diff --diff-filter=A` misses files git calls renames.** Comparing a helper branch with a base that already has similar files reports some new files as renames, so 22 batch 8b authors were silently left out of the list. Use `--no-renames` (`tools/batch/integrate.py` does).
- **The export needs an assembled `player.html`.** Exporting without `node build/assemble.js` first silently does nothing useful. Never commit `player.html`; restore it with `git checkout -- player.html`.
- **The verify speed check runs first.** On CI it stalled after the long load loop, so it now runs on a fresh page before loading all exercises in batches of 50.

## Sandbox and helpers

- **2 CPUs, 7 GB.** Twenty helpers author happily in parallel, but Chrome steps must queue (`tools/batch/heavy`, 2 slots). This queue was the main sandbox bottleneck. Move exports and renders to Ryan's PC.
- **Sparse worktrees.** A full worktree is about 1 GB because of the GLBs. `tools/batch/mkwt` leaves them out; commit with `git add -A --sparse` or new GLBs are not added.
- **Server restarts stop background helpers.** They resume from their transcripts, but reports can be lost. Some reports came back only through the transcript. Check each worktree's commits and dirty files before relaunching, and keep a notes file of every report as it lands.
- **Background commands are killed at their time limit** (30 minutes by default). Renders of 20+ exercises need a longer timeout.
- **Agent calls can block.** Launching many agents in one message sometimes returned only when they all finished. Launch builders in batches and keep the integrator's own work (integration, verify) in background shell jobs.
- **The vids checker must not exit inside an import.** The first version called `process.exit` in the imported verify code, so its temp file was never deleted; it now runs the slice through `spawnSync`.
- **TZ is taken.** The shell sets `TZ`, so do not use it as an env variable name in authors.

## Rig limits we hit

- **No neck side bending:** neck_c7 and head_c1 have rotation and flexion only. Five neck side-flexion exercises are on hold until a lateral-flexion channel is added to `src/rig.json`.
- **Hip flexion caps at 140.** A Zercher deadlift from the floor and deep sumo deficits are out of reach.
- **Shoulder plane floor of -60** stops straight-back shoulder extension: skin-the-cat, hands meeting behind the back, some reverse planks with the elbows flaring.
- **Ankle dorsiflexion 35** limits deep catches and squats with flat heels: catches stop near 70 to 105 degrees of knee bend.
- **Hip abduction 45 and rotation 40** narrow wide stances, butterfly sits and figure-4 positions.
- **Fixed open hand:** no fist (knuckle push-ups), no palms-up "waiter" hold.
- **Foot contacts cannot turn mid-loop** (transverse lunges), **props cannot change hands** (pass-throughs), and **one grip per loop** for most held items (the kettlebell flip, kettlebell grip and muscle-up hand rotation were solved with plug-ins or per-pose `handRot`).

## Gear pitfalls

- Plug-ins load in file-name order. `b8-*.js` sorts before `bars.js`, so a b8 plug-in cannot wrap the barbell, EZ bar or plate items. Wrap a kind that loads earlier, or wrap `GEAR.heldItem` itself.
- A landmine wrapper (b8-12) adds a do-nothing `update()` to every landmine prop; harmless, but plug-ins should only act on their own `params` key.
- Two-hand ropes cannot route outside the legs, so bent-over two-hand rope kickbacks run the strands through the thighs.

## Staging and QA findings

- **Blocked cameras were the most common fix.** Towers, rack uprights, walls and plates hid the body in the default view. Check every still; switch to threeQuarter, side or front as needed.
- End-on cameras make side planks and side-lying moves read as standing.
- Side-camera lateral raises read as front raises; use the front camera for scapular-plane raises.
- Lifted limbs that barely lift, free arms floating above the mat, bands through the chest, and props sinking into the feet all got fixed in QA. Look at every still, not a sample.
- The still is taken at peak target activation; a wrong activation curve gives a misleading still.

## Fixes worth remembering

- **Wall-walk hand slide (b8-62).** The root solve left the shoulder 50.3 cm from the planted hand, past the arm's 49.98 cm reach, so the planted hands slid 0.28 cm. Fix in `build/families/b8-62.js` stepPose: after the root solve, shift the root toward any planted hand that is out of reach (up to 4 passes) before refitting the limbs. Slide is now 0.
- **Grip norm text.** `brachialis-narrow-pull-up` was built from the chin-up meta and inherited "Underhand" in its grip-width norm. Its author now overwrites the norm with "Overhand" after building the meta. When copying a meta, check every inherited text field against the new grip.
- **Order-dependent modules.** `barbell-overhead-shrug` lost leftover debug poses, and a few metas updated citation titles, when re-run in the merged tree. Accept the regenerated output, re-export the GLBs whose motion changed, and commit.
- **Duplicates caught late:** `barbell-reverse-grip-skullcrusher` (b8-42) duplicated `barbell-reverse-grip-skull-crusher` (b8-41), and `transverse-step-up` (b8-65) duplicated `step-up-crossover` (b8-58). QA flagged both; they were dropped at integration. Cross-package dedupe is the integrator's job.
- **Female-model and misspelled copies** in the catalog are always DUP (for example "Band Lying Hip Internal Rotatio", "Barbell Reverse Close grip Bench Pres").

## Process

- Ryan approves every push. Show the file list, the shared-file diff and the media, then ask with an Approve button. CI or tooling changes need their own approval, even mid-PR.
- GymVisual names and links came out of every exercise on 2026-12-25 (GYM-365). Don't add them back. Every movement is read from its name.
- Keep helper reports short (25 lines) and log them as they arrive. Twenty reports at once is a lot of text for the integrator.
