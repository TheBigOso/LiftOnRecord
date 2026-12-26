/// <reference types="node" />
/**
 * Node unit test for shell/back-trail.ts (GYM-248): Back goes where you came from, everywhere, and names it.
 * Run with scripts/check-back-trail.py (compiles to plain JavaScript and runs `node --test`, 10 times by default).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { backTargetFor, workoutBack, exercisesBackToMuscleGroup, longest, muscleGroupBack, nextTrail, phoneBack, pickStepNames, trailChange } from './back-trail';
import { activeNavKey, allMainButtons, allMenuLines, mainButtons, menuLines, screens, type ScreenInfo } from './routes';
import { pickFirstPage } from '@/pick/first-page-switch';
import { areaHidden, hiddenAreaForPath, hiddenScreenAreas, mainPlaceHidden, menuLineHidden } from '@/slim/slim-loop';

const s = screens as Record<string, ScreenInfo>;
const P = {
  home: s.home.path,
  pick: s.pickExercises.path,
  workout: s.workout.path,
  stats: s.stats.path,
  leaderboard: s.leaderboard.path,
  profile: s.profile.path,
  social: s.social.path,
  muscle: s.muscleGroup.path,
};
const state = (trail: string[], pickStep: 'groups' | 'exercises' | 'workout' = 'groups', pickStepLeft: 'groups' | 'exercises' | 'workout' = 'groups') => ({
  trail,
  pickStep,
  pickStepLeft,
  lastScreen: trail[trail.length - 1] ?? '',
});

/** Shows each screen in turn, the way the shell does, and returns the trail. */
function walk(steps: [string, ('forward' | 'back')?][], start: string[] = []): string[] {
  let trail = start;
  for (const [path, move] of steps) trail = nextTrail(trail, path, move);
  return trail;
}

test('going forward moves a screen to the end, so Back names the screen really came from', () => {
  const trail = walk([[P.leaderboard, 'forward'], [P.profile, 'forward'], [P.stats, 'forward'], [P.profile, 'forward']]);
  assert.deepEqual(trail, [P.leaderboard, P.stats, P.profile]);
  assert.deepEqual(backTargetFor(s.profile, trail, 'groups'), { label: 'Stats', path: P.stats });
});

test('going back cuts the trail, so Back never loops between two screens', () => {
  let trail = [P.leaderboard, P.stats, P.profile];
  trail = nextTrail(trail, P.stats, 'back');
  assert.deepEqual(trail, [P.leaderboard, P.stats]);
  assert.deepEqual(backTargetFor(s.stats, trail, 'groups'), { label: 'Leaderboard', path: P.leaderboard });
  trail = nextTrail(trail, P.leaderboard, 'back');
  assert.deepEqual(trail, [P.leaderboard]);
  assert.equal(backTargetFor(s.leaderboard, trail, 'groups'), undefined, 'a main place has no back button');
});

test('the browser or phone back (not told) to a screen on the trail is a step back; a new screen is forward', () => {
  assert.deepEqual(nextTrail([P.home, P.stats, P.profile], P.stats), [P.home, P.stats]);
  assert.deepEqual(nextTrail([P.home, P.stats], P.profile), [P.home, P.stats, P.profile]);
  const same = [P.home, P.stats];
  assert.equal(nextTrail(same, P.stats, 'forward'), same, 'showing the last screen again changes nothing');
});

test('each screen is on the trail once, and the trail keeps at most the longest number of screens', () => {
  let trail: string[] = [];
  for (let i = 0; i < longest + 5; i++) trail = nextTrail(trail, `/screen-${i}`, 'forward');
  assert.equal(trail.length, longest);
  assert.equal(trail[trail.length - 1], `/screen-${longest + 4}`);
  trail = nextTrail(trail, trail[0], 'forward');
  assert.equal(new Set(trail).size, trail.length);
});

