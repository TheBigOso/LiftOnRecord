# Phone test link: open any branch of the app in Expo Go without the PC

**Ticket:** none yet (Ryan, 2026-12-12: wants to test on his Pixel 10 Fold with no PC) · **Skill lane:** `skill:devops` · **Branch / PR:** `claude/phone-test-link`
**Date:** 2026-12-12

## What changed
Every pushed branch can now be published as an EAS Update. Ryan opens it in Expo Go on his phone from a link or QR code, so he no longer needs `npx expo start` on the PC. The app's screens and behaviour are unchanged.

## How Ryan opens a test version on his phone (after the one-time steps below)
1. Push (or ask Claude to push) a branch. A GitHub Action called **Phone test link** publishes it in about 3 to 5 minutes.
2. Open the pull request on github.com (phone browser or the GitHub app). A comment starting "Phone test link for ..." appears with the links. No pull request yet: open the repo, **Actions**, **Phone test link**, the newest run, and read the **Summary** at the bottom.
3. Easiest way in on one phone:
   - Open Expo Go on the Pixel 10 Fold. Tap **Enter URL manually**. Paste the `exp://u.expo.dev/...` address from the comment. Tap **Connect**.
   - Or tap **update page on expo.dev**, sign in, tap **Preview**. If it offers a QR code, scan it with a second device, or on a computer.
4. The newest push to that branch replaces the old one: close the app in Expo Go and open the same address again.

Expo Go has to be the SDK 58 version from the Play Store (the same one used today with `npx expo start`).

## What Ryan must do once (on the phone, about 5 minutes)
**A. Let GitHub publish for us (needed for the route above)**
1. On expo.dev (phone browser, choose "Desktop site" if the menu is hidden), sign in. Switch to the **thebigosos-team** account. Open **Account settings**, then **Access tokens**, then **Create token**. Name it `github-phone-test-link`. Copy the token (it is shown once). A robot or "Expo Go publisher" style token is fine; it needs the Developer role on the account.
2. On github.com, open **TheBigOso/gym**, then **Settings**, **Secrets and variables**, **Actions**, **New repository secret**. Name: `EXPO_TOKEN`. Value: the token. Save.
3. Still on github.com: **Actions**, **Phone test link**, **Run workflow**, choose branch `claude/phone-test-link`, run. Follow steps 2 and 3 above to open it. This tests the whole route before the pull request is merged.

Until step A2 is done the Action simply says "EXPO_TOKEN is not set" and does nothing.

**B. Optional, later: publishing from Expo's own servers (Expo Workflows)**
I tried this first and it failed: `Failed to read "/.eas/workflows/preview-update.yml"` (see Proof). Expo reads workflow files through a link between the Expo project and the GitHub repo. Two things are probably missing:
1. Expo's docs say only repos owned by a **GitHub organization** can be linked to an **Expo organization**. TheBigOso/gym is owned by the personal user TheBigOso (checked with the GitHub API), and the Expo project belongs to the organization `thebigosos-team`. So either the repo moves into a GitHub organization, or the Expo project moves to a personal Expo account. That is Ryan's decision; I did not touch either.
2. After that, on expo.dev: the project, **GitHub** settings, install the Expo GitHub app, pick the repo, and set **Base directory** to `gymbro` (the app is in a subfolder).

If B is ever done, delete one of the two publishers (the Expo workflow or the GitHub Action) so a push is not published twice.

## Why
Ryan, 2026-12-12: he is away from his computer and wants to test the app on his Android Pixel 10 Fold in Expo Go. A published EAS Update opened in Expo Go is the way to do that with no PC running.

