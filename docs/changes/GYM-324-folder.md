# GYM-324 follow-up: the app folder and the last on-screen "gymbro"

**Ticket:** GYM-324 (issue 1050) · **Skill lane:** `skill:expo-app` · **Branch:** `claude/project-thread-9cjma7`
**Date:** 2026-12-21

## What changed
The app's folder is now `liftonrecord/` instead of `gymbro/`, and the lines in the app that still said gymbro say Lift On Record.

## Why
Ryan, 2026-12-21: "ok can we change the name from gymbro to liftonrecord", then "Yeah, go ahead and do that." to the plan.

## Files touched
- `gymbro/` moved to `liftonrecord/` with git, so each file keeps its history.
- GitHub workflows, check scripts, release and storage scripts, README, CLAUDE.md and tickets: the new path. The App proof workflow accepts either folder name for the "before" build.
- On-screen wording: contacts, Facebook and Google consent, Find friends, invites, shared workouts, the progress photo note, the microphone notice and the two-factor labels.
- `src/auth/rules.ts`: "liftonrecord" is a reserved profile name; "gymbro" stays reserved.
- After the independent validation (2026-12-25): the sample invite link is `https://liftonrecord.example/invite/...` and the sample two-factor key reads `LIFT ONRE CORD KEYS`. Both are stand-ins that people could read on screen. The root `.gitignore` now ignores `.env` and `.env*.local`, because the app's own rule moved with the folder and would no longer cover a file left in `gymbro/`.
- `supabase/config.toml`: project id, sign-in link and email sender. The file only; the live project was not touched.

- 2026-12-22, after pull requests 1057 and 1058: main merged in. The short CLAUDE.md from main is kept, with the new folder path in it, in `docs/guide/product.md` and in the wire diagram build script.

## Pictures: before, after, and what changed in orange
| | Phone | Tablet | Desktop |
|---|---|---|---|
| Contacts question | ![before](media/GYM-324-folder/before-consent-contacts-phone.png) ![after](media/GYM-324-folder/after-consent-contacts-phone.png) ![changed](media/GYM-324-folder/changed-consent-contacts-phone.png) | ![before](media/GYM-324-folder/before-consent-contacts-tablet.png) ![after](media/GYM-324-folder/after-consent-contacts-tablet.png) ![changed](media/GYM-324-folder/changed-consent-contacts-tablet.png) | ![before](media/GYM-324-folder/before-consent-contacts-desktop.png) ![after](media/GYM-324-folder/after-consent-contacts-desktop.png) ![changed](media/GYM-324-folder/changed-consent-contacts-desktop.png) |
| Facebook question | ![before](media/GYM-324-folder/before-consent-facebook-phone.png) ![after](media/GYM-324-folder/after-consent-facebook-phone.png) ![changed](media/GYM-324-folder/changed-consent-facebook-phone.png) | ![before](media/GYM-324-folder/before-consent-facebook-tablet.png) ![after](media/GYM-324-folder/after-consent-facebook-tablet.png) ![changed](media/GYM-324-folder/changed-consent-facebook-tablet.png) | ![before](media/GYM-324-folder/before-consent-facebook-desktop.png) ![after](media/GYM-324-folder/after-consent-facebook-desktop.png) ![changed](media/GYM-324-folder/changed-consent-facebook-desktop.png) |
| Contact not on the app | ![before](media/GYM-324-folder/before-contact-not-on-app-phone.png) ![after](media/GYM-324-folder/after-contact-not-on-app-phone.png) ![changed](media/GYM-324-folder/changed-contact-not-on-app-phone.png) | ![before](media/GYM-324-folder/before-contact-not-on-app-tablet.png) ![after](media/GYM-324-folder/after-contact-not-on-app-tablet.png) ![changed](media/GYM-324-folder/changed-contact-not-on-app-tablet.png) | ![before](media/GYM-324-folder/before-contact-not-on-app-desktop.png) ![after](media/GYM-324-folder/after-contact-not-on-app-desktop.png) ![changed](media/GYM-324-folder/changed-contact-not-on-app-desktop.png) |
| Invite link under My QR code | ![before](media/GYM-324-folder/before-invite-link-phone.png) ![after](media/GYM-324-folder/after-invite-link-phone.png) ![changed](media/GYM-324-folder/changed-invite-link-phone.png) | ![before](media/GYM-324-folder/before-invite-link-tablet.png) ![after](media/GYM-324-folder/after-invite-link-tablet.png) ![changed](media/GYM-324-folder/changed-invite-link-tablet.png) | ![before](media/GYM-324-folder/before-invite-link-desktop.png) ![after](media/GYM-324-folder/after-invite-link-desktop.png) ![changed](media/GYM-324-folder/changed-invite-link-desktop.png) |
| Two-factor sample key | ![before](media/GYM-324-folder/before-two-factor-key-phone.png) ![after](media/GYM-324-folder/after-two-factor-key-phone.png) ![changed](media/GYM-324-folder/changed-two-factor-key-phone.png) | ![before](media/GYM-324-folder/before-two-factor-key-tablet.png) ![after](media/GYM-324-folder/after-two-factor-key-tablet.png) ![changed](media/GYM-324-folder/changed-two-factor-key-tablet.png) | ![before](media/GYM-324-folder/before-two-factor-key-desktop.png) ![after](media/GYM-324-folder/after-two-factor-key-desktop.png) ![changed](media/GYM-324-folder/changed-two-factor-key-desktop.png) |

