# GYM-324 follow-up: the last "gymbro" wording in server messages, the AI coach and the mockups

**Ticket:** GYM-324 · **Skill lane:** `skill:devops` · **Branch:** `claude/project-thread-9cjma7`
**Date:** 2026-12-25

## What changed
Words people could read that still said gymbro now say Lift On Record: the email that warns Pro is ending, the AI coach's instructions, the ticket draft instructions, and the mockups. The mockups' logo is now the plain white name the app already shows, instead of "gym" with "bro" in an orange box.

## Why
Ryan approved renaming the app, and on 2026-12-25 said yes to preparing this leftover wording as a pull request.

## Screenshots
Rendered from the mockup files. Exercise photos are not stored in the repo, so those spots are empty in both versions.

| | Phone | Tablet | Desktop |
|---|---|---|---|
| Sign in, before | ![](media/GYM-324-wording/before-Main-phone.png) | ![](media/GYM-324-wording/before-Main-tablet.png) | ![](media/GYM-324-wording/before-Main-desktop.png) |
| Sign in, after | ![](media/GYM-324-wording/after-Main-phone.png) | ![](media/GYM-324-wording/after-Main-tablet.png) | ![](media/GYM-324-wording/after-Main-desktop.png) |
| Contacts question, before | ![](media/GYM-324-wording/before-Consent-phone.png) | ![](media/GYM-324-wording/before-Consent-tablet.png) | ![](media/GYM-324-wording/before-Consent-desktop.png) |
| Contacts question, after | ![](media/GYM-324-wording/after-Consent-phone.png) | ![](media/GYM-324-wording/after-Consent-tablet.png) | ![](media/GYM-324-wording/after-Consent-desktop.png) |

| Menu, before | Menu, after |
|---|---|
| ![](media/GYM-324-wording/before-Menu-phone.png) | ![](media/GYM-324-wording/after-Menu-phone.png) |

No recording: only words and the logo change.

## The email about Pro ending
- Before: "Your gymbro Pro ends on ..." and "Open gymbro and tap Keep Pro."
- After: "Your Lift On Record Pro ends on ..." and "Open Lift On Record and tap Keep Pro."

## How it was tested
- The mockup screens built before and after: no visible "gymbro" is left. The build makes 63: I checked 57 (19 at three sizes) and the validation checked all 63. The screens opened in Chrome kept the same height with nothing newly running off the side.
- `cargo fmt --check` passes and the changed server code and its tests compile. The server tests themselves run in GitHub's checks on the pull request.
- Not tried: a real email or a real AI coach answer. The server is not live.

## Validation
Validated by a separate run: [docs/validation/GYM-324-wording.md](../validation/GYM-324-wording.md) · Result: PASS

## Files touched
- `services/crates/worker/src/jobs/notices.rs`, `services/crates/clients/src/coach.rs`, `claude.rs`: the wording
- `services/crates/clients/tests/clients.rs`, `services/crates/worker/tests/jobs.rs`: the sample sender name
- `design-source/mockup/gen/base.py`, `screens.py`, `design-source/README.md`: the logo and the wording

## Not done / follow-ups
- The published mockups page still shows the old name until it is built and published again.
- Kept on purpose: server, database login, package and subscription product names, code comments, the mockups' saved-data names, and older dated records.
- For a later database change: the error "Delete account goes through the gymbro service." (`supabase/migrations/9070_fix_delete_account.sql`). The app does not use that path, so people would only see it by calling the database directly.
