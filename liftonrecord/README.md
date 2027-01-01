# Lift On Record: the app

The workout logging app behind liftonrecord.com. Pick muscle groups and exercises, log sets, reps and weight beside a 3D demo of each exercise, finish, and see your history and stats. One React Native codebase (Expo 58, Expo Router, TypeScript) for Android, iPhone and the web.

## Run it

```bash
npm ci
npx expo start --web     # or: npx expo start, then pick a device
```

No keys or accounts are needed. The server is off, so workouts are saved on the device and the app opens signed in.

## Build switches

Set these before `npx expo start` or `npx expo export`. All are off in a normal build.

| Switch | What it does |
| --- | --- |
| `EXPO_PUBLIC_TEST_BUILD=1` | The build the check scripts use: sample workouts, a test box on Sign in, and address switches such as `?saved=0`. Never give this one to people. |
| `EXPO_PUBLIC_USE_SERVER=1` | Turns on the Supabase server and real accounts. Not in use yet. |
| `EXPO_PUBLIC_USE_SERVER_AUTH=1` | Turns on real sign-in alone. |

Use `--clear` when you change a switch, or the last build's value can stay in the cache.

## Where things are

| Path | What it is |
| --- | --- |
| `src/app/` | The screens' addresses, one thin file each |
| `src/pick/`, `src/workout/`, `src/stats/`, `src/history/`, `src/home/`, `src/profile/` | The features behind them |
| `src/slim/slim-loop.ts` | The one switch that hides parts of the app (Social, Leaderboard, AI coach and more) |
| `src/save/` | Saving on the device |
| `src/sync/`, `src/server/` | The server side of the app, off for now |
| `scripts/check-*.py` | Checks that use the app in a real browser; each file says how to run it |

## Before you hand over a change

```bash
npx tsc --noEmit
npx expo lint
```

Then run the check scripts for the screens you touched. `.github/workflows/core-loop.yml` runs one whole workout on GitHub.

Read [`../CLAUDE.md`](../CLAUDE.md) for the project's rules and [`../docs/decisions-summary.md`](../docs/decisions-summary.md) for what has been decided.
