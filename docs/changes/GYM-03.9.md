# GYM-03.9: Security card in Profile for two-factor sign-in (stand-in)

**Ticket:** GYM-03 (Sign in) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-03-9-security-card`
**Date:** 2026-12-11

## What changed
Profile has a new Security card. You can turn on two-factor sign-in by scanning a QR code (or typing a key) into an authenticator app and typing the 6 digit code. Once it is on, you can add, change or remove a backup phone, and press Turn off. Everything runs on the app's stand-in: nothing is sent anywhere, the QR code and key are made up and cannot be scanned, any 6 digit code is taken and no text message is sent.

## Why
GYM-03.9 (issue #235): "Security screen in Profile: turn 2FA on or off, scan the QR code, enter a code, manage backup phone." It follows the newest decisions:
- Ryan, 2026-12-08: "Two-factor is kept: owner and developer accounts must use it." GYM-03 adds: "Two-factor for everyone else stays out of the first build (GYM-97)."
- So the card shows only for owner and developer accounts (in the stand-in, the developer status that test builds have). For them, Turn off is there but says "Owner and developer accounts must keep two-factor on, so it cannot be turned off." One constant (`TWO_FACTOR_FOR_EVERYONE` in `security-card.tsx`) turns the card on for every account later; those accounts can then turn two-factor off after a question ("Turn off two-factor?" with Turn off and Keep it on). That path is covered by the unit tests.
- The Sign-in card used to say "Two-factor sign-in is not on this page yet." For accounts that see the Security card it now says "Two-factor sign-in is under Security."

## Screenshots
The App proof check adds these when the pull request runs.

Profile, the Security card (two-factor off):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-03.9/before-profile-security-card-phone.png) | ![](media/GYM-03.9/before-profile-security-card-tablet.png) | ![](media/GYM-03.9/before-profile-security-card-desktop.png) |
| After | ![](media/GYM-03.9/after-profile-security-card-phone.png) | ![](media/GYM-03.9/after-profile-security-card-tablet.png) | ![](media/GYM-03.9/after-profile-security-card-desktop.png) |
| Changed | ![](media/GYM-03.9/changed-profile-security-card-phone.png) | ![](media/GYM-03.9/changed-profile-security-card-tablet.png) | ![](media/GYM-03.9/changed-profile-security-card-desktop.png) |

Turn on: scan the code (stand-in QR and key) and type the 6 digit code:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-03.9/after-security-scan-code-phone.png) | ![](media/GYM-03.9/after-security-scan-code-tablet.png) | ![](media/GYM-03.9/after-security-scan-code-desktop.png) |

End of the turn-on flow (on, backup phone added, Turn off refused for a developer account):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-03.9/after-security-turn-on-flow-phone.png) | ![](media/GYM-03.9/after-security-turn-on-flow-tablet.png) | ![](media/GYM-03.9/after-security-turn-on-flow-desktop.png) |

## Recording
[media/GYM-03.9/after-security-turn-on-flow-phone.mp4](media/GYM-03.9/after-security-turn-on-flow-phone.mp4), [tablet](media/GYM-03.9/after-security-turn-on-flow-tablet.mp4), [desktop](media/GYM-03.9/after-security-turn-on-flow-desktop.mp4): Turn on two-factor, type the code, add a backup phone with its texted code, then press Turn off (refused for the owner and developers).

## How it was tested
- [x] `python3 scripts/check-profile-server.py 1`: `{"checks": 35, "unit_tests_passed": 32, "runs": 1, "failed": 0}` (22 Profile server tests plus 10 new Security tests in `src/profile/security-core.test.ts`).
- [x] `npx tsc --noEmit`: no errors. `npx expo lint` on every touched file: no problems.
- [x] `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds.
- [ ] `scripts/check-profile.py` has a new section 14b for the card (turn on, wrong and right code, cancel, backup phone add, change and cancel, remove, Turn off refused, hidden with `?developer=0`, tap sizes and names). It needs a browser, so it was not run here; the App proof check runs it at phone size into `checks.txt`.
- [ ] Checked on: iPhone · Android · iPad/Android tablet · Chrome · Edge (not yet; the validation run does this)
- [ ] Acceptance items ticked in GYM-03 (the 2FA acceptance item also needs GYM-03.8, the real Supabase Auth MFA work)

## Validation
Validated by a separate run: [docs/validation/GYM-03.9.md](../validation/GYM-03.9.md) · Result: not run yet

## Code diff in plain words
A new file of plain rules (`security-core.ts`) decides what each button does: start setup, check the code, turn off (refused for the owner and developers), send and confirm a backup phone code, remove the phone. The card (`security-card.tsx`) draws those steps with the existing Profile parts (card, small buttons, message line, text boxes) and keeps its state while you move between screens. In a server build the card only says that the authenticator app is asked for at sign in, and offers no buttons, so real sign-in is not changed.

## Files touched
- `gymbro/src/profile/security-core.ts`: new, the two-factor card's rules and words (stand-in, made-up key).
- `gymbro/src/profile/security-core.test.ts`: new, 10 unit tests.
- `gymbro/src/profile/security-card.tsx`: new, the Security card.
- `gymbro/src/profile/profile-screen.tsx`: adds the card after Sign-in (2 lines).
- `gymbro/src/profile/settings-card.tsx`: the Sign-in card points to Security when the card shows.
- `gymbro/src/profile/qr-sheet.tsx`: exports the stand-in QR pattern so the Security card draws its code the same way.
- `gymbro/scripts/check-profile-server.py`: also runs the Security unit tests.
- `gymbro/scripts/check-profile.py`: new section 14b, and the Security card in the list of cards.
- `docs/changes/media/GYM-03.9/shots.json`: the proof pictures and recording.

## Not done / follow-ups
- Real two-factor: GYM-03.8 (Supabase Auth MFA enroll, verify, unenroll, phone factor) is not touched. The real sign-in step (`src/auth/mfa.tsx`) is unchanged. In a server build the card has no buttons.
- The mockup has no Security card yet (its Sign-in board still says two-factor comes later). The card follows the existing Profile cards; Jane can add it to the mockup.
- Question for Ryan (via Steve): should accounts other than the owner and developers get the card in the first build? The decisions say no (2026-12-04 and 2026-12-08), so it is hidden for them.
- Independent validation and Steve's check.

## How to undo
Revert the pull request. No data or server change is involved.
