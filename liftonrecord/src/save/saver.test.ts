/** Unit test of writing the loop to the device (GYM-459): a full phone is told, tried again, and never loses old workouts. */

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSaver, isFull, type SaveStatus } from './saver';

const full = () => Object.assign(new Error('Error code 13: database or disk is full'), { name: 'Error' });
const wait = (ms: number) => new Promise((next) => setTimeout(next, ms));

function phone(shorter?: () => string) {
  const it = { room: true, app: 'a', disk: '', puts: 0, said: [] as SaveStatus[] };
  const saver = createSaver({
    put: async (text) => {
      it.puts += 1;
      if (!it.room && text !== 'short') throw full();
      it.disk = text;
    },
    copy: () => ({ text: it.app, same: it.app }),
    shorter,
    onStatus: (status) => it.said.push(status),
    retryMs: 20,
  });
  return { it, saver };
}

test('a full phone is told, and what was logged meanwhile is saved by itself once there is room', async () => {
  const { it, saver } = phone();
  await saver.save();
  it.room = false;
  it.app = 'a, set 1';
  await saver.save();
  assert.equal(it.said.at(-1), 'full');
  assert.equal(it.disk, 'a');
  it.app = 'a, set 1, set 2';
  await wait(50);
  assert.equal(it.said.at(-1), 'full');
  it.room = true;
  await wait(50);
  assert.equal(it.said.at(-1), 'ok');
  assert.equal(it.disk, 'a, set 1, set 2');
  const puts = it.puts;
  await wait(50);
  assert.equal(it.puts, puts, 'it stops trying once saved');
});

test('a phone never writes a shortened history; a browser does', async () => {
  const onPhone = phone();
  onPhone.it.room = false;
  await onPhone.saver.save();
  assert.equal(onPhone.it.disk, '');
  onPhone.it.room = true;
  await wait(50);
  const browser = phone(() => 'short');
  browser.it.room = false;
  await browser.saver.save();
  assert.equal(browser.it.disk, 'short');
  assert.equal(browser.it.said.at(-1), 'ok');
});

test('an unchanged copy is not written again, and going back to what is saved ends the warning', async () => {
  const { it, saver } = phone();
  saver.known('a');
  await saver.save();
  assert.equal(it.puts, 0);
  it.room = false;
  it.app = 'b';
  await saver.save();
  it.app = 'a';
  await saver.save();
  assert.equal(it.said.at(-1), 'ok');
});

test('no room is told apart from other problems', () => {
  assert.equal(isFull(full()), true);
  assert.equal(isFull(Object.assign(new Error('x'), { name: 'QuotaExceededError' })), true);
  assert.equal(isFull(new Error('Error code 5: database is locked')), false);
});

test('an import is written before it is shown, and a full phone leaves everything as it was (GYM-430)', async () => {
  const { it, saver } = phone(() => 'short');
  it.app = 'mine';
  await saver.save();
  const add = () => saver.addFirst(() => ({ text: `${it.app}, imported`, same: `${it.app}, imported` }), () => (it.app += ', imported'));
  it.room = false;
  assert.equal(await add(), 'full');
  assert.deepEqual([it.app, it.disk], ['mine', 'mine']);
  it.room = true;
  assert.equal(await add(), 'ok');
  assert.deepEqual([it.app, it.disk], ['mine, imported', 'mine, imported']);
  const puts = it.puts;
  await saver.save();
  assert.equal(it.puts, puts, 'it is not written a second time');
});
