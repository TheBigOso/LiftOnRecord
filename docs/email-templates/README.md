# Lift On Record email templates (GYM-321, issue 1042)

Four emails Supabase sends on our behalf, written in the app's own voice. Today they arrive from
"Supabase Auth" at noreply@mail.app.supabase.io with Supabase's generic wording, which works against the trust
the confirm-email step is there to build.

**Nothing here is applied by code.** Supabase keeps the templates in the dashboard, so Ryan pastes each file in
by hand. These files are the source of truth: change them here first, then paste.

## The four files

| File | Dashboard template | Subject line to type above it | Variables it uses |
|---|---|---|---|
| `confirm-signup.html` | Confirm signup | Confirm your email for Lift On Record | `{{ .ConfirmationURL }}` |
| `reset-password.html` | Reset Password | Set a new Lift On Record password | `{{ .ConfirmationURL }}` |
| `magic-link.html` | Magic Link | Your Lift On Record sign in link | `{{ .ConfirmationURL }}` |
| `change-email.html` | Change Email Address | Confirm your new Lift On Record email | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .NewEmail }}` |

`{{ .NewEmail }}` works only in the Change Email Address template. The first line of every file is an HTML
comment naming its template and subject; it is fine to paste the comment in with the rest.

## Where to paste them

1. Open the Lift On Record project at supabase.com/dashboard.
2. Go to **Authentication**, then **Emails**, then the **Templates** tab. (The dashboard has moved this page
   before. If it is not there, look under Authentication for the page listing Confirm signup, Invite user,
   Magic Link, Change Email Address, Reset Password and Reauthentication.)
3. Pick a template from the list, type its subject line into the Subject field, paste the whole file into the
   message body, and save. Do that for all four.
4. Templates not in the table (Invite user, Reauthentication) are left as they are. We do not use them yet.

## The sender address comes from SMTP, not from these files

The templates decide what the email says. They cannot change who it comes from. The sender stays
noreply@mail.app.supabase.io until custom SMTP is turned on:

- **Where:** Authentication, then Emails, then **SMTP Settings**. (Ryan wrote this down as "Project Settings,
  Authentication, SMTP Settings" on issue 1042. The dashboard has used both places; it is the same panel.)
- **Host:** smtp.hostinger.com
- **Port:** 465 (TLS from the start, the Hostinger setting for 465)
- **Username:** support@liftonrecord.com
- **Password:** the mailbox password, typed straight into the dashboard. **It is never written in this repo.**
  The repo is public.
- **Sender email:** support@liftonrecord.com
- **Sender name:** Lift On Record

Two more things worth knowing while this is off:

- Supabase's built-in email service only sends to the organisation's own team members, and only 2 emails an
  hour across the whole project while Confirm email is on. Anyone else gets an `email_address_not_authorized`
  error. That alone is a reason to finish the SMTP step before anyone outside Ryan signs up.
- Once SMTP is on, the limit becomes Hostinger's, and Supabase's per-hour email cap can be raised in
  Authentication, then Rate Limits.

## The wording rules these follow

- Plain and short. No exclamation marks and nothing that reads like marketing.
- Say what to do, then say what happens if the person does nothing.
- Every email says the link works once and runs out after an hour, which is what GYM-107 set.
- The one inside the app that matches these words: the confirm email says to press
  "Send the confirmation again" on the sign in screen, which is the button GYM-316 added.
- Never the section symbol, no em dashes and no en dashes.

## Look

Black wordmark, a bright orange rule under it (#FF7A1A), black bold lettering on the orange button. That is the
rule Ryan set on 2026-12-12: white on the bright orange is 2.6 to 1 and fails, black bold is 8.0 to 1 and
passes. The page behind the card is light grey rather than the app's black: email clients handle a light
background the same way everywhere, and a dark one is turned inside out by some of them. If Ryan would rather
have the black background of the app, say so and these are easy to turn around.

## What is not proved yet

Nobody has seen one of these arrive. The sandbox these were written in cannot reach supabase.co, so the
rendering, the variables and the sender all need Ryan to paste them in and send himself one of each.
