// Bodyweight Standing Inside Calf Raise:
// standing tall, feet hip width with the toes turned in about 20 degrees (heels apart), hands on the hips. Both heels rise
// onto the balls of the feet, short hold, slow lowering. Each foot pivots about a fixed point under the ball of the foot
// (build/families/b8-25.js calfRaise, as author-bodyweight-explosive-calf-raise.js). Bilateral.
const C = require('./families/b8-25');
const ID = 'bodyweight-standing-inside-calf-raise';
const meta = C.spec({
  id: ID, name: 'Bodyweight Standing Inside Calf Raise', url: '', bodyPart: 'Calves',
  aliases: ['Toes-in calf raise', 'Pigeon-toed heel raise', 'Internally rotated calf raise'], secondary: ['Feet and ankles'],
  mechanics: 'Isolation (ankle plantarflexion)',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['quads*', 'glute_med*', 'core'] },
  notes: { calves: 'Main target. Turning the toes in is often cued to bias the outer (lateral) gastrocnemius head; the shift is small.', quads: 'Keep the knees straight but soft.', glute_med: 'Keeps the pelvis level on the narrow base.', core: 'Holds the body tall as it rises.' },
  breathing: ['Breathe out as you rise, breathe in as you lower.', 'About 1 s up, 0.8 s hold, 1.8 s down'],
  rx: ['2-3', '15-20', '1-1-2-0', '2-4 times a week', 'Hold dumbbells, then work off a step edge for more range'],
  phases: [
    ['setup', 'Toes in', 0, 0.6, 'natural', 0.1, 'Stand tall, feet hip width, toes turned in, heels apart, hands on the hips.'],
    ['rise', 'Rise', 0.6, 1.6, 'exhale', 0.9, 'Push through the balls of the feet and lift the heels as high as you can.'],
    ['hold', 'Hold', 1.6, 2.4, 'hold', 1.0, 'Hold the top; keep the ankles straight, not rolling out.'],
    ['lower', 'Lower', 2.4, 4.2, 'inhale', 0.6, 'Lower the heels slowly to the floor.'],
    ['reset', 'Reset', 4.2, 4.6, 'natural', 0.1, 'Heels down, reset the foot angle.'],
  ],
  mistakes: [['Rolling out onto the little toes', 'Keep the weight over the big toe and the ball of the foot.'], ['Bending the knees to bounce', 'Keep the knees soft but still.'], ['Turning the toes in too far', 'About 20 degrees is enough; the knees should stay comfortable.'], ['Dropping the heels', 'Lower under control.']],
  kin: [['Ankle plantarflexion', 'Full rise onto the balls of the feet (Fujisawa et al. 2015)', ['fujisawa2015']], ['Heel height', 'About 8-10 cm at the top (clinical opinion)'], ['Foot angle', 'Toes in about 20 degrees (clinical opinion)'], ['Knee', 'Straight but not locked (Hébert-Losier et al. 2012)', ['heberlosier2012']], ['Tempo', 'Controlled rise, slow lowering (clinical opinion)']],
  sources: ['fujisawa2015', 'heberlosier2012'],
  safety: { cautions: ['Knee or hip discomfort with the toes turned in: reduce the angle.'], modify: ['Fingertips on a wall for balance.'], regressions: ['Standard standing calf raise.'], progressions: ['Hold dumbbells.', 'Single-leg toes-in raise.', 'Off a step edge.'] },
  measure: 'rootTravel', camera: 'threeQuarter',
});
module.exports = { ex: C.calfRaise(meta, { toe: -20 }) };
