/** Unit tests of exporting and importing the workout history (GYM-429, GYM-430, GYM-432): each kind of file, there and back. */

import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import test from 'node:test';

import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

import type { FinishedWorkout } from '@/state/today-workout';

import { columns, workbook } from './excel-file';
import { formats, makeFile, readFile, type Format } from './formats';
import { FileTrouble } from './json-file';
import { checkFile, dateText, fileName, numberOf, planImport, secondsOf, timeText, toFile, withImported, type LibraryExercise } from './layout';

const now = new Date(2026, 11, 30, 16, 49, 7);
const set = (weight: number, reps: number, more = {}) => ({ weight, reps, done: true, ...more });
const at = (...parts: [number, number, number, number, number, number?, number?]) => new Date(...parts).getTime();

const library: LibraryExercise[] = [
  { id: 'barbell-bench-press', name: 'Barbell Bench Press', group: 'Chest' },
  { id: 'push-up', name: 'Push-Up', group: 'Chest' },
  { id: 'farmers-walk', name: 'Farmer’s Walk <heavy> & "long"', group: 'Back' },
];
const find = (id: string, name: string) => library.find((item) => item.id === id && !name) ?? library.find((item) => item.name.toLowerCase() === name.toLowerCase());

/** One of everything a finished workout can hold. */
const history: FinishedWorkout[] = [
  {
    name: 'Push & "pull" <day> 💪',
    groups: ['Chest', 'Back'],
    startedAt: at(2026, 11, 29, 16, 5, 12, 345),
    finishedAt: at(2026, 11, 29, 16, 58, 40, 123),
    units: 'lb',
    exercises: [
      { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(155, 8), set(155, 8), set(160, 6), set(155, 8), set(2.5, 7.5, { half: true }), set(170, 1, { done: false })] },
      { id: 'farmers-walk', name: 'Farmer’s Walk <heavy> & "long"', sets: [set(70, 40)], swappedOut: true },
    ],
  },
  { name: '', groups: ['Chest'], startedAt: at(2026, 10, 1, 23, 40), finishedAt: at(2026, 10, 2, 0, 20, 5), units: 'kg', stopped: true, exercises: [{ id: 'push-up', name: 'Push-Up', sets: [set(0, 20), set(62.5, 5)] }] },
  // Before the app kept when a workout started.
  { name: 'Old one', groups: ['Chest'], finishedAt: at(2025, 11, 31, 9, 0, 1, 9), units: 'lb', exercises: [{ id: 'push-up', name: 'Push-Up', sets: [set(0, 12)] }] },
];

const through = (format: Format, workouts = history, had: FinishedWorkout[] = []) => {
  const file = makeFile(workouts, 'lb', format, 'TheBigOso#7777', now);
  const read = readFile(file.bytes);
  assert.equal(read.format, format);
  return { file, checked: checkFile(read.workouts, now.getTime()), plan: planImport(checkFile(read.workouts, now.getTime()).workouts, had, find) };
};

for (const { key } of formats) {
  test(`${key}: everything comes back exactly as it was`, () => {
    const { checked, plan, file } = through(key);
    assert.deepEqual(checked.problems, []);
    assert.deepEqual(plan.add.sort((a, b) => b.finishedAt - a.finishedAt), history);
    assert.equal(file.name, `TheBigOso-7777_2026-12-30_16-49-07.${key === 'excel' ? 'xlsx' : key}`);
    if (process.env.KEEP_FILES) {
      mkdirSync(process.env.KEEP_FILES, { recursive: true });
      writeFileSync(`${process.env.KEEP_FILES}/${key}.${key === 'excel' ? 'xlsx' : key}`, file.bytes);
    }
  });

  test(`${key}: importing it twice adds nothing, and nothing already there changes`, () => {
    const { plan } = through(key, history, history);
    assert.deepEqual([plan.add.length, plan.already], [0, 3]);
    const mine: FinishedWorkout = { ...history[0], name: 'Mine', finishedAt: at(2026, 11, 30, 8, 0) };
    const after = withImported([mine], through(key, history, [mine]).plan.add);
    assert.equal(after.length, 4);
    assert.equal(after[0], mine);
  });

  test(`${key}: a year of daily workouts goes there and back`, () => {
    const many = Array.from({ length: 365 }, (_, day): FinishedWorkout => ({ ...history[0], name: `Day ${day}`, startedAt: at(2025, 11, 1 + day, 17, 0), finishedAt: at(2025, 11, 1 + day, 18, 0) }));
    const { plan, checked } = through(key, many.reverse());
    assert.equal(checked.problems.length, 0);
    assert.equal(plan.add.length, 365);
    assert.deepEqual(plan.add[364], many[0]);
  });
}

