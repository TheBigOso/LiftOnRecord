/**
 * The sign-in switch: sign-in alone, without the other fifteen areas (GYM-97, GYM-256, Ryan 2026-12-19).
 *
 * Ryan: "I want us to focus on logging in then going to home pressing start workout and select the muscle group
 * and then workouts."
 *
 * EXPO_PUBLIC_USE_SERVER (src/server/switch.ts) wakes all sixteen server areas at once: app, auth, coach,
 * developer, exercises, leaderboard, pick and saved, plan, profile, server, social, state, stats, sync, workout
 * and workout settings. Most of them are not ready, so turning it on to get a real sign-in turns on fifteen other
 * things with it. This file is the narrower way in, in the shape GYM-289 gave the paid screens
 * (src/plan/everyone-pro.ts) and GYM-314 gave the slim app (src/slim/slim-loop.ts): one switch, one line, and
 * nothing deleted.
 *
 * NOTHING ABOUT EXPO_PUBLIC_USE_SERVER CHANGES. With it set to 1 the app behaves exactly as it did before this
 * file existed: isServerOn() is true, all sixteen areas are on, and sign-in is on with them. The only new thing
 * is that EXPO_PUBLIC_USE_SERVER_AUTH=1 turns sign-in on by itself:
 *
 * | EXPO_PUBLIC_USE_SERVER | EXPO_PUBLIC_USE_SERVER_AUTH | Sign in     | The other fifteen areas |
 * |---|---|---|---|
 * | empty | empty | stand-in (test box) | stand-in |
 * | empty | 1     | REAL, against Supabase | stand-in |
 * | 1     | empty | REAL | REAL |
 * | 1     | 1     | REAL | REAL |
 *
 * How the other fifteen stay asleep, two ways over:
 * 1. At build time. Every one of them loads its server adapter behind the literal
 *    `process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`, which the build folds to false
 *    while only the sign-in switch is set, so their adapters are not in the bundle at all.
 * 2. At run time. Every one of them also asks isServerOn() before it talks to Supabase, and isServerOn() reads
 *    EXPO_PUBLIC_USE_SERVER and nothing else. The sync engine (src/sync/index.ts) checks it first of all, so the
 *    local database and the outbox never start while only sign-in is on.
 *
 * Saving a workout on the device is GYM-315 and is not here. Nothing in this file stands in its way: it adds a
 * switch and takes none away, and the sync engine's own door (getSync) is untouched.
 *
 * This file keeps to one import, src/server/switch.ts, which itself imports nothing, so it can be read from
 * anywhere in the server layer without pulling the Supabase client in.
 */

import { isServerOn, serverConfig } from './switch';

/** For tests only: force the sign-in switch either way. undefined goes back to the build setting. */
let forced: boolean | undefined;
export function forceSignInSwitch(on: boolean | undefined) {
  forced = on;
}

/**
 * True when sign-in alone was asked for: EXPO_PUBLIC_USE_SERVER_AUTH=1, with the address and the key both set.
 * Like the whole-server switch, a half-filled .env leaves it off, so nothing can be sent half configured.
 *
 * Expo copies EXPO_PUBLIC_* values into the bundle at build time, so the name must be read as written here
 * (process.env.EXPO_PUBLIC_USE_SERVER_AUTH), never through a variable.
 */
export function signInOnlyAsked(): boolean {
  const asked = forced ?? process.env.EXPO_PUBLIC_USE_SERVER_AUTH === '1';
  return asked && serverConfig() !== null;
}

/**
 * True when the app may talk to Supabase for signing in: either the whole server switch is on, or sign-in alone
 * is. This is the only question the auth code asks; everything else in the app keeps asking isServerOn().
 */
export function signInServerOn(): boolean {
  return isServerOn() || signInOnlyAsked();
}

/**
 * True while sign-in is real but the other fifteen areas are still on their stand-ins. Screens use it to say so,
 * and the checks use it to prove the narrow switch is narrow.
 */
export function signInOnly(): boolean {
  return signInOnlyAsked() && !isServerOn();
}
