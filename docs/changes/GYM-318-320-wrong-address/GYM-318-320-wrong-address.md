# GYM-318 and GYM-320: a wrong address, and a link that no longer works

**Tickets:** GYM-318 (issue 1039), GYM-320 (issue 1041).
**Branch:** `gym-318-320-dead-ends`, based on `main` at `d74d0ce9`.
**Date:** 2026-12-20

Both tickets are the same complaint from two directions: the person is standing somewhere with nothing to
press. Confirm email stays on in Supabase by choice (Ryan, 2026-12-20: "i want to confirm the email that way i
know its you and i dont have to deal with people saying someone took my email"), so every person who signs up
walks this path, and a dead end on it is a person who never gets into the app.

## GYM-318: the address was typed wrong

The confirmation went to an address the person cannot open. They could not sign in, and sending it again only
sent it to the same wrong place. Check your email said "go back and create the account again with the right
one", which was true and useless: Back goes to the sign-in form, not to Create account, and the address was not
carried anywhere.

**Now:** a **Change the address** link on Check your email reopens Create account with the address filled in
and the cursor in the Email box, not the password. The typo is fixed in the box it is in.

### What was settled, and why

The ticket left three questions open. The answers:

1. **The half-made account is left alone.** Nothing is deleted. Deleting an unconfirmed user needs the secret
   key, which must never be in the app, and the ticket's own rule is that nothing is silently deleted that
   could belong to someone else. A mistyped address may be a real person's.
2. **No server-side step was added.** The way out needed none.
3. **How long an unconfirmed account should live is still open**, and it is server work: a scheduled clean-up
   holding the secret key. It is not in this change. Worth its own ticket.

The person makes the account again at the right address. If the corrected address already has a confirmed
account, Create account already says so plainly and offers Sign in and Forgot password (GYM-227).

## GYM-320: the link had run out, or had already been used

The wording existed and nothing used it, so the link landed on a message and a dead stop.

**Now:** the message is "That link has expired or was already used. Sign in, or ask for a new one." and the
**Send the confirmation again** button sits under it, the same button and the same 20 second per-address wait
as everywhere else (GYM-107).

### Why it does not say which of the two happened

The ticket asked to tell apart "already confirmed, just sign in" from "this link is too old", because they
need different next steps. The screen cannot be the one to tell them apart.

Supabase returns `otp_expired` for both, and for an expired password-reset link too, so the address a person
comes back on does not say. Asking the server instead would mean telling anyone who types an address whether it
has a confirmed account. Anyone can put `?error_code=otp_expired` on the sign-in address themselves and then
type addresses one after another. GYM-97 is plain that a wrong email and a wrong password get the same message
so nobody can learn which emails have accounts, and an existing test holds the line that even the server's own
"User already confirmed" comes back as the plain generic line.

So the message names both ways forward and the person picks, because the person knows which one they did. If
they already confirmed, Sign in is right there. If the link ran out, the button under the message sends a new
one. "Forgot password?" sits beside it for a reset link.

To keep that honest, `resendConfirmation` now answers a resend to an already-confirmed address **exactly** as it
answers a sent one. A different answer there would be the leak by another door.

## A bug found on the way

`goTo` only moved the step in the address bar on the web, never the local one. Check your email and the profile
name step own their step locally, so leaving Check your email for Create account changed the address and
nothing else: the screen stayed where it was. It worked on a phone and not on the web, and the browser check
caught it. `goTo` now moves the local step on both.

## Checks

- `scripts/check-auth-server.py 3`: 175 checks, 0 failures. Two tests added: which link problems ask for a new
  link and which do not, and that a resend to a confirmed address is answered exactly like a sent one.
- `scripts/check-confirm-emails.py phone 1`: 42 checks, 0 failures, with a new step 7 walking the whole typo
  path. Proof pictures beside this note.
- `scripts/check-back-trail.py 2`: 45 checks, 0 failures, and `scripts/check-back.py phone 1`: 81 checks, 0
  failures. Both run because the `goTo` fix touches every step move on the web, not only this one.
- `tsc --noEmit`: clean.

## Still owed

Tablet 820x1180 and desktop 1440x900, ten runs per size, and a real phone. GYM-322 walks the whole path on a
real phone once liftonrecord.com is serving.
