import assert from 'node:assert/strict';
import { test } from 'node:test';

import { areasFor, bodyPictureUris, bodySvg, shownGroups, viewsFor } from './body-picture';

const orange = (svg: string) => (svg.match(/#FF7A1A/g) ?? []).length;

test('GYM-929: push, pull, legs and full body light the right groups, ten runs', () => {
  for (let run = 0; run < 10; run += 1) {
    const push = ['Chest', 'Shoulders', 'Arms'];
    const pull = ['Back', 'Arms'];
    const legs = ['Legs', 'Glutes'];
    const full = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core'];
    assert.deepEqual(viewsFor(push), ['front']);
    assert.deepEqual(viewsFor(pull), ['back']);
    assert.deepEqual(viewsFor(legs), ['back']);
    assert.deepEqual(viewsFor(full), ['front', 'back']);
    assert.deepEqual(viewsFor([]), ['front']);
    assert.deepEqual(viewsFor(['Cardio']), ['front']);
    for (const groups of [push, pull, legs, full, ['Core'], ['Chest', 'Back', 'Core']]) {
      assert.deepEqual(shownGroups(groups), groups, `every group shows: ${groups.join(', ')}`);
    }
    assert.deepEqual(areasFor(push), ['chest', 'shoulders', 'upperarms', 'forearms']);
    assert.deepEqual(areasFor(['Arms', 'Arms']), ['upperarms', 'forearms']);
    // Nothing lit: no orange at all. Chest: the two chest plates. Legs: two thighs and two calves.
    assert.equal(orange(bodySvg('front', [])), 0);
    assert.equal(orange(bodySvg('front', areasFor(['Chest']))), 2);
    assert.equal(orange(bodySvg('back', areasFor(['Chest']))), 0, 'chest is hidden from the back');
    assert.equal(orange(bodySvg('front', areasFor(['Legs']))), 4);
    assert.equal(orange(bodySvg('front', areasFor(['Back']))), 0, 'back is hidden from the front');
    assert.ok(orange(bodySvg('back', areasFor(['Back', 'Glutes']))) >= 3);
    const uris = bodyPictureUris(full);
    assert.equal(uris.length, 2);
    assert.ok(uris.every((item) => item.uri.startsWith('data:image/svg+xml;utf8,%3Csvg')));
  }
});
