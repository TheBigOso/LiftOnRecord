# GYM-324: the app is renamed Lift On Record

**Ticket:** GYM-324 (issue 1050). Supersedes GYM-313 (MusclePicker), which was one day old.
**Branch:** `gym-324-lift-on-record`, based on `gym-319-confirmed-page` at `6e17de2b`, which sits on
`origin/main` at `6098a481` and is not merged. Not pushed. No pull request. Nothing merged.
**Date:** 2026-12-20

## What Ryan said

> "im going to go with `liftonrecord.com` what do you think is there anything out there with this name"

and then

> "ok i made the change an got the domain LiftOnRecord.com"

He asked for the change because his wife did not like MusclePicker. MusclePicker was chosen on 2026-12-19
(GYM-313) and registered the same day, so the name it replaces lasted one day. liftonrecord.com was registered
about an hour before this work started.

## How the name is written

| Form | Where it is used |
|---|---|
| **Lift On Record** | Everywhere it is written for people: on screen, in the emails, on the landing page, in the docs. |
| **LiftOnRecord** | Where one word is needed: the name under the phone icon (`app.json`). |
| **liftonrecord** | Only in addresses, schemes and package names: `liftonrecord://`, liftonrecord.com, `package.json`. |

Never all lowercase in prose or on screen, because "liftonrecord" misreads as "Lifton Record".

## The name under the icon: LiftOnRecord, one word

`app.json` says **LiftOnRecord**, not "Lift On Record". iOS gives a home screen label about twelve characters
before it cuts the middle out. "Lift On Record" is fourteen characters and, measured in a proportional sans at
the same size, about a tenth wider than "MusclePicker", which was already at that limit. "LiftOnRecord" is
twelve characters and measures the same width as "MusclePicker" did, so it is the safe one. If Ryan would
rather see the spaces and accept the cut, it is one line in `gymbro/app.json`. Nothing else uses that form:
every screen, email and page says Lift On Record with the spaces.

## What changed, in plain words

1. **The app.** `gymbro/app.json`: name `LiftOnRecord`, scheme `liftonrecord`. `gymbro/package.json`: name
   `liftonrecord`. Every `musclepicker://` is now `liftonrecord://`.
2. **On screen.** The wordmark on the Sign in screen (both sizes of it), the side menu wordmark and the label a
   screen reader reads for it, the top bar's fallback title, and the label on the two-factor QR code. The app
   now says Lift On Record in five places on screen; GYM-313's note that "the app's own screens never printed
   the name" is out of date, because GYM-97 added the wordmark afterwards.
3. **The return address.** `CONFIRMED_PAGE` in `gymbro/src/auth/return-address.ts` is now
   `https://liftonrecord.com/confirmed`, and `APP_SIGN_IN_LINK` is `liftonrecord://sign-in`.
4. **The landing page.** `site/confirmed/index.html`: the wordmark (it is two-tone, "Lift On" white and
   "Record" orange, as "Muscle" and "Picker" were), every title, the Open Lift On Record button and the address
   it opens, and the help address. `site/README.md`: the new domain, the new Supabase redirect addresses and
   Ryan's steps.
5. **The emails.** All four templates in `docs/email-templates/` and their README: the wordmark, the subject
   lines, the body wording, the footer and the SMTP sender address.
6. **The written record.** `README.md`, `CLAUDE.md`, `docs/decisions.md` (a new entry dated 2026-12-20 with
   Ryan's words, why, and that MusclePicker lasted one day), and `frontend-tickets.md` (GYM-319 and GYM-321
   updated, and a new GYM-324 section in the three parts from `docs/tickets/TEMPLATE.md`).
7. **The wire diagram**, through its inputs only. `data.json` and `index.html` were rebuilt, never hand edited.

## The wire diagram, input by input

| Input | What changed |
|---|---|
| `build/update-2026-12-20.json` | The `relabel_everywhere` rule that renames the screen boards now replaces `gymbro` with **Lift On Record**, carries GYM-324 beside GYM-313, and its note says the app was MusclePicker for one day. |
| `build/build_html.py` | Page title, the `<h1>`, the search description and the "About this diagram" note, which now says the app is Lift On Record (GYM-324) and that older cards still say MusclePicker. |
| `build/build_data.py` | GYM-324 added to the Process and tools lane, "Planning and tickets", beside GYM-313. |
| `build/ticket-status-2026-12-20.json` | A new record for GYM-324 (status `branch`), and the live wording in the GYM-319, GYM-321 and GYM-322 records brought to the new name and scheme. |
| `build/issues-2026-12-20.json` | Issue 1050 added, exactly as GitHub gives it (number, title, state, created time), so GYM-324 has an issue like every other ticket. |