## What the docs say (checked 2026-12-12)
- Expo's QR code service says its codes preview Expo Update in development builds **and Expo Go** (https://docs.expo.dev/more/qr-codes.md, default `slug` "exp" targets Expo Go).
- The `expo-updates` reference says "Updates can run on [Expo Go] if they match the native runtime", and "Testing updates there requires Expo Go-compatible libraries". `checkForUpdateAsync` and the other runtime calls do not work in Expo Go; this app does not call them.
- `runtimeVersion` policy `appVersion` is the simplest one. No build exists yet, so there is nothing for it to clash with. Changing the policy later is a separate decision (it decides which builds get which updates).
- Libraries: every native package in `gymbro/package.json` is in the SDK 58 set (`expo/bundledNativeModules.json`), and Ryan already runs this app in Expo Go. The rest are plain JavaScript (`three`, `@react-three/fiber`, `@supabase/supabase-js`, Google font packages). I could not open Expo Go here, so the first real run is the real test.

## Proof
There is no screen change, so no screenshots or recording apply. Backend and tooling proof:
- `npx tsc --noEmit`: no output (clean). `npm run lint` (`expo lint`): no errors.
- `npx expo config --type public` shows `runtimeVersion: { policy: 'appVersion' }` and `updates: { url: 'https://u.expo.dev/a0ca400a-272a-4dc8-aaad-8f844505f4ad' }`.
- `npx expo export --platform android`: succeeded, one Hermes bundle of 7.5 MB plus assets (3D models, fonts, images). This is the same export `eas update` runs, so the update itself bundles with `expo-updates` installed. The export folder was deleted afterwards.
- `mcp__Expo__workflow_validate` on `gymbro/.eas/workflows/preview-update.yml`: "Workflow Validation Passed".
- `mcp__Expo__workflow_run` (file `preview-update.yml`, ref `claude/phone-test-link`): `GraphQL error: Failed to read "/.eas/workflows/preview-update.yml".` `workflow_list` shows no runs. Not worked around.
- Not run here: `eas update` itself and the GitHub Action, because the sandbox has no `EXPO_TOKEN` and cannot reach `api.expo.dev`, `u.expo.dev` or `qr.expo.dev`. `npx expo install expo-updates` could not reach `api.expo.dev` either, so I installed the version listed for SDK 58 in `expo/bundledNativeModules.json` (`~58.0.23`) with npm. The result is the same line `expo install` writes.
- Update link / QR address: none yet, because no update has been published from here. The Action prints it on its first run (steps A3).

## Code diff in plain words
- `expo-updates` is added to `gymbro/package.json`.
- `gymbro/app.json` gets `runtimeVersion` (policy `appVersion`) and `updates.url`, which is what `eas update:configure` writes.
- Two publishers are added: the Expo workflow (waits for the GitHub link) and a GitHub Action (works with just the token). Both publish to an update branch with the same name as the git branch.
- `expo-updates` does nothing in Expo Go, in `npx expo start` or on web, so those keep working as before.

## Files touched
- `gymbro/package.json`, `gymbro/package-lock.json`: `expo-updates ~58.0.23`
- `gymbro/app.json`: `runtimeVersion`, `updates.url`
- `gymbro/.eas/workflows/preview-update.yml` (new): Expo Workflow, push to any branch or manual run
- `.github/workflows/phone-test-link.yml` (new): GitHub Action, publishes the update and posts the links on the pull request
- `docs/changes/phone-test-link.md` (new): this document

## Open questions for Ryan
1. Do the one-time steps in A. (A3 tells you whether it works.)
2. Repo or Expo project move for B (GitHub organization vs personal Expo account). Not needed for A.
3. I used `runtimeVersion` policy `appVersion` and publish to both Android and iOS. Say if you want Android only.
4. Using GitHub Actions minutes: a few minutes per push to a branch that touches `gymbro/`.

## Not done / follow-ups
- First real publish and opening in Expo Go on the Pixel 10 Fold is not verified (see Proof). Rachel can check it after step A.
- Development builds and store builds (`eas.json`, channels) are not set up; they are not needed for Expo Go.

## How to undo
Revert the pull request. The EAS project keeps any update branches already published; delete them on expo.dev under **Updates** if wanted. Remove the `EXPO_TOKEN` secret and the token on expo.dev.
