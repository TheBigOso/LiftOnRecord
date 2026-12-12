/// <reference types="node" />
/**
 * Node unit test for home/smart-search.ts (GYM-911): typos, gym shorthand, common lifts first, muscle groups first
 * with their nicknames, and speed over the whole library. It reads the app's real data files (src/data), so it checks
 * what the Home search box shows. Run with scripts/check-smart-search.py, which runs it 10 times (GYM-100).
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { parseWorkoutText } from '../past-workouts/logic';
import {
  groupNicknames,
  libraryRows,
  makeSearcher,
  matchGroups,
  singular,
  typoDistance,
  typoMatch,
  typosAllowed,
  words,
  type SearchRow,
} from './smart-search';

const groups = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching'];
const dataDir = process.env.GYM_DATA ?? join(__dirname, '..', 'data');
const read = (name: string) => JSON.parse(readFileSync(join(dataDir, name), 'utf8'));
const rows = libraryRows(read('exercise-index.json'), read('exercise-groups.json'), groups, read('top50.json'), read('top250-next.json'));
const top50 = new Set((read('top50.json') as { slug: string }[]).map((row) => row.slug));
const find = makeSearcher(rows, groups, groupNicknames);
const ids = (raw: string, limit = 8) => find(raw, limit).exercises.map((e) => e.id);
const byId = new Map(rows.map((row) => [row.id, row]));
const text = (id: string) => words([byId.get(id)!.name, ...byId.get(id)!.aliases].join(' ')).join(' ');

test('GYM-911: the whole library is searchable', () => {
  assert.equal(rows.length, 2871);
  assert.ok(rows.every((row) => row.group), 'every exercise has a muscle group');
  assert.equal(rows.filter((row) => row.staple >= 0 && row.staple < 50).length, 50);
  assert.equal(rows.filter((row) => row.staple >= 50).length, 200);
});

test('GYM-911: "benhc pres" finds Bench Press (two typos, a swapped pair and a short word)', () => {
  const found = ids('benhc pres');
  assert.equal(found[0], 'barbell-bench-press');
  assert.ok(found.includes('dumbbell-bench-press'));
  assert.ok(found.every((id) => /bench/.test(text(id)) && /press/.test(text(id))), found.join(', '));
  for (const raw of ['bnech press', 'bench pres', 'bench prses', 'BENCH  PRESS', 'benchpress', 'bench-press']) {
    assert.equal(ids(raw)[0], 'barbell-bench-press', raw);
  }
});

test('GYM-911: "rdl" finds Romanian deadlift variants, and "romanian deadlift" finds the RDLs', () => {
  const r = find('rdl', 8);
  assert.equal(r.exercises[0].id, 'dumbbell-romanian-deadlift', 'the common lift comes first');
  assert.ok(r.total >= 30, `only ${r.total}`);
  for (const id of ids('rdl', 100)) assert.ok(/romanian|rdl/.test(text(id)), id);
  const spelled = new Set(ids('romanian deadlift', 100));
  assert.ok(spelled.has('barbell-split-stance-rdl'), 'a name that only says RDL is found by the full words');
});

test('GYM-911: gym shorthand db, bb, kb, ohp, sldl, bw, sa', () => {
  assert.equal(ids('db bench')[0], 'dumbbell-bench-press');
  assert.ok(ids('db', 100).every((id) => /dumbbell|db/.test(text(id))));
  assert.ok(ids('bb row').every((id) => /barbell/.test(text(id)) && /row/.test(text(id))));
  assert.equal(ids('kb swing')[0], 'kettlebell-swing');
  assert.ok(ids('ohp').slice(0, 3).includes('barbell-standing-shoulders-press'), ids('ohp').join(', '));
  assert.ok(ids('ohp', 100).every((id) => /overhead press|ohp|press/.test(text(id))));
  const sldl = ids('sldl');
  assert.ok(sldl.length >= 5 && sldl.every((id) => /stiff|sldl/.test(text(id))), sldl.join(', '));
  assert.ok(ids('sa db row').every((id) => /dumbbell|db/.test(text(id)) && /row/.test(text(id))));
  assert.ok(find('bw squat', 8).total > 0);
});

test('GYM-911: common lifts first, so "chest" opens on presses and no stretch beats a staple', () => {
  const r = find('chest', 8);
  assert.deepEqual(r.groups, ['Chest']);
  assert.ok(r.exercises.slice(0, 3).every((e) => /press/i.test(e.name)), r.exercises.map((e) => e.name).join(', '));
  assert.ok(r.exercises.slice(0, 6).every((e) => top50.has(e.id)), 'the first six are top 50 lifts');
  assert.ok(r.exercises.some((e) => e.id === 'barbell-bench-press'));
  assert.ok(r.exercises.every((e) => byId.get(e.id)!.group === 'Chest'), 'a row "to the chest" does not come before chest lifts');
  assert.ok(!r.exercises.some((e) => /stretch/i.test(e.name)));
  // Staples lead for each group word.
  for (const [raw, first] of [
    ['back', 'Back'],
    ['legs', 'Legs'],
    ['shoulders', 'Shoulders'],
    ['abs', 'Core'],
    ['glutes', 'Glutes'],
  ]) {
    const list = ids(raw);
    assert.ok(top50.has(list[0]) && byId.get(list[0])!.group === first, `${raw}: ${list[0]}`);
  }
});

test('GYM-911: stretches come after lifts that match as well', () => {
  const made: SearchRow[] = [
    { id: 'chest-stretch', name: 'Chest Stretch', aliases: [], group: 'Chest', staple: -1 },
    { id: 'chest-press', name: 'Chest Press', aliases: [], group: 'Chest', staple: -1 },
    { id: 'doorway', name: 'Doorway Chest Opener', aliases: ['Chest stretch in a doorway'], group: 'Stretching', staple: -1 },
    { id: 'bench', name: 'Bench Press', aliases: [], group: 'Chest', staple: 0 },
  ];
  const mini = makeSearcher(made, groups, groupNicknames);
  assert.deepEqual(
    mini('chest', 8).exercises.map((e) => e.id),
    ['bench', 'chest-press', 'chest-stretch', 'doorway']
  );
});

test('GYM-911: muscle groups still come first and know their nicknames, typos too', () => {
  const cases: [string, string[]][] = [
    ['che', ['Chest']],
    ['pecs', ['Chest']],
    ['lats', ['Back']],
    ['abs', ['Core']],
    ['delts', ['Shoulders']],
    ['quads', ['Legs']],
    ['chets', ['Chest']],
    ['sholders', ['Shoulders']],
    ['glutse', ['Glutes']],
    ['cardio', ['Cardio']],
    ['stretching', ['Stretching']],
  ];
  for (const [raw, want] of cases) assert.deepEqual(find(raw, 8).groups, want, raw);
  for (const group of groups) assert.ok(find(group.toLowerCase(), 8).groups.includes(group), group);
  assert.deepEqual(matchGroups(['zzz'], groups, groupNicknames), []);
});

test('GYM-911: nothing found stays nothing found', () => {
  for (const raw of ['zzqxj', 'qqqq', 'xyzzy plugh', '', '   ', '!!!']) {
    const r = find(raw, 8);
    assert.equal(r.exercises.length + r.groups.length, 0, raw);
  }
  // Words that look like built-in object keys are plain words here.
  for (const raw of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) assert.doesNotThrow(() => find(raw, 8), raw);
});

test('GYM-911: exact words win over typos, and typos only fill in', () => {
  const curl = find('curl', 8);
  assert.ok(curl.exercises.every((e) => /curl/.test(text(e.id))), 'no typo noise when the word is right');
  assert.equal(curl.exercises[0].id, 'dumbbell-biceps-curl');
  // "dumbell" matches two library names spelled that way, then every dumbbell exercise with the typo.
  const dumbell = find('dumbell', 8);
  assert.ok(dumbell.total > 100, `${dumbell.total}`);
  assert.ok(dumbell.exercises.some((e) => top50.has(e.id)));
});

test('GYM-911: plurals and joined words', () => {
  assert.equal(ids('curls')[0], 'dumbbell-biceps-curl');
  assert.equal(ids('squats')[0], 'barbell-full-squat');
  assert.equal(ids('pushup')[0], 'push-up');
  assert.equal(ids('pushups')[0], 'push-up');
  assert.equal(ids('pull up')[0], 'pull-up');
  assert.ok(ids('pull up').every((id) => /pull|chin/.test(text(id))), 'no "pulley ... upward" noise in the first eight');
  assert.equal(ids('hamstring curls')[0], 'lever-seated-leg-curl');
  assert.equal(singular('curls'), 'curl');
  assert.equal(singular('press'), 'press');
  assert.equal(singular('abs'), 'abs');
});

test('GYM-911: typing an exercise\'s full name lists it first, for all 2,871, quickly', () => {
  const seen = new Map<string, number>();
  for (const row of rows) {
    const key = words(row.name).join(' ');
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  let slowest = 0;
  const start = process.hrtime.bigint();
  for (const row of rows) {
    const t = process.hrtime.bigint();
    const found = ids(row.name);
    slowest = Math.max(slowest, Number(process.hrtime.bigint() - t) / 1e6);
    if (seen.get(words(row.name).join(' '))! > 1) assert.ok(found.includes(row.id), row.name);
    else assert.equal(found[0], row.id, row.name);
  }
  const average = Number(process.hrtime.bigint() - start) / 1e6 / rows.length;
  console.log(`full-name searches: ${rows.length}, average ${average.toFixed(2)} ms, slowest ${slowest.toFixed(1)} ms`);
  // A low-end Android phone runs JavaScript roughly 10 times slower than this machine: 4 ms here is 40 ms there.
  assert.ok(average < 4, `average ${average.toFixed(2)} ms`);
});

test('GYM-911: each keystroke stays fast, and the same text is answered from memory', () => {
  const fresh = makeSearcher(rows, groups, groupNicknames);
  let t = process.hrtime.bigint();
  fresh('a', 1);
  const build = Number(process.hrtime.bigint() - t) / 1e6;
  const typing = 'barbell bnech press';
  let slowest = 0;
  for (let n = 1; n <= typing.length; n++) {
    t = process.hrtime.bigint();
    fresh(typing.slice(0, n), 8);
    slowest = Math.max(slowest, Number(process.hrtime.bigint() - t) / 1e6);
  }
  console.log(`index build ${build.toFixed(1)} ms, slowest keystroke ${slowest.toFixed(1)} ms`);
  assert.ok(build < 400, `build ${build.toFixed(1)} ms`);
  assert.ok(slowest < 40, `keystroke ${slowest.toFixed(1)} ms`);
  const once = fresh('rdl', 8);
  assert.equal(fresh('rdl', 8), once, 'the same text gives the same answer without searching again');
});

test('GYM-911 validation F1: one extra letter at the end ranks the common lift first, like the exact word', () => {
  // Before the fix: "squatt" gave Squat Thrust first (the joined pair "squatthrust"), "benchh" gave Dumbbell Hip Thrust
  // ("benchhip") and "deadliftt" gave Dumbbell Deadlift ("deadlifttwo"); "squatt" also began words like "squatting".
  assert.equal(ids('squatt')[0], 'barbell-full-squat');
  assert.equal(ids('squattt')[0], 'barbell-full-squat');
  assert.equal(ids('squats')[0], 'barbell-full-squat');
  assert.equal(ids('benchh')[0], 'barbell-bench-press');
  assert.ok(ids('benchh').slice(0, 3).includes('dumbbell-bench-press'));
  assert.equal(ids('deadliftt')[0], 'barbell-deadlift');
  assert.equal(ids('deadlift')[0], 'barbell-deadlift', 'the top 50 lift whose other name is "Deadlift" comes first');
  assert.equal(ids('pushupp')[0], 'push-up');
  assert.equal(ids('pullupp')[0], 'pull-up');
  for (const raw of ['squatt', 'benchh', 'deadliftt']) {
    const first8 = ids(raw, 8);
    assert.ok(!first8.includes('squat-thrust') || raw !== 'squatt' || first8.indexOf('squat-thrust') > 0, raw);
    assert.ok(first8.some((id) => top50.has(id)), `${raw}: a common lift is in the first 8`);
  }
  // The first letters of the joined pair are not enough: only a word two letters past the first word reaches it.
  assert.ok(!ids('squatt', 8).includes('dumbbell-thruster'), 'squatt is not the start of "squatthruster"');
  assert.ok(!ids('benchh', 8).includes('dumbbell-hip-thrust'), 'benchh is not the start of "benchhip"');
  assert.ok(!ids('deadliftt', 8).includes('dumbbell-deadlift'), 'deadliftt is not the start of "deadlifttwo"');
});

test('GYM-911 validation F1: the typed-text reader of Log a past workout uses the same ranking', () => {
  // "squatt 225x5" used to log Squat Thrust. The screen's finder is the search, best first.
  const reader = (name: string) => find(name, 3).exercises;
  const first = (raw: string) => parseWorkoutText(raw, 'lb', reader)[0].matches[0]?.id;
  assert.equal(first('squatt 225x5'), 'barbell-full-squat');
  assert.equal(first('benchh 185x5x3'), 'barbell-bench-press');
  assert.equal(first('deadliftt 315x3'), 'barbell-deadlift');
  assert.equal(first('squat 225x5'), 'barbell-full-squat');
  assert.equal(first('sqaut 225x5'), 'barbell-full-squat');
});

test('GYM-910 validation F2: an allow filter (My gym) leaves exercises out of the list and the count', () => {
  const noDumbbell = (id: string) => !/^dumbbell|-dumbbell-/.test(id);
  const all = find('dumbbell fly', 8);
  const some = find('dumbbell fly', 8, noDumbbell);
  assert.ok(all.exercises.some((e) => /dumbbell/.test(e.id)), 'untouched, dumbbell exercises are listed');
  assert.ok(some.exercises.every((e) => noDumbbell(e.id)), some.exercises.map((e) => e.id).join(', '));
  assert.ok(some.total < all.total, `${some.total} of ${all.total}`);
  // The filter applies before the limit, so the box still fills up with allowed exercises.
  assert.equal(find('curl', 8, noDumbbell).exercises.length, 8);
  assert.ok(find('curl', 8, noDumbbell).exercises.every((e) => noDumbbell(e.id)));
  // Switching the filter on and off is not answered from the old memory.
  assert.ok(find('dumbbell fly', 8).exercises.some((e) => /dumbbell/.test(e.id)));
  const nothing = find('dumbbell fly', 8, () => false);
  assert.deepEqual([nothing.exercises.length, nothing.total], [0, 0]);
  assert.deepEqual(find('chest', 8, () => false).groups, ['Chest'], 'muscle groups are not filtered');
});

test('GYM-911 validation F1: swapped letters, joined words and live typing still work', () => {
  for (const [raw, first] of [['sqaut', 'barbell-full-squat'], ['benhc', 'barbell-bench-press'], ['benchpress', 'barbell-bench-press'], ['benchpres', 'barbell-bench-press'], ['pushup', 'push-up'], ['pushups', 'push-up']] as const) {
    assert.equal(ids(raw)[0], first, raw);
  }
  assert.ok(ids('deadlfit').includes('barbell-deadlift') && ids('deadlfit').every((id) => /deadlift/.test(text(id))), 'a swapped pair still finds the deadlifts');
  // A joined pair is found once typed two letters past its first word.
  assert.equal(ids('pushu')[0], 'push-up');
  assert.equal(ids('benchpr')[0], 'barbell-bench-press');
  // A word that really is longer is still found while typing it: "squatting" names stay reachable.
  const squatting = ids('squatting', 8);
  assert.ok(squatting.slice(0, 3).every((id) => /squatting/.test(text(id))), squatting.join(', '));
  assert.ok(ids('squatti', 8).slice(0, 3).every((id) => /squatting/.test(text(id))));
});

test('GYM-911: typo rules', () => {
  assert.equal(typosAllowed('row'), 0);
  assert.equal(typosAllowed('pres'), 1);
  assert.equal(typosAllowed('benhc'), 1);
  assert.equal(typosAllowed('deadlfit'), 2);
  assert.equal(typoDistance('benhc', 'bench', 2), 1, 'a swapped pair is one typo');
  assert.equal(typoDistance('dumbell', 'dumbbell', 2), 1);
  assert.equal(typoDistance('kitten', 'sitting', 5), 3);
  assert.equal(typoDistance('abc', 'abcdef', 1), 2, 'stops early above the limit');
  assert.ok(typoMatch('benhc', 'bench'));
  assert.ok(typoMatch('deadlfit', 'deadlift'));
  assert.ok(typoMatch('dumbel', 'dumbbell'), 'a typo in a word still being typed');
  assert.ok(!typoMatch('rwo', 'row'), 'short words need the right letters');
  assert.ok(!typoMatch('vench', 'bench'), 'the first letter must be right');
});
