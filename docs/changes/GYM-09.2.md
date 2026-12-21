# GYM-09.2: Unit tests for the reps per set of every goal and style

**Ticket:** GYM-09 (Routine sequencer, next exercise) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-09-2-reps-per-set-tests` (pull request linked on issue #250)
**Date:** 2026-12-11

## What changed
Added 22 unit tests that prove every set style puts the right reps on each set, for every goal, and a small script that runs them. No app screen or app code changed.

## Why
GYM-09.2 asks for unit tests of the sequencer's numbers: every goal and style, pyramid and reverse pyramid, 5x5, drop sets and supersets ("Rep targets match the pyramid or reverse pyramid exactly"). The tests follow docs/decisions.md 2026-12-05 (GYM-180, GYM-183, GYM-195), which removed the four day-type styles (Push-pull-legs, Upper/lower, Full body, Bro split) and the weekly focus, so push-pull-legs alternation is no longer tested: the app never plans which muscle groups a day is for.

What the tests check, against Ryan's numbers (decisions.md 2026-12-05, GYM-180):

| Style | Reps per set |
|---|---|
| Straight sets (the starting style) | 10, 10, 10, 10 |
| Pyramid 10-8-6-4-2 | 10, 8, 6, 4, 2 |
| Reverse pyramid | 2, 4, 6, 8, 10 |
| 5x5 | 5, 5, 5, 5, 5 |
| Drop sets | 10, 10, 10 |
| Supersets | 10, 10, 10 |

- Exactly six styles, in the screen order; no day-type style and no weekly focus left anywhere in the style list.
- Every goal (Strength, Endurance, HIIT, One-rep max, Muscle size) with every style: a new exercise starts with the style's reps on each set at weight 0. The goal sets the rest only (2 to 5 minutes, 30 to 60 seconds, 15 to 30 seconds, 3 to 5 minutes, 60 to 90 seconds).
- Pyramid and reverse pyramid hand each set its own rep target; the even styles clear an old pyramid.
- "Use what I did last time" still wins over the style for an exercise done before (GYM-183).
- A half set after a pyramid takes the next target; saving another style replaces the standard.
- "Set today's exercises to my standard" with each style: the reps change, the weights never do, a new set copies the weight of the set before it, extra sets are removed from the end, and a half set row does not survive a whole-number style.
- The words under the style chips ("5 sets of 10, 8, 6, 4, 2") say the same numbers as the reps, and every style fits the standard's limits (1 to 10 sets, 1 to 100 reps).

## Screenshots
Backend and test only: no screen changed, so there are no pictures. Test output instead:

```
$ python3 scripts/check-reps-per-set.py 10
{"checks": 241, "unit_tests_passed": 220, "runs": 10, "failed": 0}
```

(22 tests, run 10 times each as CLAUDE.md asks: 220 passed, 0 failed.) A quick check that the tests can fail: changing Reverse pyramid to 2, 4, 6, 8, 12 in options.ts made 7 of the 22 tests fail; it was put back.

## Recording
None: nothing moves.

## How it was tested
- [x] `python3 scripts/check-reps-per-set.py 10`: 220 passed, 0 failed (above)
- [x] `npx tsc --noEmit`: no errors
- [x] `npx expo lint` on the two new test files: no problems
- [ ] Acceptance items ticked in GYM-09 (left for Steve and the validation run)

## Validation
Validated by a separate run: [docs/validation/GYM-09.2.md](../validation/GYM-09.2.md) · Result: not run yet

## Code diff in plain words
Two new test files and one runner script. The runner compiles the tests to JavaScript the way scripts/check-stats-server.py does, changes the app's `@/` imports into relative paths so node can load them, and runs them with `node --test`.

## Files touched
- `gymbro/src/workout-settings/options.test.ts`: new. The six styles, their reps per set, the goals and rests, every goal with every style on a new exercise's starting sets.
- `gymbro/src/pick/your-workout/numbers.test.ts`: new. "Set today's exercises to my standard" with each style, the summary line and the limits.
- `gymbro/scripts/check-reps-per-set.py`: new. Runs the two test files (`python3 scripts/check-reps-per-set.py 10`).
- `docs/changes/GYM-09.2.md`: this document.

## Not done / follow-ups
Found while writing the tests, not changed (each needs Steve or Ryan, not a small clear fix):
- The goal does not change the reps. GYM-09's ticket text says the goal sets the rep range (Strength about 3 to 6, Endurance 15 and up, Muscle size about 8 to 12), but decisions.md 2026-12-05 gives one set of numbers per style and the code uses the goal only for the rest. The tests follow decisions.md. If Ryan wants goal rep ranges, it needs a decision.
- Drop sets and Supersets only set 3 sets of 10. Marking the last set as the drop set and pairing exercises two by two (GYM-180) are not built anywhere in the app yet, so there is nothing to test.
- With a pyramid picked, adding a 6th standard set by hand gives that set the first set's reps (10 after the 2 on a pyramid, 2 after the 10 on a reverse pyramid). It is unclear what Ryan wants there.
- The "Use my standard" switch is saved but does not change any starting sets.
- A web export was not run: no app code changed (only test files and a script, which the app does not bundle), and the sandbox disk was nearly full.

## How to undo
Revert the pull request. Nothing else depends on these files.
