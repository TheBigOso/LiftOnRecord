# GYM-319: the confirmation link lands on a page that says what to do

**Ticket:** GYM-319 (issue 1040). Overlaps GYM-320 (issue 1041) on purpose, see below.
**Branch:** `gym-319-confirmed-page`, based on `origin/main` at `6098a481`. Not pushed. No pull request.
Nothing merged.
**Date:** 2026-12-20

## What Ryan said

> "when I click the button, it says untitled and it doesn't go anywhere. It just sits there."

He had created an account in the app on his phone (Expo Go), got the confirmation email from
support@musclepicker.com, and clicked the link on his computer. Supabase confirmed the account, then sent the
browser to `musclepicker://sign-in`. A computer has no MusclePicker app, so Chrome sat on a blank tab titled
"Untitled". Signing up on a phone and reading the email somewhere else is the normal case, not a rare one.

## What changed, in plain words

1. **A page for musclepicker.com.** `site/confirmed/index.html`, to be served at
   https://musclepicker.com/confirmed. It says "Your email is confirmed. Open MusclePicker and sign in." with an
   Open MusclePicker button. One file, no build step, nothing loaded from anywhere else, no trackers.
2. **The app's confirmation emails now return to that page on phones.** Create account and "Send the
   confirmation again" both ask for it. On the web the email still returns to the web app's own Sign in, so
   testing at http://localhost:8081 works as before.
3. **Nothing else moved.** The reset password email, the sign-in link email and Apple, Google and Facebook
   return where they did.

## The page, state by state

| The address it arrives with | What it says | The button |
|---|---|---|
| Nothing extra | "Your email is confirmed. Open MusclePicker and sign in." | `musclepicker://sign-in?from=confirmed` |
| `?code=...` | The same | `musclepicker://sign-in?code=...&from=confirmed`, with anything else in the query passed along too |
| `error_code=otp_expired`, or "Email link is invalid or has expired" (after `?` or after `#`) | "This link no longer works." Then both cases: tapped once already, your email is probably confirmed, sign in; an old email, sign in and press Send the confirmation again | `musclepicker://sign-in` |
| Words that say it was already used | "This link was already used. Your email is probably confirmed already." | `musclepicker://sign-in` |
| Words that say it expired, and only that | "This link is too old." and how to get a new email | `musclepicker://sign-in` |
| Any other error | "This link did not work." and the same way out | `musclepicker://sign-in` |

Every state also carries the line for the other device: "Reading this on a computer, or on a phone without the
app? There is nothing more to do here. Pick up the phone that has MusclePicker, open the app and sign in with
your email and password."

**Telling "already used" from "too old".** Supabase gives one answer for both today: `otp_expired`, "Email link
is invalid or has expired". The page cannot tell them apart from that, and does not pretend to: it shows both
cases under one heading. The two separate wordings are built and checked, and show only if the server's answer
says which it was.

**It is never blank.** Nothing redirects by itself. All the words are in the file; the script only picks which
block shows and puts the code on the button. With scripts off it shows the confirmed message and a plain
`musclepicker://sign-in` button.

**It is safe with a made-up address.** The server's words are matched, never printed. Nothing from the address
is written into the page. The button always starts with `musclepicker://sign-in`. A token after the `#` is not
passed on. A content security rule in the page blocks every outside request.

## The app

| | Before | Now |
|---|---|---|
| Phone, Create account and the resend | `musclepicker://sign-in` (or `exp://.../--/sign-in` in Expo Go) | `https://musclepicker.com/confirmed` |
| Web, Create account and the resend | `<origin>/sign-in` | `<origin>/sign-in`, unchanged |
| Reset password, sign-in link, Apple, Google, Facebook | as above | unchanged |

The address is one constant, `CONFIRMED_PAGE` in `gymbro/src/auth/return-address.ts`. `server.ts` has a new
part, `confirmUrl`, used by `signUp` and `resendConfirmation` and by nothing else.

### Does the app still finish the sign in when the button opens it? What I found

Yes, with the code that was already there, and I changed none of it.

- `musclepicker://sign-in?code=...` opens the Sign in screen (`gymbro/src/app/sign-in.tsx`; the scheme is in
  `app.json`). On phones an effect there reads `code` and calls `auth.exchangeCode(code)`. Extra things in the
  address, such as `from=confirmed`, are ignored.
- On the phone that signed up, the exchange works and the person is in. A unit test now covers exactly this.
- On another phone that has the app, the exchange cannot work (PKCE: the secret half stays on the phone that
  signed up). The screen then says "Open the link on the same phone or browser you asked for it on." **That is
  the wrong advice after a confirmation**: the email is confirmed, the person only needs to sign in. It is not a
  blank screen and signing in works, so I left it, and it is the first thing listed for GYM-320 below.
