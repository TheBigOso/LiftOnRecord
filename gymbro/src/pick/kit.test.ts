import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { filterLabel, hiddenBy, matchesTypes, needsOf, parseKitList, toggleKit, typeOf, typesIn, type KitData, type Need } from './kit';

// The script passes the app's data folder and source folder.
const dataDir = process.env.GYM_DATA ?? '';
const srcDir = process.env.GYM_SRC ?? '';
const kit = JSON.parse(readFileSync(join(dataDir, 'exercise-kit.json'), 'utf8')) as KitData;
const groups = JSON.parse(readFileSync(join(dataDir, 'exercise-groups.json'), 'utf8')) as Record<string, [number, number]>;
const ids = Object.keys(groups);
const T = (name: string) => kit.types.indexOf(name);
const K = (name: string) => kit.kit.indexOf(name);
const flat = (needs: Need[]) => needs.flatMap((need) => (typeof need === 'number' ? [need] : need));

/** The names a TypeScript array in library.ts lists, read from the source text. */
function namesIn(source: string, name: string): string[] {
  const start = source.indexOf(`export const ${name}: readonly string[] = [`);
  assert.ok(start >= 0, `${name} not found in library.ts`);
  const body = source.slice(source.indexOf('[', start) + 1, source.indexOf('];', start));
  return [...body.matchAll(/'([^']*)'/g)].map((match) => match[1]);
}

