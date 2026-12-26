// Dumbbell Seated Reverse-Grip Concentration Curl:
// the seated concentration curl with an overhand (palm-down) grip. Seated on
// the end of a flat bench, trunk leaning forward, the back of the right upper arm braced against the inside of the right
// thigh, the left hand on the left thigh. The right forearm curls the dumbbell up with the knuckles leading and the
// wrist straight, short squeeze, slow lower. authoredSide 'right' (the player mirrors for the left arm).
// Body, bench and elbow brace are the authored module's (src/exercises/dumbbell-concentration-curl.json, built by
// author-dumbbell-concentration-curl.js); the right forearm is turned palm-down on every key.
const { L, H, C, base, addPron, dbBody, dg } = require('./families/b8-20');
const { clone, r1 } = L;
const b = base('dumbbell-concentration-curl');

const m = H.meta({
  id: 'dumbbell-seated-revers-grip-concentration-curl', name: 'Dumbbell Seated Reverse Grip Concentration Curl', url: '',
  aliases: ['Dumbbell Seated Revers grip Concentration Curl (catalog spelling)', 'Reverse concentration curl', 'Overhand concentration curl', 'Pronated concentration curl'],
  bodyPart: 'Forearms (brachioradialis, wrist extensors)', secondary: ['Upper arms (biceps, brachialis)'], equipment: ['Dumbbell (one)', 'Flat bench'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', laterality: 'Unilateral (switch arms)', side: 'right',
  muscles: { target: ['forearm_extensors_r', 'biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['core', 'spinal_extensors*'] },
  notes: { forearm_extensors_r: 'Brachioradialis and the wrist extensors carry the palm-down curl, as in reverse curls (Marcolin 2018; Coratella 2023).', biceps_r: 'Works less than in a palm-up curl because the forearm is pronated (Coratella 2023).',
    forearm_flexors_r: 'Hold the dumbbell (clinical opinion).', core: 'Holds the forward lean (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower.', 'About 1.2 s up, 2.4 s down'],
  rx: ['3', '10-12 each arm', '1-1-2-0', '2 times a week', 'The palm-down grip limits the load: lighter than a normal concentration curl.'],
  phases: [['setup', 'Brace, palm down', 0, 0.6, 'natural', 0.15, 'Sit on the end of the bench, lean forward, back of the right arm against the inner thigh, dumbbell held palm down.'],
    ['lift', 'Curl', 0.6, 1.8, 'exhale', 0.85, 'Curl the dumbbell up with the knuckles leading and the wrist straight.'],
    ['top', 'Squeeze', 1.8, 2.3, 'hold', 1, 'Squeeze near the top without the elbow leaving the thigh.'],
    ['lower', 'Lower', 2.3, 4.7, 'inhale', 0.55, 'Lower slowly to a nearly straight arm.'],
    ['reset', 'Reset', 4.7, 6, 'natural', 0.15, 'Arm hanging, elbow still braced.']],
  mistakes: [['Wrist bending back', 'Keep the wrist straight with the knuckles leading.'], ['Elbow sliding off the thigh', 'Press the back of the arm into the inner thigh.'], ['Too heavy', 'Use about half your concentration-curl weight.'], ['Swinging the trunk', 'Only the forearm moves.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Concentration range, about 120-130 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Pronated, palm down (Coratella 2023)', ['coratella2023']],
    ['Upper arm', 'Braced against the inner thigh (common coaching)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['coratella2023', 'marcolin2018'],
  safety: { cautions: ['Elbow or wrist pain on the palm-down grip: lighter dumbbell or switch to a hammer grip.'], regressions: ['Dumbbell concentration curl (palm up).'], progressions: ['Slower lowering.', 'Pause at the top.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [110, 130], label: 'Elbow about 120 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});
const PRON = +(process.env.PRON ?? 160);
const poses = {};
for (const [k, p] of Object.entries(b.poses)) poses[k] = addPron(clone(p), PRON, ['r']);
const ex = H.assemble(m, { contacts: clone(b.contacts), poses, keyframes: clone(b.keyframes), props: clone(b.props) });
const rep = C.loopCheck(ex, { sides: ['r'], skip: ['upperarm_r', 'biceps_r', 'triceps_r'] });
const Wb = L.fk(poses.bottom, ex.contacts), Wt = L.fk(poses.squeeze, ex.contacts);
H.kin(ex, {
  'Elbow flexion': [`${dg(C.elbowFlex(Wb, 'r'))} (arm hanging)`, `${dg(C.elbowFlex(Wt, 'r'))} at the top`],
  'Forearm rotation': [`${poses.bottom.ch.wrist_r.pron}° (palm down)`, `${poses.squeeze.ch.wrist_r.pron}° (palm down) at the top`],
  'Upper arm': ['Back of the upper arm on the inner right thigh', 'Unchanged'],
  Tempo: ['Arm hanging 0.6 s', '1.2 s up, 0.5 s squeeze, 2.4 s down, 1.3 s reset'],
});
H.finish(ex, m, { pad: 3, extra: rep, fails: rep.body.d < -0.3 || rep.dbFloor < 0 ? ['dumbbell clearance'] : [] });
