import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

import { chosenGroups, enterList, getDown, getPlace, pageSize, searchDone, setDown, setPlace, startListOver } from './list-place';

const leave = (groups: string[]) => setPlace({ groups });

beforeEach(() => {
  startListOver();
  enterList(['Chest']);
});

test('coming back with the same muscle groups changes nothing', () => {
  setPlace({ find: 'cable', equipment: '3', shown: 120, ownChecks: ['Back'] });
  setDown(2500);
  leave(['Chest']);
  const before = getPlace();
  enterList(['Chest']);
  assert.equal(getPlace(), before);
  assert.equal(getDown(), 2500);
});

test('other muscle groups: the list follows them from its top, the search and the other filters stay', () => {
  setPlace({ find: 'cable', starredOnly: true, shown: 120, ownChecks: ['Chest'] });
  setDown(2500);
  enterList(['Back', 'Legs']);
  const { find, starredOnly, shown, ownChecks, findGroups } = getPlace();
  assert.deepEqual([find, starredOnly, shown, ownChecks, findGroups, getDown()], ['cable', true, pageSize, null, ['Back', 'Legs'], 0]);
  enterList([]);
  assert.deepEqual(getPlace().ownChecks, [], 'none chosen lists every exercise');
});

test('a muscle group that joined through a pick is not a choice, so it does not move the list', () => {
  assert.deepEqual(chosenGroups({ selectedGroups: ['Chest', 'Arms'], groupsFromPicks: ['Arms'] }), ['Chest']);
});

test('adding clears the search and goes to the top; with no search the place stays', () => {
  setPlace({ equipment: '3', shown: 80 });
  setDown(900);
  searchDone();
  assert.deepEqual([getDown(), getPlace().shown], [900, 80]);
  setPlace({ find: 'row' });
  searchDone();
  assert.deepEqual([getPlace().find, getPlace().equipment, getPlace().shown, getDown()], ['', '3', pageSize, 0]);
});

test('Finish and Stop start the list over', () => {
  setPlace({ find: 'row', neverOnly: true });
  startListOver();
  assert.deepEqual([getPlace().find, getPlace().neverOnly, getPlace().groups], ['', false, null]);
});