test('GYM-910: the app lists the same types and kit as the data file, and 0 to 4 keep their old meaning', () => {
  const source = readFileSync(join(srcDir, 'pick', 'library.ts'), 'utf8');
  assert.deepEqual(namesIn(source, 'equipmentNames'), kit.types);
  assert.deepEqual(namesIn(source, 'kitNames'), kit.kit);
  assert.deepEqual(kit.types.slice(0, 5), ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight']);
  assert.equal(kit.types[kit.types.length - 1], 'Other');
  assert.equal(new Set(kit.types).size, kit.types.length);
  assert.equal(new Set(kit.kit).size, kit.kit.length);
});

test('GYM-910: every library exercise has a type and valid needs; no extra ids (names are never touched)', () => {
  assert.deepEqual(Object.keys(kit.ex).sort(), [...ids].sort());
  for (const id of ids) {
    const type = typeOf(kit, id, -1);
    assert.ok(Number.isInteger(type) && type >= 0 && type < kit.types.length, `${id} type ${type}`);
    for (const need of needsOf(kit, id)) {
      const choices = typeof need === 'number' ? [need] : need;
      assert.ok(choices.length >= 1, `${id} has an empty need`);
      if (typeof need !== 'number') assert.ok(choices.length >= 2, `${id} has a one-choice list`);
      for (const choice of choices) assert.ok(Number.isInteger(choice) && choice >= 0 && choice < kit.kit.length, `${id} need ${choice}`);
    }
  }
  assert.equal(JSON.stringify(kit).includes('"name"'), false, 'the kit file must not carry exercise names');
});

test('GYM-910: the 681 exercises that were "Other" are split, and none stays in Other without a reason', () => {
  const other = T('Other');
  const wasOther = ids.filter((id) => groups[id][1] === 5);
  assert.equal(wasOther.length, 681);
  const stillOther = ids.filter((id) => typeOf(kit, id, -1) === other);
  assert.ok(stillOther.length <= 5, `${stillOther.length} still in Other`);
  for (const id of stillOther) assert.ok((kit.otherReasons[id] ?? '').length > 20, `${id} is in Other with no reason`);
  assert.deepEqual(Object.keys(kit.otherReasons).sort(), [...stillOther].sort());
  // Real types the issue names, each with exercises.
  for (const name of ['Kettlebell', 'Resistance band', 'Landmine', 'Smith machine', 'Suspension trainer', 'Medicine ball', 'Stability ball', 'EZ curl bar']) {
    assert.ok(ids.some((id) => typeOf(kit, id, -1) === T(name)), `no ${name} exercises`);
  }
});

test('GYM-910: barbell, dumbbell, cable, machine and bodyweight exercises keep their type, except Smith machine and landmine', () => {
  for (const id of ids) {
    const old = groups[id][1];
    if (old >= 5) continue;
    const type = typeOf(kit, id, -1);
    if (type === old) continue;
    assert.ok(type === T('Smith machine') || type === T('Landmine'), `${id} moved from ${kit.types[old]} to ${kit.types[type]}`);
  }
});

test('GYM-910: spot checks of real exercises', () => {
  const check = (id: string, type: string, needs: string[]) => {
    assert.equal(kit.types[typeOf(kit, id, -1)], type, `${id} type`);
    const names = flat(needsOf(kit, id)).map((index) => kit.kit[index]);
    for (const need of needs) assert.ok(names.includes(need), `${id} should need ${need}, has ${names.join(', ')}`);
  };
  check('kettlebell-alternating-swing', 'Kettlebell', ['Kettlebells']);
  check('resistance-band-seated-hip-abduction', 'Resistance band', ['Resistance bands', 'Bench']);
  check('ez-bar-standing-front-raise', 'EZ curl bar', ['EZ curl bar']);
  check('weighted-bag-walking-lunge', 'Sandbag', ['Sandbag']);
  check('chinese-plank', 'Bench', ['Bench']);
  check('seated-upright-twists-on-a-chair', 'Bodyweight', []);
  assert.deepEqual(needsOf(kit, 'seated-upright-twists-on-a-chair'), []);
  check('wrist-roller', 'Other', []);
});

test('GYM-910: hiddenBy hides only when every choice of a need is off', () => {
  assert.equal(hiddenBy([1, 2], new Set()), false);
  assert.equal(hiddenBy([], new Set([1, 2, 3])), false);
  assert.equal(hiddenBy([1], new Set([1])), true);
  assert.equal(hiddenBy([1, 2], new Set([2])), true);
  assert.equal(hiddenBy([[1, 2]], new Set([1])), false);
  assert.equal(hiddenBy([[1, 2]], new Set([1, 2])), true);
  assert.equal(hiddenBy([3, [1, 2]], new Set([1, 4])), false);
});

test('GYM-910: turning off one kit item hides exactly the exercises that can not be done without it', () => {
  for (let k = 0; k < kit.kit.length; k++) {
    const missing = new Set([k]);
    let hidden = 0;
    for (const id of ids) {
      const needs = needsOf(kit, id);
      const must = needs.some((need) => need === k || (Array.isArray(need) && need.length === 1 && need[0] === k));
      assert.equal(hiddenBy(needs, missing), must, `${kit.kit[k]}: ${id}`);
      if (must) hidden++;
    }
    assert.ok(hidden > 0, `turning off ${kit.kit[k]} hides nothing`);
  }
  // Everything off: only exercises with no needs stay (bodyweight and everyday things).
  const all = new Set(kit.kit.map((_, index) => index));
  const left = ids.filter((id) => !hiddenBy(needsOf(kit, id), all));
  assert.ok(left.length > 500 && left.every((id) => needsOf(kit, id).length === 0));
});

test('GYM-910: the Equipment filter takes several types at once', () => {
  assert.equal(matchesTypes(3, []), true);
  assert.equal(matchesTypes(3, [3]), true);
  assert.equal(matchesTypes(3, [0, 7]), false);
  assert.equal(matchesTypes(7, [0, 7]), true);
  const kb = T('Kettlebell');
  const band = T('Resistance band');
  const both = ids.filter((id) => matchesTypes(typeOf(kit, id, -1), [kb, band]));
  const one = ids.filter((id) => matchesTypes(typeOf(kit, id, -1), [kb])).length + ids.filter((id) => matchesTypes(typeOf(kit, id, -1), [band])).length;
  assert.equal(both.length, one);
  assert.deepEqual(typesIn([7, 0, 7, 2], kit.types), [0, 2, 7]);
  assert.deepEqual(typesIn([], kit.types), []);
  assert.equal(filterLabel([], kit.types), 'All equipment');
  assert.equal(filterLabel([kb], kit.types), 'Kettlebell');
  assert.equal(filterLabel([kb, band, 0], kit.types), 'Kettlebell + 2 more');
});

test('GYM-910: My gym list changes and test addresses', () => {
  assert.deepEqual(toggleKit([], 6, false), [6]);
  assert.deepEqual(toggleKit([6], 2, false), [2, 6]);
  assert.deepEqual(toggleKit([2, 6], 6, true), [2]);
  assert.deepEqual(toggleKit([2], 2, false), [2]);
  assert.deepEqual(toggleKit([], 4, true), []);
  assert.deepEqual(parseKitList('6,7', kit.kit.length), [6, 7]);
  assert.deepEqual(parseKitList(' 7 , 6,6,x,-1,999', kit.kit.length), [6, 7]);
  assert.deepEqual(parseKitList('', kit.kit.length), []);
  assert.deepEqual(parseKitList(null, kit.kit.length), []);
  assert.equal(K('Kettlebells'), 6);
  assert.equal(K('Resistance bands'), 7);
});
