// Dumbbell Standing Single Arm Arnold Press.
// Standing tall, feet hip width (planted), one dumbbell in the right hand in front of the shoulder at
// chin height, palm toward you, elbow in front; the left hand rests on the hip. The right elbow opens out to the side while
// the palm turns forward and the dumbbell presses overhead to a nearly straight arm, then the movement reverses. Arm keys
// shared with the standing Arnold press (author-dumbbell-standing-arnold-press.js). Authored on the right.
const L = require('./lib');
const { V, clone } = L;
const B = require('./families/b8-43');
const A = require('./author-dumbbell-standing-arnold-press');
const { base, P } = A;
const { S, H } = B;

const meta = B.meta({
  id: 'dumbbell-standing-single-arm-arnold-press', name: 'Dumbbell Standing Single Arm Arnold Press', url: '',
  aliases: ['One-arm standing Arnold press', 'Single-arm Arnold press', 'Standing unilateral Arnold press'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)', 'Core (obliques)'], equipment: ['Dumbbell (one)'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow, with forearm rotation)', plane: 'Multiplanar', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['ant_deltoid_r', 'lat_deltoid_r'], synergist: ['triceps_r', 'pec_r', 'upper_traps_r', 'serratus_r'], stabilizer: ['infraspinatus_r', 'post_deltoid_r', 'obliques*', 'core'] },
  notes: {
    ant_deltoid_r: 'Works through the whole rep and most at the start, with the elbow in front; pressing gave the highest anterior deltoid activity of the exercises tested (Campos 2020).',
    lat_deltoid_r: 'Takes over as the elbow opens out to the side during the turn and press (clinical opinion).',
    triceps_r: 'Straightens the elbow from the deeply bent start to the top.', pec_r: 'The clavicular head helps at the start, with the elbow in front of the chest.',
    upper_traps_r: 'Upward rotation of the shoulder blade overhead.', serratus_r: 'Upward rotation of the shoulder blade so the arm can finish overhead.',
    infraspinatus_r: 'Rotator cuff: controls the turn of the upper arm.', post_deltoid_r: 'Steadies the shoulder as the arm rotates out.',
    'obliques*': 'Resist the side lean of a one-arm load: unilateral and standing presses raise trunk muscle demand (Saeterbakken 2012).', core: 'Holds the trunk tall and still.',
  },
  breathing: ['Breathe out as you turn and press, breathe in as the dumbbell comes down.', 'About 1.8 s up, short pause, about 2.5 s down'],
  rx: ['3', '6-10 each arm', 'Controlled, about 2 s up and 2-3 s down', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Palm toward you, chin height', 0, 0.8, 'inhale', 0.25, 'Stand tall, feet hip width, knees soft. Dumbbell at chin height in the right hand, palm facing you, elbow in front; left hand on the hip.'],
    ['press', 'Turn and press', 0.8, 2.6, 'exhale', 1, 'Breathe out, open the elbow out to the side and turn the palm forward as you press up.'],
    ['top', 'Overhead', 2.6, 3.0, 'hold', 0.8, 'Arm nearly straight overhead, palm forward, ribs down, no lean to the left.'],
    ['lower', 'Lower and turn back', 3.0, 5.5, 'inhale', 0.6, 'Lower slowly, turning the palm back toward you and bringing the elbow in front.'],
    ['reset', 'Reset', 5.5, 6.3, 'hold', 0.25, 'Brief pause at chin height and repeat; switch arms after the set.']],
  mistakes: [['Leaning away from the dumbbell', 'Brace the trunk and keep the shoulders level; lighten the load.'],
    ['Rotating first, then pressing', 'Blend the turn and the press into one smooth arc.'], ['Arching the low back', 'Squeeze the glutes and keep the ribs down.']],
  kin: [['Shoulder elevation', 'Upper arm in front at about chest height to about 160-170 degrees overhead (clinical opinion)'],
    ['Elbow flexion', 'Deeply bent at the start to nearly straight at the top (clinical opinion)'],
    ['Forearm rotation', 'Palm toward the face at the start, palm forward at the top (clinical opinion)'],
    ['Trunk', 'Upright, no side lean; one-arm standing presses raise trunk muscle demand', ['saeterbakken2012']]],
  sources: ['campos2020', 'saeterbakken2012', 'saeterbakken2013'],
  safety: { cautions: ['A pinching feeling in the front or top of the shoulder during the turn is a reason to stop.', 'No study measured the Arnold press directly; the muscle roles are inferred from shoulder press EMG and anatomy.'],
    modify: ['Shoulder pain in the opening turn: press with the palm facing in.'], regressions: ['Seated single-arm Arnold press.', 'Single-arm dumbbell shoulder press.'], progressions: ['Slower lowering.', 'Half-kneeling single-arm Arnold press.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.6, label: 'Open, turn and press' }],
});
const K = ['start', 'a20', 'a40', 'a60', 'a80', 'top', 'topHold'];
const poses = {};
for (const k of K) poses[k] = B.one(base.pose, P[k]);
const up = B.run(['a20', 'a40', 'a60', 'a80', 'top'], 0.8, 2.6), dn = B.run(['a80', 'a60', 'a40', 'a20', 'start'], 3.0, 5.5);
const keyframes = B.kf([[0, 'start'], [0.8, 'start'], ...up, [3.0, 'topHold'], ...dn, [6.3, 'start']]);
const Wb = L.fk(poses.start, base.contacts), Wt = L.fk(poses.top, base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: S.handProps(['r']), sides: ['r'], measure: 'kneeFlexion', measurePad: 3,
  kin: (set) => {
    set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}° (nearly straight)`);
    set('Forearm rotation', 'setup', 'palm toward the face'); set('Forearm rotation', 'peak', 'palm forward');
    set('Trunk', 'setup', `upright, knees ≈${Math.round(H.kneeOf(Wb, 'r'))}°, left hand on the hip`); set('Trunk', 'peak', 'unchanged');
  },
});