- In Expo Go, which Ryan is using today, the button does nothing: Expo Go does not answer to `musclepicker://`.
  The page's own words cover it ("If the button does nothing, MusclePicker is not on this device", and sign in
  with the password). It works in a real build.

## Reset password and sign-in link emails

Not changed. Where they return today: on a phone, `musclepicker://sign-in` in a real build and
`exp://<host>/--/sign-in` in Expo Go; on the web, `<origin>/sign-in`.

**They have the same blank tab problem** when the email is opened on a computer or on any device without the
app. They are also worse off than the confirmation: a confirmation has done its job by the time the page shows,
but a reset link or a sign-in link is only useful on the device that asked for it. So the right page for them
says something different ("open this email on the phone you asked from, or ask again from here"). Pointing them
at the confirmed page would tell a person their email is confirmed when what they wanted was a new password. It
is not a one-line reuse, so it is left alone and needs its own ticket. One more thing to check live: the sign-in
link creates an account when there is none, and for a brand new address Supabase may send the confirm sign up
email from that path. If it does, that email still returns to `musclepicker://sign-in`.

## What GYM-320 still has to do, in the app

This page already covers an expired or used link for anyone who lands on it. Still open in the app itself:

1. When a code from the page fails on a phone that did not sign up, say "Your email is confirmed. Sign in." and
   not the same-phone line. The page marks its link with `from=confirmed` so the screen can tell.
2. The app's own words for an expired link, with the resend right there. Today the Sign in screen says "That
   link has expired or was already used. Ask for a new one." only when the error arrives in the app's own
   address, which with this page it no longer does for confirmations.
3. Find out, live, what Supabase sends for a link that was used compared with one that ran out, and whether a
   used link on a confirmed account could be told apart.
4. The web app at `<origin>/sign-in` receiving an expired confirmation link: its message and the resend.

## Files touched

| File | What changed |
|---|---|
| `site/confirmed/index.html` | **New.** The page. |
| `site/README.md` | **New.** Why the page exists and Ryan's steps, in order. |
| `gymbro/src/auth/return-address.ts` | **New.** `CONFIRMED_PAGE`, `APP_SIGN_IN_LINK`, `webSignInAddress()`, `confirmReturnAddress()`. |
| `gymbro/src/auth/return-address.test.ts` | **New.** Three unit tests: the address on a phone, on the web, and the app link. |
| `gymbro/src/auth/server.ts` | The `confirmUrl` part; `signUp` and `resendConfirmation` use it; the app's instance fills it from `confirmReturnAddress()`. |
| `gymbro/src/auth/auth.test.ts` | The fake Supabase records the return address of a sign up; the harness has `confirmUrl`; three new tests. |
| `gymbro/scripts/check-confirmed-page.py` | **New.** Browser check for the page, from the file. |
| `frontend-tickets.md` | New section for GYM-319, in the three parts from `docs/tickets/TEMPLATE.md`. |
| `docs/changes/GYM-319-confirmed-page/` | This note and seven pictures. |

Not touched: `gymbro/src/athlete.js`, `sign-in.tsx`, any package file. No new packages. No secrets. The wire
diagram is not changed: no screen or control inside the app changed, and the page lives outside the app.

## Checks and counts

One run each, phone 390x844 only, as Ryan asked on 2026-12-20. **No web export was built**: the page is checked
from the file, and nothing on a screen of the app changed.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors. |
| `npx expo lint` | 0 problems. |
| `python3 scripts/check-auth-server.py 1` | 65 checks, 51 unit tests passed, 0 failed. Six of the tests are new. |
| Every `src/**/*.test.ts` file, one at a time | Base `6098a481`: 45 files, 36 pass, 9 fail, 387 tests passed. This branch: 46 files, 37 pass, **the same 9 fail and no others**, 393 tests passed. The extra file and the 6 extra tests are the new ones. |
| `python3 scripts/check-confirmed-page.py phone 1` | 212 checks, 0 failed. |
| `python3 scripts/check-back-trail.py 1` | 23 checks, 21 unit tests passed, 0 failed (see the next paragraph). |

**About 9 and not 8.** Eight of the nine are the known ones that load `.webp` pictures node cannot require:
`exercises/model-source`, `exercises/top250`, `exercises/top50`, `pick/ideas/workout-ideas`,
`pick/your-workout/numbers`, `workout/why-it-works`, `workout/youtube-embed` and `workout/youtube`. The ninth,
`shell/back-trail`, fails the same way on the untouched base with the plain runner I used (a module it cannot
find when run on its own), and passes under its own script, `check-back-trail.py`, which I ran to be sure. So it
is how the file is run, not this change. The number that matters: this branch adds no failure. No check was
deleted, weakened or skipped.

## What is proven, and what is not

