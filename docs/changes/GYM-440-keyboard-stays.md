# GYM-440: The number keyboard stays up when adding a set

**Ticket:** GYM-440 (issue #1190)

## What changed
On the Workout page, with the number keyboard up, it stays up after Set done (the cursor goes to the next set's weight), Add a set, and plus beside Number of sets (the cursor stays where it was). With every set done, Add a set opens the new one ready for its weight. After the last set, Set done still closes the keyboard. Minus beside Number of sets, and plus and minus for weight and reps, still close it.

## Why
Ryan, 2026-12-30 (chat): "When I add another set and have the number keyboard up it should not minimize".

## How it was tested
- Android emulator (Pixel 7, Android 14), one run: 10 of 10 checks. Android was never asked to close the keyboard until the last set was done. The same walk on build 1.5's code fails: Set done closes and reopens the keyboard, and Add a set closes it.
- `scripts/check-set-rows.py` (33 checks) and `check-core-loop.py` pass at phone size, one run each. Type check and lint pass.

![Before and after](media/GYM-440/before-after.jpg)

## Files touched
- `liftonrecord/src/workout/sets-card.tsx`, `liftonrecord/src/workout/typing.ts` (new)
- `liftonrecord/scripts/check-set-rows.py`: checks it

## Not done / follow-ups
- Ryan's own Pixel, iPhone, tablet and desktop, the full 10 runs, and the separate validation.
