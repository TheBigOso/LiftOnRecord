// Dumbbell Wrist Supination:
// seated on the end of a flat bench, feet flat (planted leg contacts), leaning forward a little, the right forearm resting
// along the top of the right thigh with the hand just past the knee, a light dumbbell in the right hand. From palm down
// the forearm turns the palm up (supination) with the elbow and wrist still on the thigh, pauses, and turns back under
// control. The left forearm rests on the left thigh (no dumbbell). Authored on the right. Built on the b6-05 seated forearm
// base and wristCurlModule; only the right wrist's pronation channel moves.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F4 = require('./families/b4-forearms');
const W5 = require('./families/b6-05');
const M = require('./families/b7-05');

const ID = 'dumbbell-wrist-supination';
const meta = M.meta({
  id: ID, name: 'Dumbbell Wrist Supination', url: '',
  aliases: ['Seated dumbbell supination', 'Dumbbell forearm supination', 'Forearm-on-thigh supination', 'Dumbbell forearm rotation, palm up'], bodyPart: 'Forearms (supinators)', secondary: ['Biceps', 'Wrist extensors'], equipment: ['Dumbbell', 'Flat bench'],
  mechanics: 'Isolation (forearm supination)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['forearm_extensors_r', 'biceps_r'], synergist: [], stabilizer: ['forearm_flexors_r', 'triceps_r'], lengthened: [] },
  notes: { forearm_extensors_r: 'The supinator muscle (grouped with the extensors here) turns the palm up (clinical opinion; Szymanski 2004 for forearm training).', biceps_r: 'A strong supinator of the forearm, most active with the elbow bent (clinical opinion).', forearm_flexors_r: 'Grip the dumbbell.', triceps_r: 'Steadies the elbow (clinical opinion).' },
  breathing: { pattern: 'Exhale as the palm turns up, inhale as it turns back down.', cadence: 'About 1.2 s turn, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-20 per side', tempo: '1-0.5-2-0', load: 'Light dumbbell; holding it off-centre (toward one end) makes it harder', progression: 'Choke the grip toward one end of the handle, then add weight' },
  phases: M.phases5(['setup', 'turn', 'hold', 'return', 'reset'], ['Palm down', 'Turn palm up', 'Hold', 'Turn back', 'Reset'],
    ['Sit on the bench end, right forearm along the right thigh, hand just past the knee, palm down on the dumbbell.', 'Breathe out and turn the palm up; keep the elbow and wrist on the thigh.', 'Hold palm up for a moment.', 'Breathe in and turn the palm back down slowly.', 'Palm down; repeat, then switch arms.']),
  mistakes: [['Lifting the elbow off the thigh to help', 'Keep the forearm on the thigh; only the forearm turns.'], ['Bending the wrist', 'Keep the wrist straight.'], ['Letting the dumbbell flop back', 'Turn back slowly.'], ['Using a heavy load', 'Light loads; the supinators are small.']],
  kin: [['Forearm rotation', 'From palm down to palm up, about 150-170 degrees of rotation (Ryu 1991 for functional ranges; clinical opinion)', ['ryu1991', 'szymanski2004']], ['Forearm support', 'Forearm along the thigh, hand just past the knee (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a light load; stop if the elbow or wrist hurts.'], modify: ['Elbow discomfort: smaller range.'], regressions: ['Lighter dumbbell held in the middle.', 'No load, then a hammer or a light bar.'], progressions: ['Grip nearer one end of the handle.', 'Longer hold palm up.'] },
  act: { forearm_extensors_r: [0.12, 0.6], biceps_r: [0.08, 0.45], forearm_flexors_r: [0.15, 0.3], triceps_r: [0.05, 0.1] },
  guides: [{ id: 'wristTurn', kind: 'rotationArc', joint: 'wrist_r', radius: 12, normBand: [150, 170], label: 'Palm turns up' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['elbow_r', 'wrist_r'] },
});

const B = W5.seatedBase({ palm: 'up', liftE: 5.3, liftW: -0.7, tW: 1.22, uaV: 12, seatOff: -3.0 });
const W0 = L.fk(B.pose, B.contacts);
const bench = F4.benchUnder(W0, { seatH: 45 });
const UP = r1(B.pose.ch.wrist_r.pron), DOWN = r1(UP + +(process.env.ROT ?? 155));
const v = (f) => r1(DOWN + (UP - DOWN) * f);
const keys = [[0, v(0)], [0.6, v(0)], [1.0, v(0.3)], [1.4, v(0.7)], [1.8, v(1)], [2.3, v(1)], [2.9, v(0.7)], [3.5, v(0.3)], [4.1, v(0)], [4.6, v(0)]];
meta.timeline.duration = 4.6;
meta.timeline.phases = [['setup', 0, 0.6], ['turn', 0.6, 1.8], ['hold', 1.8, 2.3], ['return', 2.3, 4.1], ['reset', 4.1, 4.6]].map(([id, s, e], i) => Object.assign(meta.timeline.phases[i], { start: s, end: e }));
for (const id of Object.keys(meta.activation)) { const a = meta.activation[id]; meta.activation[id] = [[0, a[0][1]], [0.6, a[1][1]], [1.8, a[2][1]], [2.3, a[3][1]], [4.1, a[4][1]], [4.6, a[5][1]]]; }
const { ex, rep } = W5.wristCurlModule(meta, B, { keys, channel: 'pron', sides: ['r'], held: ['r'], bench });
const set = H.setKin(ex), trunk = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
set('Forearm rotation', 'setup', `Palm down (pronation channel ${DOWN}°)`); set('Forearm rotation', 'peak', `Palm up (${UP}°, ${r1(DOWN - UP)}° of rotation)`);
set('Forearm support', 'setup', `Forearm on the thigh, wrist at ${Math.round(B.measure(W0).wristFrac * 100)}% of the thigh length from the hip`); set('Forearm support', 'peak', `Elbow and wrist still (move ${rep.drift} cm)`);
set('Tempo', 'setup', 'Pause 0.6 s palm down'); set('Tempo', 'peak', '1.2 s turn, 0.5 s hold, 1.8 s back');
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunk - 8), max: Math.ceil(trunk + 8) };
W5.wristCurlFinish(ex, rep, 'Dumbbell Wrist Supination', `pron ${DOWN} -> ${UP}, trunk ${trunk.toFixed(1)}`);
