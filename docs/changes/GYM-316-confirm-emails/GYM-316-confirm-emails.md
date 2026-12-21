# GYM-316, GYM-317, GYM-321: the confirmation email, from both ends

**Tickets:** GYM-316 (issue 1037), GYM-317 (issue 1038), GYM-321 (issue 1042).
**Branch:** `gym-316-confirm-emails`, based on `gym-315-save-on-device` at `cef02c2d`. Not pushed. No pull
request. Nothing merged.
**Date:** 2026-12-20

## What Ryan said

> "i want to confirm the email that way i know its you and i dont have to deal with people saying someone took
> my email"

and, on what has to work before he makes a second account to test with:

> "ok if i try to sign in without confirming it should say please confirm and i should have the ablility to
> resend the confermation do we have that working"

Confirm email stays on in Supabase by choice, so every person who signs up meets these screens. The answer to
his question was half yes: the message was there, the resend was not. It is now.

## What changed, in plain words

1. **Sign in offers to send the confirmation again (GYM-316).** Signing in with an email that was never
   confirmed already said "Confirm your email first: tap the link we sent you." That named a link the person
   did not have and gave them nothing to press. A **Send the confirmation again** button now sits between that
   message and the Sign in button. It greys out and counts down, "Send again in 15 seconds", and typing another
   address puts it away, because it belongs to the address the server turned down.
2. **Create account ends on a proper Check your email screen (GYM-317).** It was one line that did not say
   where the email went, so an address typed wrong looked the same as one typed right. The screen now names the
   address on its own line, in full and exactly as it was typed, capital letters and all. It says to tap the
   link and come back, says the account cannot be signed in to until then, points at the spam folder, says to go
   back if the address is wrong, carries the same resend button, and has Back to sign in, which puts the address
   back in the Email box.
3. **The four emails are written in the app's voice (GYM-321).** They are in `docs/email-templates/` with a
   README saying exactly where each is pasted in the dashboard. **Ryan pastes them in; no code can.**

## One wait, shared

Both buttons use the wait that was already there: `gymbro/src/auth/link-wait.ts`, 20 seconds per address
(GYM-107, Ryan on 2026-12-05: "Maybe do 20 seconds."). Nothing new was written for it.

It is one wait per address across every button that sends an email, so "Email me a sign-in link" and both
resend buttons hold each other back for the same address, and a different address is free at once. That is what
the server itself does (`max_frequency` in Supabase), so pressing one button could never have been a way around
the other. When the server refuses with its own seconds ("you can only request this after 17 seconds"), those
seconds are counted down instead of the app's 20, exactly as the email link already did.

## What the resend does on the server side

`resendConfirmation(email)` in `gymbro/src/auth/server.ts` calls Supabase's
`auth.resend({ type: 'signup', email, options: { emailRedirectTo } })`, with the same return address Create
account uses, so the link lands back on Sign in. Refusals follow the rules already in this file: the server's
own seconds become the plain countdown message, `over_email_send_rate_limit` becomes "Too many emails just now.
Try again in a few minutes.", no signal becomes the offline line, and anything else becomes the one generic
line. The server's own words never reach the screen (GYM-109), and nothing in an answer says whether an address
has an account (GYM-97).

## Two choices made for Ryan, both easy to turn around

1. **An unknown refusal on the resend says "Something went wrong. Try again."** What Supabase answers when the
   resend goes to an address that is *already confirmed* could not be found out from here: the sandbox cannot
   reach supabase.co and the documentation does not say. Rather than guess a code, it falls to the generic line.
   It also keeps the privacy rule: a reply saying "that address is already confirmed" would tell a stranger
   which emails have accounts. Once Ryan has seen what the live project answers, a one-line mapping gives it
   better words. This is GYM-316.3.
2. **The emails use a light background, not the app's black.** Black wordmark, orange rule, black bold lettering
   on the orange button (the contrast rule Ryan set on 2026-12-12). Some email clients turn a dark background
   inside out and the email arrives unreadable, which is the opposite of what GYM-321 is for. If Ryan wants the
   app's black, it is a small change to four files.

## With the switches off

The stand-in screen is still walkable without an account. Create account still goes on to pick a profile name,
because with the switches off there is no confirmation email to wait for and nothing would arrive. Two
test-only controls in the dashed Test only box (GYM-93, which no release build contains) open the two new
states, so both can be walked and checked with no server: **Sign in with an unconfirmed email** gives the real
refusal the server gives, and **Check your email screen** opens the new screen for the address in the box. The
browser check below drives those two.

## Files touched

| File | What changed |
|---|---|
| `gymbro/src/auth/server.ts` | `resendConfirmation()`; `resend` added to the Supabase parts this file uses; `notConfirmed` now reads its words from `rules.ts`. |
| `gymbro/src/auth/rules.ts` | `NOT_CONFIRMED`, the one copy of those words, and `messages.confirmSent`. |
| `gymbro/src/auth/link-wait.ts` | Doc comment only: the wait is per address for every email button, the two resends included. No behaviour changed. |
| `gymbro/src/app/sign-in.tsx` | The `notConfirmed` flag and the resend button on the Sign in form; the new `CheckEmailStep`; Create account hands over to it when the server sends a confirmation; `useRunner` can pass a note to the step instead of printing it; two test-only actions. |
| `gymbro/src/auth/test-box.tsx` | Two test-only buttons: the unconfirmed sign in, and the Check your email screen. |
| `gymbro/src/components/button.tsx` | `Button` learned `disabled`: greyed out, not pressable, `aria-disabled`, the same as `TextLink` already had. |
| `gymbro/src/auth/auth.test.ts` | The fake Supabase learned `resend`; four new tests. |
| `gymbro/src/auth/link-wait.test.ts` | One new test: the sign-in link and the resend share one wait per address. |
| `gymbro/scripts/check-confirm-emails.py` | New browser check for both screens. |
| `docs/email-templates/` | New: the four templates and the README (GYM-321). |
| `frontend-tickets.md` | New sections for GYM-316, GYM-317 and GYM-321, in the three parts from `docs/tickets/TEMPLATE.md`. |

