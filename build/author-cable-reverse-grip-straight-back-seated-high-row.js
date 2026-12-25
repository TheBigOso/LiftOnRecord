// Cable Reverse grip Straight Back Seated High Row:
// seated tall on a box facing a pulley set above head height, feet flat on the floor (planted leg contacts), back
// straight and upright throughout. A straight bar (cable attachment 'bar', 100 cm) is held UNDERHAND (palms up, about
// 50 cm between the grip points). From the arms long, reaching up toward the pulley with the shoulder blades forward and
// up, the bar is rowed down and back to the lower chest with the elbows travelling down and back close to the sides,
// shoulder blades drawn back and down; then the arms reach back up. Bilateral (right arm solved, left mirrored). Copied
// from author-cable-high-row.js (b5-cablepull pullKeys on the seated box) with the underhand palm of b7-03 seatedBarRow.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');
const ID = 'cable-reverse-grip-straight-back-seated-high-row';
const meta = M.meta({
  id: ID, name: 'Cable Reverse grip Straight Back Seated High Row', url: '',
  aliases: ['Seated underhand high cable row', 'Reverse-grip high-pulley row', 'Seated supinated high row'], bodyPart: 'Back (latissimus dorsi)', secondary: ['Middle back (rhomboids, middle trapezius)', 'Biceps', 'Rear deltoids'], equipment: ['Cable machine (high pulley)', 'Straight bar', 'Box or bench (seat)'],
  mechanics: 'Compound (shoulder extension, elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['lats_r', 'lats_l'], synergist: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'biceps_r', 'biceps_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['lats_r', 'lats_l'] },
  notes: { lats_r: 'Prime mover: the underhand grip keeps the elbows close so the arms extend down and back (Lusk 2010 for grip effects in pulling).', lats_l: 'Prime mover: the underhand grip keeps the elbows close (Lusk 2010).', rhomboids_midtrap_r: 'Draw the shoulder blades back and down at the finish (clinical opinion).', rhomboids_midtrap_l: 'Draw the shoulder blades back and down at the finish (clinical opinion).', biceps_r: 'Work hard with the palms up (Lusk 2010).', biceps_l: 'Work hard with the palms up (Lusk 2010).', post_deltoid_r: 'Assists shoulder extension (clinical opinion).', post_deltoid_l: 'Assists shoulder extension (clinical opinion).', spinal_extensors_r: 'Hold the straight, upright back (clinical opinion).', spinal_extensors_l: 'Hold the straight, upright back (clinical opinion).', core: 'Stops the trunk leaning back (clinical opinion).', forearm_flexors_r: 'Grip the bar (clinical opinion).', forearm_flexors_l: 'Grip the bar (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar comes down to the chest, inhale as the arms reach up.', cadence: 'About 1.2 s pull, 0.4 s squeeze, 2 s return' },
  rx: { reps: '10-12', tempo: '1-0.5-2-0.5', progression: 'Add a plate on the stack once 12 strict reps are easy' },
  phases: [
    { id: 'setup', label: 'Arms long', end: 0.5, cue: 'Sit tall facing the high pulley, bar held underhand about shoulder width, arms reaching up.', w: 0.3 },
    { id: 'pull', label: 'Row down and back', end: 1.7, breath: 'exhale', cue: 'Breathe out and row the bar to the lower chest, elbows down and back close to the sides.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 2.1, cue: 'Shoulder blades back and down, chest up, back straight.', w: 1 },
    { id: 'return', label: 'Reach back up', end: 4.1, breath: 'inhale', cue: 'Breathe in and let the arms reach back up slowly without leaning.', w: 0.5 },
    { id: 'reset', label: 'Stretch', end: 4.6, cue: 'Let the shoulder blades rise for a short stretch, then row again.', w: 0.3 },
  ],
  mistakes: [['Leaning back to pull', 'Keep the back straight and upright; only the arms move.'], ['Flaring the elbows', 'Keep the elbows close with the palms up.'], ['Curling the bar with the wrists', 'Keep the wrists straight; drive with the elbows.'], ['Shrugging at the finish', 'Draw the shoulders down.']],
  kin: [['Shoulder abduction', 'From the arms reaching up toward the pulley to the elbows by the sides, slightly behind the trunk (clinical opinion; Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 100-120 degrees (clinical opinion)', []], ['Shoulder blades', 'Elevated and protracted at the reach, retracted and depressed at the finish (clinical opinion)', []], ['Grip', 'Underhand straight bar about shoulder width (clinical opinion)', []], ['Trunk', 'Straight back, upright (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a load you can row without leaning back.'], modify: ['Elbow or wrist discomfort with the palms up: use a neutral grip.'], regressions: ['Band underhand high row.'], progressions: ['Heavier stack.', 'Pause at the squeeze.'] },
  act: { lats_r: [0.12, 0.74], lats_l: [0.12, 0.74], rhomboids_midtrap_r: [0.1, 0.55], rhomboids_midtrap_l: [0.1, 0.55], biceps_r: [0.1, 0.52], biceps_l: [0.1, 0.52], post_deltoid_r: [0.08, 0.32], post_deltoid_l: [0.08, 0.32], spinal_extensors_r: [0.12, 0.2], spinal_extensors_l: [0.12, 0.2], core: [0.1, 0.2], forearm_flexors_r: [0.2, 0.32], forearm_flexors_l: [0.2, 0.32] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbows drive down and back' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: [] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN = 0, HALF = 25, BAR = 100, REACH = L.reach(15) + 7;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const p = B.leanTo(base, LEAN);
  p.ch.sc_r = { protract: r1(12 - 26 * k), elevate: r1(10 - 12 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -3 }; p.ch.head_c1 = { rot: 0, flex: -4 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 110), 185, 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (HALF - S0[2]) ** 2)));
const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + ENV('GX', 6)), r1(S1[1] - ENV('GY', 18)), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', -50), ENV('EL', 40));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = HALF; return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
// underhand: palm square to the forearm, facing up
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))), P = V.norm([-0.15, 1, 0]); return V.norm(V.sub(P, V.scale(u, V.dot(u, P)))); };
const { poses, err, names } = B.pullKeys({
  contacts: base.contacts, trunkAt, guess: { plane: 85, elev: 130, axial: -60, pron: -10, flex: 12 },
  gripAt, elbowAt, wElbowAt: (k) => 0.05 + 0.9 * k * k * k, palmAt, axis: [0, 0, 1], wPalm: 2,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, EQ.cableTower(ANCHOR, { height: 200 }), { id: 'bar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];

// loop checks: feet, floor, jumps, grip width, the cable clear of the head, the bar clear of the body, thighs on the seat
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
let barClr = { d: 1e9 }, seatLow = 1e9;
H.loopReport(ex, { probe: (W, pz, t) => {
  const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, BAR / 2)), V.sub(b.c, V.scale(b.ax, BAR / 2)), 1.5, { skip: /^(hand|thumb|forearm)_/ });
  if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  seatLow = Math.min(seatLow, B.thighOnSeat(W, base.seat));
} });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
const fail = (m) => { console.error(`FAIL ${ID}: ${m}`); process.exitCode = 1; };
if (barClr.d < 0.5) fail(`bar into the body ${JSON.stringify(barClr)}`);
if (seatLow < -1.5) fail(`thighs into the seat ${seatLow.toFixed(2)}`);

const Ws = L.fk(poses.start, base.contacts), We = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder abduction', 'setup', `Upper arm ${d(B.armTrunk(Ws))} from the trunk, reaching up toward the pulley`); set('Shoulder abduction', 'peak', `${d(B.armTrunk(We))} from the trunk (elbow ${Math.round(We.elbow_r.p[1] - We.shoulder_r.p[1])} cm from shoulder height, ${Math.round(We.shoulder_r.p[0] - We.elbow_r.p[0])} cm behind)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(We))}`);
set('Shoulder blades', 'setup', 'Protracted, raised (reaching)'); set('Shoulder blades', 'peak', 'Retracted and depressed');
set('Grip', 'setup', `Underhand, ${Math.round(EQ.barAt(Ws).width)} cm between the hands on a ${BAR} cm bar`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Trunk', 'setup', `${d(Math.abs(B.trunkDeg(Ws)))} from upright, back straight`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s with the arms long'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
console.log(`${ID}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  G0 ${G0.map(r1)} G1 ${G1} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(barClr)} seat ${seatLow.toFixed(2)}`);
