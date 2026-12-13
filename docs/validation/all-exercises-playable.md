# Validation: All 2,871 exercises play their 3D animation (PR #1018)
**Branch:** `claude/all-exercises-playable` at fd4577f4 · **Tickets:** GYM-266, issue #928 part A, GYM-54 · **Date:** 2026-12-12
**Validator:** Validator / Rachel, a separate run with fresh context (did not build this change) · **Result:** NOT VALIDATED. 1 failure (the missing-model notice). Everything else passed on web. iPhone and Android not checked.

Done in a fresh sparse worktree (no `exports/` checked out). Models were read from git objects only. The 15 original GLBs I pulled out of git for the lossless check were deleted from /tmp afterwards. My scripts are saved next to the pictures (`media/all-exercises-playable/rachel-*.txt`) so the checks can be run again.

Sizes: phone 390x844, tablet 1024x768, desktop 1440x900.

## Summary

| Check | Result | Notes |
|---|---|---|
| 1. `node scripts/make-library-models.mjs --check` makes the committed files again | PASS | `"same": true`, exit 0, 2,871 models, 0 problems, 0 kept whole, 276 s. The worktree was still clean afterwards. |
| 1b. Missing-GLB report (`--names`) | PASS | 2,871 exercises, 2,871 model files, 0 ids with no model, 0 models with no exercise, 0 duplicates, 0 ids that aren't plain, 0 files over 5 MB. |
| 1c. `--verify` (top 250 framed again from their small files) | PASS | 250 of 250 the same, 0 differ. |
| 2. Lossless: 15 random exercises, small file + body vs the original from git | PASS | My own GLB reader and animation sampler. Only `joinBody` (the code being tested) came from the app. Details below. |
| 2b. Rendered frame pixel-compare | PASS | The builder's pixel tool isn't committed, so I wrote my own (three.js GLTFLoader in headless Chromium). 15 exercises x 6 moments = 90 frames, **0 pixels differ**. The boxes, clip lengths and track counts are identical too. |
| 3. Storage-mode build against the stand-in: 30 varied exercises at 3 sizes | PASS | The builder's `check-library-models.py --slugs <my 30>` gave 443 checks per size, 0 failed. My own walk (`rachel-walk.py`) gave 598 checks per size, 0 failed. I looked at every tile of all three sheets myself. |
| 4a. No connection, not saved | PASS | "Not saved for offline yet" + the No connection text + Try again. After coming back online, Try again plays it. Same at all 3 sizes. |
| 4b. **Missing model shows the "Model not ready yet" notice** | **FAIL** | See Failures. |
| 4c. Top 250 still play as before | PASS | `check-top250.py`: plain build phone 12 (158 checks), tablet 6 (77), desktop 6 (77), storage build phone 20 (259 checks), all 0 failed. `check-model-storage.py` phone 53, tablet 53, desktop 53, 0 failed (desktop's first run timed out waiting for the download-progress bar while the shared CPU was busy; the rerun passed). |
| 5. Upload script and workflow safety | PASS | Run against my own fake Storage API (`rachel` scripts in /tmp, not committed). Details below. |
| Unit tests `check-model-source.py 3` | PASS | 63 passed, 0 failed. |
| iPhone and Android | NOT TESTED | Can't be run here. The phone checks for Ryan are listed at the end. |

## Failures

### F1. A model that isn't in Storage does not show the "Model not ready yet" notice
The check asked for the "Model not ready yet" notice (the wording in GYM-301's edge cases: "a model missing on the host ... a host outage (the 'Model not ready yet' notice shows)"). The app shows the general error instead, and its words say the server is having trouble right now, which isn't true for a file that was never uploaded:

> **The 3D animation could not load**
> The server could not send the 3D animation right now. Press Try again in a moment.
> [Try again]

This matters now: the change document says the bucket doesn't exist yet. Until Ryan runs the upload, every exercise in a server build (top 250 included) will show this box, and "Try again in a moment" will never work.

Steps:
1. Build the Storage-mode test build and start the stand-in (the commands are at the top of `gymbro/scripts/check-library-models.py`).
2. Make Storage answer 404 for the file. I used a Playwright route on `<stand-in>/storage/v1/object/public/exercise-models/**` that returns `404 {"statusCode":"404","error":"not_found","message":"Object not found"}`. This is the answer real Supabase gives for a missing object.
3. Open Barbell Split Snatch from Pick exercises, Legs, How to do it.
4. You see the box above. The status line under it still reads "Front view, normal speed, paused at 0:00 of 0:06", and Play, Front, Side and Back stay active with nothing to play.

Same at 390, 1024 and 1440: `media/all-exercises-playable/missing-model-phone.png`, `-tablet.png`, `-desktop.png`. Try again after the file is there plays it.

What would pass: a 404 (and probably a 400 "not found", which Storage also uses) shows a "Model not ready yet" notice that says the animation hasn't been added yet, kept apart from the "could not load" box used for real server errors (5xx, broken file).

![Missing model, phone](media/all-exercises-playable/missing-model-phone.png)

## 2. Lossless check, in detail
Chosen at random (seed 20261212) from the 2,593 exercises that are not in the top 250, not in the builder's 28 spot-check exercises and not hand-reviewed: dumbbell-russian-twist-with-legs-supported, eccentric-single-arm-pull-up, dumbbell-split-jerk, bird-dog-plank, cable-seated-single-arm-chest-press, resistance-band-lying-bent-knee-hip-abduction, side-step-front-plank, wall-push-up-to-back-clap, assisted-triceps-dip-kneeling, barbell-split-snatch, cable-jack-hammer-pushdown, kettlebell-kickstand-one-leg-deadlift, pike-push-up-with-parallettes, dumbbell-incline-alternate-reverse-fly, resistance-band-shoulder-external-rotation-in-support.

For each one:
- I read the original from git objects (`git cat-file -p <blob>` from commit d0a3e8ad's `exports/`) into /tmp. Files were 1.31 to 1.78 MB.
- I made the small file with `make-library-models.mjs --out`. Its size and sha256 match `library-models.json` for all 15 (52 KB to 191 KB).
- I joined it with `gymbro/assets/models/body/studio-clay-body-fa92191f649e.bin` using the app's `joinBody`.
- The JSON for nodes (every node transform), scenes, materials, asset and cameras is identical.
- Every mesh attribute and every index list decodes to identical numbers (5 to 77 attributes per model). The skin joints and inverse bind matrices are identical.
- Animation: the same channels (57 to 132 per model), the same targets and the same interpolation. I sampled both models with my own sampler at every original key time, plus 2 points inside every original key gap (18,525 to 74,640 samples per model). **Every sample was exactly equal (bit for bit).** The keys went from 6,213-24,960 down to 974-8,748, and no pose changed.
- Rendered: 6 moments of the clip from the same camera. 0 pixels differ in all 90 frames. Note: for wall-push-up-to-back-clap my fixed camera looks through the wall, so that render compare is weak. The data compare above still covers it fully.

Results: `media/all-exercises-playable/lossless-15.json`, `render-compare-15.json`. Picture of each pair (whole on the left, joined on the right): `lossless-whole-vs-joined-15.png`.

![Whole vs joined](media/all-exercises-playable/lossless-whole-vs-joined-15.png)

## 3. The app, Storage-mode build, in detail
Build: `EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_MODEL_SOURCE=storage EXPO_PUBLIC_SUPABASE_URL=http://localhost:8761`. The bundle has 0 `.glb` files and one `studio-clay-body-*.bin` (the body ships with the app). Stand-in: `scripts/storage-stand-in.py --port 8761`.

The 30 exercises, none in the top 250 and none in the builder's spot check, picked by kind:
- Lying: lever-lying-chest-press-plate-loaded, cable-lying-single-arm-cross-lateral-raise, lying-bent-knee-alternating-glute-raise
- Floor: barbell-sitting-on-floor-oblique-twist, cable-lying-floor-front-raise, standing-incline-bird-dog-crunch-against-wall
- Standing: barbell-standing-bradford-press, cable-twisting-standing-high-row
- Machine: lever-gravitron-assisted-wide-pull-up, cable-dual-handle-elbows-out-row, cable-zercher-split-squat, smith-machine-reverse-decline-close-grip-bench-press
- Overhead: cable-overhead-triceps-extension-sz-bar, band-overhead-single-arm-triceps-extension, barbell-hang-snatch
- Sled: sled-forward-angled-calf-raise, power-sled-drag, sled-45-degrees-deep-leg-press
- Carry: diagonal-pick-and-carry-woodchop, weighted-bag-walking-lunge, kettlebell-unilateral-clean-grip-farmers-carry
- Hanging: band-resisted-chin-up
- Kettlebell: kettlebell-bottoms-up-clean-from-the-hang-position, kettlebell-double-snatch
- Band and kneeling: resistance-band-kneeling-chest-press, resistance-band-kneeling-ab-crunch
- Seated: seated-elbow-chest-fly-on-a-chair, barbell-seated-overhead-triceps-extension
- Lunge: weighted-sandbag-front-rack-forward-lunge, lunge-with-leg-lift

What my walk does at each size: it picks the exercises of one muscle group into a workout, then goes through them with **Next**, and at the end goes back with **Previous**. For each exercise it checks:
- the player's exercise and the page name are the one expected, and none is shown twice;
- Storage was asked for exactly `<slug>/<sha12>.glb`;
- Play starts it, and the canvas changes while it plays (it moves);
- Front, Side and Back each draw, and Side differs from Front;
- 1x vs 0.5x on one exercise per group: over 3 seconds the clock moved 2.4 to 3.6 s at 1x and 1 to 2 s at 0.5x (the clock shows whole seconds, so the numbers are rough). The 0.5x chip reads as selected;
- Previous returns to the exercise before, and it plays;
- no console errors.

Result: 598 checks per size, 0 failed. The builder's own check on the same 30 also passed (list placeholder, first-open download under 300 KB, saved copy plays with Storage cut off, offline, 404 recovery, a next-200 exercise, edge rule, console): 443 checks per size, 0 failed, 34 files, 95 KB on average, largest 201 KB.

**What I saw in the pictures** (spot sheets, Front, Side and Back at mid-movement for all 30 at each size: `spot-sheet-30-phone.png`, `-tablet.png`, `-desktop.png`):
- The whole body is in view in all 270 tiles. So is the equipment the body moves: barbells, kettlebells, sandbags, bands, cable handles, sled.
- Tall fixed equipment (cable towers, the Smith rack, the leg press frame) is cut at the edge, the same rule the top 250 use.
- Lying exercises are framed from the head or feet end for Front and Back, and from the side for Side. They read clearly.
- power-sled-drag, Side view: the body is small because the camera keeps the travelling sled in view. This is the builder's open question 4, not a failure.
- sled-45-degrees-deep-leg-press, Front: the body is seen through the see-through red back pad. That is intended, but on a phone the body is hard to make out in that one view; Side reads well.

Page pictures: `page-phone-sled-45-degrees-deep-leg-press.png`, `page-phone-barbell-hang-snatch.png`, `page-tablet-barbell-hang-snatch.png`, `page-tablet-cable-zercher-split-squat.png`, `page-desktop-cable-lying-single-arm-cross-lateral-raise.png`, `page-desktop-lever-gravitron-assisted-wide-pull-up.png`.

![Spot sheet, phone](media/all-exercises-playable/spot-sheet-30-phone.png)

Offline (`offline-phone.png`, `-tablet.png`, `-desktop.png`):

![Offline, desktop](media/all-exercises-playable/offline-desktop.png)

## 5. Upload script and workflow
`scripts/storage/upload-models.mjs`, run with `--only` on 5 exercises against my own fake Supabase Storage API. The fake logged every request and required one fixed test key.

| Case | Result |
|---|---|
| `--dry-run`, no key | Exit 0. Makes and checks each file against the list, then only HEADs the public address. Sends no POST. "Would upload: 5". |
| No `SUPABASE_URL` | Exit 2 with a plain message. |
| Real run, no key | Exit 2: "Set SUPABASE_SECRET_KEY ... Or add --dry-run." Nothing sent. |
| Wrong key | Exit 1: "Stopped before sending anything: the bucket could not be made: 403 ...". No file POSTed. |
| First real run | Made the bucket, uploaded 5, checked each one's public size. Exit 0. |
| Second real run | "Already there: 5. Uploaded now: 0". No POST. **No duplicates.** |
| Dry run after | "Already there: 5". |
| Where it writes | Only `POST /storage/v1/bucket` (id `exercise-models`, public, 5 MB, `model/gltf-binary`) and `POST /storage/v1/object/exercise-models/<slug>/<sha12>.glb`. The bucket name comes from `model-manifest.json` (`exercise-models`). No delete, no other bucket. |
| Secret | The test key appeared 0 times in the script output in every case and 0 times in the request log. The key goes only in the `apikey` header (plus `Authorization` for a legacy JWT key). Error text prints only Storage's reply. |
| Committed secrets | Scanned the PR diff (`sb_secret_...`, JWTs, service_role values): none. The old `.ps1` keeps only the public project URL, which was already in main. |

The workflow `.github/workflows/upload-models.yml` runs only on `workflow_dispatch`, with `permissions: contents: read` and `concurrency` with no cancel. Secrets go in through `env` only and are never echoed. The `dry_run` input is a boolean, so nothing typed can get into the shell. `exports/` is plain git, not LFS (checked), so `actions/checkout` gets real GLBs. If `exports/` at the run's commit ever differs from the list's commit, the script reports a sha mismatch for that file and doesn't upload it.

Smaller notes (not failures):
- The "Only check" dry run in GitHub still needs the `SUPABASE_URL` secret. Without it the script stops with exit 2. The change document already says to add both secrets first.
- A dry run is not completely silent: it sends HEAD requests to the public address. They are read only.

## Smaller findings (not failures)
1. In the error and offline boxes, the status line ("paused at 0:00 of 0:06") and the Play, Front, Side, Back and speed chips stay active although there is nothing to play. Harmless, but slightly confusing.
2. The `check-model-storage.py` desktop run once timed out waiting for `model-download-progress` while the shared CPU was busy. It passed on rerun. Possibly a flaky wait in the check script.
3. The builder's pixel-compare tool for "24 exercises, 0 pixels differ" isn't in the repo, so that claim can't be rerun from the repo alone. My own compare agrees.

## Not tested, and not claimed
- **iPhone and Android.** Joining the body on a phone is new and has not run on any device: `body.ts` reads the `.bin` asset through expo-asset plus expo-file-system `File.arrayBuffer()`, and reads saved models as bytes. Hermes runs the join.
- The real Supabase project. The bucket doesn't exist yet, and the upload is Ryan's to run.
- Opening all 2,871 in a browser. Here 30 of mine plus the builder's 29 were played; all 2,871 were joined and measured in Node by `--check`.
- `check-top50.py` (the builder reports its drag checks also fail on main; not rerun here).

## Phone checks for Ryan (Expo Go or a dev build with `EXPO_PUBLIC_SUPABASE_URL` set, after the upload)
Do each on an iPhone and on the Android (Pixel):
1. Open 3 exercises outside the top 250, for example Razor Curl, Barbell Hang Snatch, Power Sled Drag. Each shows "Downloading the 3D animation, NN% of 0.1 MB", then plays its own movement.
2. On each, tap Front, Side, Back, then 0.5x and 1x. The whole body stays in view and the pace changes.
3. Drag to turn the model. It turns and doesn't jump.
4. Put the phone in airplane mode, close the app fully, reopen it, and open the same 3 exercises. They play with no network (saved copy plus the body inside the app).
5. Still in airplane mode, open an exercise you have never opened. "Not saved for offline yet" and Try again show. Turn the network on, tap Try again, and it plays.
6. Open a top-50 exercise (for example Barbell Bench Press) and a top-250 one. They play exactly as before.
7. In a workout of 4 or more exercises, tap Next and Previous through them. Each plays its own model with no blank or frozen canvas, and the app doesn't slow down after about 10 exercises.
8. Profile, the saved-models line: the count goes up after step 1, and Clear empties it.
9. First open after installing: the first library exercise must not hang on the body file. On a slow phone, note how long it takes before it plays.
10. Once F1 is fixed: open an exercise whose file isn't uploaded and check the "Model not ready yet" notice shows.

## Verdict
Not validated. The build tools, the lossless claim, playback of 30 new exercises at three sizes, Previous/Next, angles, speed, offline, the top 250 and the upload script all pass. One failure (F1): a model that isn't in Storage shows "The 3D animation could not load ... server could not send ... right now" instead of a "Model not ready yet" notice. This goes back to the builder. The `validated` label was not added.

## Re-check (after "Fixes after validation")
**Code checked:** `claude/all-exercises-playable` at 7f1bd2e4 (the fix, with main merged in). The head is now 272b7934, which only adds proof pictures from the App proof workflow (4 PNGs and `checks.txt`), so the code is the same. **Date:** 2026-12-12. **Validator:** Validator / Rachel, fresh context, did not build this change. **Result: VALIDATED on web.** F1 is fixed, nothing regressed, all checks below passed. iPhone and Android can't be run here and were not checked.

Done in a new sparse worktree (no `exports/` checked out). Storage-mode test build: `EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_MODEL_SOURCE=storage EXPO_PUBLIC_SUPABASE_URL=http://localhost:8791 npx expo export -p web` (0 `.glb` files in the bundle, one `studio-clay-body-*.bin`), against `scripts/storage-stand-in.py --port 8791`. Sizes: phone 390x844, tablet 1024x768, desktop 1440x900. My script is saved as `media/all-exercises-playable/recheck/rachel-recheck.py.txt`.

| Check | Phone | Tablet | Desktop |
|---|---|---|---|
| F1. Storage 404 (`{"statusCode":"404","error":"not_found",...}`) for Barbell Split Snatch | PASS | PASS | PASS |
| F1. Storage 400 with "not_found" for Bird Dog Plank | PASS | PASS | PASS |
| 500 for Dumbbell Split Jerk: could-not-load box, Try again plays | PASS | PASS | PASS |
| Offline for Side Step Front Plank: No connection message, Try again plays | PASS | PASS | PASS |
| My failure-state script, all 4 cases | 83 checks, 0 failed | 83, 0 | 83, 0 |
| `check-library-models.py --slugs` (5 varied library exercises; includes the builder's 404/400/500/offline steps) | 156 checks, 0 failed | 156, 0 | 156, 0 |
| `check-top250.py phone 20 --storage` | 20 of 20, 259 checks, 0 failed | | |
| `check-model-storage.py phone` | 53 checks, 0 failed | | |
| Upload script: dry run with no `SUPABASE_URL`, no request; real run without secrets stops; no secret printed | PASS | | |

### F1: what I checked for 404 and for 400 "not_found", at each size
- The player shows the orange "3D animation" tag, **Model not ready yet**, "This exercise's 3D animation isn't uploaded yet." and Try again. The "could not load" box is not shown.
- The status line ("Front view, normal speed, paused at ...") is not on the page.
- Play, Front, Side, Back, 0.5x and 1x all have `aria-disabled="true"`, none reads as selected, and they are drawn at 40 percent opacity (dimmed). Play's label says "Play, off until the 3D animation is uploaded".
- I pressed all six. Nothing changed: the player stayed "not-ready", the six controls were the same, the status line stayed hidden. After the file loaded the status line still read "Front view, normal speed", so the presses on Side and 0.5x were not stored for later either.
- Then the stand-in served the file and I pressed Try again. The model loaded (state "paused"), the status line came back, all six controls were on again (not disabled, full opacity), Play made it play, and Side and 0.5x worked ("Side view, half speed, playing at 0:02 of 0:06").
- Requests: the app asked Storage twice on the 404/400 (the second ask goes past the browser cache, as the change document says), then once more on Try again, which got the file.
- No console errors.

![404, phone](media/all-exercises-playable/recheck/404-phone.png) ![404 then Try again, phone](media/all-exercises-playable/recheck/404-after-try-again-phone.png)

| | Phone | Tablet | Desktop |
|---|---|---|---|
| 404 | [404-phone](media/all-exercises-playable/recheck/404-phone.png) | [404-tablet](media/all-exercises-playable/recheck/404-tablet.png) | [404-desktop](media/all-exercises-playable/recheck/404-desktop.png) |
| 404, then Try again | [phone](media/all-exercises-playable/recheck/404-after-try-again-phone.png) | [tablet](media/all-exercises-playable/recheck/404-after-try-again-tablet.png) | [desktop](media/all-exercises-playable/recheck/404-after-try-again-desktop.png) |
| 400 "not_found" | [400-phone](media/all-exercises-playable/recheck/400-phone.png) | [400-tablet](media/all-exercises-playable/recheck/400-tablet.png) | [400-desktop](media/all-exercises-playable/recheck/400-desktop.png) |
| 400, then Try again | [phone](media/all-exercises-playable/recheck/400-after-try-again-phone.png) | [tablet](media/all-exercises-playable/recheck/400-after-try-again-tablet.png) | [desktop](media/all-exercises-playable/recheck/400-after-try-again-desktop.png) |
| 500 | [500-phone](media/all-exercises-playable/recheck/500-phone.png) | [500-tablet](media/all-exercises-playable/recheck/500-tablet.png) | [500-desktop](media/all-exercises-playable/recheck/500-desktop.png) |
| 500, then Try again | [phone](media/all-exercises-playable/recheck/500-after-try-again-phone.png) | [tablet](media/all-exercises-playable/recheck/500-after-try-again-tablet.png) | [desktop](media/all-exercises-playable/recheck/500-after-try-again-desktop.png) |
| Offline | [offline-phone](media/all-exercises-playable/recheck/offline-phone.png) | [offline-tablet](media/all-exercises-playable/recheck/offline-tablet.png) | [offline-desktop](media/all-exercises-playable/recheck/offline-desktop.png) |
| Offline, back online, Try again | [phone](media/all-exercises-playable/recheck/offline-after-try-again-phone.png) | [tablet](media/all-exercises-playable/recheck/offline-after-try-again-tablet.png) | [desktop](media/all-exercises-playable/recheck/offline-after-try-again-desktop.png) |

### 500 and offline
- 500: "The 3D animation could not load", "The server could not send the 3D animation right now. Press Try again in a moment." and Try again. No not-ready notice. Try again loaded it, Play played it, Side and 0.5x worked.
- Offline: "Not saved for offline yet", "No connection, and this exercise is not saved on this device yet. Connect to the internet and press Try again." and Try again. Back online, Try again loaded and played it.
- In these two states the status line and the controls are still on, as before (they were only asked to change for the not-ready notice). Same as smaller finding 1 in the first run, not a failure.

### Regression
- 5 varied library exercises, none in the top 250: lever-lying-chest-press-plate-loaded (lying, plate machine), cable-overhead-triceps-extension-sz-bar (cable, overhead), kettlebell-double-snatch (kettlebells), power-sled-drag (sled), band-resisted-chin-up (hanging, bands). `check-library-models.py --slugs` at each size: Storage was asked for each one's own `<slug>/<sha12>.glb`, each played and drew Front, Side and Back, 156 checks per size, 0 failed (11 files, 83 KB average, largest 109 KB). I looked at every tile of the three sheets: each shows its own movement and equipment (lying plate press, overhead cable extension, two kettlebells overhead, sled behind the body, chin-up with bands), whole body in view.
- `check-top250.py phone 20 --storage`: 20 of 20, 259 checks, 0 failed. `check-model-storage.py phone`: 53 checks, 0 failed.

![5 library exercises, phone](media/all-exercises-playable/recheck/regression-5-phone.png)

Tablet and desktop sheets: [tablet](media/all-exercises-playable/recheck/regression-5-tablet.png), [desktop](media/all-exercises-playable/recheck/regression-5-desktop.png).

### Upload script (`scripts/storage/upload-models.mjs --only` 5 exercises)
To prove "no request", I ran the script with a small preload (`rachel-netlog.mjs.txt`) that logs and blocks every `fetch`, `http`/`https` request and socket. `SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY` were removed from the environment unless set on purpose. A made-up key (`sb_secret_VALIDATOR...`) was used where a key was set.

| Case | Exit | Output | Network calls |
|---|---|---|---|
| `--dry-run`, no URL, no key | 0 | "no SUPABASE_URL: files are made and checked only, the bucket is not asked"; "Checked and ready: 5 of 5. Would upload: 5. Problems: 0." | 0 |
| `--dry-run`, no URL, made-up key set | 0 | same | 0 |
| Real run, no URL, no key | 2 | "Set SUPABASE_URL to the project address ..." | 0 |
| Real run, no URL, key set | 2 | same | 0 |
| Real run, URL set, no key | 2 | "Set SUPABASE_SECRET_KEY ... Or add --dry-run." | 0 |
| Check that the logger works: `--dry-run` with URL | | it caught the read-only HEAD to the public address | 1 (logged, blocked) |

The made-up key appeared 0 times in any output. The workflow passes the two secrets through `env` only, and its "Only check" text now says no secrets are needed. A scan of the PR diff found no `sb_secret_...` value or JWT.

### Not tested
- **iPhone and Android: not run.** They can't be run here. The phone checks for Ryan in the first run still apply; step 10 ("open an exercise whose file isn't uploaded and check the 'Model not ready yet' notice shows") can now be done. Until Ryan runs the upload, every library exercise in a server build will show this notice.
- The real Supabase project (the bucket doesn't exist yet).
- `check-top250.py` at tablet and desktop and `check-model-storage.py` at tablet and desktop were not rerun (the task asked for phone; the builder reports them passing).

### Verdict of the re-check
**Validated (web).** F1 is fixed at all three sizes for both 404 and 400 "not_found", with the status line hidden and all six controls dimmed and inert, and Try again bringing everything back. 500 and offline are unchanged and recover. The library, top 250 and Storage checks pass. The upload dry run needs no secret and sends nothing. The `validated` label was added. iPhone and Android remain unchecked and are Ryan's phone checks.
