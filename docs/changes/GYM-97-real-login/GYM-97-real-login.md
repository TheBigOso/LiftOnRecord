# GYM-97: signing in for real, behind a switch that wakes sign-in and nothing else

**Tickets:** GYM-97 (issue 708), GYM-256 (issue 889, the part about staying signed in), GYM-109 (issue 722),
with two agreed leftovers: a Start workout button on Home, and the wordmark the rename missed (GYM-313).
**Branch:** `gym-97-real-login`, based on `gym-314-slim-loop` at `e2fda0e6`. Not pushed. No pull request. Nothing merged.
**Date:** 2026-12-19

## What Ryan said

> "I want us to focus on logging in then going to home pressing start workout and select the muscle group and
> then workouts. Select the exercise set the reps and weights and then going exercise to exercise till the
> workout is done then pressing finish and it showing up in my calendar history."

He said "go to home, press start workout" twice. Home had no such button since GYM-302 took the muscle group
picker off it. It has one again.

## The problem this had to get around

Everything on the server side hung off one switch, `EXPO_PUBLIC_USE_SERVER`, read in sixteen areas: app, auth,
coach, developer, exercises, leaderboard, pick and saved, plan, profile, server, social, state, stats, sync,
workout and workout settings. Turning it on to get a real sign-in turned on fifteen other things that are not
ready.

## 1. The narrower switch

`gymbro/src/server/sign-in-switch.ts` is new, in the shape GYM-289 gave the paid screens
(`src/plan/everyone-pro.ts`) and GYM-314 gave the slim app (`src/slim/slim-loop.ts`): one switch, one line,
nothing deleted.

| `EXPO_PUBLIC_USE_SERVER` | `EXPO_PUBLIC_USE_SERVER_AUTH` | Sign in | The other fifteen areas |
|---|---|---|---|
| empty | empty | stand-in (the Test only box) | stand-in |
| empty | 1 | **real, against Supabase** | stand-in |
| 1 | empty | real | real |
| 1 | 1 | real | real |

**`EXPO_PUBLIC_USE_SERVER` behaves exactly as it did before.** `isServerOn()` was not touched and still reads
that one name, so nothing already built changes. A check enforces that: `src/server/switch.ts` may not mention
the new switch at all.

**The other fifteen stay asleep twice over.**
1. At build time. Each loads its server adapter behind the literal `process.env.EXPO_PUBLIC_USE_SERVER === '1'`,
   which the build folds to false while only the sign-in switch is set. Proved on a real export: `activity_posts`
   (only in `src/social/server.ts`), `profile_cards` (social, developer and leaderboard adapters) and
   `coach_busy` (coach and developer adapters) are all absent from a sign-in-on bundle.
2. At run time. Each also asks `isServerOn()` before it talks to Supabase, and that is false. The sync engine's
   one door (`src/sync/index.ts`) asks it first of all, so the local database and the outbox never start.

**Two of them only had the first guard, and that is a thing this change had to fix.** `getSupabase()` now answers
while sign-in alone is on, so a client coming back is no longer proof that the server switch is on.
`src/stats/server.ts` and `src/workout-settings/server.ts` read the client without asking `isServerOn()`, though
both of their own doc comments said they checked the switch. They ask now. Without that, Stats would have gone
to the server the moment anyone turned sign-in on and also turned off the build-time guard.

**`build-tools/inline-test-flag.js` had to learn the new name.** It inlines a fixed list of `EXPO_PUBLIC_` names
into every bundle, the web server bundle included, because Expo itself only inlines them in client bundles.
Without the new name in that list, the web server bundle kept supabase-js even with both switches off, and
`scripts/check-sync.py --bundle` failed. It passes now.

**GYM-315 (saving on the device) is not blocked.** Nothing here touches `getSync()`'s own door. This change adds
a switch and takes none away.

## 2. Real sign-in

