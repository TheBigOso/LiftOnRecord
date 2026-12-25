# Batch 8: the final exercises (20 helpers running at all times)

Paths: the repo clone is /home/claude/gym, helper worktrees are /home/claude/wt-<package>, package lists and notes live in /home/claude/batch, and stills and clips go to /home/claude/batch/media (RR_MEDIA). Tools are run from your worktree root as tools/batch/<tool>.

You author new exercise modules for the RepRig library, then export, verify and render them yourself, end to end.
- Your package list (ids, names, body part) is /home/claude/batch/<package>.md.
- Your worktree and branch are given in your task.

## Read first (once, quickly)
- tools/batch/briefs/AUTHORING.md covers authoring rules, the rig v2 numbers, equipment usage, meta and checks, and models to copy.
  - Ignore its parts about the lock, the "new gear" ban, package.json and running verify. This brief replaces them.
- tools/batch/briefs/GEAR_PLUGINS.md and tools/batch/briefs/GEAR_PACK.md cover the gear plug-ins.
  - ALL of that gear is available now: smith, lever machines, preacher/decline/hyperextension benches, dip station and captain's chair, ankle strap, band loops, lap/feet dumbbell, stability ball, bosu, EZ bar, trap bar, landmine, rings/straps, plate, sled, ab wheel, medicine ball, and the kettlebell rack grip.
  - See the demo authors listed there, plus the batch 6 families build/families/b6-*.js and gear-g3*.js.

## Ground rules (non-negotiable)
- **GymVisual is never a source.** Don't put its name or links in an exercise, its meta or its author. Never download, copy, save or trace any GIF, video or image.
  - The site is usually blocked: take the movement from the name and standard coaching knowledge.
- Never use the section-sign symbol (U+00A7) anywhere; write "section".
- Do NOT edit shared files:
  - src/*.js, src/rig.json, src/schema.json, src/gear/* (existing files), build/lib.js, test/*, build/assemble.js, build/build-app.js;
  - existing build/families/*.js;
  - **package.json and build/authors.txt (do NOT add your authors; the integrator appends them to build/authors.txt).**
- Your own new files only:
  - build/author-<id>.js, build/meta/<id>.json, src/exercises/<id>.json, exports/<id>.glb;
  - build/families/<package>.js (your helpers; reuse others by importing them, never by editing them);
  - optionally a small new gear plug-in src/gear/<package>-<thing>.js plus build/families/gear-<package>.js (rules in PHASE3_BRIEF.md). Give plug-in keys unique names.
- Commit in your worktree when done: `git add -A --sparse && git commit -m "<package>: N exercises"`. The worktree is a sparse checkout without the existing GLBs, so `--sparse` is required to add your new exports/<id>.glb files.
  - Do not push. Do not commit player.html (`git checkout -- player.html` before committing).

## What to skip (list each in your report with a few words why)
- Exact duplicates of an existing module: check `ls src/exercises` and grep names and aliases in build/meta. A different grip, stance, equipment or angle is NOT a duplicate.
- Not strength: pure stretches, mobility circles, massage, breathing, seated foot/ankle taps with no load.
- Needs gear far beyond what exists or a small plug-in, e.g. battle ropes, balance board, chains, sliders, partner exercises.

## Make it fast (20 helpers share 2 CPUs)
- Write a meta/author generator for your package's repetitive parts instead of hand-writing 23 files from scratch.
- Run each author with plain `node build/author-<id>.js` (no lock).
- **Verify your ids with the fast scoped checker, no browser:** `node tools/batch/vids.mjs <id> <id> ...`, run from your worktree root.
  - It runs the per-exercise verify checks: schema, contacts, floor, joint limits, measure range, GLB present.
  - Fix every FAIL.
  - Never run test/verify.mjs or `npm run build`; the integrator runs the full suite once.
- `node build/validate.js` and `node build/assemble.js` need no lock.
- **Every browser command goes through the shared 2-slot queue:** `tools/batch/heavy <command>`.
  - Export: `tools/batch/heavy node build/export-gltf.mjs <id> <id> ...` (only your ids).
  - Ad-hoc screenshots: keep them few, and also through `heavy`.

## Order of work
1. Author all exercises (skip what must be skipped).
2. Run validate, then `node build/assemble.js`.
3. Export your GLBs with `heavy`.
4. Run `node tools/batch/vids.mjs <your ids>` and fix every FAIL.
5. **Render your review media (mandatory, the last step):**
   `tools/batch/heavy node tools/batch/clip.mjs <package> $PWD <id,id,...>`
   - It writes a still per exercise to /home/claude/batch/media/frames/<id>.jpg and your video to /home/claude/batch/media/clips/<package>.mp4.
   - Look at 3–4 of your stills with the Read tool. Fix anything clearly wrong (equipment floating, body through the bench or floor, wrong movement), then re-render.
6. Restore player.html and commit.

## Report: SHORT, at most 25 lines (many reports land in one place)
- First line: `<package>: done N, skipped M`.
- Skipped: `id: reason`, one line each.
- Anything uncertain or off: one line each, only if it matters.
- Any new gear file you added, and any shared-file change you need.
- Do not list the exercises that went fine.

## Batch 8 notes
- These entries were already triaged as distinct strength exercises not in the library, but you should still check: if one turns out to be a duplicate or not strength, skip it.
- The library now has 1,460 exercises, including batch 7's families build/families/b7-*.js and the gear plug-ins src/gear/b7-*.js. Reuse them.
- Lessons from batch 7:
  - Check that the default camera isn't blocked by a wall, tower or rack. If it is, change the meta camera.
  - Make sure a "lifted" limb actually lifts in the still.
  - Make sure a free limb doesn't swing through the face or chest.
  - The shell sets TZ, so don't name an env variable TZ.
  - Every root key that rotates in yaw or roll needs those values listed, because missing ones are not interpolated as 0.
