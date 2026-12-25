import assert from 'node:assert/strict';
import { test } from 'node:test';

import { armsTag, pplTag } from './ppl-tag';

test('GYM-933: Push, Pull, Legs tags follow the ticket rule, ten runs', () => {
  for (let run = 0; run < 10; run += 1) {
    assert.equal(pplTag(['Chest', 'Shoulders', 'Arms'], [{ id: 'barbell-bench-press', group: 'Chest' }, { id: 'cable-pushdown', group: 'Arms' }]), 'Push');
    assert.equal(pplTag(['Back', 'Arms'], [{ id: 'barbell-row', group: 'Back' }, { id: 'dumbbell-curl', group: 'Arms' }]), 'Pull');
    assert.equal(pplTag(['Legs', 'Glutes']), 'Legs');
    assert.equal(pplTag(['Chest', 'Back', 'Legs']), null);
    assert.equal(pplTag(['Chest', 'Back', 'Core']), null);
    assert.equal(pplTag(['Chest', 'Shoulders']), 'Push');
    assert.equal(pplTag(['Legs', 'Core']), 'Legs');
    assert.equal(pplTag(['Core']), null);
    assert.equal(pplTag([]), null);
    assert.equal(pplTag(['Chest', 'Arms'], [{ id: 'dumbbell-curl', group: 'Arms' }]), null);
    assert.equal(pplTag(['Back', 'Legs', 'Glutes']), null);
    assert.equal(armsTag('cable-one-arm-triceps-pushdown'), 'Push');
    assert.equal(armsTag('cable-preacher-curl'), 'Pull');
    assert.equal(armsTag('front-plank'), null);
  }
});