test('a workout that kept no unit is written in the unit the app shows', () => {
  const plain = { ...history[0], units: undefined };
  assert.equal(toFile([plain], 'kg')[0].exercises[0].sets[0].unit, 'kg');
  assert.equal(toFile([plain], 'lb')[0].exercises[0].sets[0].unit, 'lb');
});

test('the file name keeps out what a file name cannot hold', () => {
  assert.equal(fileName('../My: name/ok?', now, 'json'), 'My-name-ok_2026-12-30_16-49-07.json');
  assert.equal(fileName('  ', now, 'xml'), 'LiftOnRecord_2026-12-30_16-49-07.xml');
  assert.equal(fileName('Zoë', new Date(2026, 0, 2, 3, 4, 5), 'xlsx'), 'Zoë_2026-01-02_03-04-05.xlsx');
});

// ---- a file someone made in Excel ---------------------------------------------------------------------------------

type Cells = Parameters<typeof workbook>[0];
const title = (text: string) => ({ title: text, width: 10 });
const seven = ['Date', 'Start time', 'Finish time', 'Exercise', 'Sets', 'Reps', 'Weight'];
const sheet = (titles: string[], rows: Cells) => {
  const read = readFile(workbook(rows, titles.map(title)));
  const checked = checkFile(read.workouts, now.getTime());
  return { checked, plan: planImport(checked.workouts, [], find) };
};
const good = ['2026-12-20', '4:05 PM', '16:58', 'barbell bench press', 3, 8, 155];

test('Excel: only the seven needed columns, typed by hand, in pounds', () => {
  const { checked, plan } = sheet(seven, [good, ['2026-12-20', '4:05 PM', '16:58', 'Push-Up', 2, 20, 0], ['2026-12-21', '16:05', '16:30', 'Push-Up', 1, 15, 0]]);
  assert.deepEqual(checked.problems, []);
  assert.equal(plan.add.length, 2);
  assert.equal(plan.sets, 6);
  assert.deepEqual(plan.units, ['lb']);
  const first = plan.add.find((workout) => workout.exercises.length === 2)!;
  assert.deepEqual([first.startedAt, first.finishedAt, first.units], [at(2026, 11, 20, 16, 5), at(2026, 11, 20, 16, 58), 'lb']);
  assert.deepEqual(first.exercises[0], { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(155, 8), set(155, 8), set(155, 8)] });
});

test('Excel: columns in any order with other titles, dates and times kept Excel’s way, and kilos', () => {
  const day = 46376; // 2026-12-20
  const { checked, plan } = sheet(['WEIGHT', 'Notes', 'unit', 'number of reps', 'Number of sets', 'Exercise name', 'Finish', 'Start', 'date'], [[62.5, 'felt good', 'KG', 5, 1, 'Push-Up', 0.75, 0.7, day]]);
  assert.deepEqual(checked.problems, []);
  assert.equal(dateText(new Date(plan.add[0].finishedAt)), '2026-12-20');
  assert.equal(timeText(new Date(plan.add[0].finishedAt)), '18:00:00');
  assert.deepEqual([plan.add[0].units, plan.add[0].exercises[0].sets[0].weight], ['kg', 62.5]);
});

