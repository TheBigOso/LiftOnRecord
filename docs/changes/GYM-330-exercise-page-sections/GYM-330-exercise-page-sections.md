# GYM-330 to GYM-334: a shorter Exercise page

**Tickets (backlog, to bring each part back):** GYM-330 (issue 1061), GYM-331 (1062), GYM-332 (1063), GYM-333 (1064), GYM-334 (1065) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-330-exercise-page-sections`, built on GYM-328
**Date:** 2026-12-21

## What changed
Five parts are off the Exercise page: the jump buttons; Easier, harder, similar; Watch it done; Something wrong with this exercise?; and Comments. The page now ends with Your stats.

## Why
Ryan, 2026-12-21, with a screenshot of each: "ok remove these items for now. make each of them as a ticket and put them in the backlog for later review or use"

## Screenshots (phone, 390 wide, before on the left)
The "before" picture is a test build with `?slim=off`, so it also shows the hidden Ask the coach link.
![](before-after-phone.jpg)

## How it was tested (phone, one run each)
| Check | Result |
|---|---|
| slim (794 checks; new steps for the five parts) | pass |
| workout (227 checks, with `?slim=off`) | pass |
| exercise-order (20 checks) | pass |
| watch-it-done (32 checks, YouTube stand-in, with `?slim=off`) | pass |
| back-trail unit tests | pass |
| TypeScript, lint on the changed files | clean |

`check-exercise-order.py` used to require the jump buttons; it now checks that they stay off.

## Not done yet
- Owed before the merge: tablet and desktop checks, the full 10 runs, proof at all three sizes with highlighted diffs, and the independent validation.
- My suggestions and the "Replies to my comments" switch are still in Profile.
- The mockups and the wire diagram still show the old page.

## How to undo it
Each part is one line in `hiddenAreas` in `liftonrecord/src/slim/slim-loop.ts`: set it to false.