With `EXPO_PUBLIC_USE_SERVER_AUTH=1` and the address and key filled in, the existing screens
(`src/app/sign-in.tsx`, `src/auth/server.ts`, `src/auth/mfa.tsx`, `src/auth/new-password.tsx`) talk to Supabase.
No new screens. The wiring is the three build-time conditions that load the auth adapter
(`src/app/sign-in.tsx`, `src/state/session.ts`, `src/server/auth.ts`), the Supabase client
(`src/server/client.ts`) and `serverOn()` in `src/auth/server.ts`.

**The return address.** `musclepicker://sign-in` is never written by hand. On a phone it comes from
`Linking.createURL('sign-in')`, which reads the `scheme` in `app.json` (`musclepicker`), so the rename carried it
by itself and Expo Go's own `exp://` address still works. On the web it comes from the page:
`${window.location.origin}/sign-in`. A check walks every file in `src` and fails on any hand-written scheme in a
sign-in address, and on any `gymbro://` left anywhere.

**Plain messages, GYM-109.** Two places still showed the server's own sentence, and both are fixed.
- The address a link or a provider comes back to carries `error_description` in the server's words. It now goes
  through `linkProblemMessage`, new in `src/auth/server.ts`, which gives one of our short plain messages.
- Backing out of Apple, Google or Facebook returns `access_denied` with nothing more said. That gives **null**:
  no message and no error colour, which is what GYM-109 asks for.
- Two messages are new: "That link has expired or was already used. Ask for a new one." and "Open the link on
  the same phone or browser you asked for it on."
- A check reads every message in `authMessages` and fails one that is long, that starts lower case, that has no
  full stop, or that uses the server's vocabulary (token, verifier, oauth, http, json, null, exception, stack).

**The test-only quick login still works with the new switch off.** The Test only box shows exactly when the
sign-in switch is off, which is unchanged: the loop stays walkable without an account. With the switch on it is
gone, and the Quick sign in button takes its place when `EXPO_PUBLIC_QUICK_LOGIN_EMAIL` and
`EXPO_PUBLIC_QUICK_LOGIN_PASSWORD` are set in the local, git-ignored `.env.local`. Both names are now in
`.env.example` with no value, so nobody has to guess them.

## 3. The two leftovers

**Start workout on Home.** At the top, under the week calendar, above the small Stats block. The same primary
button as everywhere else: black bold text on orange (`variant="primary"`, `colors.onAccent` is `#000000`). It
walks the same three steps as the Workout screen's own Start workout: the Muscle group page, then Pick
exercises, then Your workout.

**One difference from the Workout screen's button, made on purpose.** That button also sets `startWorkoutFlow`,
which gives the Muscle group page a "Back to Workout" chip that returns to the Workout screen (GYM-309). Started
from Home, that chip would send the person back to a screen they were never on, so Home clears the flag instead.
The Muscle group page then behaves exactly as it does from the bottom bar's own Muscle group button: no back
chip, and Home one tap away on the bar. The three forward steps are identical either way. **If Ryan would rather
have the chip, it is one line in `src/app/(main)/(home)/index.tsx`.** The alternative, a chip that says "Home"
and goes to Home, needs the session to remember where the flow started, which touches `session.ts`, `trail.ts`,
`back-trail.ts` and its tests, and was left alone.

**The wordmark.** GYM-313 missed five places; all five now read MusclePicker: the side menu
(`src/shell/shell.tsx`, the text and what a screen reader says), the top bar's fallback title, the Sign in screen
at both the phone and the wide layout, and the two-factor QR label (`src/auth/mfa.tsx`).

**Five more places still say gymbro, and were left alone** because they are all inside areas GYM-314 hides and
none of them is this ticket: `src/social/consent-screen.tsx` (three lines), `src/social/find-friends.tsx` (six
lines), `src/profile/security-card.tsx` (the stand-in QR label) and `src/profile/progress-photos-screen.tsx`
(one line). Worth a small ticket of its own. Separately, `gymbro` stays a reserved profile name in
`src/auth/rules.ts`, which is right: nobody should be able to take it.