Rebuilt with `build_data.py`, then `build_html.py`, then `verify.py`: **all checks passed**. Running the two
build scripts a second time gives byte-for-byte the same `data.json` and `index.html` that are committed
(checked with md5sum), so what is here is what the inputs make.

The archive at `design-source/wire-diagram/archive/2026-12-20-full-flow/` is untouched except for one new
section in its README saying the pages inside call the app MusclePicker and that it was renamed the same day
the snapshot was frozen.

## Left alone on purpose

- The `gymbro/` folder. Renaming it touches hundreds of paths, the CI workflows and every change note, and
  nobody using the app sees it.
- The EAS slug, still `gymbro`. Changing it needs the project renamed in the Expo dashboard first.
- RepRig, the name of the 3D rig and player inside the project.
- **The repo name, TheBigOso/MusclePicker. That is Ryan's call.** GitHub redirects the old address after a
  rename, so renaming would not break clones, remotes or issue numbers. Until he decides, the repo link in the
  wire diagram and in CLAUDE.md still reads MusclePicker, which is correct.

## Every file changed

| File | What changed |
|---|---|
| `gymbro/app.json` | `name` LiftOnRecord, `scheme` liftonrecord. |
| `gymbro/package.json` | `name` liftonrecord. |
| `gymbro/src/auth/return-address.ts` | `CONFIRMED_PAGE`, `APP_SIGN_IN_LINK` and the comments. |
| `gymbro/src/auth/return-address.test.ts` | The three expected addresses. |
| `gymbro/src/auth/server.ts` | Comments naming the scheme and the confirmed page. |
| `gymbro/src/auth/auth.test.ts` | The OAuth test's return address and what it expects back. |
| `gymbro/src/app/sign-in.tsx` | The wordmark at both sizes, and the comment naming the scheme. |
| `gymbro/src/shell/shell.tsx` | The side menu wordmark, its screen reader label, the top bar fallback title. |
| `gymbro/src/auth/mfa.tsx` | The QR code's screen reader label. |
| `gymbro/scripts/check-confirmed-page.py` | Expected page titles, button words and button addresses. |
| `gymbro/scripts/check-sign-in-switch.py` | The expected `app.json` scheme and the expected wordmark strings. |
| `gymbro/scripts/check-sign-in-on.py` | Expects Lift On Record on screen, **and a new line** failing the check if MusclePicker is still on the Sign in screen. |
| `gymbro/scripts/sign-in-live.mjs` | The made-up test email address and the banner line. |
| `site/confirmed/index.html` | Wordmark, titles, button words, the address the button opens, the help address. |
| `site/README.md` | The domain, the addresses, the Supabase redirect list and Ryan's steps. |
| `docs/email-templates/*.html` (four) | Wordmark, subject comment, body and footer. |
| `docs/email-templates/README.md` | Subject lines, the SMTP username, sender address and sender name. |
| `README.md`, `CLAUDE.md` | The product name, and CLAUDE.md's decision line rewritten for GYM-324. |
| `docs/decisions.md` | A new 2026-12-20 entry: Ryan's words, why, the one day MusclePicker lasted, how the name is written, what was left alone. |
| `frontend-tickets.md` | GYM-319 and GYM-321 brought to the new name; a new GYM-324 section. |
| `design-source/wire-diagram/build/*` (five inputs) | See the table above. |
| `design-source/wire-diagram/data.json`, `index.html` | **Generated.** Rebuilt from those inputs. |
| `design-source/wire-diagram/archive/.../README.md` | One new section: the pages inside say MusclePicker, renamed the same day. |
| `docs/changes/GYM-324-lift-on-record/` | This note and three pictures. |

Not touched: `gymbro/src/athlete.js`, the `gymbro/` folder name, the EAS slug, any package file beyond the
`name` field, the archive's own pages. No new packages. No secrets.

## Every remaining "musclepicker" in the tree, and why

Counted with `grep -ri musclepicker`, leaving out `node_modules`, `.git`, the web export and the archive
folder. Every one is deliberate; none was out of reach.

