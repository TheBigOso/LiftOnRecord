# GYM-16.2: Suggestion box Send saves the suggestion, shows it under My suggestions, one per kind per day

**Ticket:** GYM-16 (Suggestion box on every exercise) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-16-2-suggestion-send` (issue #269)
**Date:** 2026-12-11

## What changed
On the Exercise page, "Something wrong with this exercise?" now really keeps what you send. Pick what's wrong, write the details, optionally mark the moment of the animation, and press Send suggestion: the box says "Thanks, we'll review this. It shows in Profile under My suggestions.", a "See My suggestions" link appears, and Profile shows the new suggestion at the top of My suggestions with the status New, what's wrong, the marked moment and the day. Sending the same kind for the same exercise again on the same day is refused with a friendly message ("Thanks, you already sent a ... suggestion for this exercise today. The app team has it. You can send another one tomorrow, or pick a different kind.").

The app has no server yet, so the suggestion is kept in the profile stand-in store on this device for this session (like the rest of the stand-ins). Nobody is notified yet.

## Why
GYM-16 Build and Acceptance: "saves feedback with its category, details, exercise id and timestamp", "Submitting with no details is blocked", "The duplicate limit works" (one user can't submit the same category for the same exercise more than once a day), and the user sees it under "My suggestions".

## Screenshots
**Filled in: Wrong movement picked, details written, moment marked**

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-16.2/before-suggestion-filled-phone.png) | ![](media/GYM-16.2/before-suggestion-filled-tablet.png) | ![](media/GYM-16.2/before-suggestion-filled-desktop.png) |
| After | ![](media/GYM-16.2/after-suggestion-filled-phone.png) | ![](media/GYM-16.2/after-suggestion-filled-tablet.png) | ![](media/GYM-16.2/after-suggestion-filled-desktop.png) |
| Changed | ![](media/GYM-16.2/changed-suggestion-filled-phone.png) | ![](media/GYM-16.2/changed-suggestion-filled-tablet.png) | ![](media/GYM-16.2/changed-suggestion-filled-desktop.png) |

**After Send: the thanks message and See My suggestions**

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-16.2/before-suggestion-sent-phone.png) | ![](media/GYM-16.2/before-suggestion-sent-tablet.png) | ![](media/GYM-16.2/before-suggestion-sent-desktop.png) |
| After | ![](media/GYM-16.2/after-suggestion-sent-phone.png) | ![](media/GYM-16.2/after-suggestion-sent-tablet.png) | ![](media/GYM-16.2/after-suggestion-sent-desktop.png) |
| Changed | ![](media/GYM-16.2/changed-suggestion-sent-phone.png) | ![](media/GYM-16.2/changed-suggestion-sent-tablet.png) | ![](media/GYM-16.2/changed-suggestion-sent-desktop.png) |

**Same kind again the same day: the friendly message, nothing saved twice**

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-16.2/before-suggestion-repeat-phone.png) | ![](media/GYM-16.2/before-suggestion-repeat-tablet.png) | ![](media/GYM-16.2/before-suggestion-repeat-desktop.png) |
| After | ![](media/GYM-16.2/after-suggestion-repeat-phone.png) | ![](media/GYM-16.2/after-suggestion-repeat-tablet.png) | ![](media/GYM-16.2/after-suggestion-repeat-desktop.png) |
| Changed | ![](media/GYM-16.2/changed-suggestion-repeat-phone.png) | ![](media/GYM-16.2/changed-suggestion-repeat-tablet.png) | ![](media/GYM-16.2/changed-suggestion-repeat-desktop.png) |

**Profile, My suggestions: the new suggestion at the top, status New**

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-16.2/before-my-suggestions-phone.png) | ![](media/GYM-16.2/before-my-suggestions-tablet.png) | ![](media/GYM-16.2/before-my-suggestions-desktop.png) |
| After | ![](media/GYM-16.2/after-my-suggestions-phone.png) | ![](media/GYM-16.2/after-my-suggestions-tablet.png) | ![](media/GYM-16.2/after-my-suggestions-desktop.png) |
| Changed | ![](media/GYM-16.2/changed-my-suggestions-phone.png) | ![](media/GYM-16.2/changed-my-suggestions-tablet.png) | ![](media/GYM-16.2/changed-my-suggestions-desktop.png) |

## Recording
[media/GYM-16.2/after-my-suggestions-phone.mp4](media/GYM-16.2/after-my-suggestions-phone.mp4) (also tablet and desktop): fill in, Send, try the same kind again, then See My suggestions opens Profile at the new suggestion.

## How it was tested
- [x] Unit tests: `src/workout/suggestion-limit.test.ts`, 7 tests, all pass (`# tests 7, # pass 7, # fail 0`); also run by `python3 scripts/check-stats-server.py 1`: `{"checks": 37, "unit_tests_passed": 31, "runs": 1, "failed": 0}`. Covers: the first suggestion is allowed; the same kind, same exercise, same day is refused with the friendly message; a different kind, a different exercise or the next day is allowed; older suggestions without an exercise id or day never block; a kind and details are required; details are kept to 1,000 characters; each kind maps to the server category key.
- [x] `npx tsc --noEmit`: no errors. `npx eslint` on every touched file: no errors.
- [x] Web export with `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds.
- [ ] Checked on: iPhone · Android · iPad/Android tablet · Chrome · Edge (the App proof check takes the web pictures at all three sizes; phones are for the validation run)
- [ ] Acceptance items ticked in GYM-16 (after validation)

## Validation
Validated by a separate run: [docs/validation/GYM-16.2.md](../validation/GYM-16.2.md) · Result: not run yet

## Code diff in plain words
A small rules file decides whether a suggestion can be sent (a kind picked, details written, not the same kind for the same exercise today). Send runs those rules and, when they pass, adds the suggestion to the profile store, which My suggestions already reads. Profile can now open scrolled to My suggestions (`/profile?part=suggestions`), the same way it opens at Privacy.

## Files touched
- `gymbro/src/workout/suggestion-limit.ts` (new): the kinds with their server category keys, and the one per kind per exercise per day rule.
- `gymbro/src/workout/suggestion-limit.test.ts` (new): node unit tests for the rule.
- `gymbro/src/workout/suggestions.ts` (new): `saveSuggestion` adds the suggestion to the profile store (status New, exercise id, kind and category, day, marked moment).
- `gymbro/src/workout/sections.tsx`: SuggestionBox takes the exercise id and name, Send calls `saveSuggestion`, shows its message, and shows "See My suggestions" after a send.
- `gymbro/src/workout/workout-screen.tsx`: passes the exercise id and name to the suggestion box (one line).
- `gymbro/src/profile/store.ts`: the Suggestion type gets the optional exercise id, kind, category, day and moment.
- `gymbro/src/profile/settings-card.tsx`: My suggestions shows what's wrong, the moment and the day under the exercise name for suggestions sent from the box.
- `gymbro/src/profile/profile-screen.tsx`: `?part=suggestions` opens Profile scrolled to My suggestions (web).
- `gymbro/scripts/check-stats-server.py`: runs the new unit test with the others.
- `docs/changes/media/GYM-16.2/shots.json`: the proof pictures and recording.

## Not done / follow-ups
- No server: the suggestion is not sent anywhere, nobody is notified, and it is gone after a reload. The server table and its own once-a-day limit are GYM-16.1; notifications are GYM-16.4. When the server switch is on, Send should also call `sendSuggestion` in `src/sync/domain.ts` (already written, it queues the row in the sync outbox); that wiring is left for GYM-16.1 so no server code is pulled into the stand-in build.
- The rest of My suggestions (replies and status changes from the admin) is GYM-16.3.
- On phones, "See My suggestions" opens Profile at the top (the scroll to the card works on the web, like Privacy).

## How to undo
Revert this pull request. No data or migration is involved.
