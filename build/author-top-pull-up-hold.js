// Top Pull-up Hold: overhand grip a
// little wider than the shoulders on a free-standing pull-up bar; from the dead hang pull up until the chin is over the
// bar, hold the top isometrically (shoulders down, chest toward the bar, legs quiet) for about 4 s, then lower slowly to
// the hang. Bilateral. Hands planted on the bar (b6-15.js hang, the pull-up keys of author-pull-up.js).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const B = require('./families/b6-15');
const F8 = require('./families/b8-63');

const ID = 'top-pull-up-hold';
const meta = F8.spec({
  id: ID, name: 'Top Pull-up Hold', url: '', camera: 'threeQuarter',
  aliases: ['Flexed-arm hang', 'Chin-over-bar hold', 'Pull-up top isometric'], bodyPart: 'Back', secondary: ['Upper Arms (biceps)', 'Forearms (grip)'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Compound (isometric hold at the top of a pull-up)',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'infraspinatus*', 'triceps*'] },
  level: { lats: 0.8, biceps: 0.8, forearm_flexors: 0.6 },
  notes: { lats: 'Hold the upper arms pulled down to the sides with the chin over the bar.', biceps: 'Hold the elbows bent.', rhomboids_midtrap: 'Keep the shoulder blades drawn back.', post_deltoid: 'Helps hold the arms back.', forearm_flexors: 'Grip the bar.', core: 'Keeps the legs and trunk still.', infraspinatus: 'Centres the shoulder in the socket.', triceps: 'Steady the elbow.' },
  breathing: ['Breathe out as you pull up, keep breathing slowly through the hold, breathe in as you lower.', '4 s hold at the top'],
  rx: ['3-4', '3-5 holds of 5-15 s', 'Pull up, hold, 3 s down', '2-3 times a week', 'Longer holds, then full pull-ups'],
  phases: [
    ['setup', 'Dead hang', 0, 0.8, 'natural', 0.25, 'Hang from the bar, hands a little wider than the shoulders, palms facing away.'],
    ['pull', 'Pull up', 0.8, 2.2, 'exhale', 0.9, 'Pull the shoulders down and drive the elbows down until the chin is over the bar.'],
    ['hold', 'Hold the top', 2.2, 6.2, 'natural', 1.0, 'Hold with the chin over the bar, chest up, shoulders down, legs still.'],
    ['lower', 'Lower slowly', 6.2, 8.4, 'inhale', 0.6, 'Lower slowly to straight arms.'],
    ['rest', 'Hang', 8.4, 9.0, 'natural', 0.25, 'Dead hang, then repeat.'],
  ],
  kin: [['Elbow flexion', 'Fully bent with the chin over the bar (from the exercise name)'], ['Chin height', 'Chin above the bar (clinical opinion)'], ['Shoulder blades', 'Down and back in the hold (clinical opinion)'], ['Grip width', 'A little wider than the shoulders (clinical opinion)'], ['Tempo', 'About 4 s hold, slow lowering (clinical opinion)']],
  mistakes: [['Chin poking forward to get over the bar', 'Pull the chest to the bar; the neck stays long.'], ['Shoulders shrugging up in the hold', 'Pull the shoulders down away from the ears.'], ['Legs kicking', 'Keep the legs still, slightly forward.'], ['Dropping out of the hold', 'Lower slowly under control.']],
  sources: [], planted: ['arm_r', 'arm_l'], measure: 'rootTravel',
  safety: { cautions: ['Elbow or shoulder pain: shorter holds, or start from a box at the top.'], regressions: ['Jump to the top and hold.', 'Band-assisted top hold.'], progressions: ['Longer holds.', 'Hold at 90 degrees of elbow bend too.'] },
});
const GZ = 26, TILT = 6;
const Hh = B.hang({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(TILT), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20] });
const K = B.pullKeys({ topFlex: 142, topPitch: 7, hangFlex: 8 });
K.top2 = Object.assign({}, K.top, { flex: 141, legs: B.legs(17, 29, -28) });
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = Hh.solveKey(k);
const keyframes = [['hang', 0], ['hang', 0.8], ['scap', 1.05], ['m1', 1.4], ['m2', 1.7], ['m3', 1.95], ['top', 2.2], ['top2', 3.4], ['top', 4.6], ['top2', 5.6], ['top', 6.2], ['m3', 6.7], ['m2', 7.2], ['m1', 7.75], ['scap', 8.15], ['hang', 8.4], ['hang', 9.0]].map(([pose, t]) => ({ t, pose }));
const ex = H.module_(meta, Hh.contacts, poses, keyframes);
ex.props = [Hh.PB.prop];
Hh.pin(ex);
const rep = B.hangCheck(ex, Hh);
const Wt = L.fk(poses.top, Hh.contacts), Wh = L.fk(poses.hang, Hh.contacts);
const chin = ['jaw', 'head'].reduce((m, id) => Math.min(m, H.bottomOf(Wt, id)), 1e9);
const set = F8.trySet(ex);
set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(Wh))}° in the dead hang`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(Wt))}° in the hold`);
set('Chin height', 'setup', 'Below the bar'); set('Chin height', 'peak', `Lowest point of the jaw ${r1(chin - 212)} cm relative to the bar height`);
set('Shoulder blades', 'setup', `Elevated (elevate ${K.hang.sc.elevate}) in the hang`); set('Shoulder blades', 'peak', `Down and back (elevate ${K.top.sc.elevate}, protract ${K.top.sc.protract})`);
set('Grip width', 'setup', `Overhand, grip points ${2 * GZ} cm apart`); set('Grip width', 'peak', 'Unchanged (hands planted on the bar)');
set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', '1.4 s up, 4 s hold, 2.2 s down');
F8.dashKin(ex);
require('./families/b6-14').fitMeasure(ex, 'rootTravel');
console.log(`Top Pull-up Hold: wrote ${L.write(ex)}\n  chin-bar ${r1(chin - 212)} ${JSON.stringify(rep)}`);
B.hangGate(rep);
