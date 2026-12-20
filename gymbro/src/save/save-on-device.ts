/**
 * Saving the loop on the device, with no account, no network and no server (GYM-315, issue 1036, Ryan 2026-12-20).
 *
 * Ryan, 2026-12-19: "select the exercise set the reps and weights and then going exercise to exercise till the
 * workout is done then pressing finish and it showing up in my calendar history."
 * Ryan, 2026-12-20, on the phone against the cloud: "I thought it was on the cloud and the phone."
 *
 * The phone comes first. Until GYM-256 part B brings the account sync, everything the loop holds lives in three
 * stores in memory (src/state/today-workout.ts, the loop fields of src/state/session.ts and
 * src/pick/saved/saved-store.ts), so closing the app loses the finished workout, the per-set weights, the planned
 * days and "Last done". This switch turns on a copy of those three on the device itself.
 *
 * NOTHING IS DELETED AND NOTHING ELSE CHANGES, in the shape GYM-289 gave the paid screens
 * (src/plan/everyone-pro.ts), GYM-314 gave the slim app (src/slim/slim-loop.ts) and GYM-97 gave sign-in
 * (src/server/sign-in-switch.ts): one switch, one line, no screen touched. With SAVE_ON_DEVICE false the app is
 * exactly what it was before this file existed.
 *
 * | EXPO_PUBLIC_USE_SERVER | SAVE_ON_DEVICE | The loop's data |
 * |---|---|---|
 * | empty | false | in memory only, lost when the app closes (what the app did before GYM-315) |
 * | empty | true  | kept on the device, no account and no network needed (today) |
 * | 1     | true or false | the server areas own it, exactly as before; the device copy is left alone, never deleted |
 *
 * THE WIDE SERVER SWITCH WINS. With EXPO_PUBLIC_USE_SERVER=1 every one of the sixteen server areas reads and
 * writes through its own adapter and the sync engine, and this file does nothing at all, so there is no second
 * writer and a stale device copy can never land on top of the account's own rows. The device copy is still kept
 * where it is: see "What happens to work saved on the device when someone signs in later" in the change note.
 *
 * This file keeps no imports on purpose, like everyone-pro.ts and slim-loop.ts, so a unit test runner can load it
 * without React Native. The env names are read as written (process.env.EXPO_PUBLIC_NAME), never through a
 * variable, because that is the only form Expo copies into the bundle and the build folds.
 */

/** The whole switch. False gives back the app exactly as it was: nothing is read and nothing is written. */
export const SAVE_ON_DEVICE = true;

/**
 * True in a build made for the check scripts (`EXPO_PUBLIC_TEST_BUILD=1`), which is NOT the same as Ryan's own
 * development run (`__DEV__` with no such name set). The sixty browser checks were all written against an app
 * that starts fresh on every page load, and several of them set the starting state in the address
 * (?picked=, ?workout=1, ?history=0, ?saved=0). A copy read back from the device would fight with both.
 */
const builtForChecks = process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** Test and development builds only: the address switches below never reach a release build. */
const testBuild = (typeof __DEV__ !== 'undefined' && __DEV__) || builtForChecks;

/**
 * `?save=on` and `?save=off` in a test build, read once at start, the way slim-loop.ts reads `?slim=off`.
 * Web only: there is no address to read on a phone, so a phone build always goes by the switch.
 */
const asked: 'on' | 'off' | '' = (() => {
  if (!testBuild) return '';
  if (typeof window === 'undefined' || typeof window.location === 'undefined') return '';
  const value = new URLSearchParams(window.location.search).get('save');
  return value === 'on' || value === 'off' ? value : '';
})();

/**
 * True while the loop is kept on the device: the switch is on, the wide server switch is off, and no test asked
 * otherwise. A build made for the check scripts is off unless the address says `?save=on`, so every check written
 * before GYM-315 still starts on a fresh app and none of them had to be changed or weakened. Ryan's own
 * development run is on, because that is the app he is using today.
 */
export function saveOnDeviceOn(): boolean {
  if (process.env.EXPO_PUBLIC_USE_SERVER === '1') return false;
  if (asked === 'on') return SAVE_ON_DEVICE;
  if (asked === 'off' || builtForChecks) return false;
  return SAVE_ON_DEVICE;
}
