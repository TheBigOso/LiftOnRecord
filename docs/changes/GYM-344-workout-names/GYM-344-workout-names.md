# GYM-344: name a workout, and see it in Recent workouts

**Ticket:** GYM-344 · **Skill lane:** `skill:expo-app` · **Branch:** `claude/gym-344-workout-names`, built on `claude/gym-343-compact-workout-page`
**Date:** 2026-12-23

## What changed
- The page after Finish has one optional box, "Name this workout". The name is kept as it is typed, and Save as a workout uses the same one. It is already filled in when the workout was started from a named saved workout.
- Left blank, the workout is listed by its muscle groups and date.
- Recent workouts on Home lists whole workouts, not single exercises. A row opens that day, where the name shows too.
- Exercise rows left that list, so their stars left with them. Stars still work in Pick exercises and search.

## Why
Ryan, by voice on 2026-12-22, looking at Recent workouts: "we're gonna have to have a way to name our workouts." He then chose "Build it, name at the finish" on 2026-12-23.

## Screenshots (phone, 390 wide)
![](before-after-phone.jpg)

## How it was tested (phone, one run each)
All pass: finish, home, straight-to-workout, slim, save-on-device, stats, joining, the calendar and not-trained unit tests, home-layout, and sync. TypeScript and lint are clean.

The calendar browser check has 1 failure in 78: it still expects the Leaderboards block on Home, which has been hidden since GYM-314. Not caused by this change, and left as it is.

Checks that changed with the page: home now wants whole workouts in Recent workouts and no stars there. finish now also names a workout without saving it, clears a name, and reopens and finishes again.

## Code in plain words
The name lives on the finished workout itself. In a server build it is sent to the name column that workout_sessions already has, so no database change is needed. Past workouts are now read whole from the server: the old history kept only each exercise's latest day, so older workouts looked shorter than they were. The Home calendar and Workout history use the whole workouts too.

## Not done yet
- Not tried against the live server or on a real phone. The server part has unit tests with a stand-in database only.
- The Stats page opened from the menu, in a server build after a restart, still titles the last workout by muscle groups and date.
- Owed before the merge: tablet and desktop checks, the full 10 runs, proof at all three sizes with highlighted diffs and a recording, and the independent validation (GYM-344.1). The mockups still show the old list.

## How to undo it
Revert the GYM-344 commit.
