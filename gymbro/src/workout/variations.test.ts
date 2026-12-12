/**
 * GYM-907: Variations of this. Checks the rule on the whole library (all 2,871 exercises) and on small made-up lists.
 * Run by scripts/check-variations.py, ten times. GYM_APP points at the gymbro folder so the data files can be read.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import {
  easierAndHarder,
  kindOf,
  rankedVariations,
  sharedScore,
  variationLimit,
  variationMinimum,
  variationsOf,
  type Variation,
  type VariationFacts,
  type VariationKind,
  type VariationOptions,
} from './variations';

const app = process.env.GYM_APP ?? process.cwd();
const read = (path: string) => JSON.parse(readFileSync(join(app, path), 'utf8'));
const facts = read('src/data/exercise-variations.json') as VariationFacts;
const groups = read('src/data/exercise-groups.json') as Record<string, [number, number]>;
const names = new Map((read('src/data/exercise-index.json') as [string, string, string[]][]).map(([id, name]) => [id, name]));
const groupNames = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching'];

const library: VariationOptions = {
  group: (id) => (groups[id] ? groupNames[groups[id][0]] : undefined),
  name: (id) => names.get(id) ?? id,
  available: (id) => Boolean(groups[id] && names.has(id)),
};
const ids = Object.keys(facts.x).filter((id) => library.available!(id));
const tier: Record<VariationKind, number> = { 'Same equipment': 0, 'Other equipment': 1, Easier: 2, Harder: 2, 'Same muscle group': 3 };

/** What the Exercise page shows: Easier and Harder cards, and the Variations row without those two. */
function fresh(id: string) {
  const steps = easierAndHarder(id, facts, library);
  const exclude = [steps.easier, steps.harder].filter((x): x is string => Boolean(x));
  return { steps, exclude, row: variationsOf(id, facts, { ...library, exclude }) };
}
const pages = new Map<string, ReturnType<typeof fresh>>();
function page(id: string) {
  if (!pages.has(id)) pages.set(id, fresh(id));
  return pages.get(id)!;
}

test('the library facts cover every exercise with a difficulty, equipment and main muscle', () => {
  assert.equal(Object.keys(facts.x).length, 2871);
  assert.equal(ids.length, 2871, 'every exercise in the facts can be opened in the app');
  for (const id of ids) {
    const [difficulty, equipment, targets] = facts.x[id];
    assert.ok([0, 1, 2].includes(difficulty), `${id} difficulty`);
    assert.ok(facts.equipment[equipment], `${id} equipment`);
    assert.ok(targets.length > 0 && facts.muscles[targets[0]], `${id} main muscle`);
  }
});

test('every one of the 2,871 exercises shows at least 3 variations, never itself, never twice', () => {
  let short = 0;
  for (const id of ids) {
    const { exclude, row } = page(id);
    const seen = new Set(row.map((v) => v.id));
    if (row.length < variationMinimum) short += 1;
    assert.ok(row.length <= variationLimit, `${id} lists ${row.length}`);
    assert.ok(!seen.has(id), `${id} lists itself`);
    assert.equal(seen.size, row.length, `${id} lists one exercise twice`);
    for (const x of exclude) assert.ok(!seen.has(x), `${id} repeats its Easier or Harder card ${x}`);
    for (const v of row) assert.ok(library.available!(v.id), `${id} lists ${v.id}, which the app cannot open`);
  }
  assert.equal(short, 0, `${short} exercises show fewer than 3 variations`);
});

test('the row follows the ticket order and every card has the right kind', () => {
  for (const id of ids) {
    const base = facts.x[id];
    const { row } = page(id);
    let last = -1;
    for (const v of row) {
      assert.ok(tier[v.kind] >= last, `${id}: ${v.kind} came after a later step`);
      last = tier[v.kind];
      const other = facts.x[v.id];
      if (v.kind === 'Same muscle group') {
        assert.equal(library.group(v.id), library.group(id), `${id}: ${v.id} is not in the same muscle group`);
        continue;
      }
      assert.equal(other[2][0], base[2][0], `${id}: ${v.id} has another main muscle`);
      assert.equal(kindOf(base, other), v.kind, `${id}: ${v.id} labelled ${v.kind}`);
      if (v.kind === 'Same equipment') assert.ok(other[1] === base[1] && other[0] === base[0]);
      if (v.kind === 'Other equipment') assert.ok(other[1] !== base[1] && other[0] === base[0]);
      if (v.kind === 'Easier') assert.equal(other[0], base[0] - 1);
      if (v.kind === 'Harder') assert.equal(other[0], base[0] + 1);
    }
    // The muscle group fill only comes in when steps 1 to 3 found fewer than three.
    const fill = row.filter((v) => v.kind === 'Same muscle group').length;
    if (fill) assert.ok(row.length - fill < variationMinimum, `${id} filled from the muscle group with ${row.length - fill} rule matches`);
  }
});

test('Easier is one step easier and Harder one step harder, for the same main muscle', () => {
  let easier = 0;
  let harder = 0;
  for (const id of ids) {
    const base = facts.x[id];
    const { steps } = page(id);
    if (steps.easier) {
      easier += 1;
      assert.equal(facts.x[steps.easier][0], base[0] - 1);
      assert.equal(facts.x[steps.easier][2][0], base[2][0]);
    } else {
      assert.ok(!rankedVariations(id, facts, library).some((v) => v.kind === 'Easier'), `${id} has an easier one but no card`);
    }
    if (steps.harder) {
      harder += 1;
      assert.equal(facts.x[steps.harder][0], base[0] + 1);
      assert.equal(facts.x[steps.harder][2][0], base[2][0]);
    }
    assert.notEqual(steps.easier, id);
    assert.notEqual(steps.harder, id);
  }
  assert.ok(easier > 1000 && harder > 1000, `easier ${easier}, harder ${harder}`);
});

