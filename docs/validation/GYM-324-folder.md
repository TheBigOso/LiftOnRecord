# Validation: GYM-324-folder, the app folder rename and the last on-screen "gymbro"

**Pull request:** https://github.com/TheBigOso/LiftOnRecord/pull/1054 · **Validated on:** web (Chrome only; Edge, iPhone and Android not tried) · **Date:** 2026-12-25
**Validator:** separate run with fresh context (Validator / Rachel, L2) · **Result:** PASS (recheck). The first pass was a FAIL.

**Commits tested:** first pass `8da4e183`, recheck `c710fa10`, both compared with `main` at `6dfbbe82`. The branch has since moved to `cecfd8c7`, which changes only proof pictures. The change note was read as it stood uncommitted on 2026-12-25.

**In short:** the three failures of the first pass are fixed. The rename broke and lost nothing that could be tried here. The 10 runs are still owed before the merge, and the items under "Still open" remain.

| Check | Web | iPhone | Android | Notes |
|---|---|---|---|---|
| Every button the change touches works | Pass | Not tried | Not tried | Consent (contacts, Facebook, Google), Find friends, invite, copy link, QR, saved workout Share, finished workout Share, two-factor, progress photos, coach Talk with the microphone refused |
| Every link opens the right place | Pass | Not tried | Not tried | Bottom bar, consent returns to Social, Share with friends to Profile. The invite link is a sample address and opens nothing, as before |
| Every video loads and plays | Not applicable | Not tried | Not tried | The change touches no video |
| Every selection changes and stays changed after reload | Pass | Not tried | Not tried | A logged set and a finished workout saved by `main` show the same in the branch build (first pass; no storage code has changed since) |
| Forms accept good input and reject bad input clearly | Partly | Not tried | Not tried | Sign-up name step and two-factor code pass. The Profile rename box accepts reserved names (finding 4, same on `main`) |
| Every function in the ticket run 10 times (GYM-100) | Not done | Not done | Not done | One run per size. Owed before the merge |
| Screens fit phone, tablet and desktop with nothing cut off, checked 10 times at each size (GYM-100) | Not done 10 times | Not tried | Not tried | 390x844, 1024x768 and 1440x900: nothing cut off. The longer wording also fits at 320 wide |
| Docs and change document links work | Pass | - | - | All 27 pictures linked in the change note exist, load and have the right size (the note is not committed yet) |
| Nothing else broke (quick pass over neighbouring screens) | Pass | Not tried | Not tried | Home, Pick exercises, start, log a set, Finish, bottom bar (first pass) |

## Recheck of `c710fa10`

| First-pass finding | Result | Evidence |
|---|---|---|
| 1. Invite link said gymbro | Fixed | At all three sizes the QR sheet, its screen reader label, **Copy an invite link**, a new code, the contacts note's copy button, and **Invite** (share sheet and copy fallback) all give `https://liftonrecord.example/invite/...` |
| 2. Two-factor key spelled GYMBRO | Fixed | Reads `LIFT ONRE CORD KEYS` at all three sizes; a short code is refused, 6 digits turn it on |
| 3. Leftover `gymbro/.env.local` not ignored | Fixed | `gymbro/.env`, `gymbro/.env.local`, `gymbro/dist/`, `gymbro/.expo/` are ignored. No tracked file matches any ignore rule, and the three `.env.example` files are still kept |
| 5. Change note had no pictures and missed two names | Fixed, with the gaps under "Still open" | Pictures embedded at three sizes; kept list checked |

No "gymbro" in any casing was seen on the screens rechecked. The only `gymbro.example` left is in `auth.test.ts`, as the note says.

| Project check (branch at `c710fa10`) | Phone | Tablet | Desktop |
|---|---|---|---|
| `check-profile.py`, once | 323 checks, 0 failed | 324, 0 failed | 324, 0 failed |
| `check-sign-in.py`, once | 200 checks, 0 failed | 201, 0 failed | 201, 0 failed |
| `check-social.py`, once | 169 checks, 1 failed | 167, 1 failed | 170, 1 failed |

- The social failure is the same one as in the first pass: headless Chrome on this PC holds the first press of **Invite** on its share sheet, and `main`'s app does the same. With the share sheet stood in, or absent, the first press reads "Invited".
- Type check and lint (`eslint . --max-warnings=0`): both passed.
- `check-auth-server`, `check-social-server`, `check-stats-server`, `check-profile-server`: 0 failures.
- `check-sign-in-switch`: 4 failures out of 795, the number the change note says was there before. This pull request does not change the file it flags.
- The server on port 9401 was still serving the page names of the earlier export after the rebuild, so its pages came up blank. The recheck used a second server on the new export, stopped afterwards.

## Still open (none of these fails the change)
- **Commit the change note.** It is only a local edit.
- **The change note is partly out of date.** "How it was tested" stops at 2026-12-21 and does not cover the fixes of 2026-12-25. "Owed" still lists independent validation and the three sizes.
- **Proof pictures cover three screens.** There are none for the two newest visible changes (the QR sheet and the two-factor key), or for the Google consent, Find friends notes, progress photo note, microphone notice or shared workout text.
- **Old folder, smaller leftovers.** In a leftover `gymbro/`, key files (`.jks`, `.p8`, `.p12`, `.key`, `.pem`, `.mobileprovision`), `expo-env.d.ts`, `web-build/`, `ios/`, `android/` and `.tsbuildinfo` files are still not ignored. Whether any are on Ryan's PC is not known.
- **Ryan's PC.** `.env.local` has to be copied into `liftonrecord/` by hand (the note says so).
- Findings 4 and 6 below, both also on `main`.
- The 10 runs, Edge, iPhone, Android and everything else under "Not checked".