| Where | How many | Why it stays |
|---|---|---|
| `design-source/wire-diagram/data.json` | 58 | Generated. All of it is the GYM-313 ticket (its title, its issue body, its evidence), the GYM-322 ticket text copied from issue 1043, and the one history line in the GYM-319 ticket. History of a superseded ticket. |
| `docs/changes/GYM-319-confirmed-page/` | 33 | A change note already written. Change notes are a record of what was done on the day. |
| `build/tickets-extra.json` | 14 | Ticket bodies copied word for word from GitHub issues (GYM-313, GYM-319, GYM-322). Changing them would make the copy disagree with the issue. The GYM-319 copy is not used any more: its text now comes from `frontend-tickets.md`. |
| `frontend-tickets.md` | 10 | Nine are in the new GYM-324 section, which has to name the old name to explain the change. The tenth is the GYM-319 history line, which now says "the app scheme at the time". |
| `docs/decisions.md` | 10 | The GYM-313 entry of 2026-12-19 and the new GYM-324 entry that supersedes it. The log is the record. |
| `docs/changes/GYM-97-real-login/`, `GYM-314-slim-loop/`, `GYM-316-confirm-emails/`, `GYM-323-...md` | 15 | Older change notes. Same reason. |
| `build/ticket-status-2026-12-20.json` | 6 | Three in the GYM-313 record (history), three in the new GYM-324 record, which names what it replaces. |
| `build/issues-2026-12-20.json` | 3 | GitHub issue titles as GitHub holds them (issue 1033, "GYM-313 App name: MusclePicker"). |
| `design-source/wire-diagram/index.html` | 2 | Generated. One is the note telling the reader the app was MusclePicker for one day; one is the repo link, which is still TheBigOso/MusclePicker. |
| `build/build_html.py` | 2 | The two above, where they are written. |
| `CLAUDE.md` | 2 | The one day MusclePicker lasted, and the repo name. |
| `gymbro/scripts/check-sign-in-on.py` | 2 | The new check that fails if MusclePicker is still on the Sign in screen. |
| `build/update-2026-12-20.json` | 1 | The note on the rename rule, saying what the old name was. |

## Checks and counts

One run each, phone 390x844 only, as Ryan asked on 2026-12-20. **One web export**, used by every browser check
here, then deleted.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors. |
| `npx expo lint` | 0 problems. |
| `python3 scripts/check-auth-server.py 1` | 65 checks, 51 unit tests passed, 0 failed. |
| Every `src/**/*.test.ts` file, one at a time | This branch: 46 files, 37 pass, 9 fail, 393 tests passed. Base `6e17de2b`, run the same way in a throwaway checkout: **46 files, 37 pass, the same 9 fail, 393 tests passed**. The same files, the same numbers, no new failure. |
| `python3 scripts/check-back-trail.py 1` | 23 checks, 21 unit tests passed, 0 failed. |
| `python3 scripts/check-sign-in-switch.py 1` | 774 checks, 1 failed, and the same one fails on the base. See below. |
| `GYM_BASE=... python3 scripts/check-sign-in-on.py phone 1` | 13 checks, 0 failed. |
| `SHOTS=... python3 scripts/check-confirmed-page.py phone 1` | 212 checks, 0 failed. |
| `python3 design-source/wire-diagram/build/verify.py` | All checks passed. 40 screens and lanes, 1,060 controls, 298 tickets. |
| `python3 scripts/check-shell.py phone 1` | **Did not finish.** See below. |

**The nine test files that fail.** Eight load `.webp` pictures the plain node runner cannot require:
`exercises/model-source`, `exercises/top250`, `exercises/top50`, `pick/ideas/workout-ideas`,
`pick/your-workout/numbers`, `workout/why-it-works`, `workout/youtube-embed`, `workout/youtube`. The ninth,
`shell/back-trail`, cannot resolve a module under that runner and passes under its own script, which was run.
All nine fail in exactly the same way on the untouched base. No check was deleted, weakened or skipped.

**`check-sign-in-switch.py`: one failure, already there before this branch.** It says
`src/auth/return-address.ts writes a return address by hand: 'liftonrecord://sign-in'`. That check forbids a
scheme written into an address by hand anywhere in `src`, and `APP_SIGN_IN_LINK` in `return-address.ts` is
exactly that. The constant arrived with GYM-319, which never ran this check. Run against the base tree the
check gives the same 774 checks and the same single failure, word for word but with `musclepicker://` in it.
So this branch adds nothing and fixes nothing here. **The check was not weakened or touched**, beyond the
scheme it expects in `app.json`. Two ways out, both for someone else to pick: build the button's address from
the app scheme the way `redirectUrl` does, or let the check allow that one named constant. It needs its own
ticket and belongs with GYM-319 rather than with a rename.

**`check-shell.py` did not finish.** It crashed at the swipe-to-close step of the Menu overlay, where
`menu-identity` was not on the page. That step is in `src/shell/menu-overlay.tsx`, which this branch does not
touch, and the crash is a missing element, not a wording check. It is not one of the checks this ticket needs,
and it was not run on the base, so it is listed as owed rather than claimed either way.

