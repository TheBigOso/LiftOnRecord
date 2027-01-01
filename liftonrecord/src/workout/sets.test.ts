import assert from 'node:assert/strict';
import test from 'node:test';

import { addOne, carryOn, changeUnit, lastFinished, parseCount, putBack, removeAt, rowsForCount, weightStep } from './sets';

const row = (weight: number, reps: number, done = false) => ({ weight, reps, done });
const workout = (finishedAt: number, id: string, sets: ReturnType<typeof row>[]) => ({ name: '', groups: [], finishedAt, exercises: [{ id, name: id, sets }] });

test('last time comes back set by set, from the newest workout with a checked set', () => {
  const finished = [
    workout(3, 'row', [row(0, 10)]),
    workout(2, 'row', [row(115, 20, true), row(145, 12, true), row(130, 20, true), row(150, 5)]),
    workout(1, 'row', [row(95, 10, true)]),
  ];
  assert.deepEqual(lastFinished(finished, 'row'), {
    sets: 3,
    reps: 12,
    weight: 145,
    rows: [{ weight: 115, reps: 20 }, { weight: 145, reps: 12 }, { weight: 130, reps: 20 }],
  });
  assert.equal(lastFinished(finished, 'curl'), undefined);
});

test('a set just done fills in the ones after it, 5 lb up, that were not typed by hand', () => {
  const first = carryOn([row(115, 20, true), row(0, 10), row(0, 10), row(60, 8)], 0, false, 'lb');
  assert.deepEqual(first, [row(115, 20, true), row(120, 20), row(120, 20), row(60, 8)]);
  const second = carryOn([first[0], row(130, 20, true), first[2], first[3]], 1, false, 'lb');
  assert.deepEqual(second.slice(2), [row(135, 20), row(60, 8)]);
});

test('a pyramid keeps its own reps and takes only the weight', () => {
  assert.deepEqual(carryOn([row(100, 10, true), row(0, 8), row(0, 6)], 0, true, 'lb').slice(1), [row(105, 8), row(105, 6)]);
});

test('kilograms go up by their own step, and no weight stays no weight', () => {
  assert.deepEqual(carryOn([row(40, 10, true), row(0, 10)], 0, false, 'kg')[1], row(40 + weightStep.kg, 10));
  assert.deepEqual(carryOn([row(0, 15, true), row(0, 10)], 0, false, 'lb')[1], row(0, 15));
});

test('any set can be taken away, and Undo puts it back in its place exactly as it was (GYM-441)', () => {
  const rows = [row(180, 20, true), row(230, 20, true), row(270, 15)];
  const result = removeAt(rows, 1)!;
  assert.deepEqual(result.rows, [rows[0], rows[2]]);
  assert.deepEqual(putBack(result.rows, result.taken), { rows, index: 1 });
  assert.equal(removeAt([rows[0]], 0), null);
  // A half set stays last, and is never the only one left.
  const half = { ...row(100, 8), half: true };
  assert.equal(removeAt([rows[0], half], 0), null);
  assert.deepEqual(removeAt([rows[0], half], 1)!.rows, [rows[0]]);
  assert.deepEqual(putBack([rows[0], half], { row: rows[1], index: 4 }), { rows: [rows[0], rows[1], half], index: 1 });
  assert.equal(putBack(Array(20).fill(rows[0]), { row: rows[1], index: 1 }), null);
});

test('pounds to kilos and back gives the same number, and last time shows in the unit being used (GYM-432)', () => {
  assert.equal(changeUnit(155, 'lb', 'kg'), 70.3);
  assert.equal(changeUnit(0, 'lb', 'kg'), 0);
  for (let weight = 2.5; weight <= 1000; weight += 2.5) {
    assert.equal(Math.round(changeUnit(changeUnit(weight, 'lb', 'kg'), 'kg', 'lb') / 2.5) * 2.5, weight);
  }
  const workout = { name: '', groups: [], finishedAt: 1, exercises: [{ id: 'a', name: 'A', sets: [{ ...row(155, 8), done: true }] }] };
  assert.equal(lastFinished([{ ...workout, units: 'lb' as const }], 'a', 'kg')!.weight, 70.3);
  assert.equal(lastFinished([{ ...workout, units: 'lb' as const }], 'a', 'lb')!.weight, 155);
  assert.equal(lastFinished([workout], 'a', 'kg')!.weight, 155);
});

test('last time keeps the minutes of an exercise logged by time (GYM-471)', () => {
  const workout = { name: '', groups: [], finishedAt: 5, exercises: [{ id: 'run', name: 'Run', sets: [{ weight: 0, reps: 0, minutes: 42, done: true }] }] };
  assert.deepEqual(lastFinished([workout], 'run', 'lb')?.rows, [{ weight: 0, reps: 0, minutes: 42 }]);
});

test('GYM-915: up to 20 sets, no more', () => {
  const twenty = rowsForCount([row(100, 5)], 20);
  assert.equal(twenty.length, 20);
  assert.equal(addOne(twenty), null);
  assert.equal(addOne(twenty.slice(1))?.rows.length, 20);
  assert.equal(addOne(rowsForCount([row(100, 5)], 19.5)), null, '20.5 is too many');
  assert.deepEqual(parseCount('20'), { value: 20 });
  assert.deepEqual(parseCount('21'), { error: 'The most is 20 sets.' });
  const gone = removeAt(twenty, 4)!;
  assert.equal(putBack(gone.rows, gone.taken)?.rows.length, 20);
  assert.equal(putBack(twenty, gone.taken), null);
});