## What Ryan must do in the Supabase dashboard

None of this can be done from here, and sign-in against the live project cannot be proved until it is. In order:

1. **Allow the app's return address.**
   Supabase dashboard, pick the dev project, **Authentication**, **URL Configuration**, **Redirect URLs**,
   **Add URL**. Add these three, one at a time:
   - `musclepicker://sign-in` (the phone app)
   - `musclepicker://sign-in/**` (the same address with anything after it, which is how the code comes back)
   - `http://localhost:8331/sign-in` (testing the web build on your own machine)
   Then **Save**. Expo Go uses a different address every session (`exp://<your machine>:8081/--/sign-in`), so
   when you test in Expo Go, read the address the app prints and add that one too.

2. **Decide whether "confirm email" is on for the dev project.**
   **Authentication**, **Sign In / Providers**, **Email**, the **Confirm email** switch.
   - **Off** means a brand new account can sign in straight away. That is what makes the loop testable today,
     and it is what I would turn on for the dev project only.
   - **On** means nobody can sign in until they tap a link in an email, which needs step 3 first.
   `scripts/sign-in-live.mjs` reads this setting and tells you which way it is set, so you do not have to
   remember.

3. **Set up custom SMTP, so reset and confirmation emails reach anyone.**
   **Project Settings**, **Authentication**, **SMTP Settings**, turn on **Enable Custom SMTP**, then fill in the
   host, port, user name, password, sender email and sender name from whichever email service you use
   (Resend, Postmark, SendGrid and Amazon SES all work). **Save**.
   Until this is done, Supabase's built-in sender only delivers to addresses on the project team, at **two
   emails an hour**. That limit is why Forgot password and the email sign-in link cannot be tested with a normal
   address yet.

4. **Check the rate limits once SMTP is in.** **Authentication**, **Rate Limits**, the email limit. The built-in
   two an hour goes up once a sender of your own is set.

Apple, Google and Facebook each need their own setup in **Authentication, Sign In / Providers** as well. They
were not part of this ticket and the buttons say plainly that they are not set up yet.

## How to run the script on Ryan's PC

`gymbro/scripts/sign-in-live.mjs` walks sign up, sign in, sign out and a restart against the live project and
says pass or fail for each step. It needs a machine that can reach supabase.co, which this workspace cannot.

```
cd gymbro
# put the dev project's two values in gymbro/.env.local (git ignores it):
#   EXPO_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
#   EXPO_PUBLIC_SUPABASE_ANON_KEY=<the publishable (anon) key>
node scripts/sign-in-live.mjs
```

It takes `--email you+test@yourdomain.com` to use an address of your own instead of the made-up one, and
`--keep` to leave the account signed in. It prints the address of the throwaway account it made so you can
delete it in **Authentication, Users**. It exits 0 when every step passed and 1 when any failed. It never prints
the key or a password.

The nine steps: the settings are there; the project answers; what the project is set to (new accounts allowed,
confirm email on or off); create an account; sign in; stay signed in across a restart; sign out; stay signed out
across a restart; a wrong password gives the plain message.

## What is proved, and what is not

**Proved here, with no network.**
- The switch, off and on, and that `isServerOn()` stays false while sign-in alone is on (unit tests).
- That the fifteen other adapters are not in a sign-in-on bundle, and that supabase-js is (a real export).
- That a both-switches-off bundle has no supabase and no gotrue at all (a real export).
- That the return address is built from the app's own scheme, and that no file writes one by hand.
- Every message the auth layer can show is short, plain and free of the server's words.
- In a real browser, with the switch on and the address unreachable: the Test only box is gone, pressing Sign in
  goes to the server and comes back with "No connection. Check your signal and try again.", the person stays on
  Sign in with the form still there, and a signed-out person who opens Home is sent to Sign in. With the switch
  off every one of those behaves the old way, so the difference is the proof that sign-in is really wired.