## What is proven, and what is not

Proven here: the Sign in screen reads Lift On Record at phone size, in a real browser, with nothing on it
saying the old name; the landing page in all seven of its states at phone size, including the two-tone
wordmark, the button words and the `liftonrecord://sign-in` address it carries; the return address constants
against the fake Supabase; the `app.json` scheme and the two wordmark strings in the source; the wire diagram
rebuilt from its inputs and passing every one of its own checks.

Not proven here, because this workspace cannot reach liftonrecord.com or supabase.co, and was not asked to:
the name under the icon on a real phone; the side menu wordmark on a screen (it needs a signed-in session at
tablet or desktop size, and it is proven only in the source); the page served from the new domain; Supabase
accepting the new redirect address; an email arriving from the new sender.

## What Ryan does, in order

1. **Decide the name under the icon.** It is `LiftOnRecord`, one word, for the reason above. Say if you want
   "Lift On Record" with the spaces instead and accept that iOS may cut it short.
2. **Attach liftonrecord.com to hosting at Hostinger**, the same way musclepicker.com was going to be. Wait
   until https://liftonrecord.com opens with the padlock.
3. **Make the support mailbox on the new domain**, support@liftonrecord.com. The templates, the landing page
   and the SMTP settings all name it now. The old support@musclepicker.com mailbox keeps working until you
   take it down, so there is no rush to delete it, but no email can come from the new address until the new
   mailbox exists.
4. **Upload the page** to `public_html/confirmed/index.html` on the new domain (`site/README.md` has the
   wording).
5. **In Supabase:** Authentication, URL Configuration, Redirect URLs. Add `https://liftonrecord.com/confirmed`,
   `liftonrecord://sign-in` and `liftonrecord://sign-in/**`. Leave the old `musclepicker://` lines there until
   the new build is on your phone, so a link already sent still works.
6. **In Supabase SMTP settings:** change the username and the sender email to support@liftonrecord.com and the
   sender name to Lift On Record, and type the new mailbox password in. It is never written in this repo.
7. **Paste the four email templates in again**, from `docs/email-templates/`. They all carry the new name.
8. **Then run an app build with this branch in it.** Create a new account on the phone, click the link on the
   computer, see the page, tap Open Lift On Record, sign in.
9. **Decide about the repo name.** It is still TheBigOso/MusclePicker. GitHub redirects the old address after a
   rename, so clones and remotes keep working, and issue numbers do not change.
10. **Keep musclepicker.com** at least until the emails already sent have run out (the links last an hour) and
    the new build is on every phone you test with. After that it is yours to drop or to point at the new one.

## Runs still owed

GYM-100 asks for ten runs per check at phone, tablet and computer. Owed before this is merged:

1. `scripts/check-sign-in-on.py` and `scripts/check-confirmed-page.py` at tablet 820x1180 and desktop
   1440x900, and ten runs at each of the three sizes.
2. `scripts/check-sign-in-switch.py 10` and `scripts/check-auth-server.py 10` (each run once here).
3. `scripts/check-shell.py` at all three sizes: it crashed at phone before finishing, in a part this branch
   does not touch. The side menu wordmark is proven only in the source until it runs.
4. `scripts/check-sign-in.py`, `scripts/check-confirm-emails.py`, `scripts/check-menu.py`,
   `scripts/check-a11y.py`, `scripts/check-home.py`: not run on this branch at any size.
5. `scripts/release/release-check.sh`: not run. (Never under `flock -o /tmp/gym-heavy.lock`.)
6. `scripts/e2e/check-e2e.py`: not run.
7. Proof pictures at tablet 820x1180 and desktop 1440x900. Only phone 390x844 was taken.
8. The live proof in "What Ryan does", on a real Pixel and a real iPhone with a real build: the name under the
   icon, the confirmation link, the Open Lift On Record button.
9. Independent validation (GYM-324.1) and the function review (GYM-324.2).

## Pictures

Phone 390x844.

| | Phone 390x844 |
|---|---|
| Sign in, the wordmark on one line | ![](01-sign-in-phone-390x844.png) |
| The landing page, plain arrival | ![](02-confirmed-page-phone-390x844.png) |
| The landing page, an expired or used link | ![](03-confirmed-page-expired-phone-390x844.png) |

## How to undo

Nothing is pushed and nothing is merged, so deleting the branch undoes all of it. On its own, the rename is a
find and replace the other way, plus rerunning the three wire diagram scripts.