Proven here: the return address on a phone and on the web, for sign up and the resend, against the fake
Supabase; the reset still returning where it did; the code exchange on the same phone and its refusal on
another; every state of the page in a real browser at phone size, including scripts off, a hostile query, the
keyboard focus ring and no outside requests.

**Not proven here, because this workspace cannot reach supabase.co or musclepicker.com:** that Hostinger serves
the page at the address; that `/confirmed` without a slash keeps the `?code=` when the host adds the slash; that
Supabase accepts the address once it is in Redirect URLs; what a real expired or used link carries; the button
opening a real build on a real phone. All of that is Ryan's live proof below.

## What Ryan does, in order

The full wording is in `site/README.md`.

1. At Hostinger, attach musclepicker.com to a hosting plan or site. The nameservers still point at Hostinger's
   parking servers, so the domain cannot serve a file until this is done. Leave the email (MX) records alone.
2. Upload `site/confirmed/index.html` to `public_html/confirmed/index.html`.
3. Open https://musclepicker.com/confirmed on the computer and the phone, then
   https://musclepicker.com/confirmed?error_code=otp_expired.
4. In Supabase: Authentication, URL Configuration, Redirect URLs, add `https://musclepicker.com/confirmed`. Keep
   the two `musclepicker://sign-in` lines.
5. Only then run an app build with this branch in it. Create a new account on the phone, click the link on the
   computer, see the page, sign in on the phone with the password.
6. Say whether the reset password and sign-in link emails should get their own page (a new ticket).

## Choices made for Ryan, all easy to turn around

1. **The page lives in `site/confirmed/index.html`**, with its README one folder up so the README is not
   uploaded by accident.
2. **For Supabase's one answer for both, the page shows both cases** and does not guess.
3. **After a problem the button opens the app plainly**, without the error, so the app does not show a second
   message on top of the page's.
4. **The button adds `from=confirmed`** so GYM-320 can give the right words on another phone.
5. **System fonts**, because the page may not load anything from outside. Space Grotesk and Inter are used if
   the device has them.
6. **Expo Go is not catered for**: the button always opens `musclepicker://`. Letting the address choose where
   the button goes would let a made-up link point a musclepicker.com button anywhere.
7. **The page is marked not for search engines** and sends no referrer.

## Runs still owed

GYM-100 asks for ten runs per check at phone, tablet and computer. Owed before this is merged:

1. `scripts/check-confirmed-page.py` at tablet 820x1180 and desktop 1440x900, and ten runs at each of the three
   sizes.
2. `scripts/check-auth-server.py 10` (run once here).
3. `scripts/check-sign-in.py`, `scripts/check-confirm-emails.py`, `scripts/check-sign-in-on.py` and
   `scripts/check-sign-in-switch.py`: **not run on this branch at all**, at any size. They need a web export,
   and none was built. On the web the return address is unchanged and `sign-in.tsx` is untouched, but that is
   reasoning, not a run.
4. `scripts/check-a11y.py`: not run. It covers the app; the page's focus ring, button size and colours are
   checked by its own script, but no screen reader or contrast tool has been over the page.
5. `scripts/release/release-check.sh`: not run. (Never under `flock -o /tmp/gym-heavy.lock`.)
6. `scripts/e2e/check-e2e.py`: not run.
7. Proof pictures at tablet 820x1180 and desktop 1440x900. Only phone 390x844 was taken.
8. The live proof in "What Ryan does", and a real Pixel and a real iPhone with a real build: tap the link in the
   email on the phone that signed up, tap Open MusclePicker, land in the app signed in. Issue 1040 asks for the
   Pixel by name.
9. Independent validation (GYM-319.1) and the function review (GYM-319.2).

## Pictures

Phone 390x844, taken by `check-confirmed-page.py`. A new page, so there are no before pictures and no
highlighted diff. No screen recording: nothing on the page moves.

| | Phone 390x844 |
|---|---|
| Plain arrival | ![](01-confirmed-phone-390x844.png) |
| Arrival with a code (the same words; the code rides on the button) | ![](02-confirmed-with-code-phone-390x844.png) |
| An expired or used link, as Supabase reports it today | ![](03-link-expired-phone-390x844.png) |
| A link the server says was already used | ![](04-link-already-used-phone-390x844.png) |
| A link the server says is too old | ![](05-link-too-old-phone-390x844.png) |
| Any other problem | ![](06-other-problem-phone-390x844.png) |
| Keyboard focus on the button | ![](07-keyboard-focus-phone-390x844.png) |

## How to undo

Nothing is merged and nothing is pushed, so deleting the branch undoes all of it. On its own: in
`gymbro/src/auth/server.ts`, make `confirmUrl` return what `redirectUrl` returns and the emails go back to the
app scheme. The page changes nothing by itself until it is uploaded and the app asks for it.
