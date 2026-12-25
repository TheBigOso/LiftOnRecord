// Dumbbell Standing Front and Lateral Raise.
// Standing tall, feet hip width (planted), knees soft, dumbbells at the sides. Raise both dumbbells straight
// forward (palms down, elbows soft) to shoulder height, lower to the thighs, then raise them out to the sides in the
// scapular plane (thumbs forward) to shoulder height and lower to the sides: one front plus one lateral raise per rep.
// Key paths as the dumbbell front raise and lateral raise authors (b3-shoulders armKeys). Bilateral.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b8-43');
const { F, S, H } = B;

const meta = B.meta({
  id: 'dumbbell-standing-front-and-lateral-raise', name: 'Dumbbell Standing Front and Lateral Raise', url: '',
  aliases: ['Front-to-lateral raise combo', 'Front raise and lateral raise', 'Dumbbell front lateral raise combo'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Upper back (trapezius)', 'Chest (clavicular pectoralis)'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['pec*', 'upper_traps*', 'serratus*'], stabilizer: ['infraspinatus*', 'post_deltoid*', 'core'] },
  notes: { 'ant_deltoid*': 'Main mover of the front raise; the frontal raise loaded the anterior deltoid most among the raises tested (Coratella 2020).', 'lat_deltoid*': 'Main mover of the lateral raise (Coratella 2020).',
    'pec*': 'The clavicular head helps lift the arm forward.', 'upper_traps*': 'Upward rotation and slight shrug as the arms reach shoulder height.', 'serratus*': 'Upward rotation of the shoulder blade.',
    'infraspinatus*': 'Rotator cuff: centres the humeral head through both raises.', 'post_deltoid*': 'Steadies the shoulder at the top of the lateral raise.', core: 'Keeps the trunk still: no swinging.' },
  breathing: ['Breathe out as the dumbbells rise, breathe in as they come down.', 'About 1.6 s up, short pause, about 1.8 s down for each raise'],
  rx: ['3', '6-10 (each rep = one front + one lateral raise)', 'Controlled, about 2 s up and 2 s down', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Dumbbells at the sides', 0, 0.6, 'inhale', 0.15, 'Stand tall, feet hip width, knees soft, dumbbells at your sides.'],
    ['front', 'Front raise', 0.6, 2.5, 'exhale', 1, 'Turn the palms to the thighs and raise both dumbbells straight forward, palms down, to shoulder height.'],
    ['frontTop', 'Hold', 2.5, 2.8, 'hold', 0.85, 'Arms level with the shoulders, elbows soft, shoulders down.'],
    ['frontDown', 'Lower', 2.8, 4.6, 'inhale', 0.5, 'Lower slowly to the front of the thighs.'],
    ['lateral', 'Lateral raise', 4.6, 6.5, 'exhale', 1, 'Raise the dumbbells out to the sides, a little in front of the body, to shoulder height.'],
    ['latTop', 'Hold', 6.5, 6.8, 'hold', 0.85, 'Elbows and hands level with the shoulders, thumbs forward.'],
    ['latDown', 'Lower', 6.8, 8.6, 'inhale', 0.5, 'Lower slowly back to the sides.'],
    ['reset', 'Reset', 8.6, 9.2, 'hold', 0.15, 'Brief pause and repeat.']],
  mistakes: [['Swinging the trunk to start the lift', 'Lighten the load and keep the knees soft and the trunk still.'], ['Lifting above shoulder height with a shrug', 'Stop at shoulder height; keep the shoulders down.'], ['Rushing the lowering', 'Take about 2 s down on both raises.']],
  kin: [['Shoulder flexion', 'To about shoulder height (about 90 degrees) in the front raise (Coratella 2020)', ['coratella2020']],
    ['Shoulder abduction', 'To about shoulder height in the scapular plane in the lateral raise (Coratella 2020)', ['coratella2020']],
    ['Elbow flexion', 'Soft, unchanged (clinical opinion)']],
  sources: ['coratella2020', 'campos2020'],
  safety: { cautions: ['Pain over the top of the shoulder when the arms reach shoulder height is a reason to stop short of it.'], modify: ['Lighter dumbbells or one arm at a time.'], regressions: ['Front raise or lateral raise alone.', 'Seated version.'], progressions: ['Slower lowering.', 'Pause 2 s at the top of each raise.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 8.6, label: 'Front, then lateral' }],
});
const base = F.standing({ stance: 12, knee: 6 });
const fKey = (name, f) => { const elev = 20 + (88 - 20) * f; return { name: `f${name}`, plane: 80, elev, axial: -60, flex: 10, pron: 160, palm: S.palmDown(elev, 80), sc: { protract: r1(2 + 4 * f), elevate: r1(4 * f * f) } }; };
const lKey = (name, f) => { const elev = 9 + (86 - 9) * f; return { name: `l${name}`, plane: 30, elev, axial: -20, flex: 14 + 4 * f, pron: 90, palm: S.palmDown(elev, 30), sc: { protract: r1(2 + 2 * f), elevate: r1(6 * f * f) } }; };
const N = [['0', 0], ['25', 0.25], ['50', 0.5], ['75', 0.75], ['100', 1]];
const fr = F.armKeys(base.pose, N.map(([n, f]) => fKey(n, f)), base.contacts), la = F.armKeys(base.pose, N.map(([n, f]) => lKey(n, f)), base.contacts);
const poses = Object.assign({}, fr.poses, la.poses);
const keyframes = B.kf([[0, 'l0'], [0.6, 'l0'], [0.95, 'f0'], ...B.run(['f25', 'f50', 'f75', 'f100'], 0.95, 2.5), [2.8, 'f100'], ...B.run(['f75', 'f50', 'f25', 'f0'], 2.8, 4.3), [4.6, 'l0'],
  ...B.run(['l25', 'l50', 'l75', 'l100'], 4.6, 6.5), [6.8, 'l100'], ...B.run(['l75', 'l50', 'l25', 'l0'], 6.8, 8.6), [9.2, 'l0']]);
const W = (n) => L.fk(poses[n], base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: F.DUMBBELLS, measure: 'kneeFlexion', measurePad: 3,
  kin: (set) => {
    set('Shoulder flexion', 'setup', `≈${Math.round(S.humElev(W('f0')))}° (dumbbells in front of the thighs)`); set('Shoulder flexion', 'peak', `≈${Math.round(S.humElev(W('f100')))}°`);
    set('Shoulder abduction', 'setup', `≈${Math.round(S.humElev(W('l0')))}° at the sides`); set('Shoulder abduction', 'peak', `≈${Math.round(S.humElev(W('l100')))}°, 30° in front of the frontal plane`);
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(W('f0')))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(W('l100')))}°`);
  },
});
