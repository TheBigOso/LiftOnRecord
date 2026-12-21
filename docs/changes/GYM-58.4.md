# GYM-58.4: "Why it works" shows each exercise's summary and its numbered sources

**Ticket:** GYM-58 (Cited references for the four demo exercises), also GYM-39.6 (GYM-39, research links for every exercise) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-58-4-why-it-works`, see the pull request
**Date:** 2026-12-11

## What changed
The "Why it works" card on the Exercise page now shows, for the exercise on screen: its name, a short plain-words summary, a "How close the research is" line, a "Not yet reviewed by a physical therapist." note, and its sources numbered 1, 2, 3 in two lists, **Studies and journals** then **Articles and websites**. Each source shows its title, who wrote or published it, the year (where known), the journal or website, and the site it opens; tapping it opens the source. The card changes when you switch exercise. Exercises with no checked research yet say "No good research found yet." instead of padding the list.

It covers 14 exercises: the four demo exercises (close-grip dumbbell press, dumbbell floor fly, dumbbell gorilla row, dumbbell Pendlay row) and the ten batch 1 exercises that have a `docs/exercises/<id>/research.md`.

## Why
- GYM-58 acceptance: each demo exercise shows its summary, the how-close line and at least one study and one website; every link opens the source; summaries are marked "not yet reviewed"; the section changes with the exercise.
- GYM-39 acceptance: the Exercise page shows the two lists at phone, tablet and desktop sizes, and tapping a source opens it.
- Ryan, 2026-12-01 (docs/decisions.md): each demo exercise gets its own different studies and articles.
- Position: the card stays right under sets and reps on a phone (GYM-60, newer than GYM-39.6's "below the videos").

## Where the sources come from (nothing invented)
- Demo exercises: GYM-58 in `frontend-tickets.md` (issue #456 plus its 2026-12-01 update) and the mockup (`design-source/mockup/gen/screens.py`, `WHY`). The summaries and how-close lines are the mockup's words, unchanged. No source is shared between two demo exercises.
- Batch 1 exercises: picked from the checked lists in each `docs/exercises/<id>/research.md` (4 studies and 2 or 3 websites each). Left out: duplicate records of the same paper, and entries the research notes say were not read or not confirmed. The summary and how-close line for each were written from what that file says, including its own "no study tested this exact exercise" caveat.
- The unit test checks that every link is in the file its summary names, word for word, so a made-up source fails the test.
- No summary is reviewed yet (GYM-58.2), so every card shows "Not yet reviewed by a physical therapist."

## Screenshots
Close-grip dumbbell press (a demo exercise):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-58.4/before-why-close-grip-phone.png) | ![](media/GYM-58.4/before-why-close-grip-tablet.png) | ![](media/GYM-58.4/before-why-close-grip-desktop.png) |
| After | ![](media/GYM-58.4/after-why-close-grip-phone.png) | ![](media/GYM-58.4/after-why-close-grip-tablet.png) | ![](media/GYM-58.4/after-why-close-grip-desktop.png) |
| Diff | ![](media/GYM-58.4/changed-why-close-grip-phone.png) | ![](media/GYM-58.4/changed-why-close-grip-tablet.png) | ![](media/GYM-58.4/changed-why-close-grip-desktop.png) |
| After, the source lists | ![](media/GYM-58.4/after-why-close-grip-sources-phone.png) | ![](media/GYM-58.4/after-why-close-grip-sources-tablet.png) | ![](media/GYM-58.4/after-why-close-grip-sources-desktop.png) |

3/4 sit-up (a batch 1 exercise):

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-58.4/before-why-sit-up-phone.png) | ![](media/GYM-58.4/before-why-sit-up-tablet.png) | ![](media/GYM-58.4/before-why-sit-up-desktop.png) |
| After | ![](media/GYM-58.4/after-why-sit-up-phone.png) | ![](media/GYM-58.4/after-why-sit-up-tablet.png) | ![](media/GYM-58.4/after-why-sit-up-desktop.png) |
| Diff | ![](media/GYM-58.4/changed-why-sit-up-phone.png) | ![](media/GYM-58.4/changed-why-sit-up-tablet.png) | ![](media/GYM-58.4/changed-why-sit-up-desktop.png) |
| After, the source lists | ![](media/GYM-58.4/after-why-sit-up-sources-phone.png) | ![](media/GYM-58.4/after-why-sit-up-sources-tablet.png) | ![](media/GYM-58.4/after-why-sit-up-sources-desktop.png) |

The pictures are taken by the "App proof" check on GitHub (`media/GYM-58.4/shots.json`).

## Recording
[media/GYM-58.4/after-why-changes-phone.mp4](media/GYM-58.4/after-why-changes-phone.mp4): opens Dumbbell Floor Fly, shows its Why it works card, then opens Dumbbell Pendlay Row and shows the card change to that exercise's own summary and sources.

## How it was tested
- [x] `node --test src/workout/why-it-works.test.ts`: 7 tests, 7 pass (every link is in its source file; demo exercises match the mockup and share no source; each exercise has a study and a website, studies first; every row has the GYM-39.1 fields; nothing marked reviewed; every exercise is in the library).
- [x] `npx tsc --noEmit`: no errors. `npx eslint` on the touched files: no errors.
- [x] `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds.
- [ ] Checked on: iPhone · Android · iPad/Android tablet · Chrome · Edge (left to the validation run, GYM-58.5; this sandbox has no browser or phone).
- [ ] Acceptance items ticked in GYM-58 and GYM-39 (after Ryan's review).

## Validation
Not yet validated. The separate validation run is GYM-58.5: open every link on iPhone, Android and web and confirm each goes to the named source.

## Code diff in plain words
A new data file holds the summaries and the source rows with the GYM-39.1 fields (exercise, kind, title, authors or site, year, journal or website, link, note, checked date, status). A small module numbers each exercise's sources (studies first, then websites) and formats the "who, year · journal" line. A new section component draws the card, and the Exercise page passes it the exercise on screen.

## Files touched
- `gymbro/src/data/why-it-works.json`: new. 14 summaries and 73 source rows, stand-ins for the database rows (GYM-58.3).
- `gymbro/src/workout/why-it-works.ts`: new. Reads the rows, numbers the sources, formats the source line, the link's site and the checked date.
- `gymbro/src/workout/why-it-works-section.tsx`: new. The Why it works card.
- `gymbro/src/workout/why-it-works.test.ts`: new. Unit tests.
- `gymbro/src/workout/sections.tsx`: the old placeholder card is replaced by a re-export of the new one.
- `gymbro/src/workout/workout-screen.tsx`: one line, passes the exercise on screen to the card.
- `docs/changes/GYM-58.4.md`, `docs/changes/GYM-39.6.md`, `docs/changes/media/GYM-58.4/shots.json`.
- `.github/workflows/app-proof.yml`: the proof check now hosts the web build with Expo's own server (the build uses web output "server", so the old static server showed a folder list instead of the app). Same fix as the other builders' branches (for example GYM-84.2).

## Not done / follow-ups
- GYM-58.3: the rows still live in the app, not in the database. When the `exercise_sources` table exists, `why-it-works.ts` reads from it instead (the JSON already uses its fields).
- GYM-58.1 and GYM-58.2: the sources were read only as far as the research notes say, and no physical therapist or kinesiologist has reviewed the summaries yet, so every card says "Not yet reviewed by a physical therapist."
- GYM-39.3 and GYM-39.4: the other 2,857 exercises have no research yet and show "No good research found yet."
- GYM-58.5: open every link on iPhone, Android and web.

## How to undo
Revert the pull request. No database or migration change is involved.
