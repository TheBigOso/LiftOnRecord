# GYM-324 wording follow-up: validation

**Validator:** Rachel · **Date:** 2026-12-25 · **Pull request:** 1099 · **Commit checked:** e941e63a

## Result: PASS

The server messages, the AI coach and ticket draft instructions, and the mockups now say Lift On Record. I found no other change in what they say or do.

## Mockups
I built every screen from before and after the change with my own script, in Chrome, at 390, 1024 and 1440 wide: 63 screens each time.

- No "gymbro" shows on any screen, including hidden text, screen reader labels and text that appears after taps. A name split into two pieces of code was checked too.
- The only "gymbro" left in the built screens is in the names used to save mockup data, which nobody sees.
- Apart from the intended words and logo, the source of every screen is the same as before.
- No screen changed height, and nothing newly runs off the side or is cut off.
- The contacts question, the "On" message, the friend-code scan message and the QR code text were tapped open at all three sizes. All show the new name and fit.
- The logo matches the app's code: plain white "Lift On Record" in Barlow Condensed bold, 44 on Sign in and 30 in the menus. The mockup keeps a very slightly wider letter spacing.
- The contacts consent wording matches the app and the GYM-20 text with the app name filled in.
- The longer name sometimes wraps between "On" and "Record". The contacts screen box is one line taller on tablet and desktop.

## Server
- Searched `services/` and `supabase/` (not the blocked seed data file). The changed messages are correct. What remains is technical names, code comments, developer text, blocked profile names and one database error (below).
- Built the Pro-ending email from the changed code. It reads "Your Lift On Record Pro ends on 14 January 2027, in 14 days." and, without a link, "Open Lift On Record and tap Keep Pro." The subject and phone notification did not name the app before and do not now. The email page fits all three widths.
- Formatting passes. The client tests pass (24 and 15), as does the one worker unit test.
- The 13 worker database tests did not run here because this computer's database refused the test login. When I looked once, GitHub's "Rust services" and "Database tests" checks had passed and "verify" was still running.
- No test I found still expects the old wording.

## Change document
- The pictures show what they say. The blank photo spots show a broken-picture mark in both versions.
- The claims about height and overflow are correct.
- It said 57 mockup screens; the build makes 63. Corrected by the builder after this check.
- The database error "Delete account goes through the gymbro service." (`supabase/migrations/9070_fix_delete_account.sql`, line 62) was missing from the notes. Added by the builder to the follow-ups after this check.

## Not tested
- The app itself, on web, iPhone or Android. This change does not touch it.
- Mockups on a real iPhone or Android phone, or in Safari or Firefox.
- The published mockups page, which has not been rebuilt.
- A real email sent to an inbox, or a real AI coach or ticket draft answer.
- Exercise photos, which are not in the repo.
- The mockups' own build script, which has paths for another computer. I used my own script with a stand-in for the design tool that runs the taps.
