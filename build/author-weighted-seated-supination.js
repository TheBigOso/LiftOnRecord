// Weighted Seated Supination:
// seated on the end of a flat bench, feet flat, leaning forward a little, the right forearm resting along the top of the
// right thigh with the hand just past the knee, a light dumbbell held in the middle. From palm down, turn the palm up
// (supination) with the elbow and wrist still on the thigh, pause, and turn back under control. The left forearm rests on
// the left thigh. Built on the b6-05 seated forearm base and b4-forearms bench placement, as
// author-cable-forearm-pronation.js; only the right wrist's pronation channel moves. Authored on the right.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const F4 = require('./families/b4-forearms');
const W5 = require('./families/b6-05');
const M = require('./families/b7-05');

const ID = 'weighted-seated-supination';
const meta = M.meta({
  id: ID, name: 'Weighted Seated Supination', url: '',
  aliases: ['Seated dumbbell supination', 'Dumbbell forearm supination', 'Seated palm-up rotation with weight'], bodyPart: 'Forearms (supinators)', secondary: ['Biceps'], equipment: ['Dumbbell (light)', 'Flat bench'],
  mechanics: 'Isolation (forearm supination)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['forearm_extensors_r'], synergist: ['biceps_r', 'brachioradialis_r'], stabilizer: ['forearm_flexors_r', 'triceps_r'], lengthened: [] },
  notes: { forearm_extensors_r: 'The supinator (in the extensor group here) turns the palm up (clinical opinion; Szymanski 2004 for forearm training).', biceps_r: 'A strong supinator with the elbow bent (clinical opinion).', brachioradialis_r: 'Helps turn the forearm toward neutral (clinical opinion).', forearm_flexors_r: 'Grip the dumbbell.', triceps_r: 'Steadies the elbow (clinical opinion).' },
  breathing: { pattern: 'Exhale as the palm turns up, inhale as it turns back.', cadence: 'About 1.2 s turn, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-20 per side', tempo: '1-0.5-2-0', progression: 'Slightly heavier dumbbell, or hold it off-centre for more lever' },
  phases: M.phases5(['setup', 'turn', 'hold', 'return', 'reset'], ['Palm down', 'Turn palm up', 'Hold', 'Turn back', 'Reset'],
    ['Sit on the bench end, right forearm along the right thigh, hand just past the knee, palm down on a light dumbbell.', 'Breathe out and turn the palm up; keep the elbow and wrist on the thigh.', 'Hold palm up for a moment.', 'Breathe in and turn the palm back down slowly.', 'Palm down; repeat, then switch arms.']),
  mistakes: [['Lifting the elbow off the thigh', 'Keep the forearm on the thigh; only the forearm turns.'], ['Bending the wrist', 'Keep the wrist straight.'], ['Letting the weight drop the hand over', 'Turn back slowly.'], ['Too heavy a weight', 'Light loads; the supinators are small.']],
  kin: [['Forearm rotation', 'From palm down to palm up, about 150-170 degrees of rotation (Ryu 1991 for functional ranges; clinical opinion)', ['ryu1991', 'szymanski2004']], ['Forearm support', 'Forearm along the thigh, hand just past the knee (clinical opinion)', []], ['Load', 'Light dumbbell held in the middle (standard setup)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a light load; stop if the elbow or wrist hurts.'], modify: ['Elbow discomfort: smaller range.'], regressions: ['No weight.'], progressions: ['Heavier dumbbell.', 'Longer hold palm up.'] },
  act: { forearm_extensors_r: [0.12, 0.6], biceps_r: [0.08, 0.3], brachioradialis_r: [0.08, 0.25], forearm_flexors_r: [0.2, 0.3], triceps_r: [0.05, 0.1] },
  guides: [{ id: 'wristTurn', kind: 'rotationArc', joint: 'wrist_r', radius: 12, normBand: [150, 170], label: 'Palm turns up' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['elbow_r', 'wrist_r'] },
});

const B = W5.seatedBase({ palm: 'down', tW: +(process.env.TW ?? 1.16) });
const W0 = L.fk(B.pose, B.contacts);
const bench = F4.benchUnder(W0, { seatH: 45 });
const P0 = r1(B.pose.ch.wrist_r.pron), P1 = r1(P0 - +(process.env.ROT ?? 155));
const N = 8, poses = {}, names = [];
const ease = (f) => f * f * (3 - 2 * f);
for (let i = 0; i <= N; i++) { const k = ease(i / N), name = i === 0 ? 'start' : i === N ? 'end' : `k${i}`; const q = clone(B.pose); q.ch.wrist_r = { ...q.ch.wrist_r, pron: r1(P0 + (P1 - P0) * k) }; poses[name] = q; names.push(name); }
poses.endHold = clone(poses.end); poses.startHold = clone(poses.start);
const keyframes = require('./families/b5-cablepull').pullFrames(meta, names, { go: 'turn', hold: 'hold', back: 'return', rest: 'reset' });
const ex = H.module_(meta, B.contacts, poses, keyframes);
const db = F4.dbProp('r', 'handle', [24, 9, 9]);
ex.props = [bench, db];
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const R_ = L.R, tl = R_.buildTimeline(ex); let clr = { d: 1e9 }, low = 1e9;
for (let i = 0; i <= 100; i++) { const W = R_.evalPose(L.rig, tl.pose((i / 100) * ex.timeline.duration), ex.contacts); const c = F4.dbBody(W, db); if (c.d < clr.d) clr = c; low = Math.min(low, F4.dbMinY(W, db)); }
require('./families/eq-cable').limits(poses);
const set = H.setKin(ex);
set('Forearm rotation', 'setup', `Palm down (pronation channel ${P0}°)`); set('Forearm rotation', 'peak', `Palm up (${P1}°, ${r1(P0 - P1)}° of rotation)`);
set('Forearm support', 'setup', `Forearm on the thigh, wrist ${B.measure(W0).wristFrac} of the thigh length from the hip`); set('Forearm support', 'peak', 'Elbow and wrist still');
set('Load', 'setup', 'Light dumbbell held in the middle'); set('Load', 'peak', `Dumbbell clears the leg by at least ${r1(clr.d)} cm`);
set('Tempo', 'setup', 'Pause 0.6 s palm down'); set('Tempo', 'peak', '1.4 s turn, 0.5 s hold, 1.9 s back');
console.log(`${ID}: wrote ${L.write(ex)}\n  pron ${P0}->${P1} dbClear ${JSON.stringify(clr)} dbLow ${r1(low)} floor ${rep.floor} slide ${rep.slide}`);
const fails = [];
if (clr.d < 0) fails.push(`dumbbell into the body ${JSON.stringify(clr)}`);
if (rep.slide > 0.05) fails.push('feet slide');
if (fails.length) { console.error(`FAIL ${ID}: ${fails.join('; ')}`); process.exitCode = 1; }