// Small made-up library: muscles 0 chest, 1 triceps, 2 front deltoid, 3 lats; equipment 0 barbell, 1 dumbbell.
const small: VariationFacts = {
  muscles: ['pec', 'triceps', 'ant_deltoid', 'lats'],
  equipment: ['Barbell', 'Dumbbell'],
  x: {
    bench: [1, 0, [0, 1], [2]],
    'incline-bench': [1, 0, [0], [2]],
    'close-bench': [1, 0, [0, 1], [2]],
    'db-press': [1, 1, [0, 1], [2]],
    'db-fly': [1, 1, [0], []],
    'push-up': [0, 0, [0], [1, 2]],
    'knee-push-up': [0, 0, [0], []],
    'ring-dip': [2, 1, [0], [1]],
    'one-arm-push-up': [2, 0, [0], []],
    'very-easy': [0, 1, [3], []],
    row: [1, 0, [3], []],
    pulldown: [1, 0, [3], []],
  },
};
const smallGroups: Record<string, string> = { row: 'Back', pulldown: 'Back', 'very-easy': 'Back' };
const smallOptions: VariationOptions = { group: (id) => smallGroups[id] ?? 'Chest', name: (id) => id };
const list = (out: Variation[]) => out.map((v) => `${v.id}:${v.kind}`);

test('a made-up list comes out in the exact ticket order', () => {
  assert.deepEqual(list(variationsOf('bench', small, { ...smallOptions, limit: 20 })), [
    // Same equipment: close-bench shares triceps (2) and the front deltoid (1), incline-bench only the deltoid (1).
    'close-bench:Same equipment',
    'incline-bench:Same equipment',
    // Other equipment: db-press shares more than db-fly.
    'db-press:Other equipment',
    'db-fly:Other equipment',
    // One step easier or harder, same equipment first, then the most shared, then A to Z.
    'push-up:Easier',
    'knee-push-up:Easier',
    'one-arm-push-up:Harder',
    'ring-dip:Harder',
  ]);
  assert.equal(sharedScore(small.x.bench, small.x['close-bench']), 3);
  assert.equal(sharedScore(small.x.bench, small.x['incline-bench']), 1);
  assert.deepEqual(list(variationsOf('bench', small, smallOptions)).length, variationLimit);
  assert.deepEqual(easierAndHarder('bench', small, smallOptions), { easier: 'push-up', harder: 'one-arm-push-up' });
  // Two steps apart is not a variation: knee-push-up (Beginner) never lists ring-dip (Advanced) by the rule.
  assert.ok(!rankedVariations('knee-push-up', small, smallOptions).some((v) => v.id === 'ring-dip'));
});

test('hand-picked entries win and the rule fills the rest', () => {
  const handPicked = { bench: ['db-fly', 'bench', 'missing', 'row', 'db-fly'] };
  assert.deepEqual(list(variationsOf('bench', small, { ...smallOptions, handPicked, limit: 4 })), [
    'db-fly:Other equipment',
    'row:Same muscle group',
    'close-bench:Same equipment',
    'incline-bench:Same equipment',
  ]);
  // Without a hand-picked list for the exercise, the rule alone decides.
  assert.deepEqual(variationsOf('db-press', small, { ...smallOptions, handPicked }), variationsOf('db-press', small, smallOptions));
});

test('fewer than three by the rule: the same muscle group fills to three, sharing the main muscle first', () => {
  const back: VariationFacts = {
    ...small,
    x: { ...small.x, shrug: [1, 0, [2], [3]], 'neck-curl': [1, 0, [1], []] },
  };
  const backGroups: Record<string, string> = { ...smallGroups, shrug: 'Back', 'neck-curl': 'Back' };
  const options: VariationOptions = { group: (id) => backGroups[id] ?? 'Chest', name: (id) => id };
  // row has two rule matches (pulldown, very-easy); shrug fills the third because the lats help in it.
  assert.deepEqual(list(variationsOf('row', back, options)), ['pulldown:Same equipment', 'very-easy:Easier', 'shrug:Same muscle group']);
  // With pulldown left out there is one rule match, so the group fills two: shrug (helped by the lats) before neck-curl.
  assert.deepEqual(list(variationsOf('row', back, { ...options, exclude: ['pulldown'] })), [
    'very-easy:Easier',
    'shrug:Same muscle group',
    'neck-curl:Same muscle group',
  ]);
  // Enough rule matches: no fill at all.
  assert.ok(!variationsOf('bench', back, options).some((v) => v.kind === 'Same muscle group'));
});

test('unknown, excluded and unavailable exercises', () => {
  assert.deepEqual(variationsOf('nope', small, smallOptions), []);
  assert.deepEqual(easierAndHarder('nope', small, smallOptions), { easier: undefined, harder: undefined });
  const out = variationsOf('bench', small, { ...smallOptions, exclude: ['close-bench'], available: (id) => id !== 'db-press' });
  assert.ok(!out.some((v) => v.id === 'close-bench' || v.id === 'db-press' || v.id === 'bench'));
  assert.equal(kindOf(small.x.bench, small.x.row), null);
});

test('the same exercise always gets the same row', () => {
  for (const id of ids.filter((_, i) => i % 97 === 0)) assert.deepEqual(fresh(id), page(id));
});
