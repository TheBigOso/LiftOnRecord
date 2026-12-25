# RepRig skills: how to build and ship exercises

The how-to for adding exercises to the RepRig library (2,871 exercises as of tag `library-2871`). Read this, then `memory.md` (what went wrong before) and `STATUS.md` (where things stand). The batch tools are in `tools/batch/`; its README lists each one.

## Ground rules

- **GymVisual is never a source.** Never download, copy, save or trace its GIFs, videos or images, and don't put its name or links in an exercise, its meta or its author (Ryan, 2026-12-25). The movement comes from the name and standard coaching.
- **Never write the section-sign symbol (U+00A7)** in files, docs or replies. Write "section".
- **Never push to main.** Work on a branch. Before any merge, show Ryan the file list, the diff of shared files and the review media (stills, clips), then ask with a clickable Approve button.
- Every exercise is an original animation of the Studio clay athlete (rig `reprig-studio-clay-v2`).

## The pipeline

| Step | Command | Notes |
| --- | --- | --- |
| Author | `node build/author-<id>.js` | Solves poses from `build/meta/<id>.json` and writes `src/exercises/<id>.json`. Each author self-checks and exits non-zero on failure. |
| All authors | `npm run author` | Runs `build/run-authors.mjs`, which runs every line of `build/authors.txt` in order and stops at the first failure. `node build/run-authors.mjs 2500` resumes from line 2,500. |
| Validate | `node build/validate.js` | Schema check of every module. |
| Assemble | `node build/assemble.js` | Writes `player.html` (about 65 MB now). Never commit it: `git checkout -- player.html`. |
| Export | `node build/export-gltf.mjs <id> ...` | Writes `exports/<id>.glb` through headless Chrome. Always pass ids; a full export takes hours. |
| Scoped verify | `node tools/batch/vids.mjs <id> ...` | The per-exercise verify checks for given ids, no browser, seconds. |
| Full verify | `npm run verify` | Everything, including player load, speed and the 9 app checks. Run once per batch by the integrator. |
| App | `npm run app` | Builds `app/dist` and serves the library viewer at localhost:5180. |

## Authoring conventions

- **One author, one meta, one module, one GLB per exercise:** `build/author-<id>.js`, `build/meta/<id>.json`, `src/exercises/<id>.json`, `exports/<id>.glb`. The id is the kebab-case name.
- **Copy the closest existing author** and reuse family helpers in `build/families/` by importing them. Never edit an existing family; put new helpers in `build/families/<package>.js`. With 260+ families there is almost always a close model.
- **Shared files are off limits to helpers:** `src/*.js`, `src/rig.json`, `src/schema.json`, existing `src/gear/*`, `build/lib.js`, `test/*`, `build/assemble.js`, `build/build-app.js`, existing families, `package.json`, `build/authors.txt`. A needed change goes in the helper's report; the integrator decides and Ryan approves.
- **New gear** is a small plug-in `src/gear/<package>-<thing>.js` (plus `build/families/gear-<package>.js`) that wraps an existing kind and only acts on its own `params` key. Plug-ins load in file-name order: a `b8-*` file sorts before `bars.js`, so it cannot wrap the barbell or plate items. See `tools/batch/briefs/GEAR_PACK.md`.
- **Generate repetitive parts.** A package of about 23 exercises should use a meta/spec generator (`build/families/<package>-meta.js`) rather than 23 hand-written files. If an author reads a generated meta, the generator must have run first; commit the generated metas.
- **One-sided moves are authored on the right** (`authoredSide: 'right'`); the player mirrors them. A left-side copy is a duplicate.

## Rig and body norms

- Segments: upper arm 24.4, forearm 25.7, hand 19.5, thigh 40.6, shank 42.9 cm. Shoulders about 43 cm above the hip line.
- Joint limits (from `src/rig.json`, enforced by verify): shoulder elevation 0 to 210, shoulder plane -60 to 140, hip flexion up to 140, ankle dorsiflexion up to 35, head_c1 flexion at least -30, hip abduction about 45, hip rotation about 40. Leg angles wrapped into (-180, 180].
- The neck has rotation and flexion only, **no side bending**. The hands are one fixed open shape (no fist, no finger joints). The ankle has no inversion or eversion.
- Every root key that rotates in yaw or roll must list those values; missing ones are not interpolated as 0.
- Lying down, the head rests a few cm off the mat with a relaxed neck. That is fine.

## Grip and equipment norms

