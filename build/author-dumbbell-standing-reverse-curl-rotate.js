// Dumbbell Standing Reverse Curl Rotate.
// Standing, a dumbbell in each hand, arms straight, palms facing back (overhand). Both arms curl up with the
// palms down (reverse curl: brachioradialis and brachialis), the elbows by the sides; at the top the forearms turn so the
// palms face up (supinate), the dumbbells are lowered slowly palms up (biceps), and at the bottom the forearms turn back
// to palms facing back. A reverse Zottman pattern. Bilateral, handle grip. Arm channels as the batch 3 curls (b3-curls.js).
const L = require('./lib');
const C = require('./families/b3-curls');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-standing-reverse-curl-rotate', name: 'Dumbbell Standing Reverse Curl Rotate', url: '',
  aliases: ['Reverse Zottman curl', 'Dumbbell reverse curl with rotation', 'Overhand curl, supinated lower'],
  bodyPart: 'Forearms (brachioradialis)', secondary: ['Upper arms (biceps, brachialis)'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow, with forearm rotation)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['forearm_extensors*', 'biceps*'], synergist: ['forearm_flexors*', 'ant_deltoid*'], stabilizer: ['upper_traps*', 'core'] },
  notes: {
    'forearm_extensors*': 'The brachioradialis (drawn with the forearm extensor group) lifts the dumbbell in the palms-down curl; an overhand grip shifts work from the biceps to the brachioradialis (Marcolin 2018; Coratella 2023).',
    'biceps*': 'Turns the palm up at the top (supination) and controls the palms-up lowering.', 'forearm_flexors*': 'Grip the dumbbell and keep the wrist straight.',
    'ant_deltoid*': 'Holds the upper arm still at the side.', 'upper_traps*': 'Keep the shoulders level under the load.', core: 'Keeps the trunk still; no swinging.',
  },
  breathing: ['Breathe out as you curl up, breathe in as you lower.', 'About 1.2 s up, turn, about 2.4 s down, turn'],
  rx: ['2-3', '8-12', '1-0.5-2.5 (up-turn-down, seconds)', '1-2 times a week', 'Add reps, then 1 kg; slower lowering'],
  phases: [['setup', 'Arms straight, palms back', 0, 0.6, 'natural', 0.2, 'Stand tall, a dumbbell in each hand, arms straight, palms facing back.'],
    ['lift', 'Curl up, palms down', 0.6, 1.8, 'exhale', 1, 'Breathe out and curl the dumbbells up with the palms down, elbows by your sides, knuckles leading.'],
    ['turnTop', 'Turn palms up', 1.8, 2.4, 'hold', 0.8, 'At the top, turn the forearms so the palms face up.'],
    ['lower', 'Lower palms up', 2.4, 4.8, 'inhale', 0.7, 'Lower slowly with the palms up, elbows still.'],
    ['turnBottom', 'Turn palms back', 4.8, 5.4, 'natural', 0.2, 'At the bottom, turn the palms back to face behind you and repeat.']],
  mistakes: [['Swinging the elbows forward', 'Pin the elbows at the sides; lighter dumbbells.'],
    ['Letting the wrists bend back in the palms-down curl', 'Keep the knuckles in line with the forearms.'],
    ['Rushing the turns', 'Turn fully at the top and the bottom before moving on.']],
  kin: [['Elbow flexion', 'Nearly straight to about 130 degrees (clinical opinion)'],
    ['Forearm rotation', 'Palms down on the way up, palms up on the way down; an overhand grip shifts work to the brachioradialis', ['marcolin2018', 'coratella2023']],
    ['Upper arm', 'By the side, little forward drift (clinical opinion)'],
    ['Tempo', 'Controlled, slow lowering (clinical opinion)']],
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Elbow or forearm pain on the outside of the elbow: lighten the load or skip the palms-down part.'],
    modify: ['Lighter dumbbells for the palms-down part.'], regressions: ['Hammer curl.', 'Dumbbell biceps curl.'], progressions: ['Slower lowering (3-4 s).', 'Pause at the top before turning.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Up palms down' }],
});

const PD = 170, PU = 4; // forearm rotation: palms down / back (pronated) and palms up (supinated)
const BOT = { plane: 25, elev: 13, flex: 8, pron: PD }, TOP = { plane: 85, elev: 16, flex: 130, pron: PD };
const at = (f, a, b) => { const m = C.mixArm(a, b, f); m.flex = a.flex + (b.flex - a.flex) * f; return m; };
const TOPU = { ...TOP, pron: PU, flex: 132 }, BOTU = { ...BOT, pron: PU, elev: Number(process.env.BE ?? 17), plane: 20 };
const both = (a) => ({ r: a, l: a });
const { contacts, poses } = C.standing({
  bottom: both(BOT), up33: both(at(0.33, BOT, TOP)), up66: both(at(0.66, BOT, TOP)), top: both(TOP), topMid: both(at(0.5, TOP, TOPU)), topU: both(TOPU),
  dn66: both(at(0.34, TOPU, BOTU)), dn33: both(at(0.67, TOPU, BOTU)), bottomU: both(BOTU), botMid: both(at(0.5, BOTU, BOT)),
});
const T = M.phaseT(meta), D = meta.timeline.duration;
const up = M.easeTimes([1 / 3, 2 / 3, 1], T.lift.start, T.lift.end), dn = M.easeTimes([1 / 3, 2 / 3, 1], T.lower.start, T.lower.end);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: T.lift.start, pose: 'bottom' }, { t: up[0], pose: 'up33' }, { t: up[1], pose: 'up66' }, { t: up[2], pose: 'top' },
  { t: (T.turnTop.start + T.turnTop.end) / 2, pose: 'topMid' }, { t: T.turnTop.end, pose: 'topU' }, { t: dn[0], pose: 'dn66' }, { t: dn[1], pose: 'dn33' }, { t: dn[2], pose: 'bottomU' },
  { t: (T.turnBottom.start + T.turnBottom.end) / 2, pose: 'botMid' }, { t: D, pose: 'bottom' }].map((k) => ({ t: +k.t.toFixed(3), pose: k.pose }));
const ex = C.assemble(meta, { contacts, poses, keyframes, props: C.dumbbells(['r', 'l']) });
const rep = C.loopCheck(ex);
M.setMeasure(ex, 'kneeFlexion', 3);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.topU, contacts);
C.setKin(ex, 'Elbow flexion', 'setup', `≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arm straight)`); C.setKin(ex, 'Elbow flexion', 'peak', `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`);
C.setKin(ex, 'Forearm rotation', 'setup', `${PD}° (palms back / down) on the way up`); C.setKin(ex, 'Forearm rotation', 'peak', `${PU}° (palms up) on the way down`);
C.setKin(ex, 'Upper arm', 'setup', `≈${Math.round(C.upperArmFromTrunk(Wb, 'r'))}°`); C.setKin(ex, 'Upper arm', 'peak', `≈${Math.round(C.upperArmFromTrunk(Wt, 'r'))}°`);
C.setKin(ex, 'Tempo', 'setup', 'Arms straight 0.6 s'); C.setKin(ex, 'Tempo', 'peak', '1.2 s up, 0.6 s turn, 2.4 s down, 0.6 s turn');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (rep.body.d < 0 || rep.dbFloor < 0) { console.error('FAIL: dumbbell passes into the body or the floor'); process.exitCode = 1; }
