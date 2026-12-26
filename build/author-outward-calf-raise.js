// Bodyweight Standing Outward Calf Raise:
// standing tall, feet hip width with the toes turned out about 30 degrees (heels close), hands on the hips. Both heels rise
// onto the balls of the feet, short hold, slow lowering. Each foot pivots about a fixed point under the ball of the foot
// (build/families/b8-25.js calfRaise, as author-bodyweight-explosive-calf-raise.js). Bilateral.
const C = require('./families/b8-25');
const ID = 'outward-calf-raise';
const meta = C.spec({
  id: ID, name: 'Outward Calf Raise', url: '', bodyPart: 'Calves',
  aliases: ['Toes-out calf raise', 'Duck-foot heel raise', 'Externally rotated calf raise'], secondary: ['Feet and ankles'],
  mechanics: 'Isolation (ankle plantarflexion)',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['quads*', 'glute_med*', 'core'] },
  notes: { calves: 'Main target. Turning the toes out is often cued to bias the inner (medial) gastrocnemius head; the shift is small.', quads: 'Keep the knees straight but soft.', glute_med: 'Keeps the pelvis level on the narrow base.', core: 'Holds the body tall as it rises.' },
  breathing: ['Breathe out as you rise, breathe in as you lower.', 'About 1 s up, 0.8 s hold, 1.8 s down'],
  rx: ['2-3', '15-20', '1-1-2-0', '2-4 times a week', 'Hold dumbbells, then work off a step edge for more range'],
  phases: [
    ['setup', 'Toes out', 0, 0.6, 'natural', 0.1, 'Stand tall, feet hip width, toes turned out, heels a little closer, hands on the hips.'],
    ['rise', 'Rise', 0.6, 1.6, 'exhale', 0.9, 'Push through the balls of the feet and lift the heels as high as you can.'],
    ['hold', 'Hold', 1.6, 2.4, 'hold', 1.0, 'Hold the top; keep the ankles straight, not rolling in or out.'],
    ['lower', 'Lower', 2.4, 4.2, 'inhale', 0.6, 'Lower the heels slowly to the floor.'],
    ['reset', 'Reset', 4.2, 4.6, 'natural', 0.1, 'Heels down, reset the foot angle.'],
  ],
  mistakes: [['Rolling in onto the big toes', 'Keep the weight centred over the ball of the foot, ankles straight.'], ['Bending the knees to bounce', 'Keep the knees soft but still.'], ['Turning the toes out too far', 'About 30 degrees is enough; the knees should stay comfortable.'], ['Dropping the heels', 'Lower under control.']],
  kin: [['Ankle plantarflexion', 'Full rise onto the balls of the feet (Fujisawa et al. 2015)', ['fujisawa2015']], ['Heel height', 'About 8-10 cm at the top (clinical opinion)'], ['Foot angle', 'Toes out about 30 degrees (clinical opinion)'], ['Knee', 'Straight but not locked (Hébert-Losier et al. 2012)', ['heberlosier2012']], ['Tempo', 'Controlled rise, slow lowering (clinical opinion)']],
  sources: ['fujisawa2015', 'heberlosier2012'],
  safety: { cautions: ['Knee or hip discomfort with the toes turned out: reduce the angle.'], modify: ['Fingertips on a wall for balance.'], regressions: ['Standard standing calf raise.'], progressions: ['Hold dumbbells.', 'Single-leg toes-out raise.', 'Off a step edge.'] },
  measure: 'rootTravel', camera: 'threeQuarter',
});
module.exports = { ex: C.calfRaise(meta, { toe: 30 }) };