test('Back from How to do it names the step Pick exercises was left on: "Exercises", and after Start workout "Your workout"', () => {
  const trail = [P.home, P.pick, P.workout];
  assert.deepEqual(backTargetFor(s.workout, trail, 'exercises'), { label: 'Exercises', path: P.pick });
  assert.deepEqual(backTargetFor(s.workout, trail, 'workout'), { label: 'Your workout', path: P.pick });
  assert.deepEqual(backTargetFor(s.workout, trail, 'groups'), { label: 'Muscle groups', path: P.pick });
  assert.equal(pickStepNames.exercises, 'Exercises', 'GYM-83 keeps the word Exercises');
});

test('on the Workout page the way back to the exercise list says Add more exercises (GYM-350)', () => {
  const list = { label: 'Exercises', path: P.pick };
  const add = { label: 'Add more exercises', path: P.pick, action: true };
  assert.deepEqual(workoutBack(list, { pickedExercises: ['a'], openedExercise: '' }), add);
  assert.deepEqual(workoutBack(list, { pickedExercises: ['a'], openedExercise: 'a' }), add);
  assert.deepEqual(workoutBack(list, { pickedExercises: ['a'], openedExercise: 'b' }), list, 'only looking at an exercise');
  assert.deepEqual(workoutBack(list, { pickedExercises: [], openedExercise: '' }), list, 'nothing picked yet');
  const home = { label: 'Home', path: P.home };
  assert.deepEqual(workoutBack(home, { pickedExercises: ['a'], openedExercise: '' }), add, 'a workout opened from Home');
  assert.deepEqual(workoutBack(home, { pickedExercises: ['a'], openedExercise: 'b' }), home);
});

test('going back into Pick exercises lands on the step it was left on; going forward opens step 1', () => {
  const left = state([P.home, P.pick, P.workout], 'groups', 'exercises');
  const back = trailChange(left, s.pickExercises, s.workout, 'back');
  assert.equal(back.pickStep, 'exercises');
  assert.deepEqual(back.trail, [P.home, P.pick]);
  const browser = trailChange(left, s.pickExercises, s.workout, undefined);
  assert.equal(browser.pickStep, 'exercises', 'the browser or phone back does the same as the back button');
  const forward = trailChange(left, s.pickExercises, s.workout, 'forward');
  assert.equal(forward.pickStep, undefined, 'the main button or a Menu line still opens Muscle groups');
  assert.deepEqual(forward.trail, [P.home, P.workout, P.pick]);
});

test('closing the Menu or Search all over Pick exercises lands on the same step', () => {
  const overMenu = trailChange(state([P.home, P.pick], 'groups', 'workout'), s.pickExercises, s.menu, undefined);
  assert.equal(overMenu.pickStep, 'workout');
  assert.equal(overMenu.trail, undefined, 'the trail is unchanged');
  const overSearch = trailChange(state([P.home, P.pick], 'groups', 'exercises'), s.pickExercises, s.searchExercises, 'back');
  assert.equal(overSearch.pickStep, 'exercises');
  const same = trailChange(state([P.home, P.pick], 'exercises', 'exercises'), s.pickExercises, s.menu, undefined);
  assert.equal(same.pickStep, undefined, 'nothing to change when it is already on that step');
});

test('a fresh load or a link with no history shows the screen’s own parent, named', () => {
  assert.deepEqual(backTargetFor(s.workout, [], 'groups'), { label: 'Exercises', path: P.pick });
  assert.deepEqual(backTargetFor(s.stats, [], 'groups'), { label: 'Home', path: P.home });
  assert.deepEqual(backTargetFor(s.profile, [], 'groups'), { label: 'Home', path: P.home });
  assert.deepEqual(backTargetFor(s.developer, [], 'groups'), { label: 'Home', path: P.home });
  assert.deepEqual(backTargetFor(s.goPro, [], 'groups'), { label: 'Home', path: P.home });
  assert.deepEqual(backTargetFor(s.progressPhotos, [], 'groups'), { label: 'Profile', path: P.profile });
  assert.deepEqual(backTargetFor(s.workoutSettings, [], 'groups'), { label: 'Profile', path: P.profile });
  // Opened straight from its address, the screen is the only one on the trail.
  assert.deepEqual(backTargetFor(s.stats, [P.stats], 'groups'), { label: 'Home', path: P.home });
});

