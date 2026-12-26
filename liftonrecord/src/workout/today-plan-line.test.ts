import assert from 'node:assert/strict';
import { test } from 'node:test';

import { todayPlanLine } from './today-plan-line';

test('GYM-281: today line lists the picked groups in tile order, ten runs', () => {
  for (let run = 0; run < 10; run += 1) {
    assert.equal(todayPlanLine(['Back', 'Chest'], []), 'Chest and Back');
    assert.equal(todayPlanLine(['Chest'], ['Legs']), 'Chest');
    assert.equal(todayPlanLine(['Legs', 'Chest', 'Core'], []), 'Chest, Legs and Core');
    assert.equal(todayPlanLine([], ['Back', 'Chest', 'Back', undefined]), 'Chest and Back');
    assert.equal(todayPlanLine([], []), '');
    assert.equal(todayPlanLine(['Chest', 'Chest'], []), 'Chest');
    assert.equal(todayPlanLine(['Mobility', 'Arms'], []), 'Arms and Mobility');
  }
});
