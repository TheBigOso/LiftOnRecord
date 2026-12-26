// Dumbbell Preacher Swing Curl: one-arm dumbbell
// curl over a preacher bench pad in which the dumbbell swings round as it rises: it starts in a neutral (thumb-up) grip
// with the arm nearly straight on the pad and the forearm turns palm-up through the curl, finishing fully supinated at
// the top; it turns back to neutral on the slow way down. The left hand rests on the pad. Authored on the right.
// Built by g3-benches.preacher (the hammer preacher curl setup: seated base, pad fit, the hand swinging about the elbow
// pinned on the pad); the forearm turn is blended over the curl keys afterwards.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/b7-15');
const G = require('./families/g3-benches');

const m = H.meta({
  id: 'dumbbell-preacher-swing-curl', name: 'Dumbbell Preacher Swing Curl', url: '',
  aliases: ['One-arm preacher curl with a supinating swing', 'Preacher hammer-to-supinated curl', 'Rotating preacher curl'],
  bodyPart: 'Upper arms (biceps, brachialis)', secondary: ['Forearms (brachioradialis)'], equipment: ['Dumbbell (one)', 'Preacher bench'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow flexion with forearm supination)', plane: 'Sagittal', laterality: 'Unilateral (switch arms)', side: 'right',
  muscles: { target: ['biceps_r'], synergist: ['forearm_extensors_r', 'forearm_flexors_r'], stabilizer: ['ant_deltoid_r', 'core', 'pec_r'] },
  notes: { biceps_r: 'Flexes the elbow and supinates the forearm; turning palm-up through the curl uses both actions (Coratella 2023 on grip).', forearm_extensors_r: 'Brachioradialis is strongest in the neutral start (Marcolin 2018; Coratella 2023).',
    ant_deltoid_r: 'Keeps the upper arm on the pad (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower.', 'About 1.2 s up, 2.4 s down'],
  rx: ['3', '10-12 each arm', '1-1-2-0', '2 times a week', 'Heavier dumbbell or a slower lowering.'],
  phases: [['setup', 'Arm on the pad, thumb up', 0, 0.6, 'natural', 0.15, 'Back of the upper arm flat on the pad, arm nearly straight, thumb up.'],
    ['lift', 'Curl and turn the palm up', 0.6, 1.8, 'exhale', 0.85, 'Curl up and swing the dumbbell round so the palm faces you at the top.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 1, 'Palm up, squeeze the biceps.'],
    ['lower', 'Lower and turn back', 2.1, 4.5, 'inhale', 0.55, 'Lower slowly, turning back to thumb-up; stop short of locking the elbow.'],
    ['reset', 'Reset', 4.5, 5.4, 'natural', 0.15, 'Upper arm stays on the pad.']],
  mistakes: [['Elbow lifting off the pad', 'Keep the back of the upper arm on the pad.'], ['Dropping into a locked elbow', 'Stop just short of straight under control.'],
    ['Turning only at the top', 'Spread the turn through the whole curl.'], ['Shrugging the shoulder', 'Keep the shoulder down and the chest on the pad.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Preacher range: from nearly straight to about 120 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Neutral to supinated (Coratella 2023)', ['coratella2023']],
    ['Upper arm from the trunk line (sagittal)', 'Fixed on the pad (clinical opinion)', []], ['Upper arm on the pad', 'Back of the upper arm on the pad, armpit at the top edge (common coaching)', []], ['Tempo', 'About 1 s up, 2-3 s down (clinical opinion)', []]],
  sources: ['coratella2023', 'marcolin2018'],
  safety: { cautions: ['Do not let the elbow snap straight at the bottom.'], regressions: ['Dumbbell hammer preacher curl.'], progressions: ['Heavier dumbbell.', 'Pause at the top.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 130], label: 'Elbow about 120 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});
m.exercise.kinematics.find((k) => k.measure.startsWith('Upper arm from')).measure = 'Upper arm (sagittal, from the trunk line)';

const ex = G.preacher(m, { item: 'dumbbell', grip: 'neutral' });
// forearm turn: neutral (thumb up) at the bottom key, fully supinated at the top
const keys = Object.keys(ex.poses).filter((k) => /^c\d+$/.test(k)).sort((a, b) => +a.slice(1) - +b.slice(1));
const n = keys.length - 1, sup = (f) => f * f * (3 - 2 * f);
keys.forEach((k, i) => { const w = ex.poses[k].ch.wrist_r; w.pron = r1(w.pron - 90 * sup(i / n)); });
ex.poses.squeeze.ch.wrist_r.pron = ex.poses[keys[n]].ch.wrist_r.pron;
const C3 = require('./families/b3-curls');
const Wb = L.fk(ex.poses.c0, ex.contacts), Wt = L.fk(ex.poses.squeeze, ex.contacts);
C3.fillCurlKin(ex, Wb, Wt, ex.poses.c0, ex.poses.squeeze, 'r', ['Arm nearly straight on the pad 0.6 s', '1.2 s up turning palm-up, 0.3 s squeeze, 2.4 s down turning back, 0.9 s at the bottom']);
H.setKin(ex, 'Upper arm (sagittal', 'setup', `≈${Math.round(C3.upperArmFromTrunk(Wb, 'r'))}° (on the pad)`); H.setKin(ex, 'Upper arm (sagittal', 'peak', 'Unchanged (on the pad)');
// dumbbell vs the pad and body after the turn: the same loop check the builder used, re-run on the turned keys
const D = require('./families/dumbbell');
const C = require('./families/b3-curls');
const rep = C.loopCheck(ex, { sides: ['r'], skip: ['thigh_r', 'thigh_l', 'quad_r', 'quad_l'] });
H.finish(ex, m, { pad: 2, extra: { body: rep.body, dbFloor: rep.dbFloor, pron: rep.pron }, fails: rep.body.d < -0.3 || rep.dbFloor < 0 ? ['dumbbell clearance'] : [] });