test('main places have no back button', () => {
  for (const key of ['home', 'muscleGroup', 'pickExercises', 'leaderboard', 'social', 'coach']) {
    assert.equal(backTargetFor(s[key], [P.home, P.stats, s[key].path], 'groups'), undefined, key);
  }
});

test('Go Pro always goes back Home, whichever way the person came in (GYM-113)', () => {
  assert.deepEqual(backTargetFor(s.goPro, [P.leaderboard, s.goPro.path], 'groups'), { label: 'Home', path: P.home });
  assert.deepEqual(backTargetFor(s.goPro, [P.profile], 'groups'), { label: 'Home', path: P.home });
});

test('sheets go back to where they were opened: consent to Profile or Social, Weight class to the Leaderboard', () => {
  assert.deepEqual(backTargetFor(s.consent, [P.home, P.profile], 'groups'), { label: 'Profile', path: P.profile });
  assert.deepEqual(backTargetFor(s.consent, [P.home, P.social], 'groups'), { label: 'Social', path: P.social });
  assert.deepEqual(backTargetFor(s.consent, [], 'groups'), { label: 'Social', path: P.social }, 'Social on a fresh load');
  assert.deepEqual(backTargetFor(s.weightClass, [P.leaderboard], 'groups'), { label: 'Leaderboard', path: P.leaderboard });
  assert.deepEqual(backTargetFor(s.searchExercises, [P.pick], 'exercises'), { label: 'Exercises', path: P.pick });
});

test('sheets and the Menu are never put on the trail; Sign in starts a new way through the app', () => {
  assert.equal(trailChange(state([P.home]), s.consent, s.home, 'forward').trail, undefined);
  assert.equal(trailChange(state([P.home]), s.menu, s.home, 'forward').trail, undefined);
  assert.deepEqual(trailChange(state([P.home, P.stats]), s.signIn, s.stats, 'forward').trail, []);
});

test('the Developer panel’s "came from" skips the Menu and the panel itself', () => {
  assert.equal(trailChange(state([P.social]), s.menu, s.social, 'forward').lastScreen, undefined);
  assert.equal(trailChange(state([P.social]), s.developer, s.menu, 'forward').lastScreen, undefined);
  assert.equal(trailChange(state([P.social]), s.stats, s.social, 'forward').lastScreen, P.stats);
});

test('every main button Ryan decided is still recorded, in his order (GYM-307)', () => {
  // GYM-314 switches two of them off; the list itself is kept whole so GYM-307 ships unchanged when they come back.
  assert.deepEqual(allMainButtons.map((button) => button.label), ['Home', 'Muscle group', 'Workout', 'Leaderboard', 'AI coach']);
  assert.deepEqual(allMainButtons.map((button) => button.path), [P.home, P.muscle, P.pick, P.leaderboard, s.coach.path]);
  assert.equal(allMainButtons.some((button) => button.label === 'Social'), false, 'Social is off the bar');
});

test('the slim app shows three main buttons: Home, Muscle group, Workout (GYM-314)', () => {
  assert.deepEqual(mainButtons.map((button) => button.label), ['Home', 'Muscle group', 'Workout']);
  assert.deepEqual(mainButtons.map((button) => button.path), [P.home, P.muscle, P.pick]);
  for (const place of ['leaderboard', 'coach', 'social']) {
    assert.equal(mainButtons.some((button) => button.place === place), false, `${place} is off the bar`);
    assert.equal(mainPlaceHidden(place), true, `${place} reads as hidden`);
  }
  assert.equal(mainPlaceHidden('home'), false);
  assert.equal(mainPlaceHidden('muscle'), false);
  assert.equal(mainPlaceHidden('workout'), false);
});