No recording: only words change, nothing moves differently.

## Left as gymbro on purpose
- Storage names on phones (`gymbro-save.db`, `gymbro.save.`, `gymbro.sync.`): renaming them would hide saved workouts.
- Server packages, the `gymbro_service` database login, `gymbro-dev`, and subscription product names.
- `gymbro.example` addresses inside `auth.test.ts`, which nobody sees.
- The EAS slug: the project has to be renamed in the Expo dashboard first.
- Older tickets (`frontend-tickets.md`, `docs/tickets/`) that mention the gymbro name. The contacts and Facebook wording in `docs/tickets/GYM-98/08a-consent.md` was updated to match the app.
- Old change notes, reviews, dated decisions, applied migrations, archives and the mockup sources.

## How it was tested
Before the merge, 2026-12-25, on GitHub at phone, tablet and desktop sizes ([main run](https://github.com/TheBigOso/LiftOnRecord/actions/runs/51810171196), 1,363 runs on this branch and 130 on main). Nothing failed that does not also fail on main.

| Check | Result |
|---|---|
| finish, home, workout, pick, pick-top, stats, stats-latest-bar, shell, your-workout, nav, coach, find-box, back, straight-to-workout, flow-sheets, joining, save-on-device, exercise-order, suggested-weight, watch-it-done, workout-settings, menu, a11y, leaderboard, plan, developer, sign-in (three builds), confirm-emails, confirmed-page | 10 of 10 at every size |
| profile, social-server, profile-server, auth-server, after the invite link and key fixes ([run](https://github.com/TheBigOso/LiftOnRecord/actions/runs/51813250737)) | 10 of 10 |
| top 250 exercises | 10 of 10 with 20 spread over the list; all 250 once at each size, 0 failures |
| The other unit tests: back-trail, home-layout, sync, today-plan, not-trained, workout-ideas, give-me-a-workout, calendar, stats-server, coach-dev-server, ppl-tags, youtube, body-picture, model-source, model-turn | 10 of 10 |
| social | 10 of 10 on phone and desktop. Tablet: 3 of 10 failed after the fixes, 0 of 10 before. Repeated [30 times on each version](https://github.com/TheBigOso/LiftOnRecord/actions/runs/51822249164): 2 of 30 fail here and 2 of 30 on main, at the same step (a friend's profile sheet still open) |
| slim | 10 of 10 on phone and desktop, 9 of 10 on tablet; main fails the same step in 9 of 12 repeats on a PC ("Set done" pressed right after typing) |
| top 50 exercises | the same failures as main every run (group tile pictures and turning the model) |
| saved-detail, saved-search, calendar in the browser, sign-in-switch, plan-server, reps-per-set | the same failures as main every run |
| model-storage, once per size | does not finish; stops at the same step on main |

Type check, lint and the web export pass. [Validation](../validation/GYM-324-folder.md): the first pass found three problems, all fixed; the second pass is a PASS. Steve's review, 2026-12-25: approved.

## Not done / follow-ups
- Not tried: iPhone, Android, the live server and an installed build.
- The checks above that fail on main need their own fix; nothing here was changed to make them pass.
- The server's own wording still says gymbro (the Pro ending notice, the AI coach's instructions and the ticket draft instructions).
- The database's reserved name list does not have "liftonrecord" yet; that needs a migration.
- Profile's own rename box accepts reserved names (admin, support, gymbro, liftonrecord). It did before this change too; sign-up refuses them.
- Settings files (`.env` and `.env.local`) in an old `gymbro/` folder have to be copied to `liftonrecord/` by hand, and the packages installed there.
- The sample invite link needs a real address before friends are turned on.
- Open pull requests that add files under `gymbro/` may need those files moved.

## How to undo
Revert the pull request. No live service or stored data was changed.
