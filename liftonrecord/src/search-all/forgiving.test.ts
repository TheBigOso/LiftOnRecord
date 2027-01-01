/// <reference types="node" />
/**
 * Node unit test for search-all/forgiving.ts (GYM-911) over the whole library's names: typos, shorthand, plurals,
 * joined words and speed. Run: see docs/changes/GYM-911-search-typos/GYM-911.md. GYM_DATA is the src/data folder.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { makeSearch, searchText, typoDistance, typosTo, words } from './forgiving';

const rows = JSON.parse(readFileSync(join(process.env.GYM_DATA ?? 'src/data', 'exercise-index.json'), 'utf8')) as [string, string, string[]][];
const began = performance.now();
const texts = rows.map(([id, name, more]) => ({ id, label: name, name: searchText([name]), all: searchText([name, ...more]) }));
const search = makeSearch(texts.map((each) => each.all));
const builtIn = performance.now() - began;
const find = (typed: string) => {
  const how = search(typed);
  return texts.map((each) => ({ ...each, how: how(each.name, each.all) })).filter((each) => each.how >= 0);
};
const has = (typed: string, id: string) => find(typed).some((each) => each.id === id);

test('distance: a wrong, missing, extra or swapped letter is one typo', () => {
  for (const typed of ['bemch', 'bnch', 'bennch', 'benhc']) assert.equal(typoDistance(typed, 'bench', 2), 1, typed);
  assert.equal(typoDistance('curl', 'row', 1), 2);
  assert.equal(typosTo('dumbel', 'dumbbell'), 1, 'a word still being typed');
  assert.ok(typosTo('rpw', 'row') > 0, 'three letters or fewer get no typos');
});

test('typos find the exercise', () => {
  for (const typed of ['benhc pres', 'bnech press', 'bench prses', 'barbel bench press', 'benchpress', 'BENCH-PRESS']) assert.ok(has(typed, 'barbell-bench-press'), typed);
  for (const [typed, word] of [['dumbell curl', 'dumbbell'], ['tricpes', 'tricep'], ['squatt', 'squat'], ['deadlfit', 'deadlift'], ['romanain deadlift', 'romanian'], ['kettelbell swing', 'kettlebell'], ['latteral raise', 'lateral'], ['pulldwon', 'pulldown']]) {
    const found = find(typed);
    assert.ok(found.length >= 10 && found.filter((each) => each.all.includes(word)).length >= found.length * 0.8, `${typed}: ${found.length} ${found.slice(0, 5).map((each) => each.label)}`);
  }
});

test('a misspelled nickname does not hide the right ones, and "squatt" is no squat thrust', () => {
  const both = find('dumbell benhc pres');
  assert.ok(both.length > 50 && both.some((each) => each.id === 'dumbbell-bench-press' && each.how === 2), String(both.length));
  const squats = find('squatt');
  assert.ok(squats.length > 300 && squats.every((each) => each.how >= 2), String(squats.length));
  assert.ok(has('benchpr', 'barbell-bench-press'), 'two words typed as one, not finished');
});

test('no good word is taken for a typo of a common one', () => {
  for (const typed of ['bend', 'shin', 'bell', 'steep', 'step', 'lunge', 'plank', 'crunch', 'sled', 'sumo', 'band', 'ball', 'chin', 'dips', 'hips', 'rope', 'yoga', 'bike', 'lying', 'swing', 'rings', 'calf', 'face', 'hack', 'pike', 'pistol', 'shrug', 'nordic', 'chops']) {
    const found = find(typed);
    assert.ok(found.some((each) => each.how < 2), `${typed} is taken for a typo`);
  }
});

test('shorthand works both ways', () => {
  for (const [typed, word] of [['rdl', 'romanian'], ['db', 'dumbbell'], ['ohp', 'overhead'], ['kb swing', 'kettlebell'], ['bb row', 'barbell'], ['sldl', 'stiff']]) {
    const found = find(typed);
    assert.ok(found.length >= 5 && found.every((each) => each.how < 2), typed);
    assert.ok(found.filter((each) => each.all.includes(` ${word} `)).length >= found.length * 0.8, typed);
  }
  const short = rows.filter(([, name]) => words(name).includes('rdl'));
  for (const [id] of short) assert.ok(has('romanian deadlift', id), id);
});

test('plurals and joined words', () => {
  assert.ok(find('curls').length >= find('curl').length * 0.9);
  assert.ok(find('pushup').length >= find('push up').length * 0.5);
  assert.ok(has('pullups', 'pull-up') || find('pullups').length >= 10);
});

test('right spelling: everything found before is still found, and no typo is used when plenty is found', () => {
  for (const typed of ['curl', 'dumbbell press', 'row', 'pres', 'bench', 'lat pulldown', 'cable fly', 'sq', 'leg curl']) {
    const list = words(typed);
    const before = texts.filter((each) => list.every((word) => each.all.replace(/ \+.*/, ' ').includes(` ${word}`)));
    const found = new Map(find(typed).map((each) => [each.id, each.how]));
    for (const each of before) assert.ok((found.get(each.id) ?? 9) < 2, `${typed}: ${each.id}`);
  }
  assert.ok(find('curl').every((each) => each.how < 2));
  assert.ok(find('press').every((each) => each.how < 2));
});

test('nonsense finds nothing', () => {
  for (const typed of ['zzzz', 'qqqqqqq', 'xylophone']) assert.equal(find(typed).length, 0, typed);
});

test('fast with the whole library', () => {
  const all = ['benhc pres', 'dumbell curl', 'rdl', 'zzzz', 'incline dumbbell press', 'dumbell benhc pres', 'b'].flatMap((text) => Array.from({ length: text.length }, (_, i) => text.slice(0, i + 1)));
  let worst = 0;
  const start = performance.now();
  for (const typed of all) {
    const from = performance.now();
    find(typed);
    worst = Math.max(worst, performance.now() - from);
  }
  const mean = (performance.now() - start) / all.length;
  console.log(`built in ${builtIn.toFixed(0)} ms, ${mean.toFixed(1)} ms a letter, slowest ${worst.toFixed(0)} ms`);
  assert.ok(mean < 25 && worst < 120);
});