test('Social is still recorded as a Menu line beside Friends (GYM-307), and both are off while the slim app is on (GYM-314)', () => {
  const all = allMenuLines.map((line) => line.key);
  assert.equal(allMenuLines.find((line) => line.key === 'social')?.path, P.social);
  assert.equal(allMenuLines.find((line) => line.key === 'social')?.label, 'Social');
  assert.equal(all.indexOf('social') + 1, all.indexOf('friends'), 'Social sits just before Friends');
  const keys = menuLines.map((line) => line.key);
  for (const key of ['plan', 'coach', 'social', 'friends', 'privacy', 'developer']) {
    assert.equal(keys.includes(key), false, `the ${key} line is off the Menu`);
    assert.equal(menuLineHidden(key), true, `the ${key} line reads as hidden`);
  }
  assert.deepEqual(keys, ['exercises', 'profile', 'workout-settings', 'saved-workouts', 'stats', 'settings', 'sign-out']);
});

test('the one lit control still follows the screen showing (GYM-252, GYM-307)', () => {
  // Social has no main button, so its own line is lit; with the slim app on, the line is gone and nothing is lit.
  assert.deepEqual(activeNavKey(s.social, undefined, allMenuLines, true), { line: 'social' });
  assert.deepEqual(activeNavKey(s.social, undefined, allMenuLines, false), { line: 'social' });
  assert.deepEqual(activeNavKey(s.social, undefined, menuLines, true), {});
  assert.deepEqual(activeNavKey(s.muscleGroup, undefined, menuLines, true), { main: 'muscle' });
  assert.deepEqual(activeNavKey(s.muscleGroup, undefined, menuLines, false), {}, 'no menu line for the Muscle group page');
});

test('every screen of a hidden area opens Home, and no kept screen does (GYM-314)', () => {
  for (const [path, area] of Object.entries(hiddenScreenAreas)) {
    assert.equal(hiddenAreaForPath(path), area, `${path} is hidden`);
    assert.equal(hiddenAreaForPath(`${path}?after=workout`), area, `${path} is hidden with a query on it`);
    assert.equal(hiddenAreaForPath(`${path}/`), area, `${path} is hidden with a trailing slash`);
  }
  for (const path of [P.home, P.muscle, P.pick, P.workout, s.stats.path, s.history.path, s.profile.path, s.workoutSettings.path, s.signIn.path, s.menu.path, s.savedWorkout.path, s.savedWorkoutEdit.path, s.searchExercises.path]) {
    assert.equal(hiddenAreaForPath(path), undefined, `${path} is part of the core loop and stays open`);
  }
});

test('each hidden area is one line of its own, so one can come back without the rest (GYM-314)', () => {
  const areas = ['ads', 'pro', 'leaderboard', 'social', 'coach', 'weightClass', 'progressPhotos', 'joining', 'developer'] as const;
  for (const area of areas) assert.equal(areaHidden(area), true, `${area} is hidden while the slim switch is on`);
  // Every hidden screen belongs to exactly one area, so turning one area back on cannot open another's screens.
  const areaOfScreen = new Set(Object.values(hiddenScreenAreas));
  assert.equal(areaOfScreen.size, areas.length, 'every area owns at least one screen of its own');
  assert.equal(Object.keys(hiddenScreenAreas).length, 9, 'nine screens are hidden');
  // Parts of the Exercise page have no screen of their own (GYM-330 to GYM-334).
  for (const area of ['exerciseJumps', 'exerciseRelated', 'exerciseVideos', 'exerciseSuggestions', 'exerciseComments'] as const) {
    assert.equal(areaHidden(area), true, `${area} is hidden while the slim switch is on`);
  }
});

