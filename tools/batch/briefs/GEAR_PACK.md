# Gear pack: new equipment for the RepRig library


> Kept from batch 6. Where this differs from HELPER.md, HELPER.md wins: helpers no longer touch package.json (the integrator appends authors to build/authors.txt), verify runs through tools/batch/vids.mjs, and browser steps go through tools/batch/heavy.
You build new gym equipment for the RepRig exercise player (/home/claude/gym). Work in your own worktree and branch, given in your task. Five gear helpers run in parallel, and 20 exercise helpers run on the same machine, so be frugal: no full builds, and run verify once at the end.

## The plug-in framework (already in place; read it first)
- `build/assemble.js` inlines every `src/gear/*.js` file, with a `GEAR` registry, before `src/player.js`. Gear files share the player's module scope (THREE is available). **Put all your gear code in your own file(s) under src/gear/**, named after your area (e.g. `src/gear/smith.js`).
- **Static or moving props:** `GEAR.prop(kind, { build(pr, ctx), update?(obj, live) })`, read from `buildProps` in src/player.js.
  - **build:** return a THREE.Object3D with its origin at the prop's `center` on the floor, in metres, +X forward. ctx gives `{ THREE, U (0.01 cm->m), R, V, Q, mat, steel(), iron(color), shade, cylX }`. `pr.size` is in cm. Put kind-specific settings in `pr.params`, a free-form object (document your keys at the top of your file).
  - **update:** called every frame. `live` gives:
    - `pt(joint)` / `q(joint)`: rig joint position (cm) and rotation;
    - `grip(side, grip)`: the hand's grip point in cm, with grip 'handle' | 'bar';
    - `toLocal(p_cm, obj)`: a point in the object's local space.

    Use it to move parts: a Smith bar following the hands along its rails, a machine lever or pad following the hands or shins. Name each moving child and list them in `obj.userData.moving`; the GLB export bakes them per clip.
- **Held or attached items:** `GEAR.heldItem(kind, { mesh(pr, ctx), orient?(o), lineR?, lineColor? })`.
  - **mesh:** built along +X, grip at the origin.
  - **Attachment:** one hand = `attach.joint: 'wrist_r'`; two hands = `attach.with: 'wrist_l'`. Any other rig joint makes the item **body-mounted**: placed at the joint plus `attach.offset` in that joint's frame, or between two joints with `with` (e.g. a band around both knees).
  - **orient:** for two-hand items; it gets `{pR, pL, g1, g2, THREE}` (grip world points and frames) and may return `{ y: Vector3 }` (the item's up axis).
  - **lineR / lineColor:** with `pr.anchor`, lines are drawn from the anchor to each grip (straps, a landmine sleeve, etc.).
  - **Cable attachments:** register `GEAR.heldItem('cable:<name>', {mesh})` and use `{kind:'cable', attachment:'<name>'}`.
- **Schema:** src/schema.json already lists these prop kinds: smith, lever_machine, cable_machine, preacher_bench, decline_bench, hyperextension_bench, dip_station, landmine, ez_bar, trap_bar, rings, sled, ab_wheel, plate, plus `params` and body-mounted attach. If you truly need another schema field, put it in `params`. Don't edit the schema; ask in your report.
- **Do not edit** src/player.js, src/athlete.js, src/engine.js, src/rig.json, src/schema.json, test/verify.mjs, build/lib.js or build/families/equip.js.
  - If the framework needs a change, describe it precisely in your report (and you may work around it in your own files).
- **Authoring helpers:** add `build/families/gear-<area>.js` with what exercise authors need to use your gear on the rig: where the hands, seat and pads go, the bar or lever position from the hands, and clearance checks. Model it on build/families/equip.js and barbell.js. Rig v2 matches the drawn body; never add "mesh" offsets.
- **Prove it:** author 2-3 demo exercises with your gear (`build/author-<id>.js`, `build/meta/<id>.json`; see BRIEF rules in tools/batch/briefs/AUTHORING.md for meta, checks, references and the no-GymVisual rule).
  - Append them to package.json's `author` script, export their GLBs by id, and commit them.
  - Check the look in renders (private copy of tools/batch/grid.mjs pointed at your worktree's player.html), and check that the GLB export works.
- **Steps:**
  1. `node build/author-<id>.js`
  2. `node build/validate.js`
  3. `node build/assemble.js`
  4. `node build/export-gltf.mjs <ids>`
  5. Verify once: `node test/verify.mjs 2>&1 | grep -E "<your ids>|player|page"`.
- **Rules:** never use the section-sign symbol (U+00A7). No GymVisual name, link or media goes in an exercise. Commit in your worktree. Do not push. Do not commit player.html.

## Report (concise)
What you built (kinds, params, moving parts), the helper API, the demo exercises, renders checked, any framework change you need, and known limits.

## Shared machine: heavy steps go through one lock (mandatory)
This machine has only 2 CPUs and 7 GB RAM, and 25 helpers share it. Every command that starts a browser must be wrapped in the shared lock so they run one at a time: `test/verify.mjs`, `build/export-gltf.mjs`, and any render or screenshot script.
- Example: `flock /tmp/rr-heavy.lock node test/verify.mjs 2>&1 | grep ...` and `flock /tmp/rr-heavy.lock node build/export-gltf.mjs <ids>`.
- Expect to wait in the queue; that is normal. Use a long timeout, e.g. 1800000 ms.
- Keep renders few and small.
- Plain `node build/author-*.js`, `validate.js` and `assemble.js` runs don't need the lock.
