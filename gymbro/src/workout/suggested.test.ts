/// <reference types="node" />
/**
 * Node unit test for workout/suggested.ts (GYM-282, #972, fixes GYM-282.1): the suggested weight beside the
 * suggested reps, adjusted by the goal and style. Run with scripts/check-stats-server.py. Each case runs 10
 * times (GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { goals, standardFor, styleFor, styles, type GoalKey, type StyleKey } from '../workout-settings/options';

import { lastTimeText, suggestedLabel, suggestedRepsText, suggestedSets, suggestedWeightText, suggestionPlan } from './suggested';

/** Today's record for a style, the way saving that style fills the standard (GYM-183). */
function workoutFor(style: StyleKey, units: 'lb' | 'kg' = 'lb') {
  const standard = standardFor(style);
  return { standardSets: standard.standardSets, standardReps: standard.standardReps, standardRepsPerSet: standard.standardRepsPerSet, units };
}

function planFor(style: StyleKey, goal: GoalKey, units: 'lb' | 'kg' = 'lb') {
  return suggestionPlan(workoutFor(style, units), goal);
}

const bench = { weight: 155, reps: 8 };

test('the style gives each set its own reps, never the first set on every set', () => {
  for (let run = 0; run < 10; run++) {
    for (const style of styles) {
      const rows = suggestedSets(planFor(style.key, 'muscle-size'), style.repsPerSet.length, bench);
      assert.deepEqual(
        rows.map((row) => row.reps),
        style.repsPerSet,
        style.label
      );
    }
    // A pyramid also gives each set its own weight, going up as the reps come down.
    const pyramid = suggestedSets(planFor('pyramid', 'muscle-size'), 5, bench);
    const weights = pyramid.map((row) => row.weight as number);
    assert.equal(new Set(weights).size, 5, `pyramid weights ${weights}`);
    for (let i = 1; i < weights.length; i++) assert.ok(weights[i] > weights[i - 1], `pyramid weight ${i} ${weights}`);
    // 5x5 is five sets of 5 at one weight, heavier than the same person's 10-rep weight.
    const five = suggestedSets(planFor('five-by-five', 'muscle-size'), 5, bench);
    assert.deepEqual(five.map((row) => row.reps), [5, 5, 5, 5, 5]);
    assert.equal(new Set(five.map((row) => row.weight)).size, 1);
    const straight = suggestedSets(planFor('straight', 'muscle-size'), 4, bench);
    assert.ok((five[0].weight as number) > (straight[0].weight as number), `${five[0].weight} vs ${straight[0].weight}`);
  }
});

test('changing the style changes the suggestion', () => {
  for (let run = 0; run < 10; run++) {
    const seen = new Set<string>();
    for (const style of styles) {
      const rows = suggestedSets(planFor(style.key, 'muscle-size'), 5, bench);
      seen.add(rows.map((row) => `${row.weight}x${row.reps}`).join(','));
    }
    // Straight sets, pyramid, reverse pyramid and 5x5 all differ; drop sets and supersets share the straight numbers.
    assert.ok(seen.size >= 4, `only ${seen.size} different suggestions across the six styles`);
    assert.notDeepEqual(suggestedSets(planFor('pyramid', 'muscle-size'), 5, bench), suggestedSets(planFor('straight', 'muscle-size'), 5, bench));
  }
});

test('changing the goal changes the suggested weight, and never the reps', () => {
  for (let run = 0; run < 10; run++) {
    const weights = goals.map((goal) => suggestedSets(planFor('straight', goal.key), 4, bench)[0].weight as number);
    assert.equal(new Set(weights).size, goals.length, `goal weights ${weights}`);
    for (const goal of goals) {
      const rows = suggestedSets(planFor('pyramid', goal.key), 5, bench);
      assert.deepEqual(rows.map((row) => row.reps), styleFor('pyramid').repsPerSet, goal.label);
    }
    // Going for a one-rep max is the heaviest, endurance the lightest.
    const byGoal = (key: GoalKey) => suggestedSets(planFor('straight', key), 4, bench)[0].weight as number;
    assert.ok(byGoal('one-rep-max') > byGoal('strength'));
    assert.ok(byGoal('strength') > byGoal('muscle-size'));
    assert.ok(byGoal('muscle-size') > byGoal('hiit'));
    assert.ok(byGoal('hiit') > byGoal('endurance'));
  }
});

