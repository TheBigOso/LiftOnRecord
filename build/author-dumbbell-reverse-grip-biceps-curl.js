// Dumbbell Reverse grip Biceps Curl:
// standing tall, a dumbbell in each hand with an overhand grip (palms facing back). Both arms curl up together
// with the palms staying down, elbows by the sides, to about 130 degrees; short squeeze; slow lower to straight arms.
// Bilateral. Arm channels as the batch 3 curls (b3-curls standing, axial = -plane keeps the elbow hinge sagittal).
//
const L = require('./lib');
const C = require('./families/b3-curls');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'dumbbell-reverse-grip-biceps-curl', name: 'Dumbbell Reverse grip Biceps Curl', url: '',
  aliases: ['Dumbbell reverse curl', 'Overhand dumbbell curl', 'Pronated dumbbell curl', 'Dumbbell Biceps Curl Reverse'],
  bodyPart: 'Forearms (brachioradialis)', secondary: ['Upper arms (biceps, brachialis)'], equipment: ['Dumbbell (two)'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['forearm_extensors*', 'biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'upper_traps*', 'core'] },
  notes: { forearm_extensors: 'Brachioradialis (mapped to the forearm extensor region) and the wrist extensors work hard with the palms down (Coratella 2023; Marcolin 2018).', biceps: 'Still flexes the elbow, less than with the palms up (Coratella 2023).', forearm_flexors: 'Grip the handle.', ant_deltoid: 'Keeps the elbow by the side.', upper_traps: 'Carry the dumbbells.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe out as you curl up, in as you lower.', 'About 1.2 s up, short squeeze, 2.4 s down'],
  rx: ['2-4', '10-15', '1-0-2-1', '2 times a week', 'Lighter than your normal curl; add reps, then weight.'],
  phases: [['setup', 'Arms straight, palms back', 0, 0.6, 'natural', 0.15, 'Stand tall, feet hip width, a dumbbell in each hand, arms straight, palms facing back (overhand).'],
    ['lift', 'Curl up, palms down', 0.6, 1.8, 'exhale', 0.85, 'Breathe out and curl both dumbbells up with the palms staying down, elbows pinned to your sides.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 0.95, 'Squeeze with the knuckles toward the shoulders; wrists straight.'],
    ['lower', 'Lower slowly', 2.1, 4.5, 'inhale', 0.5, 'Lower slowly, 2-3 s, to straight arms.'],
    ['reset', 'Straight arms', 4.5, 5.4, 'natural', 0.15, 'Arms straight, shoulders down, repeat.']],
  mistakes: [['Wrists bending down under the load', 'Keep the knuckles in line with the forearms; go lighter.'], ['Elbows drifting forward', 'Pin the elbows to your sides.'], ['Swinging the hips', 'Brace and stand tall.'], ['Half reps', 'Straighten the elbows at the bottom.']],
  kin: [['Elbow flexion', 'Nearly straight to about 130 degrees (clinical opinion; Marcolin 2018 measured about 120 degrees of range in curls)', ['marcolin2018']], ['Forearm rotation', 'Overhand (pronated) grip shifts work toward the brachioradialis (Coratella 2023)', ['coratella2023']], ['Upper arm', 'Elbows stay near the sides (clinical opinion)', []], ['Tempo', 'About 1 s up and 2-3 s down (clinical opinion)', []]],
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Pain on the outside of the elbow: lighten the load or switch to a hammer curl.'], modify: ['EZ-bar reverse curl if the wrists complain.'], regressions: ['Hammer curl.', 'Lighter dumbbells.'], progressions: ['Slower lowering (3-4 s).', 'Pause at 90 degrees.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Curl up palms down' }],
  planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});
const PD = 170;
const BOT = { plane: 25, elev: 13, flex: 8, pron: PD }, TOP = { plane: 85, elev: 16, flex: 130, pron: PD }, SQZ = { ...TOP, flex: 132 };
const at = (f) => { const a = C.mixArm(BOT, TOP, f); a.flex = BOT.flex + (TOP.flex - BOT.flex) * f; return a; };
const both = (a) => ({ r: a, l: a });
const { contacts, poses } = C.standing({ bottom: both(BOT), up33: both(at(0.33)), up66: both(at(0.66)), top: both(TOP), squeeze: both(SQZ), dn66: both(at(0.66)), dn33: both(at(0.33)) });
const keyframes = [{ t: 0, pose: 'bottom' }, { t: 0.6, pose: 'bottom' }, { t: 1.0, pose: 'up33' }, { t: 1.4, pose: 'up66' }, { t: 1.8, pose: 'top' }, { t: 2.1, pose: 'squeeze' }, { t: 2.9, pose: 'dn66' }, { t: 3.7, pose: 'dn33' }, { t: 4.5, pose: 'bottom' }, { t: 5.4, pose: 'bottom' }];
const ex = X.H.assemble(m, { contacts, poses, keyframes, props: C.dumbbells(['r', 'l']) });
const rep = C.loopCheck(ex);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.squeeze, contacts);
X.H.kin(ex, { 'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arm straight)`, `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`], 'Forearm rotation': [`${PD}° (palms back / down)`, `${PD}° (held overhand)`],
  'Upper arm': [`≈${Math.round(C.upperArmFromTrunk(Wb, 'r'))}°`, `≈${Math.round(C.upperArmFromTrunk(Wt, 'r'))}°`], Tempo: ['Arms straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'] });
X.H.finish(ex, m, { pad: 3, extra: rep, fails: rep.body.d < 0 || rep.dbFloor < 0 ? ['dumbbell clearance'] : [] });