---

# First pass (`8da4e183`, result FAIL), kept as written

## Failures

Screenshot names refer to the validator's temporary folder (`val/shots`), which is not part of the repo.

### 1. The invite link still says gymbro (also on `main`)
`https://gymbro.example/invite/K7Q2-9XPM`, from `liftonrecord/src/social/stand-in.ts` line 226.

Steps: open `/social?slim=off`, press **Show my QR code**. The link is printed under the code (`pr-phone-qr.png`). It is also what **Copy an invite link** copies, what the QR picture reads out to a screen reader, and what **Invite** sends: "Join me on Lift On Record: https://gymbro.example/invite/K7Q2-9XPM".

`src/social/sheets.tsx` and `src/social/invite.ts` build the link with this same function when the server switch is on, so it is not only test data. It is not in the change note's "left as gymbro on purpose" list. `check-social.py` line 245 expects the old address and would change with it. Which address replaces it is a question for Steve.

### 2. The two-factor setup key spells GYMBRO (also on `main`)
`GYMB ROST ANDI NKEY`, from `liftonrecord/src/profile/security-core.ts` line 15.

Steps: `/profile?slim=off`, **Turn on two-factor**, read the key under the code (`pr-phone-fail-2fa-key.png`). This is the stand-in key (server switch off). Not in the kept list. `security-core.test.ts` line 135 expects it.

### 3. A leftover `gymbro/.env.local` would no longer be ignored by git (new, caused by the rename)
The rule that ignored it lived in `gymbro/.gitignore`, which moved with the folder. The root `.gitignore` has no `.env` rule. `git check-ignore --no-index` on this commit: `gymbro/.env.local`, `gymbro/.env`, `gymbro/dist/` and `gymbro/.expo/` are all **not ignored**.

Effect: on a PC that has the old folder with its local settings, pulling this change leaves that file behind, showing as new and able to be committed to a public repo (`.env.example` says the shared test password goes there). The app in `liftonrecord/` would also start without those settings until the file is moved. Ryan's PC was not looked at, so whether the file exists there is not known.

Fix to consider: add `.env*.local` and `.env` to the root `.gitignore`, and tell Ryan to move the file.

## Other findings (not caused by this change)

4. **Profile rename accepts reserved names (same on `main`).** `/profile?slim=off`, type `liftonrecord`, **Save name**: "Saved. You are now liftonrecord#7777." (`pr-phone-rename-liftonrecord.png`). `gymbro`, `Lift On Record`, `admin` and `support` are accepted the same way. So the new reserved name holds only on the sign-up step. The server's list does not have it yet either, as the change note says.
5. **Change note gaps.** The before, after and changed pictures are in `docs/changes/media/GYM-324-folder/` but the note neither links nor embeds them. Its kept list misses findings 1 and 2.
6. Small, same on `main`: "Invite link copied. Send it to Chris P.." has two full stops; the Facebook consent screen repeats the "turn this off" sentence in a fourth line.

## The rename itself
- `main` has 799 files under `gymbro/`; the branch has the same 799 names under `liftonrecord/`, none missing or added, and nothing left under `gymbro/`.
- Files with edits in the app folder show only the new path, the new wording and the added reserved name. `app.json` and `package.json` are identical; the lock file differs only in its name lines.
- No storage file changed. The names stay `gymbro.save.*`, `gymbro.sync.*` and `gymbro-*.db`. Browser storage written by `main` (with `?save=on`) was copied into this build: the workout in progress showed the same at all three sizes; Home, History, Stats and Pick exercises showed identical text after a finished workout (phone).
- No workflow or script outside the temporary test tooling still points at `gymbro/`, except the App proof workflow's intended fallback for the "before" build. Every `liftonrecord/...` path named in code and scripts exists, apart from untracked ones (`.env`, `node_modules`).
- Apart from findings 1 and 2, no "gymbro" in any casing was seen in text, labels, share text or page titles on the screens opened.

## Test runs
| Run | Phone | Tablet | Desktop |
|---|---|---|---|
| `check-sign-in.py`, once | 200 checks, 0 failed | 201, 0 failed | 201, 0 failed |
| `check-social.py`, once | 169 checks, 1 failed | 167, 1 failed | 170, 1 failed |

The one social failure is "invite contact 'Invite'": in Chrome on this PC the first press of **Invite** waits on the browser's share sheet. `main`'s app does the same (first press "Invite", second "Invited"), so it is not from this change.

Unit tests for the eight test files that sit beside changed code: 98 passed, 0 failed, run with a small import resolver from the temporary folder because the project's packages were not installed here.

## Not checked
The list is from the first pass. In the recheck the type check and lint were run; the rest still stands.

- iPhone, Android, iPad, Android tablets, Expo Go, an EAS or Android build from the new folder, and Edge.
- Anything with the server switch on: real sign-in, the two-factor label sent to Supabase, the live sign-in link and email sender.
- A real microphone or contacts permission, and a real share sheet (stood in by the test).
- Type check, lint, the Rust services, `release-check.sh`, `upload-models.ps1` and `make_seed.py` were not run.
- Open pull requests that still add or edit files under `gymbro/` (for example 1093, 1091 and 1055) were counted, not trial-merged.
