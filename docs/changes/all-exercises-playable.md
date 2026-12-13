# All 2,871 exercises play their 3D animation: small files in Supabase Storage, one shared body in the app

**Tickets:** GYM-266 (3D model storage and upload, #899), issue #928 part A (smaller 3D files, approved by Ryan 2026-12-11), GYM-54 (bring in all the 3D models, #427) · **Skill lane:** `skill:3d-player` · **Branch:** `claude/all-exercises-playable` · **PR:** [#1018](https://github.com/TheBigOso/gym/pull/1018)
**Date:** 2026-12-12

## What Ryan said
- 2026-12-12 (chat): "able to select all the workouts that are in that group, and all workouts will be available to me."
- 2026-12-12 (chat), on where the files live: "we are using Supabase. I really like to stick to" it.
- 2026-12-11 (voice, #928 part A, approved): the shared Studio clay body ships once inside the app and each exercise downloads only its movement and equipment; files stay on Supabase Storage.
- 2026-12-11: the app should be as cheap as possible to run, basically free.

## The size findings (read this first)

| | Size | Fits Supabase's free 1 GB? |
|---|---|---|
| The library today: 2,871 whole models (`exports/`) | **4.28 GB** (1.5 MB each) | No |
| Whole files, shrunk with meshopt (rounded, needs a decoder; measured on 20 varied models: 190 to 252 KB each, projected) | about 0.56 to 0.74 GB | Yes, but see below |
| Whole files, quantized only (no decoder; the same 20 models: 597 KB each, projected) | about 1.76 GB | No |
| **Built here: one small file per exercise, the body once in the app** | **0.26 GB for all 2,871** (91 KB each on average, 39 KB to 291 KB) | **Yes, 26 percent of it** |
| The shared body, inside the app, once | 1.1 MB | (not in Storage) |

- **The body really is the same in every model.** Its points, shading, colours, skin weights, triangles and bind pose are byte for byte identical in all 2,871 files (checked on every one, not a sample: 0 models had to keep their own body). That is 1.14 MB of each 1.4 MB file, about 79 percent, the number in #928.
- **Nothing is rounded or thrown away.** The small file keeps the exercise's scene, equipment and movement exactly. Besides the body, the only things removed are copies: each model stored the same time line once per moving part (about 60 times), and held a key for every frame of parts that do not move. 6.6 million of 37.6 million movement keys are kept, and none that changes a pose was dropped.
- **Proof that nothing changed:** every small file was joined with the body again and measured: the box around the movement, the camera angles and the see-through parts are identical to the whole model for all 2,871 (0 differ), and the top 250 still match their reviewed frames exactly (250 of 250). 24 exercises were drawn both ways and compared pixel by pixel: 0 pixels differ.

![Whole model beside the small file joined with the body: 24 exercises, 0 pixels differ](media/all-exercises-playable/whole-vs-small-file.png)

- **The free plan is enough for storage.** 0.26 GB of the free 1 GB. Supabase Pro (25 dollars a month, already planned before real users, 2026-12-08) is not needed for these files. Download traffic: the free plan includes 5 GB a month plus 5 GB cached, which is about 55,000 first-time opens of an exercise a month at 91 KB each (about 3,400 with whole files); a phone or browser keeps each file after the first open.
- **About 9,000 exercises later (GYM-301):** at the same 91 KB each that is about 0.8 GB, still under 1 GB, but close. Not researched further here.
- **Why not plain compression of whole files** (gltf-transform with meshopt, tried on the same 20 models, which come to 95 KB each as small files): it is bigger (0.56 GB at best), it rounds the numbers, and its decoder (meshopt) runs as WebAssembly, which the phone's JavaScript engine in Expo Go does not have; a slower plain JavaScript decoder exists but could not be tried on a phone here. Sharing the body needs no decoder at all. Compression could still be added on top later; it is not needed to fit.

## What Ryan has to do once (nothing plays from Storage until this is done)

**Today the bucket does not exist.** I looked at the gymbro-dev project (the only Supabase project on the account): it has two buckets, `progress-photos` and `avatars`, no `exercise-models` bucket and no files. So the 250 models listed since GYM-241 were never uploaded, and a server build today plays only what is bundled.

1. In the Supabase dashboard open the project, Project Settings, API keys. Copy the project URL and the **secret** key.
2. In GitHub open the repo, Settings, Secrets and variables, Actions, New repository secret. Add `SUPABASE_URL` (the project URL) and `SUPABASE_SECRET_KEY` (the secret key).
3. After this PR is merged: Actions, **Upload exercise models**, Run workflow. Tick "Only check" first if you want a dry run that sends nothing. "Only check" needs no secrets: without `SUPABASE_URL` it makes and checks every file only; with `SUPABASE_URL` it also lists which files the bucket already has. The real run takes about 15 to 30 minutes, makes the bucket if it is missing, uploads the 2,871 small files (0.26 GB) and checks each one. It can be run again at any time; it only sends what is missing.
4. The app build needs `EXPO_PUBLIC_SUPABASE_URL` (as server builds already do). With no address the app plays only the bundled top 50, as before.

The same script runs on a PC: `SUPABASE_URL=... SUPABASE_SECRET_KEY=... node --experimental-strip-types --no-warnings scripts/storage/upload-models.mjs` (add `--dry-run` to send nothing). The key is read from the environment only and is never printed or saved.

## What changed
- **Every exercise has a model in the app's lists.** `gymbro/src/data/library-models.json` lists all 2,871 exercises with the size and sha256 of their file in the bucket and, for the 2,621 outside the top 250, the camera framing. `model-manifest.json` (the top 250) has the same form as before and now points at the small files too (364 MB became 21 MB).
- **Small files, one shared body.** `gymbro/scripts/models/split.mjs` makes an exercise's small file from the whole model. The body is `gymbro/assets/models/body/studio-clay-body-fa92191f649e.bin` (1.1 MB, shipped with the app; its name holds its sha256). A small file is still a standard binary glTF: it names the body as a second buffer by file name, the way glTF allows.
- **The player puts them together.** `gymbro/src/exercises/body-join.ts` joins a small file and the body into one ordinary, complete model in memory, and the loader reads that as it always has. Playing, the camera, drag to turn and the see-through parts are untouched. A whole model (the bundled top 50) passes through as it is. On phones the saved file is now read as bytes (expo-file-system) instead of by address.
- **Same download, check and save path as the top 250** (`model-core.ts`): first open downloads from `<EXPO_PUBLIC_SUPABASE_URL>/storage/v1/object/public/exercise-models/<slug>/<sha12>.glb`, checks size and sha256, saves on the device, and plays with no network after that. Loading shows "Downloading the 3D animation, 45% of 0.1 MB"; no connection shows the existing "Not saved for offline yet" message with Try again; a file that is not in Storage yet (404, or Storage's 400 "not_found") shows "Model not ready yet" with the controls off (see Fixes after validation); a real server error (5xx) or a broken file shows "The 3D animation could not load" with the reason and Try again.
- **Camera framing for the 2,621.** `gymbro/scripts/library/frame.mjs` runs the rules that framed the top 250 (box around the whole movement from the body and what it moves, fixed equipment only near the body, Front, Side and Back worked out from the body, parts in front of the body drawn see-through) in plain Node, with no browser. It reproduces the top 250's stored frames exactly (250 of 250). One rule is new for the library: equipment that travels at least half a metre (a swung kettlebell, a pushed sled) stays in view for the whole clip (33 exercises). `gymbro/scripts/library/reviewed.json` holds choices made by hand in review (one so far: the sled in power-sled-pull-row).
- **One script builds and checks everything:** `node scripts/make-library-models.mjs` (from gymbro/) reads every model from git with no checkout and no download, makes its small file, joins it, opens it, checks it and writes both lists. `--check` compares without writing, `--names` is the name check, `--verify` compares the top 250 with their reviewed frames.
- **Upload:** `scripts/storage/upload-models.mjs` and the manual workflow `.github/workflows/upload-models.yml` (see above). `scripts/storage/upload-models.ps1` and `gymbro/scripts/make-model-manifest.py` are marked superseded and point to the new scripts.
- **Lists look tidy without a picture.** In Pick exercises and the Give me a workout card, an exercise with no still picture shows a plain box of the same size with the workout icon, so every name starts in the same place.
- **Not used: jsDelivr or GitHub as a file host.** The first version of this work served the whole files from the public repo through jsDelivr. Ryan chose Supabase, so that path is gone. For the record: jsDelivr did serve the files (right content type, open to any website, compressed), but the repo is over its 50 MB package limit and about 1 request in 60 was refused for a few minutes.

## The name check (every exercise id against the model files)
`node scripts/make-library-models.mjs --names`: 2,871 exercises, 2,871 model files, 0 ids with no model, 0 models with no exercise, 0 ids listed twice, every id plain (a to z, 0 to 9, hyphens). The file name rule is `exports/<exercise id>.glb` with nothing changed. Full report, with the sizes and the per-model checks (0 problems): [media/all-exercises-playable/missing-glb-report.txt](media/all-exercises-playable/missing-glb-report.txt).

## Screenshots
Newly playable exercises (none of these is in the top 250), from the build that downloads models, against the local stand-in for Storage:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Razor Curl (lying) | ![](media/all-exercises-playable/exercise-razor-curl-phone.png) | ![](media/all-exercises-playable/exercise-razor-curl-tablet.png) | ![](media/all-exercises-playable/exercise-razor-curl-desktop.png) |
| Barbell Military Press with hanging bands (overhead) | ![](media/all-exercises-playable/exercise-barbell-military-press-with-hanging-band-phone.png) | ![](media/all-exercises-playable/exercise-barbell-military-press-with-hanging-band-tablet.png) | ![](media/all-exercises-playable/exercise-barbell-military-press-with-hanging-band-desktop.png) |
| Commando Pull-up (hanging) | ![](media/all-exercises-playable/exercise-commando-pull-up-phone.png) | ![](media/all-exercises-playable/exercise-commando-pull-up-tablet.png) | ![](media/all-exercises-playable/exercise-commando-pull-up-desktop.png) |
| Cable Middle Fly (machine) | ![](media/all-exercises-playable/exercise-cable-middle-fly-phone.png) | ![](media/all-exercises-playable/exercise-cable-middle-fly-tablet.png) | ![](media/all-exercises-playable/exercise-cable-middle-fly-desktop.png) |
| Downloading | ![](media/all-exercises-playable/loading-phone.png) | ![](media/all-exercises-playable/loading-tablet.png) | ![](media/all-exercises-playable/loading-desktop.png) |
| No connection, not saved yet | ![](media/all-exercises-playable/offline-phone.png) | ![](media/all-exercises-playable/offline-tablet.png) | ![](media/all-exercises-playable/offline-desktop.png) |
| Not uploaded yet (Storage 404): "Model not ready yet", controls off | ![](media/all-exercises-playable/not-ready-phone.png) | ![](media/all-exercises-playable/not-ready-tablet.png) | ![](media/all-exercises-playable/not-ready-desktop.png) |
| Storage cannot send the file (500) | ![](media/all-exercises-playable/error-phone.png) | ![](media/all-exercises-playable/error-tablet.png) | ![](media/all-exercises-playable/error-desktop.png) |

The exercise list (rows with a still picture, then rows with the placeholder box):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/all-exercises-playable/before-list-chest-phone.png) | ![](media/all-exercises-playable/before-list-chest-tablet.png) | ![](media/all-exercises-playable/before-list-chest-desktop.png) |
| After | ![](media/all-exercises-playable/after-list-chest-phone.png) | ![](media/all-exercises-playable/after-list-chest-tablet.png) | ![](media/all-exercises-playable/after-list-chest-desktop.png) |
| Changed | ![](media/all-exercises-playable/changed-list-chest-phone.png) | ![](media/all-exercises-playable/changed-list-chest-tablet.png) | ![](media/all-exercises-playable/changed-list-chest-desktop.png) |

## The spot-check sheet (camera framing)
28 exercises outside the top 250, each from Front, Side and Back at the middle of the movement: lying, floor, standing, overhead, hanging, between cable towers, machines, a sled, a landmine bar, rings, walls, jumping, a ball, a chair, kneeling, and the widest, tallest and lowest movements in the library. I looked at every tile: the whole body is in view in all 84, and so is the equipment the body moves. Tall fixed equipment (cable towers, a rack's top) is cut at the edge on purpose, the same rule as the top 250, so it never shrinks the body.

![Spot check, phone](media/all-exercises-playable/spot-check-phone.png)

Tablet and desktop: [spot-check-tablet.png](media/all-exercises-playable/spot-check-tablet.png), [spot-check-desktop.png](media/all-exercises-playable/spot-check-desktop.png).

## Recording
[media/all-exercises-playable/play-commando-pull-up-phone.mp4](media/all-exercises-playable/play-commando-pull-up-phone.mp4): open Commando Pull-up from the Back list, the download, Play, Side, Back, Front, then drag to turn.

## How it was tested
| Check | Result |
|---|---|
| `node scripts/make-library-models.mjs` (every model read from git, small file made, joined with the body, opened and measured) | 2,871 of 2,871, 0 problems, 0 kept whole; frames from the joined files identical to frames from the whole models for all 2,621 (0 differ) |
| `node scripts/make-library-models.mjs --verify` (top 250 from their small files against their reviewed frames) | 250 of 250 the same |
| `node scripts/make-library-models.mjs --names` | 0 ids with no model, 0 models with no exercise |
| `python3 scripts/check-model-source.py 10` (unit tests: the model source rules, the library list, the body join, the real lists) | 21 tests, 10 runs, 210 passed, 0 failed |
| `scripts/check-library-models.py` on a build that downloads models, against the Storage stand-in (new) | phone 448 checks, tablet 443, desktop 443, 0 failed. 29 different exercises downloaded and played at each size, 94 KB each on average, the largest 199 KB |
| `scripts/check-model-storage.py` (existing; the top 250's download, save, offline, damaged file, Save for offline, Profile line and Clear), now on small files | phone 54, tablet 54, desktop 54, 0 failed; the bundle has no .glb |
| `scripts/check-top250.py phone 12 --storage` (existing) | 155 checks, 0 failed |
| `scripts/check-top250.py` on the plain test build (existing) | phone 12: 158 checks, tablet 6: 77, desktop 6: 77, 0 failed |
| `scripts/check-pick.py phone 1`, `scripts/check-workout.py phone 1` (existing) | 85 and 220 checks, both pass |
| `scripts/check-model-turn.py 10` (existing unit test) | 90 passed, 0 failed |
| `scripts/check-top50.py` (existing) on the plain test build | Everything passes except the drag-to-turn checks: phone all 50, 1,057 checks, 150 failed (3 per exercise, the drag turns the model 0 degrees); tablet 10 and desktop 10, 219 checks each, 10 failed (the drag turns 180 degrees, 90 expected). **The same checks fail the same way on main** (built from d0a3e8a and run side by side), so this is not from this change; it needs its own bug ticket (GYM-52.1). Loading, drawing, Play, Side and the pictures pass for all 50. |
| Whole model against small file plus body, drawn and compared pixel by pixel | 24 exercises, 0 pixels differ |
| `scripts/storage/upload-models.mjs` against a throwaway local copy of the Storage API | makes the bucket, uploads, checks, and a second run sends nothing; a wrong key stops with a plain message. Not run against the real project (no key here, and it is Ryan's to run) |
| `npx tsc --noEmit`, `npx eslint` on the changed folders | clean |
| `node scripts/make-library-models.mjs --check` (builds every list again and compares) | the committed lists come out the same, byte for byte |
| `scripts/release/release-check.sh` | passed (64 files scanned, 0 hits) |

Not run here: a phone. Expo Go on a real iPhone or Android was not available. What is new on phones and still needs the Pixel try-out: reading the body from the app's files (expo-asset, a `.bin` file), reading a saved model as bytes (expo-file-system `File.arrayBuffer()`), and the join. The join itself is plain JavaScript with no libraries and is the same code the browser checks and the 2,871-model check ran.

## Fixes after validation
Rachel's report (`docs/validation/all-exercises-playable.md`, at fd4577f4) failed one item, F1, and noted the "Only check" run needed a secret. Both are fixed here. main was merged into the branch first (34 commits, no conflicts).

**F1. A model that isn't in Storage now shows "Model not ready yet".**
- Storage answering 404, or 400 with "not_found" in its answer (Storage uses both for a missing object), is now its own case, `not-ready` (`model-core.ts`, `isNotFound`). The player shows a plain notice on the black player: an orange "3D animation" tag, the white title **Model not ready yet**, the line "This exercise's 3D animation isn't uploaded yet." and Try again.
- In that state the status line ("Front view, normal speed, paused at 0:00 of 0:06") is hidden, and Play, Front, Side, Back, 0.5x and 1x are turned off (dimmed, `aria-disabled`, pressing does nothing). They come back as soon as the model loads.
- Real server errors (5xx) and broken files keep "The 3D animation could not load" box with its server words. No connection keeps "Not saved for offline yet" with the No connection message. Neither changed.
- Try again, or opening the exercise again, plays it once the file is there. In the browser a kept 404 answer could stop that, so after a 404 or 400 the app asks once more past the browser cache.

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before, after, changed (before is Rachel's picture of Barbell Split Snatch, after is Band Wrist Deviation, so the names differ too) | ![](media/all-exercises-playable/before-after-not-ready-phone.png) | ![](media/all-exercises-playable/before-after-not-ready-tablet.png) | ![](media/all-exercises-playable/before-after-not-ready-desktop.png) |

Changed areas alone: [phone](media/all-exercises-playable/changed-not-ready-phone.png), [tablet](media/all-exercises-playable/changed-not-ready-tablet.png), [desktop](media/all-exercises-playable/changed-not-ready-desktop.png). Recording (17 s, phone): [not-ready-try-again-phone.mp4](media/all-exercises-playable/not-ready-try-again-phone.mp4): Ring High Row with Storage answering 404, the notice, Play pressed (nothing happens), then the file is there, Try again, it plays, Side.

**The "Only check" run needs no secrets now.** `scripts/storage/upload-models.mjs --dry-run` with no `SUPABASE_URL` makes and checks every file and asks the bucket nothing (it says so in its output). With `SUPABASE_URL` set it also lists what the bucket has, as before. A real run still needs both secrets and stops with exit 2 without them. The workflow's comments and its "Only check" text say this.

Tests for these fixes:
| Check | Result |
|---|---|
| `check-library-models.py` phone, tablet, desktop (`--spot 3`; the new steps: 404 shows the not-ready notice with the status line hidden and all 6 controls off, its colours, Play does nothing; Try again plays and the controls come back; 400 "not_found" shows the same notice and reopening plays it; 500 shows the could-not-load box, not the notice, and Try again plays; offline unchanged) | 158 checks at each size, 0 failed |
| `check-model-storage.py` phone, tablet, desktop | 53 each, 0 failed |
| `check-top250.py --storage` phone 12, tablet 6, desktop 6 | 155, 77, 77 checks, 0 failed |
| `check-model-source.py 3` (2 new unit tests: 404 is not-ready and Try again works; what counts as not found) | 23 tests, 69 passed, 0 failed |
| `upload-models.mjs --dry-run` with no SUPABASE_URL and no key (5 exercises) | exit 0, "Would upload: 5", no request made; a real run with no URL still exits 2; dry run against the stand-in still reports "Already there" |
| `npx tsc --noEmit`, `npx eslint src/exercises src/workout` | clean |

The spot check was cut to 3 exercises per size this time (the shared machine is busy); the spot-check code did not change and passed in full before and in Rachel's run.

## Validation
Not validated yet. First run (Rachel): 1 failure, F1, fixed above. Needs a new validation run: `docs/validation/all-exercises-playable.md`.

## Code diff in plain words
The model source learns a second, lazily read list (the whole library) that uses the same bucket, checks and saved copies as the top 250. The player gets the bytes of a model from Storage, puts the shared body back with one small pure function, and hands the loader a normal model. A Node script makes the small files, the lists and the camera frames from the models in git and proves each joined file equals the original. A second script and a manual workflow upload the files. List rows get a placeholder box.

## Files touched
- `gymbro/src/exercises/body-join.ts` (new): read and write binary glTF, `joinBody`, `bodiesNeeded`.
- `gymbro/src/exercises/body.ts`, `body.web.ts`, `body-files.ts` (new): the body shipped with the app, read once; a saved model as bytes on phones.
- `gymbro/assets/models/body/studio-clay-body-fa92191f649e.bin` (new, 1.1 MB); `gymbro/metro.config.js`: `.bin` files are app assets.
- `gymbro/src/exercises/library-models.ts` (new), `gymbro/src/data/library-models.json` (new, made by the script, 0.5 MB, read only when an exercise is opened).
- `gymbro/src/data/model-manifest.json`: version 4, the top 250's small files.
- `gymbro/src/exercises/model-core.ts`, `model-source.ts`: the library list beside the manifest. `top50.ts`: `modelFor` also finds library frames.
- `gymbro/src/workout/model-player.tsx`: bytes, join, parse for models from Storage; the "Model not ready yet" notice. `model-box.tsx`: an exercise with a model but no row of its own keeps the muscle list by group; the status line and controls are off while the notice shows.
- `gymbro/src/pick/exercise-step.tsx`, `give-me-workout-card.tsx`: the placeholder box.
- `gymbro/src/exercises/model-source.test.ts`: 7 new unit tests (21 in all).
- `gymbro/scripts/make-library-models.mjs`, `scripts/models/split.mjs`, `scripts/library/frame.mjs`, `scripts/library/reviewed.json` (new).
- `gymbro/src/exercises/model-store.ts`, `model-store.web.ts` (after validation): pass Storage's words on so a 400 "not_found" counts as missing; the browser asks past its cache after a 404.
- `gymbro/scripts/check-library-models.py` (new); `gymbro/scripts/storage-stand-in.py`: serves the small files for every exercise, in 8 KB pieces.
- `scripts/storage/upload-models.mjs`, `.github/workflows/upload-models.yml` (new); `scripts/storage/upload-models.ps1`, `gymbro/scripts/make-model-manifest.py`: superseded, point to the new ones.
- `docs/changes/all-exercises-playable.md`, `docs/changes/media/all-exercises-playable/`.

## Not done / follow-ups (what remains of #928 part A)
- **The upload** (Ryan's four steps above). Until then nothing downloads.
- **Phones:** the try-out on a real iPhone and Android (see How it was tested), and #928's "100 exercises across all seven groups on iPhone, Android and web".
- **Still pictures for the other 2,621 exercises** (#928 part A says about 12 MB in the app). Not made here: they need the browser renderer, which is slow in this sandbox and belongs on Ryan's PC. Lists show the placeholder box until then.
- **Working muscles for the 2,621:** the exercise page keeps the list by muscle group with its "stand-in" note for them. Each model's own muscles are in the library's `build/meta` files; turning them into the plain words the top 250 use is Kate's lane (GYM-07).
- **Muscle highlights on the body** (GYM-07.2) are not built yet for any exercise. The split does not get in their way: the joined model is identical to the whole one, colours included.
- **The bundled top 50** in builds with no server (72 MB of whole files in `assets/models`) are unchanged. They could become small files too (about 4 MB), which would shrink the test build a lot; not done, to leave the check scripts alone.
- **A check that all 2,871 open in a browser** (GYM-54.4): here every model is opened and measured in Node, and 29 different ones play in the browser at each screen size.
- `supabase/migrations/10700_exercise_models_bucket.sql` is still not pushed. The upload makes the same bucket through the Storage API; pushing the migration later changes nothing.

## Open questions for Ryan
1. **Run the upload** (the four steps above). Is gymbro-dev the right project for now? When the paid production project exists, run the same workflow again with its two secrets.
2. **The secret key as a GitHub secret:** the workflow runs only when you press the button and the key never leaves GitHub's secret store. If you would rather not store it there, run the script on your PC instead.
3. **Still pictures for all 2,871** (part of #928 part A): OK to render them on your PC as the next step?
4. **Keeping travelling equipment in view** (33 exercises: kettlebell swings, sled pushes and drags). It makes the body smaller in the Side view of the long sled drags (the widest is 4.5 m). Keep, or frame the body and let the sled leave the picture?
5. **Ticket:** this was done under GYM-266 and #928 part A, ahead of GYM-266's research sign-off, because of your message today. Tell Steve if the ticket should be split.
6. **Controls in the other error boxes:** they are now off only in "Model not ready yet", as asked. In "could not load" and "Not saved for offline yet" they still show (Rachel's smaller finding 1). Turn them off there too? It would be a small follow-up.

## How to undo
Revert this PR. Nothing was changed on the server (no bucket made, nothing uploaded, no migration pushed). If the upload workflow has been run, the files in the `exercise-models` bucket can be deleted from the Supabase dashboard.