for (const [index, name] of seven.entries()) {
  test(`Excel: without ${name} nothing comes in, and it says so`, () => {
    const blank = good.map((value, at) => (at === index ? '' : value));
    const { checked } = sheet(seven, [blank, ['2026-12-21', '16:05', '16:30', 'Push-Up', 1, 15, 0]]);
    assert.equal(checked.workouts.length, 1);
    assert.ok(checked.heldBack >= 1);
    assert.ok(checked.problems.some((problem) => problem.why.includes(name) && /2/.test(problem.where)), JSON.stringify(checked.problems));
    assert.throws(() => sheet(seven.filter((_, at) => at !== index), [good.filter((_, at) => at !== index)]), (problem: unknown) => problem instanceof FileTrouble && problem.message.includes(name));
  });
}

test('Excel: values that make no sense are held back, never guessed', () => {
  const cases: [number, string | number][] = [[0, '12/20/2026'], [0, '2026-02-30'], [0, '2027-06-01'], [1, 'noon'], [2, '25:00'], [2, '15:00'], [4, 0], [4, 1.5], [4, 5000], [5, 0], [5, '8-10'], [6, -5], [6, 'heavy']];
  for (const [index, value] of cases) {
    const { checked } = sheet(seven, [good.map((was, at) => (at === index ? value : was))]);
    assert.deepEqual([checked.workouts.length, checked.heldBack], [0, 1], `${seven[index]} ${value}`);
  }
  assert.equal(sheet([...seven, 'Unit'], [[...good, 'stone']]).checked.heldBack, 1);
});

test('a workout over midnight finishes the next day', () => {
  const { plan } = sheet(seven, [['2026-12-20', '23:40', '0:20', 'Push-Up', 1, 5, 0]]);
  assert.equal(plan.add[0].finishedAt, at(2026, 11, 21, 0, 20));
});

test('a name that isn’t in the list is asked about, and left out until it is picked', () => {
  const checked = sheet(seven, [good, ['2026-12-20', '4:05 PM', '16:58', 'Flat Bench', 2, 5, 100], ['2026-12-22', '10:00', '11:00', 'Flat  bench', 1, 5, 100]]).checked;
  const skipped = planImport(checked.workouts, [], find);
  assert.deepEqual(skipped.unknown.map((item) => item.sets), [3]);
  assert.deepEqual([skipped.add.length, skipped.sets, skipped.empty], [1, 3, 1]);
  const picked = planImport(checked.workouts, [], find, { [skipped.unknown[0].key]: library[1] });
  assert.deepEqual([picked.add.length, picked.sets, picked.empty, picked.unknown.length], [2, 6, 0, 1]);
});

test('kilos and pounds in one workout keep the first unit and convert the rest', () => {
  const { plan } = sheet([...seven, 'Unit'], [[...good, 'lb'], [...good.slice(0, 3), 'Push-Up', 1, 5, 100, 'kg']]);
  assert.deepEqual([plan.add[0].units, plan.add[0].exercises[1].sets[0].weight], ['lb', 220.5]);
});

test('changing a time by hand in a file the app made is respected', () => {
  const text = strFromU8(makeFile([history[0]], 'lb', 'json', 'a', now).bytes).replace('"16:58:40"', '"17:10:00"');
  const read = checkFile(readFile(strToU8(text)).workouts, now.getTime());
  assert.equal(read.workouts[0].finishedAt, at(2026, 11, 29, 17, 10));
});