test('the Muscle group page goes back to the Workout screen only in the Start workout flow (GYM-309)', () => {
  assert.deepEqual(muscleGroupBack(true), { label: 'Workout', path: P.pick });
  assert.equal(muscleGroupBack(false), undefined, 'opened from its main button it is a main place: no back button');
});

test('Back on the exercise step returns to the Muscle group page only when it was opened from it (GYM-308, GYM-309)', () => {
  // Start workout: Workout screen, Muscle group page, then Next opens Pick exercises.
  const trail = walk([[P.pick, 'forward'], [P.muscle, 'forward'], [P.pick, 'forward']]);
  assert.deepEqual(trail, [P.muscle, P.pick]);
  assert.equal(exercisesBackToMuscleGroup('muscle-group', trail), true);
  // With the first page of Pick exercises hidden (GYM-362) there is no Muscle groups step, so it is always the page.
  const own = !pickFirstPage();
  assert.equal(exercisesBackToMuscleGroup('groups', trail), own, 'opened from its own Muscle groups step');
  assert.equal(exercisesBackToMuscleGroup('muscle-group', [P.muscle, P.home, P.pick]), own, 'opened from Home');
  assert.equal(exercisesBackToMuscleGroup('muscle-group', [P.pick]), own, 'a fresh load');
  // Going back to the page cuts the trail, so Back never loops.
  assert.deepEqual(nextTrail(trail, P.muscle, 'back'), [P.muscle]);
});

/** What the phone's back button does on `screen`, with nothing special going on unless `over` says so. */
const pressBack = (screen: ScreenInfo | undefined, trail: string[], over: Partial<Parameters<typeof phoneBack>[1]> = {}) =>
  phoneBack(screen, { ...state(trail), exercisesFrom: 'groups', startWorkoutFlow: false, ...over });

test("the phone's back button goes where the back button on the screen goes, and never closes the app there (GYM-248.3)", () => {
  assert.deepEqual(pressBack(s.stats, [P.home, P.stats]), { path: P.home }, 'the bug: Stats from Home closed the app');
  for (const screen of Object.values(s)) {
    if (!screen.back) continue;
    for (const trail of [[], [screen.path], [P.home, screen.path], [P.home, P.profile, P.stats, screen.path]]) {
      const target = backTargetFor(screen, trail, 'groups');
      assert.deepEqual(pressBack(screen, trail), { path: target?.path }, `${screen.name} from ${trail.join(' ')}`);
    }
  }
});

test("the phone's back button on a main place goes Home, and only Home itself is left to the phone (GYM-248.3)", () => {
  for (const button of allMainButtons) {
    if (button.path === P.home) continue;
    assert.deepEqual(pressBack(s[Object.keys(s).find((key) => s[key].path === button.path) ?? ''], [P.home, button.path]), { path: P.home }, button.label);
  }
  assert.deepEqual(pressBack(undefined, [P.home]), { path: P.home }, 'an address that is no screen');
  for (const screen of [s.home, s.menu, s.signIn, s.ad]) assert.equal(pressBack(screen, [P.home]), undefined, `${screen.name} is left to the phone`);
});

test("the phone's back button goes back one step inside Start workout (GYM-248.3)", () => {
  assert.deepEqual(pressBack(s.muscleGroup, [P.pick, P.muscle], { startWorkoutFlow: true }), { path: P.pick });
  assert.deepEqual(pressBack(s.pickExercises, [P.pick], { pickStep: 'exercises' }), pickFirstPage() ? { pickStep: 'groups' } : { path: P.muscle });
  assert.deepEqual(pressBack(s.pickExercises, [P.muscle, P.pick], { pickStep: 'exercises', exercisesFrom: 'muscle-group' }), { path: P.muscle });
  assert.deepEqual(pressBack(s.pickExercises, [P.pick], { pickStep: 'workout' }), { pickStep: 'exercises' });
});
