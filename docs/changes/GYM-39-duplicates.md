# GYM-39: two doubled exercises hidden, one renamed

**Tickets:** [issue 989](https://github.com/TheBigOso/LiftOnRecord/issues/989), [issue 993](https://github.com/TheBigOso/LiftOnRecord/issues/993) · **Skill lane:** `skill:gym-domain` · **Branch:** `claude/gym-989-993-duplicates`, on top of `claude/gym-399-spelling` (PR 1139)
**Date:** 2026-12-27

## What changed
| In the library | Now |
|---|---|
| Dumbbell One Arm Lunge | Stays. Its equipment said "Dumbbell (pair)"; the animation holds one, so it now says "Dumbbell" |
| Dumbbell Contralateral Forward Lunge | Hidden from the lists: it is the same exercise |
| Side Lying External Rotation | Stays |
| Bodyweight Side Lying Shoulder External Rotation | Hidden from the lists: it is the same exercise |
| Frog Crunch (feet stay down) | Stays |
| Frog Crunch, the second one (legs go out and in) | Now called Frog Tuck Crunch |

The list counts 2,868 instead of 2,870. Ids are unchanged and nothing is deleted. Searching a hidden name finds the one that stays.

## Why
Each doubled pair has the same poses and the same timing, so people saw one exercise twice. The two Frog Crunches move differently but had one name. Ryan, 2026-12-27, answering the card (voice): "Okay. Whatever your recommendation is." The equipment correction was not on the card.

## Screenshots
| Before | After |
|---|---|
| ![](media/GYM-39-duplicates/before-frog-crunch-phone.png) | ![](media/GYM-39-duplicates/after-frog-crunch-phone.png) |
| ![](media/GYM-39-duplicates/before-lunge-phone.png) | ![](media/GYM-39-duplicates/after-lunge-phone.png) |
| ![](media/GYM-39-duplicates/before-side-lying-phone.png) | ![](media/GYM-39-duplicates/after-side-lying-phone.png) |

Tablet and desktop, after:

![](media/GYM-39-duplicates/after-frog-crunch-tablet.png)
![](media/GYM-39-duplicates/after-frog-crunch-desktop.png)
![](media/GYM-39-duplicates/saved-workout-tablet.png)
![](media/GYM-39-duplicates/saved-workout-desktop.png)

A workout saved before the change, opened after it:

![](media/GYM-39-duplicates/saved-workout-phone.png)

## Recording
None. Nothing that moves changed.

## How it was tested
- `npm run validate`, the type check, lint on the changed folders and the spelling test pass. Of the other unit tests in `src/exercises`, `src/pick`, `src/home` and `src/search-all`, five files can't load their imports in this setup; they fail the same way without this change.
- Web test build, phone size, one run: the hidden copies are gone from search, their names find the exercise that stays, and both Frog exercises show with their own names.
- A workout holding both copies and the second Frog Crunch was started, finished and saved on the build before this change. On the new build the unfinished one carries on, and the finished and saved ones open, with no errors.
- `check-saved-search.py` at phone size: 120 of 124 pass. The other 4 are about the AI coach row, which is hidden in the app; the same 4 fail without this change.
- Before the merge, at phone, tablet and desktop size: our own check of search and of workouts made on the old build ran 10 times a size (900 checks, 0 failed), and `check-saved-search.py` ran 10 times a size with only the 4 AI coach failures.
- Independent check: PASS, `docs/validation/GYM-39-duplicates.md`. After it, two nicknames of the hidden lunge were added to Dumbbell One Arm Lunge so search finds them again, and the spelling test was made stricter: it names the hidden copies and compares the motion of each pair with different names. The checks above ran after that.
- Not tested: a real phone.

## Code diff in plain words
Two more lines in the list of hidden copies (`liftonrecord/src/exercises/spelling.ts`), the hidden names as other names of the exercises that stay, and one new name. A workout a friend shared under a hidden name finds the one that stays. The spelling test used to ask that a copy has the same name as the exercise shown; it now also accepts one of that exercise's other names, and checks that the two Frog names differ.

## Files touched
- `build/` author scripts and `build/meta/`, `src/exercises/` for the three exercises, `player.html`
- `liftonrecord/src/data/exercise-index.json`, `src/exercises/spelling.ts` and its test, `src/pick/library.ts`
- `liftonrecord/scripts/check-saved-search.py`: the count is 2,868
- `supabase/scripts/catalog/seed.sql`
- `CLAUDE.md`, `docs/decisions.md`, `docs/decisions-summary.md`

## Not done / follow-ups
- A past workout keeps the hidden copy's name, and its numbers don't count toward the exercise that stays.
- A star on a hidden copy no longer shows in the pick lists; the exercise that stays has to be starred again.
- The live catalog changes only when the seed is run against the server. The hidden copies are still in it.

## How to undo
Revert the pull request.