test('files that can’t be read say so in plain words', () => {
  const wrong: Record<string, Uint8Array> = {
    empty: new Uint8Array(),
    picture: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]),
    csv: strToU8('Date,Start time\n2026-12-20,16:05'),
    'half a JSON file': makeFile(history, 'lb', 'json', 'a', now).bytes.slice(0, 300),
    'half an XML file': makeFile(history, 'lb', 'xml', 'a', now).bytes.slice(0, 500),
    'half an Excel file': makeFile(history, 'lb', 'excel', 'a', now).bytes.slice(0, 900),
    'some other JSON': strToU8('{"hello": 1}'),
    'some other XML': strToU8('<rss><channel/></rss>'),
    'some other zip': zipSync({ 'a.txt': strToU8('hi') }),
    'an XML bomb': strToU8('<!DOCTYPE x [<!ENTITY a "aaaa">]><x>&a;</x>'),
    'an old Excel file': new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]),
  };
  for (const [what, bytes] of Object.entries(wrong)) {
    assert.throws(() => readFile(bytes), (problem: unknown) => problem instanceof FileTrouble && problem.message.length > 10, what);
  }
});

test('the workbook has every column and no broken part', () => {
  const parts = unzipSync(makeFile(history, 'lb', 'excel', 'a', now).bytes);
  const text = strFromU8(parts['xl/worksheets/sheet1.xml']);
  for (const column of columns) assert.ok(text.includes(`>${column.title}<`), column.title);
});

test('numbers and times people write', () => {
  assert.deepEqual(['1,055', '62,5', '.5', '', 'x', '1e3'].map(numberOf), [1055, 62.5, 0.5, null, null, null]);
  assert.deepEqual(['12:00 AM', '12:30 pm', '4:05 p.m.', '9:5', '13:00 PM'].map(secondsOf), [0, 45_000, 57_900, null, null]);
});

// ---- exercises logged by time (GYM-471) -----------------------------------------------------------------------------

const swim: FinishedWorkout = {
  ...history[0],
  name: 'Pool',
  groups: ['Chest'],
  units: 'kg',
  exercises: [
    { id: 'push-up', name: 'Push-Up', sets: [{ weight: 0, reps: 0, minutes: 22.5, done: true }, { weight: 0, reps: 0, minutes: 22.5, done: true }, { weight: 0, reps: 0, minutes: 30, done: false }] },
    { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [{ weight: 60, reps: 8, done: true }] },
  ],
};

for (const { key } of formats) {
  test(`${key}: times come back exactly as they were, beside sets in kilos`, () => {
    const { checked, plan } = through(key, [swim]);
    assert.deepEqual(checked.problems, []);
    assert.deepEqual(plan.add, [swim]);
  });
}

test('Excel: minutes typed by hand, with or without the columns for sets', () => {
  const row = ['2026-12-20', '4:05 PM', '16:58', 'Push-Up'];
  const only = sheet(['Date', 'Start time', 'Finish time', 'Exercise', 'Minutes'], [[...row, 45]]);
  assert.deepEqual(only.checked.problems, []);
  assert.deepEqual(only.plan.add[0].exercises[0].sets, [{ weight: 0, reps: 0, minutes: 45, done: true }]);
  const mixed = sheet([...seven, 'Unit', 'Minutes'], [[...row, '', '', '', '', 45], [...good, 'kg', '']]);
  assert.deepEqual(mixed.checked.problems, []);
  assert.deepEqual([mixed.plan.sets, mixed.plan.times], [3, 1]);
  assert.deepEqual([mixed.plan.add[0].units, mixed.plan.add[0].exercises[1].sets[0].weight], ['kg', 155]);
});

test('Excel: minutes that make no sense are refused', () => {
  const row = ['2026-12-20', '4:05 PM', '16:58', 'Push-Up'];
  for (const minutes of [0, 1441, 'long']) assert.equal(sheet(['Date', 'Start time', 'Finish time', 'Exercise', 'Minutes'], [[...row, minutes]]).checked.problems.length, 1, String(minutes));
  assert.equal(sheet([...seven, 'Minutes'], [[...good, 45]]).checked.problems.length, 1);
});