- The new Home button and the wordmark, on screen at all three sizes.
- `scripts/sign-in-live.mjs` itself, walked end to end against a stand-in auth service, with confirm email both
  on and off. Its logic works; the live project is what is untested.

**NOT proved, because supabase.co cannot be reached from here.**
- Creating a real account, signing in, signing out, and the session surviving a restart, against the dev
  project. The code is written and the script to prove it is written. Nothing was faked to make a check pass.
- Whether `musclepicker://sign-in` is in the allowed redirect addresses (dashboard step 1).
- Whether any email actually arrives (dashboard step 3).
- Apple, Google and Facebook, which are not set up in the dashboard.

**GYM-256 is only part done, and cannot be finished by this batch.** The ticket is "signing in brings back
everything you did before": past workouts and logged sets, saved workouts, favorites, stats, profile, workout
settings, and a workout in progress with Resume
(`docs/research/backend/sign-in-restore.md` on the `research-gym256` branch spells it out). Only the
"stay signed in between opens until they sign out" part is here. Bringing the data back needs the other fifteen
areas, which this switch exists to keep asleep. That is the next ticket, after GYM-315.

## Files changed

| File | What changed |
|---|---|
| `gymbro/src/server/sign-in-switch.ts` | **New.** The switch, with the table above and why the fifteen stay asleep. |
| `gymbro/src/server/sign-in-switch.test.ts` | **New.** Seven unit tests for the switch, off and on. |
| `gymbro/src/server/client.ts` | `getSupabase()` also builds the client when sign-in alone is on. |
| `gymbro/src/server/auth.ts` | The adapter loads behind either switch. |
| `gymbro/src/server/gate.ts` | `signInServerBuild`, and a note on what it is not. |
| `gymbro/src/auth/server.ts` | `serverOn()` follows the new switch. `linkProblemMessage` and two new messages. No raw server text. |
| `gymbro/src/auth/auth.test.ts` | Two tests for GYM-109: the mapping, and a refused or cancelled phone return. |
| `gymbro/src/auth/mfa.tsx` | The QR label reads MusclePicker. |
| `gymbro/src/app/sign-in.tsx` | Loads the adapter behind either switch. The address's problem goes through `linkProblemMessage`. The wordmark at both sizes. |
| `gymbro/src/state/session.ts` | Loads the adapter behind either switch. |
| `gymbro/src/stats/server.ts` | Asks `isServerOn()`, as its own comment already promised. |
| `gymbro/src/workout-settings/server.ts` | The same. |
| `gymbro/src/shell/shell.tsx` | The side menu wordmark, what a screen reader says, and the top bar's fallback title. |
| `gymbro/src/app/(main)/(home)/index.tsx` | The Start workout button. |
| `gymbro/build-tools/inline-test-flag.js` | Inlines the new switch name too. |
| `gymbro/.env.example` | The new switch and the two quick-login names, all with no value. |
| `gymbro/scripts/check-sign-in-switch.py` | **New.** The no-network checks, and a bundle step for a sign-in-on export. |
| `gymbro/scripts/check-sign-in-on.py` | **New.** The browser check with the switch on and no live project. |
| `gymbro/scripts/sign-in-live.mjs` | **New.** The walk against the live project, for Ryan's PC. |
| `gymbro/scripts/check-auth-server.py` | The literal-switch check now allows either name, and fails on a third. |
| `gymbro/scripts/check-home.py` | The Start workout button: where it sits, how it looks, where it goes. Sections are read by name now, so adding one does not shift the rest. |
| `gymbro/scripts/check-sign-in.py` | The Free plan's ad landing opens with `?slim=off`. See below. |

**No check was deleted.** Two were repaired:
- `check-sign-in.py` had three failures on the base commit, from GYM-314 and not from this batch: it expected a
  Free sign in to land on the ad screen, which GYM-314 hides. It now opens those three cases with `?slim=off`,
  the same way GYM-314 fixed every other check of a hidden area, so the ad landing is still checked.
