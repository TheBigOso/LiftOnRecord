// Power Sled Rear Batwing: facing a loaded power
// sled (prop kind 'sled', type power_sled, style drag: a handle bar with straps to the sled's front ring) and walking
// backward to drag it, the arms held in the "batwing" position: hands pulled in to the front of the lower chest, elbows
// bent and drawn back and out like the top of a row, shoulder blades squeezed, held there for the whole walk while the
// legs do the dragging (hips sat back, knees bent, short backward steps on the balls of the feet). The steps are the
// b4-power forward gait played backward in time; the sled follows the hands along the floor. Bilateral. Family
// build/families/b8-30.js sledWalkArms (a copy of gear-g3lower.js sledWalk with the row-hold arm key).
const L = require('./lib');
const { V, r1 } = L;
const K = require('./families/b7-06');
const P = require('./families/b8-30');
const H = require('./families/hips');

const ID = 'power-sled-rear-batwing';
K.writeMeta({
  id: ID, name: 'Power Sled Rear Batwing', url: '', noCable: true,
  aliases: ['Backward sled drag with row hold', 'Sled batwing drag', 'Reverse sled walk, arms in a row hold'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Upper back', 'Calves', 'Glutes'], equipment: ['Power sled', 'Strap handle'],
  difficulty: 'Intermediate', mechanics: 'Compound', plane: 'Sagittal', camera: 'threeQuarter',
  muscles: { target: ['quads*'], synergist: ['calves*', 'glute_max*', 'rhomboids_midtrap*', 'post_deltoid*'], stabilizer: ['core', 'spinal_extensors*', 'biceps*', 'lats*', 'forearm_flexors*'], lengthened: [] },
  notes: { quads: 'Prime movers: straighten the knees with each backward step to drag the sled (clinical opinion; backward sled drags are a quad-dominant drill).', calves: 'Push off the balls of the feet.', glute_max: 'Helps drive each step.', rhomboids_midtrap: 'Hold the shoulder blades squeezed in the batwing position.', post_deltoid: 'Hold the elbows back.', core: 'Braces the trunk against the forward pull.', spinal_extensors: 'Keep the back flat while sitting back.', biceps: 'Hold the elbows bent.', lats: 'Hold the arms back.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe steadily; brace before each set of steps.', 'One breath about every two steps'],
  rx: ['4-6', '20-30 m per set', 'Continuous short steps', '1-2 times a week', 'Add distance, then load'],
  phases: [
    ['setup', 'Sit back, row the handle in', 0.6, 'Face the sled with the straps taut, sit the hips back and row the handle in to the lower chest, elbows back and out.'],
    ['walk', 'Walk backward', 3.6, 'Take short quick steps backward on the balls of the feet, holding the batwing squeeze the whole way.'],
    ['finish', 'Feet together', 0.8, 'Bring the feet together, keep the hold, then continue.'],
  ],
  breaths: ['inhale', 'natural', 'natural'], efforts: [0.4, 1, 0.5],
  mistakes: [['Arms drifting long', 'Keep the handle pulled in to the chest with the elbows back.'], ['Standing up tall', 'Keep the hips sat back and the knees bent.'], ['Long reaching steps', 'Short, quick steps on the balls of the feet.'], ['Rounding the upper back', 'Chest up, shoulder blades squeezed.']],
  kin: [['Step length', 'Short backward steps (clinical opinion)'], ['Cadence', 'Quick, continuous steps (clinical opinion)'], ['Body lean', 'Hips sat back, trunk upright to slightly back (clinical opinion)'], ['Arms', 'Row hold: hands at the lower chest, elbows bent and back (clinical opinion)', ['fenwick2009']], ['Sled', 'Straps from the sled\'s front ring to the handle (equipment design)']],
  sources: ['fenwick2009', 'escamilla1998'],
  safety: { cautions: ['Clear the path behind you before walking backward.', 'Knee pain: shorten the steps or lighten the sled.'], modify: ['Lighter sled.'], regressions: ['Backward sled drag with long arms.', 'Backward walking without load.'], progressions: ['Heavier sled.', 'Longer distance.'] },
  measure: ['rootTravel', 60, 100], planted: ['leg_r', 'leg_l'],
});
const arm = {
  w: (W) => [W.shoulder_r.p[0] + 16, +(process.env.HY ?? 108), 10],
  elbow: (W) => V.add(W.shoulder_r.p, V.scale(V.norm([-0.6, -0.55, 0.58]), L.UA)), thumb: [0, 0, -1], elbowW: 0.8,
};
P.sledWalkArms(ID, { style: 'drag', step: 38, period: 0.62, pitch: 6, knee: 34, arm, after: (ex, { W0, Wm }) => {
  const set = H.setKin(ex), el = (W) => V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
  set('Arms', 'setup', `Hands at the lower chest, elbows ${K.deg(180 - el(W0))} bent and ${r1(W0.shoulder_r.p[0] - W0.elbow_r.p[0])} cm behind the shoulders`); set('Arms', 'peak', 'Held still through the walk');
} });
