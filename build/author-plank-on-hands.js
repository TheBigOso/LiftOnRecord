// Plank on Hands: high
// (straight-arm) plank. Hands under the shoulders a little wider than shoulder width, arms straight, on the balls of the
// feet, body in one straight line from the head to the heels; held still with the shoulders pushed away from the floor
// and the glutes and abs braced. Bilateral isometric hold. Palms planted (arm contacts, constant targets), feet planted
// (leg contacts); push-up top keys from b4-floorpush makePushG (the hold key presses a little taller through the arms).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b8-62');
const { X } = C;

const ID = 'plank-on-hands';
const meta = F.meta({
  id: ID, name: 'Plank on Hands', url: '',
  aliases: ['High plank', 'Straight-arm plank', 'Push-up position plank'], bodyPart: 'Waist (abs)', secondary: ['Shoulders (front deltoid, serratus)', 'Chest', 'Glutes and quads'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Isometric (anti-extension trunk hold on straight arms)', plane: 'Sagittal', side: 'bilateral', cam: 'side', props: [C.MAT],
  muscles: { target: ['core', ...F.both('obliques')], synergist: F.both('serratus', 'ant_deltoid', 'pec'), stabilizer: F.both('triceps', 'quads', 'glute_max', 'hip_flexors'), lengthened: [] },
  notes: F.notes2({ core: 'Rectus abdominis resists the low back sagging (Escamilla 2006).', obliques: 'Help hold the trunk level (Escamilla 2006).', serratus: 'Pushes the shoulder blades around the ribs (Ludewig 2004).', ant_deltoid: 'Holds the arms under the body (clinical opinion).', pec: 'Steadies the shoulders (clinical opinion).', triceps: 'Keep the elbows straight (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', glute_max: 'Holds the hips in line (clinical opinion).', hip_flexors: 'Hold the hips from sagging (clinical opinion).' }),
  breathing: { pattern: 'Breathe steadily throughout; do not hold the breath.', cadence: 'Hold 20-60 s' },
  rx: { sets: '3', reps: '1 hold', tempo: 'Hold 20-60 s', rest: '45-60 s', load: 'Bodyweight', progression: 'Longer holds, then shoulder taps or a single-leg plank' },
  phases: [
    { id: 'set', label: 'Set up', end: 0.8, cue: 'Hands under the shoulders, feet together on their toes.', w: 0.6 },
    { id: 'brace', label: 'Brace', end: 1.6, cue: 'Push the floor away, squeeze the glutes, ribs down.', w: 1 },
    { id: 'hold', label: 'Hold', end: 4.4, cue: 'One straight line from head to heels; breathe.', w: 1 },
    { id: 'ease', label: 'Ease', end: 5.0, cue: 'Relax a little without letting the hips sag.', w: 0.6 },
  ],
  mistakes: [['Hips sagging', 'Squeeze the glutes and brace the abs.'], ['Hips piked up', 'Lower them into one line with the shoulders and heels.'], ['Shoulders sinking between the blades', 'Push the floor away.'], ['Head hanging', 'Look at the floor just ahead of the hands.']],
  kin: [['Hand position', 'Wrists under or slightly ahead of the shoulders (clinical opinion)', []], ['Elbow flexion', 'Straight arms (clinical opinion)', []], ['Body line', 'Straight line from head to heels (clinical opinion)', []], ['Shoulder blades', 'Protracted (pushed away from the floor) (Ludewig 2004)', ['ludewig2004']], ['Tempo', 'Hold 20-60 s (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: use fists or push-up handles (clinical opinion).', 'Low-back pain: shorten the hold or drop to the knees.'], modify: ['Knees down.', 'Hands on a bench.'], regressions: ['Kneeling plank.', 'Forearm plank.'], progressions: ['Plank shoulder taps.', 'Single-leg high plank.'] },
  act: F.act2({ core: [0.35, 0.55], obliques: [0.25, 0.4], serratus: [0.25, 0.4], ant_deltoid: [0.25, 0.35], pec: [0.2, 0.3], triceps: [0.15, 0.25], quads: [0.15, 0.25], glute_max: [0.15, 0.3], hip_flexors: [0.1, 0.2] }),
  cite: ['escamilla2006'],
  guides: [],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: [] },
});
const B4 = require('./families/b4-floorpush');
const HAND_X = 46, HAND_Z = 24;
const Fp = B4.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 6, footTilt: -8, flarePole: [-1, 0.25, 0.6] });
const rest = Fp.topKey(HAND_X, { topElbow: 9 }).pose, hold = Fp.topKey(HAND_X, { topElbow: 6, neck: -1 }).pose;
hold.ch.sc_r.protract = rest.ch.sc_r.protract; hold.ch.sc_l.protract = rest.ch.sc_l.protract;
const poses = { rest, hold };
const keyframes = [{ t: 0, pose: 'rest' }, { t: 0.8, pose: 'rest' }, { t: 1.6, pose: 'hold' }, { t: 4.4, pose: 'hold' }, { t: 5.0, pose: 'rest' }];
const ex = H.module_(meta, Fp.contacts, poses, keyframes);
const sw = Fp.sweep(ex), st = Fp.stats(hold), s0 = Fp.stats(rest);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hand position', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(st.shW)} cm); shoulders ${Math.abs(s0.shAhead).toFixed(0)} cm ${s0.shAhead >= 0 ? 'ahead of' : 'behind'} the wrists`); set('Hand position', 'peak', 'Unchanged (hands planted)');
set('Elbow flexion', 'setup', `${d(s0.elbow)}`); set('Elbow flexion', 'peak', `${d(st.elbow)} (straight, not locked)`);
set('Body line', 'setup', `Trunk ${d(s0.bodyAng)} above horizontal; trunk-to-leg bend ${s0.bend.toFixed(1)}°`); set('Body line', 'peak', `Bend ${st.bend.toFixed(1)}° (straight)`);
set('Shoulder blades', 'setup', `Protract ${rest.ch.sc_r.protract}`); set('Shoulder blades', 'peak', `Protract ${hold.ch.sc_r.protract}`);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', 'Brace 0.8 s, hold 2.8 s in the loop (20-60 s in practice), ease 0.6 s');
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} elbow ${st.elbow.toFixed(1)} shAhead ${st.shAhead.toFixed(1)}`);
X.finishChecks(ex, ID, { slide: Math.max(sw.arm, sw.leg), floor: sw.floor });
