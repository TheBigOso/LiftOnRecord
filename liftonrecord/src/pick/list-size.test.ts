/** The exercise list sizes (GYM-448). Run: node --test src/pick/list-size.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { listSizeFor, listSizes, pictureSide, tileLines } from './list-size';

test('every size is read back as itself, and anything else becomes small', () => {
  for (const { key } of listSizes) assert.equal(listSizeFor(key), key);
  for (const other of [undefined, '', 'huge']) assert.equal(listSizeFor(other), 'small');
});

test('the picture grows from small to medium to large, also on a narrow phone', () => {
  for (const width of [320, 390, 412, 1440]) {
    assert.ok(pictureSide('small', width) < pictureSide('medium', width));
    assert.ok(pictureSide('medium', width) < pictureSide('large', width));
  }
  assert.equal(pictureSide('large', 1440), 160);
});

test('tiles keep the order of the list and lose none', () => {
  const list = [1, 2, 3, 4, 5];
  assert.deepEqual(tileLines(list, 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(tileLines(list, 4).flat(), list);
  assert.deepEqual(tileLines([], 2), []);
});