- Two-hand bars keep a constant grip width through the loop (verify allows 1.5 cm drift). Densify keyframes if the arm solve wanders.
- Grip direction must match the name: overhand (pronated), underhand (supinated), neutral (hammer). When copying a meta from a chin-up to build a pull-up, fix the grip norm text too.
- Held items: one hand `{joint:'wrist_r'}`, two hands `{joint:'wrist_r', with:'wrist_l'}`; a two-hand item sits midway between the grip points.
- Cables and bands must run to something visible (tower, rack upright, pull-up bar, feet) and clear of the body. Never anchor a band in mid-air.
- Planted contacts (hands, feet, knees) must not slide: the author gate is 0.05 cm and verify checks it too.
- Clearances: equipment within the -0.5 cm verify tolerance of the body, never through the bench, floor or face.

## Staging rules (what the still and clip must show)

- The default camera must not be blocked by a wall, tower post, rack upright or plate. If it is, change the meta camera (threeQuarter yaw, side or front). This was the most common QA fix in batch 8.
- A side-lying or end-on body needs a camera that shows the pose (a front camera looking along the body reads as standing).
- A "lifted" limb must visibly lift. A free limb must not swing through the face or chest.
- The still is taken at peak target activation, so the activation curve must peak at the hardest moment.

## Naming and triage: KEEP, DUP, SKIP

Triage helpers classify catalog names against the library (`tools/batch/briefs/TRIAGE.md`), name-only, 2 to 4 seconds a row:

- **KEEP**: a distinct strength or conditioning exercise the library lacks. Different equipment, grip, stance, bench angle, one versus two arms, or a different movement all count as distinct.
- **DUP**: the same movement as an existing entry: a female-model copy, a rename, a "version 2", a misspelled copy, a left-side mirror, a POV variant. Record the id it duplicates.
- **SKIP**: not strength (stretch, mobility, massage, breathing, pure balance), needs a rig feature we lack, needs gear far beyond our set (chains, sliders, battle ropes, partner), or too unclear to animate.

Helpers re-check during building, and QA catches more. After integration, grep names and aliases once more across packages: two packages can build the same movement under different ids (batch 8 dropped two this way).

## Citation format

Each meta has a `sources` list. It holds literature only and may be empty. A `reference` block is optional: use it only for a page a person can open and that Ryan is happy to credit. `build/lib.js` drops a reference or source that has no link.

Literature sources use the full style already in the repo: authors, year, a lower-case title, journal with volume, issue and pages, and a PubMed or PMC link. Cite only sources already used in `build/meta/*.json` or ones you can name accurately. When no study fits, the kinematics note says "clinical opinion".

## build/authors.txt and run-authors.mjs

- `build/authors.txt` lists every author script, one per line, in run order. `npm run author` runs them in sequence.
- The list moved out of `package.json` in batch 8b: one npm script holding 2,861 entries was 154 KB, over the shell's 128 KB limit for a single command.
- New authors are appended by the integrator (`tools/batch/integrate.py`), never by helpers.
- CI runs every author in this order and fails if any `src/exercises` file changes. An author whose output depends on another file must produce the same result in this order. Before opening a PR, re-run the batch's new authors in `authors.txt` order and commit any change (see `memory.md`).

## Agent playbook: running 20 helpers end to end

The goal is a full batch in a few hours of sandbox time, not 20. Batch 8 (1,411 exercises) took about 20 hours end to end. Most of it was waiting: the sandbox has 2 CPUs, so every browser step queued, and each CI run took about 3 hours.

### Phases

| Phase | Who | Parallel? | Typical time |
| --- | --- | --- | --- |
| 1. Prefilter and triage | 20 triage helpers, about 150 names each | Fully parallel, no browser | 10 to 20 min |
| 2. Package | Integrator: merge verdicts, dedupe, rank, split into packages of about 23 similar exercises | One agent | 15 min |
| 3. Build | 20 builder helpers, one package each, refilled as each finishes | Authoring is parallel; exports and renders queue through `tools/batch/heavy` | 50 to 160 min per package |
| 4. QA | QA helpers, 3 or 4 packages each, started as soon as packages finish | Parallel; re-renders queue | 2 to 25 min each |
| 5. Integrate | Integrator: merge, register authors, re-run new authors in order, scoped and full verify, review page | One agent; split checks across processes | 1 to 2 h |
| 6. Media | Exports and clip renders for review | Best on Ryan's PC (`tools/batch/local/`) | Minutes there, hours in the sandbox |
| 7. PR and CI | Push through Windows, CI, merge | CI matrix (see CI) | About 30 min for a full run, less for a batch PR |

### Splitting packages

- About 23 exercises per package, grouped by equipment and by similar names, so one helper builds one family of moves and spots its own duplicates.
- Order packages by priority (gap names first, then gym equipment, then bodyweight), so the most valuable batch finishes first.
- For more than about 650 exercises, split into back-to-back sub-batches (8a, 8b) that each get their own PR.

