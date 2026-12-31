# The Lift On Record web pages (GYM-319, issue 1040)

Small plain pages served from liftonrecord.com. Each is one HTML file: no build step, nothing loaded from
anywhere else, no trackers, no cookies. Upload the file and it works.

| File here | Answers at | What it is for |
|---|---|---|
| `confirmed/index.html` | https://liftonrecord.com/confirmed | Where the confirm sign up email returns to. |
| `import-export/` (the whole folder) | https://liftonrecord.com/import-export | How to export and import workouts, with example files (GYM-431, issue 1181). To put it up: steps 1 and 2 below, with a folder named `import-export` and every file in it. The app doesn't link to it until it is up. |

## Why the page exists

A person signs up on a phone and often reads the email on a computer. The link used to return to
`liftonrecord://sign-in`, which only a phone with the app can open, so a computer sat on a blank tab titled
"Untitled". The email was confirmed all the same, but nothing said so. Now the link returns to this page, which
says "Your email is confirmed. Open Lift On Record and sign in." and has an Open Lift On Record button for the phone
that has the app.

## What Ryan does, in order

1. **Attach the domain to hosting at Hostinger.** liftonrecord.com's nameservers still point at Hostinger's
   parking servers, so today the domain shows a parking page and cannot serve a file. In hPanel, add
   liftonrecord.com as a website on a hosting plan (or attach it to a site you already have there), and wait
   until https://liftonrecord.com opens that site with the padlock (the free SSL certificate can take a little
   while). The email for support@liftonrecord.com must keep working: if hPanel offers to change the DNS records,
   leave the MX records as they are.
2. **Upload the page.** In hPanel open File Manager, go into `public_html`, make a folder named `confirmed`, and
   upload `site/confirmed/index.html` from this repo into it, keeping the name `index.html`. Do not upload this
   README.
3. **Look at it.** Open https://liftonrecord.com/confirmed on the computer and on the phone. It should read
   "Your email is confirmed." on a black page with an orange button. Then open
   https://liftonrecord.com/confirmed?error_code=otp_expired and it should read "This link no longer works."
4. **Tell Supabase the address is allowed.** In the Supabase dashboard: Authentication, then URL Configuration,
   then Redirect URLs, Add URL, and type `https://liftonrecord.com/confirmed`. Save. Leave
   `liftonrecord://sign-in` and `liftonrecord://sign-in/**` in the list: the reset password email, the sign-in
   link email and Apple, Google and Facebook still return there. Without this step Supabase ignores the address
   and sends people to the Site URL instead.
5. **Do steps 1 to 4 before using an app build that has GYM-319 in it.** An app with GYM-319 asks for this page
   in every confirmation email it causes. If the page or the Supabase setting is missing, the link still
   confirms the email but lands somewhere unhelpful.
6. **Prove it.** Create a new account in the app on the phone. Open the email on the computer and click the
   link: the page says the email is confirmed. Sign in on the phone with the password. Then do it once more with
   a second address, opening the email on the phone itself, and tap Open Lift On Record (see the note about Expo
   Go below).

## What the page does

- **Normal arrival:** "Your email is confirmed. Open Lift On Record and sign in." The button goes to
  `liftonrecord://sign-in` and carries along the `code` and anything else the link came with, plus
  `from=confirmed`, so the app on the same phone can finish signing in by itself.
- **A link that is too old or already used:** Supabase adds `error`, `error_code` and `error_description` to
  the address, sometimes after a `?` and sometimes after a `#`. The page reads both. Supabase gives the same
  answer, `otp_expired`, for a link that ran out and for one that was already used, so for that answer the page
  covers both: "Tapped it once already? Your email is probably confirmed" and "an old email? ... press Send the
  confirmation again". If a later Supabase version says which one it was, the page already has a separate
  wording for each.
- **Any other problem:** "This link did not work.", and the same way out.
- The server's own words are never printed. Nothing from the address is written into the page, and the button
  always starts with `liftonrecord://sign-in`, so a made-up link cannot point it anywhere else.
- The words are always on the page. Nothing redirects by itself, so it is never blank, on a phone or a computer.
  With scripts turned off it still shows the confirmed message and a working button.

## Things to know

- **The code only works on the phone that signed up.** That is how the secure sign in (PKCE) works. On any
  other device the page tells the person to open the app and sign in with their password, which is right,
  because the email is already confirmed by the time the page shows.
- **Expo Go:** the button opens `liftonrecord://`, which only a real Lift On Record build answers to. In Expo Go
  the button does nothing; sign in with the password instead. The email is confirmed either way.
- **The address in the app** is one constant, `CONFIRMED_PAGE` in `liftonrecord/src/auth/return-address.ts`. If the
  page ever moves, change it there, upload the page at the new place, and add the new address in Supabase.
- **Checking the page:** from `liftonrecord/`, `python3 scripts/check-confirmed-page.py phone 1` opens the file in a
  real browser and walks every state.
