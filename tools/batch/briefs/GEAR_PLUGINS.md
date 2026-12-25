# Phase 3: exercises that need the new gear


> Kept from batch 6. Where this differs from HELPER.md, HELPER.md wins: helpers no longer touch package.json (the integrator appends authors to build/authors.txt), verify runs through tools/batch/vids.mjs, and browser steps go through tools/batch/heavy.
You author exercises that need the newly built gear. Your list is /home/claude/batch/<group>.md. Work in your own worktree and branch, given in your task.

## Read first
- tools/batch/briefs/AUTHORING.md: authoring rules, meta, checks, no GymVisual names or links, the shared heavy-step lock (mandatory: `flock /tmp/rr-heavy.lock` for verify, export and renders), no the section-sign symbol (U+00A7). Ignore its "don't use the new gear" section; the gear is exactly what you use now.
- tools/batch/briefs/GEAR_PACK.md: the gear plug-in framework.
- **The gear, in src/gear/ (each file documents its params at the top) with authoring helpers in build/families/gear-*.js:**
  - smith.js / gear-smith.js: Smith machine; the bar slides on rails, following the hands.
  - lever.js / gear-lever.js: lever and plate-loaded machines with `params.type`: chest_press, shoulder_press, seated_row, pulldown, leg_press, leg_extension, leg_curl_lying, leg_curl_seated, hip_abduction, hip_adduction, pec_deck, calf_raise. The arms and pads swing with the body.
  - benches.js / gear-benches.js: preacher_bench, decline_bench, hyperextension_bench (45, 90, GHD), dip_station (and captain's chair).
  - attach.js / gear-attach.js:
    - ankle strap (cable attachment);
    - band loop around both knees or ankles;
    - a dumbbell on the lap or between the feet (body-mounted attach);
    - stability_ball and bosu props.
  - bars.js / gear-bars.js: ez_bar, trap_bar, landmine, rings / suspension straps, plate.
- **Demo exercises that show each piece in use** (read the matching author first):
  - smith: smith-squat, smith-bench-press, smith-seated-calf-raise
  - lever: lever-chest-press, lever-leg-extension, lever-seated-hip-abduction
  - attachments: cable-hip-abduction, band-clamshell, dumbbell-bench-dip
  - bars: ez-barbell-curl, trap-bar-deadlift, landmine-kneeling-one-arm-shoulder-press, suspended-row
  - benches: barbell-preacher-curl, decline-sit-up, triceps-dip, hyperextension
- **New framework bits:**
  - a kettlebell `rack` grip (bell on the back of the forearm);
  - cable attachments `ankle_strap` and `vbar` (register a vbar mesh in your own gear file if you need it);
  - `closeHands: true` on a GEAR.prop to close the hands on machine handles or bars;
  - the two-joint body-mount offset is now in rig space.

## Your job
- Author every exercise on your list faithfully with the right gear.
- **Small missing gear:** if the gear doesn't exist yet (e.g. a medicine ball, a sled, a belt-squat or pendulum machine, an assisted pull-up/dip machine, battle ropes, a T-bar row, a V-handle), you may build it. Use a small plug-in in a NEW file `src/gear/<yourgroup>-<thing>.js` plus helpers in `build/families/gear-<yourgroup>.js`, following the framework.
- **Existing gear needs a fix:** don't edit the existing gear files; work around it in your own file and report the change you need.
- **Don't author:**
  - exercises that need gear far beyond that (e.g. a full balance board simulation);
  - exercises that are not strength (pure neck mobility, stretches);
  - exact duplicates of existing modules (check `ls src/exercises`).

  Skip these and list them in your report with the reason.
- The schema already allows these kinds: smith, lever_machine, cable_machine, preacher_bench, decline_bench, hyperextension_bench, dip_station, landmine, ez_bar, trap_bar, rings, sled, ab_wheel, plate, stability_ball, bosu.
  - For other gear, use the closest kind plus `params`. You may NOT edit src/schema.json.
  - E.g. a medicine ball can be `plate` with `params.shape: 'ball'`, or register `GEAR.heldItem('plate', ...)` handling that param in your own file. Coordinate by giving your plug-in keys unique names.
- There are many exercises on your list: be efficient. Reuse helpers and families aggressively, and write a meta generator for repetitive meta.
- Commit in your worktree; do not push; do not commit player.html; commit your GLBs (`flock /tmp/rr-heavy.lock node build/export-gltf.mjs <ids>`).

## Report (concise)
- What was done.
- What was skipped and why.
- Any new gear you added.
- Framework changes you need.
- Anything that looks off.
