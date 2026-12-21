# GYM-15.4: Admin reply with the App team badge

**Ticket:** GYM-15 (Open comments on every exercise), issue #280 · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-15-4-app-team-reply`
**Date:** 2026-12-11

## What changed
Comments on the Exercise page now show an orange **App team** badge on replies from Ryan's admin account, and those replies sit just under the comment they answer, indented with an orange line. In the test build, the stand-in account (TheBigOso#7777) is the admin: each comment gets a **Reply as app team** button, the box fills with the commenter's name and number, a line says "Replying to ... They get a notice.", the button reads **Post as app team**, and after posting the app says the commenter gets a notice about the reply.

## Why
GYM-15: "You can reply to any comment with an "App team" badge, e.g. to thank the user and explain how the app was changed. The commenter gets a notification about your reply." Acceptance: "An admin reply shows the "App team" badge, and the commenter is notified" (the badge part; the notice itself is sent by the server, see Not done).

## Screenshots
Comments with an App team reply (sorted Most liked so it is in view):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-15.4/before-comments-app-team-phone.png) | ![](media/GYM-15.4/before-comments-app-team-tablet.png) | ![](media/GYM-15.4/before-comments-app-team-desktop.png) |
| After | ![](media/GYM-15.4/after-comments-app-team-phone.png) | ![](media/GYM-15.4/after-comments-app-team-tablet.png) | ![](media/GYM-15.4/after-comments-app-team-desktop.png) |
| Changed | ![](media/GYM-15.4/changed-comments-app-team-phone.png) | ![](media/GYM-15.4/changed-comments-app-team-tablet.png) | ![](media/GYM-15.4/changed-comments-app-team-desktop.png) |

The admin posting an App team reply to LiftLarry#1024:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-15.4/after-app-team-reply-phone.png) | ![](media/GYM-15.4/after-app-team-reply-tablet.png) | ![](media/GYM-15.4/after-app-team-reply-desktop.png) |

(The "before" build has no Reply as app team button, so its pictures for this flow stop part way.)

## Recording
[media/GYM-15.4/after-app-team-reply-phone.mp4](media/GYM-15.4/after-app-team-reply-phone.mp4): tap Reply as app team on a comment, type, Post as app team, the reply appears under the comment with the badge and the notice line shows. Also at tablet and desktop size.

## How it was tested
- [x] `npx tsc --noEmit`: no errors. `npx eslint` on every touched file: no problems.
- [x] New unit test `src/workout/comment-threads.test.ts` (6 tests: replies under their comment, Most liked order, a reply whose comment was deleted still shows, only the admin gets the button and not on App team replies or their own comments, the reply's fields, the notice line). Run 10 times with `python3 scripts/check-stats-server.py 10`: `{"checks": 351, "unit_tests_passed": 300, "runs": 10, "failed": 0}`.
- [x] Web test build: `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web` built; the Workout and Developer bundles contain the new button and switch.
- [x] `scripts/check-workout.py` gained a 13b block (badge on the stand-in App team reply, Reply as app team fills the box, Replying to line, posting shows the notice line, the new reply has a badge, no Reply as app team on an App team reply). It runs on GitHub in the App proof check (`checks.txt`); there is no browser in the build sandbox.
- [ ] Checked on iPhone, Android and tablets: left for the validation run (GYM-15.5).
- [ ] Acceptance items ticked in GYM-15: left for Ryan and the validation run.

## Validation
Not yet validated. A separate run writes `docs/validation/GYM-15.4.md`.

## Code diff in plain words
A comment can now say it is an App team reply and which comment it answers (`replyTo`, which becomes `parent_comment_id` on the server per GYM-136). The comment list is drawn as threads: top-level comments in the chosen order with their replies underneath. A small stand-in admin switch decides who sees Reply as app team; it is on in test builds only.

## Files touched
- `gymbro/src/workout/sections.tsx`: Comments section draws threads, the App team badge, Reply as app team, the Replying to line and Post as app team.
- `gymbro/src/workout/comment-threads.ts` (new): pure functions for threads, who may reply as the App team, the new reply and the notice line.
- `gymbro/src/workout/comment-threads.test.ts` (new): node unit tests for the above.
- `gymbro/src/workout/app-team.ts` (new): the stand-in admin mode. On in test builds (the stand-in account is Ryan's), off with `?admin=0`; never on in release or server builds.
- `gymbro/src/workout/stand-in.ts`: `appTeam` and `replyTo` on a comment, and one stand-in App team reply under IronAmy#3302's comment.
- `gymbro/src/developer/stand-in-switches.tsx`: a test-build switch "Admin: reply as the app team".
- `gymbro/scripts/check-stats-server.py`: runs the new unit test.
- `gymbro/scripts/check-workout.py`: App team checks (13b).
- `docs/changes/media/GYM-15.4/shots.json`: the proof pictures.

## Not done / follow-ups
- No real backend: who is the admin, saving the reply and sending the notice to the commenter belong to the server (GYM-15.1 tables and role, GYM-136 reply notice). In release and server builds nobody can reply as the App team until that exists.
- Admin removing any comment (GYM-15 acceptance) is not part of this sub-task.
- Phone and tablet checks and the GYM-15 acceptance boxes: GYM-15.5 validation.

## How to undo
Revert the pull request. No data or migrations are involved.
