// Cable Rear Delt Row (parallel bar): seated tall
// on a box facing a cable tower with the pulley at about shoulder height, feet flat on the floor (planted leg contacts).
// A wide parallel-grip bar (the b8-07 shaped cable bar: two vertical handles about 50 cm apart) is held with a neutral
// grip, palms facing in. From the arms long toward the pulley (shoulder blades forward), the elbows pull straight back,
// high and wide at about shoulder height, until the handles reach the front of the neck / upper chest and the shoulder
// blades are drawn together; then the arms reach forward again. The trunk stays upright. Bilateral (right arm solved,
// left mirrored). Built like author-cable-high-row.js (b5-cablepull pullKeys on the seated box) with the elbow path of
// author-cable-kneeling-rear-delt-row-with-rope.js; bar mesh from src/gear/b8-07-cablebars.js (gear-b8-07.js).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');
const GB = require('./families/gear-b8-07');
const ID = 'cable-rear-delt-row-parallel-bar';
const meta = M.meta({
  id: ID, name: 'Cable Rear Delt Row (parallel bar)', url: '',
  aliases: ['Seated cable rear delt row, neutral-grip bar', 'Wide neutral-grip cable face row', 'Cable high-elbow row (parallel grip)'], bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Biceps'], equipment: ['Cable machine (pulley at shoulder height)', 'Parallel-grip (neutral) bar', 'Box or bench (seat)'],
  mechanics: 'Compound (horizontal abduction, elbow flexion)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l'], synergist: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'infraspinatus_r', 'infraspinatus_l', 'biceps_r', 'biceps_l', 'lat_deltoid_r', 'lat_deltoid_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: [] },
  notes: { post_deltoid_r: 'Horizontal abduction with the elbows high and wide (Schoenfeld 2013).', post_deltoid_l: 'Horizontal abduction with the elbows high and wide (Schoenfeld 2013).', rhomboids_midtrap_r: 'Draw the shoulder blades together at the end (clinical opinion; Fenwick 2009 for rowing patterns).', rhomboids_midtrap_l: 'Draw the shoulder blades together at the end (clinical opinion).', infraspinatus_r: 'Steadies the humeral head (clinical opinion).', infraspinatus_l: 'Steadies the humeral head (clinical opinion).', biceps_r: 'Bend the elbows (clinical opinion).', biceps_l: 'Bend the elbows (clinical opinion).', lat_deltoid_r: 'Holds the elbows at shoulder height (clinical opinion).', lat_deltoid_l: 'Holds the elbows at shoulder height (clinical opinion).', core: 'Keeps the trunk upright (clinical opinion).', spinal_extensors_r: 'Hold the trunk tall (clinical opinion).', spinal_extensors_l: 'Hold the trunk tall (clinical opinion).', forearm_flexors_r: 'Grip the handles (clinical opinion).', forearm_flexors_l: 'Grip the handles (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar comes to the neck, inhale as the arms reach forward.', cadence: 'About 1.2 s pull, 0.4 s squeeze, 2 s return' },
  rx: { reps: '12-15', tempo: '1-0.5-2-0.5', progression: 'Add a plate on the stack once 15 crisp reps are easy' },
  phases: [
    { id: 'setup', label: 'Arms long', end: 0.5, cue: 'Sit tall facing the pulley at shoulder height, hands on the parallel handles, palms in, arms long.', w: 0.3 },
    { id: 'pull', label: 'Row high and wide', end: 1.7, breath: 'exhale', cue: 'Breathe out and pull the elbows straight back, high and wide, bringing the bar to the front of the neck.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 2.1, cue: 'Squeeze the shoulder blades together; elbows stay up and out.', w: 1 },
    { id: 'return', label: 'Reach forward', end: 4.1, breath: 'inhale', cue: 'Breathe in and let the arms reach forward again slowly.', w: 0.5 },
    { id: 'reset', label: 'Stretch', end: 4.6, cue: 'Let the shoulder blades spread, then row again.', w: 0.3 },
  ],
  mistakes: [['Elbows dropping to the ribs', 'Keep the elbows out at shoulder height; it is a rear-delt row, not a low row.'], ['Leaning back to pull', 'Stay tall; only the arms and shoulder blades move.'], ['Shrugging', 'Keep the shoulders down.'], ['Letting the stack pull the arms forward fast', 'Return in about 2 s.']],
  kin: [['Elbow height', 'Upper arms about level with the shoulders (clinical opinion)', []], ['Horizontal abduction', 'From the arms in front to the elbows in line with or just behind the shoulders (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'From near straight to about 90-110 degrees (clinical opinion)', []], ['Grip', 'Neutral (palms facing), about shoulder width (clinical opinion)', []], ['Trunk', 'Seated upright (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a light load; keep the elbows at or below shoulder height if the shoulder pinches.'], modify: ['Shoulder discomfort: let the elbows finish a little lower.'], regressions: ['Band rear delt row.'], progressions: ['Heavier stack.', 'Pause in the squeeze.'] },
  act: { post_deltoid_r: [0.1, 0.72], post_deltoid_l: [0.1, 0.72], rhomboids_midtrap_r: [0.1, 0.62], rhomboids_midtrap_l: [0.1, 0.62], infraspinatus_r: [0.08, 0.35], infraspinatus_l: [0.08, 0.35], biceps_r: [0.05, 0.35], biceps_l: [0.05, 0.35], lat_deltoid_r: [0.08, 0.32], lat_deltoid_l: [0.08, 0.32], core: [0.1, 0.2], spinal_extensors_r: [0.1, 0.18], spinal_extensors_l: [0.1, 0.18], forearm_flexors_r: [0.15, 0.28], forearm_flexors_l: [0.15, 0.28] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbows pull back high and wide' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: [] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN = 0, HALF = 25, REACH = L.reach(12) + 7;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const p = B.leanTo(base, LEAN);
  p.ch.sc_r = { protract: r1(12 - 26 * k), elevate: r1(10 - 12 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -3 }; p.ch.head_c1 = { rot: 0, flex: -4 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 115), r1(S0[1] - 4), 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (HALF - S0[2]) ** 2)));
const G1 = [r1(S1[0] + ENV('GX', 23)), r1(S1[1] - ENV('GY', 2)), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', -8), ENV('EL', 86));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[1] += ENV('BOW', 3) * Math.sin(Math.PI * k); g[2] = HALF; return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
// neutral: palm square to the forearm, facing in
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))), P = [0, 0, -1]; return V.norm(V.sub(P, V.scale(u, V.dot(u, P)))); };
const { poses, err, names } = B.pullKeys({
  contacts: base.contacts, trunkAt, guess: { plane: 85, elev: 95, axial: -20, pron: 90, flex: 12 },
  gripAt, elbowAt, wElbowAt: (k) => 0.05 + 0.9 * k * k * k, palmAt, axis: [0, 1, 0], wPalm: 2,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, EQ.cableTower(ANCHOR, { offset: [10, 0] }), GB.parallelBar(ANCHOR, { width: 2 * HALF })];

// loop checks: feet, floor, jumps, grip width, the cable clear of the head, the bar clear of the body, thighs on the seat
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
let barClr = { d: 1e9 }, seatLow = 1e9;
H.loopReport(ex, { probe: (W, pz, t) => {
  const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, HALF + 2)), V.sub(b.c, V.scale(b.ax, HALF + 2)), 1.5, { skip: /^(hand|thumb|forearm)_/ });
  if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  seatLow = Math.min(seatLow, B.thighOnSeat(W, base.seat));
} });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
const fail = (m) => { console.error(`FAIL ${ID}: ${m}`); process.exitCode = 1; };
if (barClr.d < 0.5) fail(`bar into the body ${JSON.stringify(barClr)}`);
if (seatLow < -1.5) fail(`thighs into the seat ${seatLow.toFixed(2)}`);

const Ws = L.fk(poses.start, base.contacts), We = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const hAbd = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / L.R.DEG; };
set('Elbow height', 'setup', `Arms reaching to the pulley, upper arm ${d(B.armTrunk(Ws))} from the trunk`); set('Elbow height', 'peak', `${d(B.armTrunk(We))} from the trunk, elbow ${Math.round(We.elbow_r.p[1] - We.shoulder_r.p[1])} cm vs the shoulder joint`);
set('Horizontal abduction', 'setup', `Upper arm ${d(hAbd(Ws))} in front of the frontal plane`); set('Horizontal abduction', 'peak', `Upper arm ${d(Math.abs(hAbd(We)))} ${hAbd(We) < 0 ? 'behind' : 'in front of'} the frontal plane`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(We))}`);
set('Grip', 'setup', `Neutral (palms in), ${Math.round(EQ.barAt(Ws).width)} cm between the handles`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Trunk', 'setup', `${d(Math.abs(B.trunkDeg(Ws)))} from upright, back straight`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s with the arms long'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
console.log(`${ID}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  G0 ${G0.map(r1)} G1 ${G1} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(barClr)} seat ${seatLow.toFixed(2)}`);