Not touched: `gymbro/src/athlete.js`. No new packages. No secrets: the mailbox password is named only as
something Ryan types into the dashboard, never written down.

## Checks and counts

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors, before and after. |
| `npx expo lint` | 0 problems, before and after. |
| `python3 scripts/check-auth-server.py 10` | 473 checks, 450 unit tests passed over 10 runs, 0 failed. |
| Every `src/**/*.test.ts` file, one at a time | Base `cef02c2d`: 45 files, 37 pass, **8 fail**, 403 tests passed. This branch: 45 files, 37 pass, **the same 8 fail and no others**, 408 tests passed. The 5 extra are the new ones. |
| `scripts/check-confirm-emails.py phone 1` | 33 checks, 0 failed. |
| `scripts/check-sign-in.py phone 1` | 198 checks, 0 failed. The screen this change edits, unbroken. |

The 8 failing files are the ones that fail on the base already: `exercises/model-source`, `exercises/top250`,
`exercises/top50`, `pick/ideas/workout-ideas`, `pick/your-workout/numbers`, `workout/why-it-works`,
`workout/youtube-embed` and `workout/youtube`. They load `.webp` pictures, which node cannot require. **The
number that matters is that this branch adds no new failure.** No check was deleted, weakened or skipped.

One web export was built for all of this (`EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`), served on port
8351, and both browser checks ran against that one build.

## What needs Ryan

1. **Paste the four templates into the dashboard** (Authentication, then Emails, then Templates) and type each
   subject line. `docs/email-templates/README.md` has the table.
2. **Turn on custom SMTP**: smtp.hostinger.com, port 465, support@musclepicker.com, the mailbox password typed
   straight into the dashboard. Until that is done the emails still come from noreply@mail.app.supabase.io, and
   Supabase's built-in sender only reaches the organisation's own team members, 2 emails an hour.
3. **Send himself one of each** and say whether the light background is right or he wants the app's black.
4. **Try the resend against the live project**, including on an address that is already confirmed, and tell us
   what it says, so the message for that case can be better than the generic one.

## What could not be proved here

The sandbox cannot reach supabase.co, so nothing in this branch has spoken to the real Supabase. Everything
server-side is proved against the fake Supabase in `auth.test.ts`, and both screens are proved in a real
browser against the stand-in. The live proof is Ryan's, on his PC.

## Runs still owed

GYM-100 asks for ten runs per check at phone, tablet and computer. Ryan asked on 2026-12-20 for one run at
phone only while building, the rest when the batch is about to be merged. Owed before this is merged:

1. `scripts/check-confirm-emails.py` at tablet 820x1180 and desktop 1440x900, and ten runs at each of the three
   sizes.
2. `scripts/check-sign-in.py` at tablet 820x1180 and desktop 1440x900, and ten runs at each of the three sizes,
   plus its `prod` mode on a build with no test flag.
3. `scripts/check-sign-in-on.py` and `scripts/check-sign-in-switch.py`: not run on this branch at all. Both walk
   the Sign in screen with the sign-in switch on, which this change edits.
4. `scripts/check-a11y.py` on the Sign in screen: the new screen and the new button have not been through it.
5. `scripts/release/release-check.sh`: not run. It must be, to show that no test-only code from the Test only
   box reaches a release bundle. (Never under `flock -o /tmp/gym-heavy.lock`: it takes that lock itself.)
6. `scripts/e2e/check-e2e.py`: not run. The local stack auto-confirms emails, so Create account there still goes
   to the profile name step and nothing in step 1 or step 10 should change, but that is reasoning, not a run.
7. Proof pictures at tablet 820x1180 and desktop 1440x900. Only phone 390x844 was taken, as Ryan asked.
8. A real iPhone and a real Android. The sandbox has no phone.
9. The wire diagram under `design-source/wire-diagram/build` is **not updated** for the new screen or the new
   button. Its inputs are day-stamped 2026-12-12 and stop at GYM-284; GYM-313, GYM-314 and GYM-315 are not in
   them either. Bringing it up to date is its own job, for the whole run of tickets, not this one.

## Pictures

Phone 390x844, taken by `check-confirm-emails.py` on the final export, as Ryan asked. New screens, so there are
no before pictures and no highlighted diff. No screen recording: only one export fits on the disk.

| | Phone 390x844 |
|---|---|
| Sign in, email not confirmed, with the resend under the message | ![](01-sign-in-not-confirmed-phone-390x844.png) |
| The same button greyed out and counting down | ![](02-sign-in-resend-counting-down-phone-390x844.png) |
| Check your email, naming the address exactly as typed | ![](03-check-your-email-phone-390x844.png) |
| Check your email after a resend, counting down | ![](04-check-your-email-counting-down-phone-390x844.png) |

## How to undo

Nothing is merged and nothing is pushed, so deleting the branch undoes all of it. On its own, the resend button
goes by taking the `notConfirmed` block out of `SignInForm`; the screen goes by taking `CheckEmailStep` and the
`check-email` step out of `sign-in.tsx`. `docs/email-templates/` changes nothing by itself: those templates do
nothing until someone pastes them into the dashboard.