test('the weight is worked out from last time and rounded to the plates of the unit', () => {
  for (let run = 0; run < 10; run++) {
    // 155 lb x 8 is an estimated one-rep max of 196.3 lb; for 10 reps that is 147.3 lb, times 0.9 for muscle size.
    const lb = suggestedSets(planFor('straight', 'muscle-size'), 4, bench);
    assert.equal(lb[0].weight, 135);
    assert.equal(suggestedWeightText(lb[0], 'lb'), '135 lb');
    assert.equal(suggestedRepsText(lb[0]), '10 reps');
    assert.ok(lb.every((row) => (row.weight as number) % 5 === 0), `lb not on plates ${lb.map((r) => r.weight)}`);
    const kg = suggestedSets(planFor('straight', 'muscle-size', 'kg'), 4, { weight: 70, reps: 8 });
    assert.ok(kg.every((row) => ((row.weight as number) * 10) % 25 === 0), `kg not on 2.5 kg plates ${kg.map((r) => r.weight)}`);
    assert.equal(suggestedLabel(kg[0], 'kg'), `Suggested: ${suggestedWeightText(kg[0], 'kg')}, 10 reps`);
    // A heavier last time suggests more, a lighter one less.
    const heavy = suggestedSets(planFor('straight', 'muscle-size'), 4, { weight: 315, reps: 5 })[0].weight as number;
    assert.ok(heavy > (lb[0].weight as number));
    assert.ok(heavy <= 9999);
  }
});

test('with no last time the weight is words, never a made-up number', () => {
  for (let run = 0; run < 10; run++) {
    const none = suggestedSets(planFor('straight', 'muscle-size'), 4, undefined);
    assert.ok(none.every((s) => s.weight === null));
    assert.equal(suggestedWeightText(none[0], 'lb'), 'No weight yet');
    assert.equal(suggestedWeightText(none[0], 'kg'), 'No weight yet');
    assert.equal(suggestedLabel(none[0], 'lb'), 'Suggested: no weight yet, 10 reps');
    // House rule: no en dash or em dash anywhere in what the screen says.
    for (const text of [suggestedWeightText(none[0], 'lb'), suggestedLabel(none[0], 'lb'), lastTimeText({ weight: 0, reps: 10 }, 'lb', undefined)]) {
      assert.ok(!/[–—]/.test(text), `a long dash in "${text}"`);
    }
    // The style still gives the reps with no history at all.
    assert.deepEqual(suggestedSets(planFor('pyramid', 'strength'), 5, undefined).map((row) => row.reps), [10, 8, 6, 4, 2]);
  }
});

test('last time at bodyweight stays bodyweight; one rep says rep', () => {
  for (let run = 0; run < 10; run++) {
    const body = suggestedSets({ repsPerSet: [1], effort: 0.9, units: 'lb' }, 1, { weight: 0, reps: 15 });
    assert.equal(body[0].weight, 0);
    assert.equal(suggestedWeightText(body[0], 'lb'), 'Bodyweight');
    assert.equal(suggestedRepsText(body[0]), '1 rep');
  }
});

test('a set added today takes the style\'s last set; a big weight gets a comma', () => {
  for (let run = 0; run < 10; run++) {
    const more = suggestedSets(planFor('pyramid', 'muscle-size'), 7, bench);
    assert.equal(more.length, 7);
    assert.deepEqual(more.map((row) => row.reps), [10, 8, 6, 4, 2, 2, 2]);
    assert.equal(more[5].weight, more[4].weight);
    const big = suggestedSets(planFor('straight', 'one-rep-max'), 1, { weight: 1200, reps: 10 });
    assert.ok(suggestedWeightText(big[0], 'lb').includes(','), suggestedWeightText(big[0], 'lb'));
    // A standard with no per-set reps and a hand-typed count still gives one suggestion per row.
    assert.deepEqual(
      suggestedSets(suggestionPlan({ standardSets: 2, standardReps: 12, units: 'lb' }, 'hiit'), 3, bench).map((row) => row.reps),
      [12, 12, 12]
    );
  }
});

test('the line under a set says last time once', () => {
  for (let run = 0; run < 10; run++) {
    assert.equal(lastTimeText({ weight: 155, reps: 8 }, 'lb', bench), 'Same as last time');
    assert.equal(lastTimeText({ weight: 160, reps: 8 }, 'lb', bench), 'Last time: 155 lb × 8');
    assert.equal(lastTimeText({ weight: 155, reps: 10 }, 'lb', bench), 'Last time: 155 lb × 8');
    assert.equal(lastTimeText({ weight: 10, reps: 10 }, 'lb', { weight: 0, reps: 15 }), 'Last time: bodyweight × 15');
    assert.equal(lastTimeText({ weight: 0, reps: 15 }, 'lb', { weight: 0, reps: 15 }), 'Same as last time');
    assert.equal(lastTimeText({ weight: 70, reps: 8 }, 'kg', { weight: 72.5, reps: 8 }), 'Last time: 72.5 kg × 8');
    assert.equal(lastTimeText({ weight: 0, reps: 10 }, 'lb', undefined), 'Not done before');
  }
});
