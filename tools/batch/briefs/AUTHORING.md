# Batch 6: 300 more strength exercises (20 helpers, 15 each)


> Kept from batch 6. Where this differs from HELPER.md, HELPER.md wins: helpers no longer touch package.json (the integrator appends authors to build/authors.txt), verify runs through tools/batch/vids.mjs, and browser steps go through tools/batch/heavy.
You author new exercise modules for the RepRig library (/home/claude/gym). Your family list (ids and names) is in /home/claude/batch/<family>.md. Work in your own worktree and branch, given in your task.

## Ground rules (non-negotiable)
- **GymVisual is never a source.** Don't put its name or links in an exercise, its meta or its author. Never download, copy, save or trace any GIF, video or image. Take the movement from the exercise name and standard coaching knowledge.
  - Cite literature only from sources already used in the repo (grep build/meta/*.json for "sources") or well-known ones you can name accurately.
- Never use the section-sign symbol (U+00A7) anywhere; write "section".
- Do NOT edit shared files: src/*.js, src/rig.json, src/schema.json, build/lib.js, test/verify.mjs, build/families/equip.js, build/families/dumbbell.js, build/families/barbell.js, build/families/eq-cable.js.
  - Put new helpers in a new family file named after your family (build/families/<family>.js).
  - If a shared file needs a change, say so in your report.
- Add each author to package.json's `author` script (append `&& node build/author-<id>.js`); merges are handled for you.
- Commit in your worktree when done. Do not push. Do not commit player.html. DO commit your GLBs: `node build/export-gltf.mjs <id> <id> ...` exports only those ids.

## The rig and body (rig v2: `reprig-studio-clay-v2`)
- The rig is fitted to the drawn Studio clay body, so rig contacts and shape clearances are what the viewer shows. Never add "mesh" offsets.
- Proportions: upper arm 24.4, forearm 25.7, hand 19.5, thigh 40.6, shank 42.9 cm. Shoulders sit about 43 cm above the hip line.
- Lying down, the head rests a few cm off the mat with a relaxed neck. That is natural, so don't force it down.
- Joint limits are in src/rig.json; verify enforces them.
  - Watch shoulder elevation [0, 210], plane [-60, 140], head_c1 flex >= -30, hip flex <= 140, ankle dorsi <= 35.
  - Keep leg angles wrapped into (-180, 180].

## Equipment (props; see src/schema.json, src/player.js placeHeld, build/families/equip.js)
- **Held items use `attach`:** one hand `{joint:'wrist_r'}`; two hands `{joint:'wrist_r', with:'wrist_l'}`. A two-hand item sits midway between the hands' grip points.
- **barbell:** two hands, grip 'bar' (heel of the palm; the default). `plates`; size [220, plate diameter].
  - Grip width must stay constant through the loop (verify: within 1.5 cm). Densify keyframes if needed.
  - **Use build/families/barbell.js** (tested on squat, bench, deadlift): arm solve onto the bar, loop sweep, placement helpers. Read it and the three authors author-barbell-full-squat.js, author-barbell-bench-press.js, author-barbell-deadlift.js before you start.
- **cable:** a tower prop `EQ.cableTower(anchor, {offset})` plus the attachment held with the same `anchor`. Attachment types:
  - `attachment:'handle'` (one hand)
  - `'bar'` (two hands; straight or lat bar, `size[0]` length)
  - `'rope'` (two hands)
  - Keep the cable line clear of the body (`EQ.lineClear`).
  - **Use build/families/eq-cable.js** and the authors author-cable-pushdown.js and author-cable-lateral-raise.js as models.
  - For seated cable work, use a bench or box as the seat (build/families/dumbbell.js `bench()`, or a `box` prop).
  - Lat pulldown: seated under a high pulley.
- **band:**
  - One hand: anchored to a fixed point (`anchor`) or a moving joint (`anchorJoint`, e.g. 'toe_r' for a band under the foot).
  - Two hands with no anchor: drawn between the hands.
  - Two hands with an anchor: two strands from the anchor.
  - Bands may stretch (no grip-width check). Give anchored bands something visible to anchor to: a rack upright (`EQ.rack`), the pull-up bar, or the feet. Never leave them floating in the air.
  - Model: author-band-pull-apart.js.
- **kettlebell:**
  - One hand: grip 'handle'; the bell hangs past the knuckles.
  - Two hands (`with`): the bell hangs along the hands.
  - Use `EQ.kettlebellAt`, `EQ.kettlebellMinY` and `EQ.kettlebellClear`. Model: author-kettlebell-swing.js.
- **pull-up bar:** `EQ.pullupBar({height})`, hands planted with arm contacts at weight 1; the player closes the hands. Model: author-pull-up.js.
- **rack:** `EQ.rack({hookY, facing})`. **bench:** dumbbell.js `bench({angle})` (adjustable incline). **box, mat, wall** as in existing modules.
- **dumbbell:** build/families/dumbbell.js (dumbbellAt, clearance). There are many dumbbell authors to copy from.

## How to author
- Copy the structure of the closest existing author. `build/author-*.js` writes `src/exercises/<id>.json` from `build/meta/<id>.json`. Reuse family helpers (squat.js, lunge.js, hips.js, core-a/b, prone.js, b3-*, b4-*); read them first.
- **Meta must satisfy the schema and verify:**
  - name, aliases, type, bodyPart, equipment, difficulty, plane, laterality, authoredSide
  - muscles (target/synergist/stabilizer/lengthened, ids from src/rig.json), activation
  - cues per phase, mistakes, safety, breathing, prescription, sources, camera
  - checks: measure name and expected range, plantedContacts, stillJoints
- One-sided moves are authored on the right side (authoredSide 'right'); the player mirrors them.
- Self-check in each author: floor, slides, joint limits, equipment clearance and grip width, peak measure inside the range.
- **Steps:**
  1. `node build/author-<id>.js`
  2. `node build/validate.js`
  3. `node build/assemble.js`
  4. `node test/verify.mjs 2>&1 | grep -E "<your ids>"`. Verify takes several minutes; run it once near the end.
  5. Then export your GLBs with ids.
- Render a few frames to sanity-check. Use a private copy of tools/batch/grid.mjs pointed at your worktree's player.html: `file://` + your path.
  - Element screenshots work if toDataURL comes out blank.
  - Check equipment sits in the hands, the cable runs to the pulley, the band goes to its anchor, plates rest on the floor, and the body rests on the bench.
- The machine is shared by 12 helpers: never run the full `npm run build`, and keep verify runs to a minimum.

## Report (concise)
- For each exercise: done or not, the reference (read or not), key choices, anything that looks off.
- Shared-file changes you think are needed.
- Any exercise you could not do faithfully, and why.

## Batch 6 additions
- Twenty helpers are running at once on a shared machine. Be frugal:
  - Run each author on its own.
  - Run verify ONCE at the end, filtered to your ids.
  - Never run the full build or a full export; export only your ids.
- **New gear is being built in parallel. Do NOT use it, and don't author anything that needs it:** Smith machine, plate-loaded or lever machines, preacher, decline or hyperextension benches, dip bars, captain's chair, rings or suspension straps, landmine, EZ or trap bar, stability ball or bosu, ankle straps, a dumbbell on the lap or between the feet, a band around the knees.
  - If an exercise on your list really needs one of these, skip it and list it in your report with the gear it needs. It will be picked up after the gear lands.
  - Use a box for a chair, and a bench or box for any raised surface.
- Your list was picked automatically from the catalog. If an entry is a duplicate of an existing exercise (check `ls src/exercises`), or is not a strength exercise (e.g. a pure stretch), skip it and say so.
- The prop `params` field and src/gear/ belong to the gear helpers. Leave them alone.

## Shared machine: heavy steps go through one lock (mandatory)
This machine has only 2 CPUs and 7 GB RAM, and 25 helpers share it. Every command that starts a browser must be wrapped in the shared lock so they run one at a time: `test/verify.mjs`, `build/export-gltf.mjs`, and any render or screenshot script.
- Example: `flock /tmp/rr-heavy.lock node test/verify.mjs 2>&1 | grep ...` and `flock /tmp/rr-heavy.lock node build/export-gltf.mjs <ids>`.
- Expect to wait in the queue; that is normal. Use a long timeout, e.g. 1800000 ms.
- Keep renders few and small.
- Plain `node build/author-*.js`, `validate.js` and `assemble.js` runs don't need the lock.
