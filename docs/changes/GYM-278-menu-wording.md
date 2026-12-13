# GYM-278.3: The plan reads "Pro, free for now" while everyone is Pro

**Ticket:** GYM-278 (#968) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `gym-278-menu-pro-wording` (not pushed, no PR)
**Date:** 2026-12-12

## What changed
While everyone gets Pro for now, the Menu plan line, the Profile plan line and the Go Pro screen read "Pro, free for now". They show no price, no renewal date, no Switch plan button, no store line and no Manage subscription.

## Why
Ryan, 2026-12-12, about the Menu still saying "Pro, monthly" for everyone: "yes Change it to something like 'Pro, free for now'".

## Screenshots
Sizes: phone 390x844, tablet 820x1180, desktop 1440x900. The pictures are in `GYM-278-menu-wording/`.
"Bought Pro" is the paid wording that is kept (shown with `?plan=pro`). It is also what everyone saw before this change.

| | Phone | Tablet | Desktop |
|---|---|---|---|
| Menu, free for now (after) | ![](GYM-278-menu-wording/menu-free-for-now-phone.png) | ![](GYM-278-menu-wording/menu-free-for-now-tablet.png) | ![](GYM-278-menu-wording/menu-free-for-now-desktop.png) |
| Menu, bought Pro (before, kept) | ![](GYM-278-menu-wording/menu-bought-pro-phone.png) | ![](GYM-278-menu-wording/menu-bought-pro-tablet.png) | ![](GYM-278-menu-wording/menu-bought-pro-desktop.png) |
| Go Pro, free for now (after) | ![](GYM-278-menu-wording/go-pro-free-for-now-phone.png) | ![](GYM-278-menu-wording/go-pro-free-for-now-tablet.png) | ![](GYM-278-menu-wording/go-pro-free-for-now-desktop.png) |
| Go Pro, bought Pro (before, kept) | ![](GYM-278-menu-wording/go-pro-bought-pro-phone.png) | ![](GYM-278-menu-wording/go-pro-bought-pro-tablet.png) | ![](GYM-278-menu-wording/go-pro-bought-pro-desktop.png) |
| Profile, free for now (after) | ![](GYM-278-menu-wording/profile-free-for-now-phone.png) | ![](GYM-278-menu-wording/profile-free-for-now-tablet.png) | ![](GYM-278-menu-wording/profile-free-for-now-desktop.png) |
| Profile, bought Pro (before, kept) | ![](GYM-278-menu-wording/profile-bought-pro-phone.png) | ![](GYM-278-menu-wording/profile-bought-pro-tablet.png) | ![](GYM-278-menu-wording/profile-bought-pro-desktop.png) |
| Profile Settings card, free for now (after) | ![](GYM-278-menu-wording/profile-settings-free-for-now-phone.png) | ![](GYM-278-menu-wording/profile-settings-free-for-now-tablet.png) | ![](GYM-278-menu-wording/profile-settings-free-for-now-desktop.png) |
| Profile Settings card, bought Pro (before, kept) | ![](GYM-278-menu-wording/profile-settings-bought-pro-phone.png) | ![](GYM-278-menu-wording/profile-settings-bought-pro-tablet.png) | ![](GYM-278-menu-wording/profile-settings-bought-pro-desktop.png) |

No highlighted diff picture was made: the before and after rows sit one above the other instead.

## Recording
None: nothing moves.

## How it was tested
- [x] `npx tsc --noEmit` clean. `npx eslint .` 0 errors (1 old warning in scripts/proof/shots.mjs).
- [x] `python3 scripts/check-auth-server.py`: 45 checks, 37 unit tests, 0 failed (the new test runs 10 times: no row, Free row, Pro row, switch on and off). `check-plan-server.py`: 0 failed.
- [x] `python3 scripts/check-sync.py 3 --bundle dist` on a fresh switch-off export: 861 checks, 0 failed, bundle checked.
- [x] `scripts/check-shell.py`: phone 406, tablet 400, desktop 325 checks, 0 failed.
- [x] `scripts/check-plan.py`: phone 240, tablet 226, desktop 226 checks, 0 failed.
- [x] `scripts/check-profile.py`: phone 299, tablet 300, desktop 300 checks, 0 failed.
- [x] `scripts/check-joining.py`: phone 76, tablet 81, desktop 80 checks, 0 failed.
- [x] `scripts/release/release-check.sh`: RELEASE CHECK PASSED (64 files scanned, 0 hits).
- [x] Wire diagram: build_data.py, build_html.py and verify.py, all checks passed.
- [ ] Checked on iPhone, Android and tablet: left to the independent validation run (GYM-278.1).

Each browser check was run once per size, not 10 times: the shared machine was busy. The check scripts run at their own tablet size (1024x768); the pictures use 820x1180.

## Validation
Not yet: GYM-278.1.

## Code diff in plain words
`src/plan/everyone-pro.ts` gains the words ("Pro, free for now") and one question, `proIsFreeForNow`: is the switch on, and does this account have Pro without having bought it? The session gains `paidPro`, set from the account's own entitlements row on the server, by a stand-in purchase, or by `?plan=pro` in a test build. The Menu line, the Profile plan line, the Go Pro screen, the Settings card and the Delete account warning ask that question. When the answer is no, every one of them shows exactly what it showed before.

The browser checks for the shell, Go Pro, Profile and the joining pass were written when Free was the default. They now open pages as Free (`?plan=free`) unless a check names a plan, and they have new checks for the free for now state.

## Files touched
- `gymbro/src/plan/everyone-pro.ts`: the words and `proIsFreeForNow`.
- `gymbro/src/state/session.ts`: `paidPro`; `?plan=pro` and `?proEnds=` mean a Pro that was bought.
- `gymbro/src/auth/server.ts`, `gymbro/src/plan/plan-store.ts`, `gymbro/src/plan/go-pro-test-tools.tsx`: set `paidPro`.
- `gymbro/src/shell/routes.ts`, `gymbro/src/shell/nav-buttons.tsx`: the Menu plan line.
- `gymbro/src/plan/copy.ts`, `gymbro/src/plan/go-pro-screen.tsx`: the Go Pro screen for a free for now Pro.
- `gymbro/src/profile/name-card.tsx`, `settings-card.tsx`, `delete-account-card.tsx`: the Profile plan line, no Manage subscription, no subscription warning.
- `gymbro/src/auth/auth.test.ts`: updated facts and a new 10-run test.
- `gymbro/scripts/check-shell.py`, `check-plan.py`, `check-profile.py`, `check-joining.py`.
- `frontend-tickets.md` (GYM-278 moved in from the wire diagram's tickets-extra.json, with sub-task GYM-278.3), `docs/decisions.md` (2026-12-12).
- `design-source/wire-diagram/build/ticket-status-2026-12-12.json`, `tickets-extra.json`, `design-source/wire-diagram/data.json`.

## Not done / follow-ups
- Needs Ryan's call: an account that really bought Pro (its own entitlements row says Pro) keeps "Pro, monthly" or "Pro, yearly", its renewal date and Manage subscription even while everyone is Pro, so a paying person can still see and cancel what they pay for. No such account exists today. Say so if everyone should read "Pro, free for now" with no exception.
- The Go Pro screen for a free for now Pro shows only "You are on Pro", "Pro, free for now" and the Pro list. No extra sentence was added, since Ryan gave no words for one.
- The server's own entitlements rows still say Free (as noted in GYM-278); that belongs with #936.

## How to undo
Revert the two GYM-278.3 commits on this branch. Setting `PRO_FOR_EVERYONE` to `false` also brings the paid wording back for everyone.