### What each helper owns

- **Builder:** one worktree (`tools/batch/mkwt`), one branch, one package list. It authors, validates, assembles, exports only its ids, runs `vids.mjs` on its ids, renders its stills and clip, looks at a few stills, restores `player.html`, commits with `git add -A --sparse`, and reports in at most 25 lines. Brief: `tools/batch/briefs/HELPER.md`.
- **QA:** looks at every still of its packages, fixes only clear problems (wrong movement, floating gear, body through a prop, blocked camera), re-exports, re-renders, amends. Brief: `tools/batch/briefs/QA.md`.
- **Integrator (the main session):** never builds. It keeps exactly 20 helpers busy, logs every report in a notes file, merges, runs the checks and builds the review package.

### Where helpers run in parallel and where they wait

- Parallel: authoring, validate, assemble, `vids.mjs`, reading stills. These are CPU-light per helper.
- Waiting: Chrome steps (export, clip render, screenshots) share `RR_HEAVY_SLOTS` slots (2 in the sandbox). Twenty helpers renders in a queue of two.
- To cut waiting: helpers stop at "authored and verified" and hand exports and renders to Ryan's PC, which runs them in parallel with GPU encoding (`tools/batch/local/`). The sandbox then only authors.

### Keeping 20 busy

- Launch all 20 at once, and launch the next package the moment a helper reports. Start QA on finished packages while builders are still running.
- Background helpers can be stopped by a server restart; they resume on their own. Check worktree status (commits, dirty files) before relaunching anything.
- Do not run the full verify or `npm run build` inside helpers.

### Timing log (required)

Record the start and end time of every phase in `docs/batches/<batch>/timing.md`, plus each package's build time from the helper's duration, and CI's step times (`gh run view <id> --json jobs`). Compare against the previous batch before planning the next one.

## Review package format

Before asking for approval, the integrator sends:

1. **Review page** (`tools/batch/review.py`): the count, the shared-file changes, a table of packages with each helper's skips and judgement calls, the QA lines, and the contact sheets embedded.
2. **Joined video:** all package clips joined with `ffmpeg -f concat -c copy` (same encode settings everywhere).
3. **Contact sheets** (`tools/batch/sheets.py`): 30 stills per page, numbered and named.
4. **Diff:** the shared files changed (usually `build/authors.txt` and any new `src/gear/*` plug-ins), with "no existing source file edited" confirmed by `git diff --name-only --diff-filter=MD`.

## Approve-then-PR flow

1. Integrate on a branch; run the scoped verify on every new id and the full verify once.
2. Send the review package, then ask with an Approve button (Approve or Hold).
3. On approval: build one squashed commit on top of main, bundle it, and push through Windows (`tools/batch/PUSH.md`).
4. Open the PR, poll CI, squash-merge when it passes, delete the branch.
5. Any fix CI forces (a timeout, an out-of-date file) goes on the same branch; changes to CI or shared tooling need their own Approve.

## Rendering on Ryan's PC

`tools/batch/local/render-all.mjs` runs on Windows in the repo folder. It assembles once, then runs GLB exports, the scoped verify and clip renders across worker processes sized to the CPU count, with H.264 encoding on the GPU (NVENC, falling back to CPU). Details in `tools/batch/local/README.md`. The sandbox authors and commits; the PC renders and hands the media back.

## CI

`.github/workflows/ci.yml` runs three jobs, driven by `build/ci.mjs`:

1. **plan** (about 1 min): works out what the change can affect.
    - Full run: pushes to main, and pull requests that touch shared code or CI (`src/*.js`, `src/rig.json`, `src/schema.json`, `build/lib.js`, `build/run-authors.mjs`, `build/ci.mjs`, `build/assemble.js`, `build/export-gltf.mjs`, `build/validate.js`, `package*.json`, `test/serve.mjs`, the workflows), or that remove or reorder lines of `build/authors.txt`.
    - Incremental run: otherwise, only the authors reachable from the changed files (a changed author, meta or module; any family a changed file pulls in, followed through `require`; any script naming a changed meta id), plus the GLB exports of those exercises.
    - Gear: a new plug-in in `src/gear/` stays incremental; editing or removing an existing plug-in re-exports every GLB (authors stay incremental).
2. **shard** (a matrix of up to 16 runners): each runs every 16th author of `build/authors.txt` (round-robin, so slow families spread out), in order, assembles, exports its slice of GLBs and fails if any `src/exercises` file changed.
3. **verify** (one runner): validate, assemble, build the app, `npm run verify`, upload `player.html`.

Run the planner locally to see what a change will do: `node build/ci.mjs plan origin/main`. Push a branch named `ci-test/<anything>` to run CI without opening a PR.