- `check-auth-server.py` looked for the switch literal in a fixed 120 characters before the require, which the
  second literal pushed out of reach. It now reads the whole condition, and it also fails if a third, unknown
  switch ever appears there.

## Counts

Export: test build, cache cleared, port 8331, Chrome through Playwright. Two exports were needed, one per switch
setting; each check is named with the one it ran against.

| Check | Build | Size | Checks | Failed |
|---|---|---|---|---|
| `npx tsc --noEmit` | whole app | | 0 errors | 0 |
| `npx eslint src scripts` | whole app | | 0 errors, 1 warning | the warning is in `scripts/proof/shots.mjs` and is on the base already |
| Unit tests, all 44 files | node | | 400 tests, 395 passed | 5, the same 5 as the base |
| `scripts/check-sign-in-switch.py 10` | source | | 839 (70 unit tests) | 0 |
| `scripts/check-sign-in-switch.py --bundle dist` | switch on | | 774 | 0 |
| `scripts/check-sync.py 10 --bundle dist` | both off | | 1,183 (390 unit tests) | 0 |
| `scripts/check-auth-server.py 10` | node | | 423 (400 unit tests) | 0 |
| `scripts/check-home.py 10` | both off | phone / tablet / desktop | 1,769 / 1,789 / 1,789 | 0 / 0 / 0 |
| `scripts/check-sign-in.py 10` | both off | phone / tablet / desktop | 1,971 / 1,981 / 1,981 | 0 / 0 / 0 |
| `scripts/check-sign-in-on.py 10` | switch on | phone / tablet / desktop | 111 / 111 / 111 | 0 / 0 / 0 |
| `scripts/check-shell.py`, 1 run | both off | phone / tablet / desktop | 354 / 348 / 281 | 0 / 0 / 0 |
| `scripts/check-slim.py`, 1 run | both off | phone / tablet / desktop | 755 / 755 / 824 | 0 / 0 / 0 |

**The known unit failures.** The base commit `e2fda0e6` gives 391 tests with 5 failures on the same runner; this
branch gives 400 with the same 5 and no others. The nine extra are the seven for the switch and the two for
GYM-109. The five are the ones
GYM-314 already recorded: `pick/your-workout/numbers.test.ts` (it loads a `.webp` picture, which node cannot
require), one test in `pick/ideas/workout-ideas.test.ts`, and three in `exercises/top250.test.ts`,
`exercises/top50.test.ts` and `workout/why-it-works.test.ts` that read library files. **This branch adds no new
failure.**

**Runs still owed.** `scripts/check-shell.py` and `scripts/check-slim.py` were run once per size, not the ten
GYM-100 asks for. Both are regression checks here rather than checks of this change: the only thing this batch
alters on either is the wordmark's text, and both find it by its test id, not by what it says. The ten runs per
size are still owed on both and should be done before this reaches Ryan. Every other check in the table above
was run the full ten times per size.

## Pictures

Switch off, the build Ryan can walk today:
- `off-01-sign-in-<size>.png` the Sign in screen: MusclePicker, and the Test only box still there.
- `off-02-home-<size>.png` Home with Start workout under the week calendar.
- `off-03-muscle-group-from-home-<size>.png` where that button goes.
- `off-04-side-menu-<size>.png` the side menu reading MusclePicker.

Switch on, against an address that does not answer:
- `on-01-sign-in-<size>.png` the same screen with the Test only box gone.
- `on-02-sign-in-refused-<size>.png` the plain message after a real try at the server.
- `on-03-signed-out-goes-to-sign-in-<size>.png` a signed-out person sent to Sign in.

Each at 390x844, 820x1180 and 1440x900.

## How to undo it

`git revert` the commits on this branch. Nothing was deleted, so nothing has to be put back. Short of that,
leaving `EXPO_PUBLIC_USE_SERVER_AUTH` empty is enough: the app then behaves exactly as it did on
`gym-314-slim-loop`, apart from the Home button and the wordmark.
