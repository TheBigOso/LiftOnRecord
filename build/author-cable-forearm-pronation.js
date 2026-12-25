// Cable Forearm Pronation: seated on the end of
// a flat bench, feet flat (planted leg contacts), leaning forward a little, the right forearm resting along the top of
// the right thigh with the hand just past the knee. The right hand holds a D-handle on the cable from a low pulley beside
// the right knee, so the cable pulls the hand into supination (palm up). From palm up, the forearm turns the palm down
// against the cable (pronation) with the elbow and wrist still on the thigh, pauses, and turns back under control. The
// left forearm rests on the left thigh. Authored on the right. Built on the b6-05 seated forearm base (forearm on the
// thigh) and the b4-forearms bench placement; only the right wrist's pronation channel moves.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const F4 = require('./families/b4-forearms');
const W5 = require('./families/b6-05');
const M = require('./families/b7-05');

const ID = 'cable-forearm-pronation';
const meta = M.meta({
  id: ID, name: 'Cable Forearm Pronation', url: '',
  aliases: ['Seated cable pronation', 'Cable forearm rotation, palm down', 'One-arm cable pronator curl'], bodyPart: 'Forearms (pronators)', secondary: ['Wrist flexors'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Flat bench'],
  mechanics: 'Isolation (forearm pronation)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['forearm_flexors_r'], synergist: [], stabilizer: ['forearm_extensors_r', 'biceps_r', 'triceps_r'], lengthened: ['biceps_r'] },
  notes: { forearm_flexors_r: 'Pronator teres and pronator quadratus (in the flexor group here) turn the palm down (clinical opinion; Szymanski 2004 for forearm training).', forearm_extensors_r: 'Steady the wrist (clinical opinion).', biceps_r: 'A supinator: it relaxes and lengthens as the palm turns down (clinical opinion).', triceps_r: 'Steadies the elbow (clinical opinion).' },
  breathing: { pattern: 'Exhale as the palm turns down, inhale as it turns back.', cadence: 'About 1.2 s turn, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-20 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 20 smooth reps are easy' },
  phases: M.phases5(['setup', 'turn', 'hold', 'return', 'reset'], ['Palm up', 'Turn palm down', 'Hold', 'Turn back', 'Reset'],
    ['Sit on the bench end, right forearm along the right thigh, hand just past the knee, palm up on the handle; cable from the low pulley beside the knee.', 'Breathe out and turn the palm down against the cable; keep the elbow and wrist on the thigh.', 'Hold palm down for a moment.', 'Breathe in and let the cable turn the palm back up slowly.', 'Palm up; repeat, then switch arms.']),
  mistakes: [['Lifting the elbow off the thigh to help', 'Keep the forearm on the thigh; only the forearm turns.'], ['Bending the wrist', 'Keep the wrist straight.'], ['Letting the cable snap the palm up', 'Turn back slowly.'], ['Using a heavy load', 'Light loads; the pronators are small.']],
  kin: [['Forearm rotation', 'From palm up to palm down, about 150-170 degrees of rotation (Ryu 1991 for functional ranges; clinical opinion)', ['ryu1991', 'szymanski2004']], ['Forearm support', 'Forearm along the thigh, hand just past the knee (clinical opinion)', []], ['Cable', 'Low pulley beside the knee (standard setup)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a light load; stop if the elbow or wrist hurts.'], modify: ['Elbow discomfort: smaller range.'], regressions: ['Dumbbell or hammer pronation.'], progressions: ['Heavier stack.', 'Longer hold palm down.'] },
  act: { forearm_flexors_r: [0.12, 0.62], forearm_extensors_r: [0.1, 0.22], biceps_r: [0.05, 0.08], triceps_r: [0.05, 0.1] },
  guides: [{ id: 'wristTurn', kind: 'rotationArc', joint: 'wrist_r', radius: 12, normBand: [150, 170], label: 'Palm turns down' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['elbow_r', 'wrist_r'] },
});

const B = W5.seatedBase({ palm: 'up' });
const W0 = L.fk(B.pose, B.contacts);
const bench = F4.benchUnder(W0, { seatH: 45 });
const P0 = r1(B.pose.ch.wrist_r.pron), P1 = r1(P0 + +(process.env.ROT ?? 155));
const N = 8, poses = {}, names = [];
for (let i = 0; i <= N; i++) { const k = B5ease(i / N), name = i === 0 ? 'start' : i === N ? 'end' : `k${i}`; const q = clone(B.pose); q.ch.wrist_r = { ...q.ch.wrist_r, pron: r1(P0 + (P1 - P0) * k) }; poses[name] = q; names.push(name); }
function B5ease(f) { return f * f * (3 - 2 * f); }
poses.endHold = clone(poses.end); poses.startHold = clone(poses.start);
const keyframes = require('./families/b5-cablepull').pullFrames(meta, names, { go: 'turn', hold: 'hold', back: 'return', rest: 'reset' });
const ex = H.module_(meta, B.contacts, poses, keyframes);
// low pulley beside and a little in front of the right knee, outside the leg
const A = [r1(W0.wrist_r.p[0] + 12), 12, r1(W0.wrist_r.p[2] + 38)];
ex.props = [bench, EQ.cableTower(A, { offset: [0, 12], id: 'tower' }), { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: A, attach: { joint: 'wrist_r' } }];
const rep = M.lineChecks(ex, [{ anchor: A, side: 'r' }], { planted: ['leg_r', 'leg_l'] });
M.gate(ID, rep, {});
require('./families/eq-cable').limits(poses);
const set = H.setKin(ex);
set('Forearm rotation', 'setup', `Palm up (pronation channel ${P0}°)`); set('Forearm rotation', 'peak', `Palm down (${P1}°, ${r1(P1 - P0)}° of rotation)`);
set('Forearm support', 'setup', `Forearm on the thigh, wrist ${B.measure(W0).wristFrac} of the thigh length from the hip`); set('Forearm support', 'peak', 'Elbow and wrist still');
set('Cable', 'setup', `Low pulley ${A[1]} cm high beside the right knee`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
set('Tempo', 'setup', 'Pause 0.6 s palm up'); set('Tempo', 'peak', '1.4 s turn, 0.5 s hold, 1.9 s back');
console.log(`${ID}: wrote ${L.write(ex)}\n  pron ${P0}-${P1} ${JSON.stringify(rep.lines)} floor ${rep.floor} slide ${rep.slide} res ${B.res}`);
