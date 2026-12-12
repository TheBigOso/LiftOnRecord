# GYM-252: the same menu on phone, tablet and computer

**Ticket:** GYM-252 (Menu: the same menu on phone, tablet and computer) - **Skill lane:** `skill:expo-app`, `skill:qa` - **Branch:** `gym-252-menu`
**Date:** 2026-12-12 - **Base:** origin/main d0a3e8ad

Rebuilt on today's main. The earlier unfinished branch `flow-menu` (base f03d88f) is superseded:
its code was read with git and redone here, since main has moved a long way since (Stats already
has a menu line, Profile already scrolls to a part, the AI coach line already has a New tag).

## What changed
- One menu list, every line, same order at all three sizes: Go Pro (or the plan line), Exercises,
  Profile, Workout settings, Saved workouts, AI coach, Friends, Stats, Settings, Privacy,
  Developer panel (developers only), Sign out (GYM-188, GYM-190, GYM-02). The computer side menu
  used to leave out the AI coach line; it now lists it too, as GYM-02 says.
- Settings now opens Profile at its Settings card (`/profile?part=settings`) instead of the top of
  Profile. Privacy keeps opening the privacy part. Both still live in Profile, as GYM-95 decided.
- Exactly one lit row for the screen showing, from one rule (`activeNavKey` in src/shell/routes.ts):
  - Computer: a screen in one of the five main places lights its main button and no menu line
    (Social used to light Social and Friends). Other screens light their own line (Stats, Profile,
    Settings, Privacy, Workout settings, Go Pro, Developer panel).
  - Phone and tablet Menu: the line for the screen under the Menu is lit (before, the Menu lit
    nothing). Home and Leaderboard have no menu line, so the Menu lights none there; the bar or the
    rail still lights the main button.
- Stats: a side menu line on the computer, and in the Menu from the rail's menu button on tablet.
  GYM-95 fixes the rail as five main buttons, the menu button and the profile button, so Stats is
  not added to the rail itself.
- Every line, main button, Close button and identity header is at least 44 px tall (checked).
- New check `gymbro/scripts/check-menu.py`: opens the menu at 390x844, 820x1180 and 1440x900, reads
  the lines in the order drawn, taps each and records where it lands, then compares the three sizes
  (lines, words, order, places). It also checks the lit row on 12 screens (by aria-current and by
  the highlight colour), the 44 px heights, Stats, and that Settings and Privacy open at their parts.
- `check-shell.py`: the side menu now has the AI coach line, so its line and order checks expect it.

## Screenshots
Phone 390x844, tablet 820x1180, computer 1440x900, on Social with the menu open.

| | Phone | Tablet | Computer |
|---|---|---|---|
| Before | ![](GYM-252-menu/before-phone.png) | ![](GYM-252-menu/before-tablet.png) | ![](GYM-252-menu/before-desktop.png) |
| After | ![](GYM-252-menu/after-phone.png) | ![](GYM-252-menu/after-tablet.png) | ![](GYM-252-menu/after-desktop.png) |

## How it was tested
- `tsc --noEmit`: clean. `eslint .`: 0 errors (the one warning, an unused eslint-disable in
  scripts/proof/shots.mjs, is on main already and is not part of this change).
- `check-menu.py` on the base build (origin/main, before the change): the three menus did not match.
  The computer side menu listed 11 lines with no AI coach line against the 12 of the phone and the
  tablet, the Settings line landed on `/profile` at all three sizes instead of its Settings part, and
  the phone and tablet Menu lit no line at all. Pictures: before-{phone,tablet,desktop}.png.
- `check-menu.py` on this branch: 195 checks, 0 failed, all three sizes in one run. The three menus
  came back identical: the same 12 lines, the same words, the same order and the same 12 places.
  Pictures: after-{phone,tablet,desktop}.png.
