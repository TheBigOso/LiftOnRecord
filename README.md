# Lift On Record (liftonrecord.com)

The gym app, plus the RepRig exercise animation pipeline it is built on.

Data-driven 3D exercise animations for the gym app. One shared rig, one JSON module per exercise, a solver that turns coaching targets into joint angles, a Three.js player, and glTF export so every exercise can live inside a 3D scene (Unity, Unreal, Blender, three.js, model-viewer).

## Exercise directory

**2,871 exercises in the app** · 31.9% of the 9,000 goal · 6,129 still needed

Browse by muscle group to find exercise names, aliases, equipment, movement details and 3D models.

[Chest (323)](docs/exercise-directory/chest.md) · [Back (389)](docs/exercise-directory/back.md) · [Shoulders (379)](docs/exercise-directory/shoulders.md) · [Arms (347)](docs/exercise-directory/arms.md)

[Legs (548)](docs/exercise-directory/legs.md) · [Glutes (330)](docs/exercise-directory/glutes.md) · [Core (555)](docs/exercise-directory/core.md)

### Video categories and expansion review

[Download the exercise audit workbook](docs/research/exercise-master-audit.xlsx) and open **Review progress**. The **Studies** tab tracks relevance for 5,742 exercise and paper pairs. The **Catalog** tab links directly to the original papers and videos. In **Video categories**, filter 5,992 exercise and link pairs by training category or equipment. The tags describe the intended movement. They do not certify playback, clinical suitability or a match to the animation.


[20 proposed exercises with demos and research](docs/exercise-directory/proposed.md) · [3,633 source variants to check](docs/exercise-directory/variants.csv)

The variants include possible duplicates, alternate views and four of the proposals. Only exercises with app IDs count toward the goal.

## What's here

| Path | What it is |
|---|---|
| `src/rig.json` | Shared rig `reprig-unisex-172-v1`: unisex adult, 172 cm. Joint hierarchy, segment lengths, body shapes, palette, muscle regions. Bilateral parts are authored once and mirrored. |
| `src/schema.json` | JSON Schema (draft 2020-12) every exercise module must pass. |
| `src/exercises/*.json` | Exercise modules: metadata, cues, mistakes, kinematics, phases, poses (anatomical joint angles), keyframes, IK contacts, muscle activation, guides. |
| `src/engine.js` | Pure-JS rig math: FK, two-bone IK, monotone-cubic timeline, measurements, LM solver. Runs in Node and the browser. |
| `src/player.js`, `src/template.html` | Three.js player: skinned mesh, muscle highlights, motion path, rotation protractor, gaze line, speed, side switch, camera presets, PNG and GLB export. |
| `build/lib.js` | Shared authoring helpers (planted-contact spine solve, arm-to-target, gaze, floor checks). |
| `build/author-*.js` + `build/meta/*.json` | One authoring script and one metadata file per exercise. The script solves the poses and writes the module. |
| `build/validate.js` | Validates every module against the schema. |
| `build/assemble.js` | Builds `player.html` (single file; three.js 0.160.0 from jsDelivr). |
| `build/export-gltf.mjs` | Writes `exports/<id>.glb` via headless Chrome. |
| `exports/*.glb` | Skinned mesh (24 joints) with two clips per exercise: `<id>_right` and `<id>_left`, 8 s at 30 fps. Meters, +Y up, figure faces +Z. |
| `test/verify.mjs` | Checks schema, planted hand/knees/pelvis, floor clearance, joint limits, GLBs, player load, speed, page errors. |
| `docs/research.md` | Studies, clinical articles and video demos for both exercises. |

## Exercises

- **A — Kneeling Back Rotation Stretch**: hands and knees, straight arm sweeps from under the chest up to the ceiling. Peak ≈40° thoracic + ≈5° lumbar rotation.
- **B — Quadruped Thoracic Rotation**: hips sat back toward the heels (lumbar-locked), hand behind the head, elbow down toward the opposite hand, then rotate up. Peak ≈46° thoracic, ≈2° lumbar.

## Run it

```bash
npm install
npx playwright install chromium   # or point test/serve.mjs at an installed Chrome
npm run build                      # author -> validate -> assemble -> export GLB
npm run verify
```

Open `player.html` in a browser (needs internet for three.js and fonts).

## Groundwork available to exercise authors

- **Starting poses** in `build/lib.js`: `POSES.standing()`, `POSES.supine()`, `POSES.plank()` (each returns a grounded pose plus its contacts), alongside the quadruped bases in the two existing author scripts.
- **Generic solver**: `solvePose(pose, paths, objectives)` varies any channel paths (`ch.hip_r.flex`, `root.pos.1`, ...) to meet objectives built with `obj.at`, `obj.atY`, `obj.aim`, `obj.floor`, `obj.reg`.
- **Contacts**: `handContact(side)` and `legContact(side)` make IK limbs. `ik.<id>.weight` between 0 and 1 blends smoothly between free and planted, for takeoffs, landings and hand lift-offs. Legs use `bend: "forward"`.
- **Props**: `props` in a module draws boxes, cones, sticks, ladders and hurdles in the player and exports them in the GLB.
- **Checks**: `checks` in a module tells `test/verify.mjs` which joints must stay still, which contacts must not slide, the floor tolerance, and the expected range of a peak measurement.
- **Safety**: `exercise.safety` (cautions, modify, regressions, progressions) shows in the player's Form tab.
- **Bilateral**: `authoredSide: "bilateral"` makes the side switch mirror the view only and exports one clip.
- **CI**: `.github/workflows/ci.yml` builds and verifies every pull request.

## Adding an exercise

1. Copy `build/meta/<existing>.json` and write the new metadata, phases, activation and guides.
2. Copy an author script, set the base pose and the key poses (high-level targets: trunk rotation, wrist targets, gaze), and run it. It writes `src/exercises/<id>.json`.
3. `npm run build && npm run verify`.

For batch generation, give the model `src/schema.json` and ask it to return an exercise module for rig `reprig-unisex-172-v1`; `build/validate.js` gates what comes back.

## Units and conventions

Centimetres and degrees in JSON; meters in glTF. Rig axes: +X forward (head direction on all fours), +Y up, +Z the figure's right. Exercises are authored for the right side; the left side is a mirror. Shoulder angles use the ISB Y-X-Y globe (plane, elevation, axial rotation).

Muscle glow strength follows illustrative activation curves, not EMG data.

## App stack (decided by Ryan on 2026-12-03, GYM-100)

| Part | Choice | Where |
|---|---|---|
| App (phone, tablet, web) | React Native with Expo (Expo Router), one codebase exported to the web | `liftonrecord/` |
| App and edge function language | TypeScript | `liftonrecord/`, Supabase edge functions |
| Backend services | Rust | `services/` (created with the first service) |
| Data, sign-in, storage | Postgres on Supabase, row-level security on every table | Supabase project |

Tickets live in `frontend-tickets.md`, one GitHub issue per ticket. Tickets set aside for later live in `backlog-tickets.md`, and their issues carry the `backlog` label. New tickets follow `docs/tickets/TEMPLATE.md`. The wire diagram of every screen and button was approved by Ryan on 2026-12-05 (GYM-100).