- `check-shell.py` on this branch, 1 rep each: phone 402 checks, tablet 396, desktop 323, with the
  same 6 failures at every size. None of them is from this change: they are the everyone-gets-Pro
  drift already on main (GYM-94, GYM-278). Four are the Free plan ad screen, which no longer shows
  because every account reads as Pro ("/ad landed on /", "screen 2 not shown", "screen 2 shows the
  frame", "no continue", "after sign in (Free) shows 3"), and the sixth is the menu order check,
  whose only mismatch is the first line reading "Pro, monthly" where the check still expects
  "Go Pro". The phone and the tablet fail that order check in exactly the same way, and their menus
  were already complete before this change, which is what shows the failure is the plan wording and
  not the menu. Branch gym-278-menu-pro-wording is the one fixing that wording; nothing here touches
  the plan line, so the two do not collide.
- Checked on Chrome (web export) at the three sizes. Not tried on a real iPhone, iPad or Android
  phone yet; that is GYM-252.3.

## Code diff in plain words
`menuLines` lost the `hideInSideMenu` flag, so every size draws the whole list, and the Settings line
carries `?part=settings`. A new `activeNavKey` works out the one lit control from the screen showing,
the part it is open at and whether the main buttons are in view, so there is one rule instead of a
set of highlightable keys that only the side menu used. The shell keeps the screen and the part that
are under the open Menu and hands them to the Menu, which is why the Menu can light its own line.
Profile scrolls to its Settings card for `?part=settings`, the same way it already did for
`?part=privacy` and `?part=suggestions`.

## Files touched
- `gymbro/src/shell/routes.ts`: one menu list for all sizes, `hideInSideMenu` removed, Settings path,
  new `partOf` and `activeNavKey`.
- `gymbro/src/shell/nav-buttons.tsx`: `MenuLines` takes the screen and the part and lights one line;
  the old `highlightable` set and `isLineActive` are gone.
- `gymbro/src/shell/shell.tsx`: reads the `part` from the address, keeps the screen and part under the
  Menu, passes them to the side menu and the Menu.
- `gymbro/src/shell/menu-overlay.tsx`: takes the screen and the part.
- `gymbro/src/profile/profile-screen.tsx`: a Settings part that `?part=settings` scrolls to.
- `gymbro/scripts/check-menu.py`: new check.
- `gymbro/scripts/check-shell.py`: the side menu is expected to have the AI coach line.
- `frontend-tickets.md`: the GYM-252 section (it had none).
- `design-source/wire-diagram/build/ticket-status-2026-12-12.json`,
  `design-source/wire-diagram/build/tickets-extra.json`, `design-source/wire-diagram/data.json`,
  `design-source/wire-diagram/index.html`: GYM-252 now points at this branch, and its ticket text
  comes from frontend-tickets.md instead of the extra file. build_data.py, build_html.py and
  verify.py all pass (38 screens, 1000 controls, 276 tickets, all checks passed).
- `docs/changes/GYM-252-menu/`: the pictures. This note.

## Not done, and what needs Ryan
Two questions for Ryan. Neither is decided here, and nothing was built on a guess.
1. **A Help or Safety line?** No ticket gives the menu a Help or a Safety line. The flow review's
   doctor note asks for one. None was added. Does Ryan want one, and where should it go in the order?
2. **Keep the AI coach and Friends lines on the computer side menu?** On the computer those two lines
   repeat the AI coach and Social main buttons sitting just above them. GYM-02 asks for the same lines
   at every size, so they are there. Ryan may instead want them dropped from all three menus.

Other things left:
- `check-shell.py` ran at all three sizes (1 rep each), not the 10 reps GYM-100 asks for. That is owed:
  `GYM_BASE=<served build> python3 scripts/check-shell.py <phone|tablet|desktop> 10`.
- `check-profile.py`, `check-joining.py` and `check-sync.py` were not re-run. Nothing in them asserts
  the old Settings path, so they are expected to pass, but they have not been run on this branch.
- Phone and tablet apps scroll to a part only on the web, as they already did for the privacy and
  suggestions parts. Opening Settings from the Menu on a real phone lands on Profile with the Settings
  card below the fold. Lifting that to the native apps is a separate, bigger job for all three parts.
- Exercises and Saved workouts both open Pick exercises (Saved workouts at the saved list). GYM-249 may
  give Saved workouts its own screen; the lit-row rule picks that up by itself once its path differs.
- GYM-252.3 (open the menu 10 times at each size, separate run) and GYM-252.4 (function review) are open.
