// Cable Rope Extension Incline Bench Row:
// an adjustable bench at 40 degrees faces a low pulley;
// the athlete straddles the seat with the chest on the pad, chin just over the top, balls of the feet planted behind
// (the body solve of the incline chest-supported row, b6-02 inclineChestBody). Both hands hold the rope ends with a
// neutral grip (palms facing, rope pulled apart so the hands pass outside the pad, about 40 cm apart, kept constant), arms long, hanging forward and down toward the pulley in
// front of the bench. The elbows drive back close to the sides until the hands reach the underside of the pad near the
// lower chest and the shoulder blades squeeze; pause; the arms extend back to full length under control. The chest stays
// on the pad. Bilateral (right arm solved, left mirrored, b5-cablepull pullKeys); rope checks from b6-08 twoHandChecks.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const W6 = require('./families/b6-02');
const M = require('./families/b7-05');

const ID = 'cable-rope-extension-incline-bench-row';
const meta = M.meta({
  id: ID, name: 'Cable Rope Extension Incline Bench Row', url: '',
  aliases: ['Chest-supported incline cable rope row', 'Incline bench rope row (low pulley)', 'Prone incline cable row with rope'], bodyPart: 'Back (middle back)', secondary: ['Latissimus dorsi', 'Rear deltoids', 'Biceps'], equipment: ['Cable machine (low pulley)', 'Rope attachment', 'Adjustable bench (incline)'],
  mechanics: 'Compound (shoulder extension, scapular retraction, elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'biceps_r', 'biceps_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'core'], lengthened: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l'] },
  notes: { rhomboids_midtrap_r: 'Squeeze the shoulder blades together at the top; the chest support removes the lower-back demand (Fenwick 2009 for rows).', rhomboids_midtrap_l: 'Squeeze the shoulder blades together at the top (Fenwick 2009).', lats_r: 'Drive the elbows back along the sides (Fenwick 2009).', lats_l: 'Drive the elbows back along the sides (Fenwick 2009).', post_deltoid_r: 'Assists as the elbows pass the trunk (clinical opinion).', post_deltoid_l: 'Assists as the elbows pass the trunk (clinical opinion).', biceps_r: 'Bend the elbows (clinical opinion).', biceps_l: 'Bend the elbows (clinical opinion).', forearm_flexors_r: 'Grip the rope (clinical opinion).', forearm_flexors_l: 'Grip the rope (clinical opinion).', spinal_extensors_r: 'Keep the chest on the pad with a long spine (clinical opinion).', spinal_extensors_l: 'Keep the chest on the pad with a long spine (clinical opinion).', core: 'Light bracing on the pad (clinical opinion).' },
  breathing: { pattern: 'Exhale as the elbows drive back, inhale as the arms extend.', cadence: 'About 1.2 s pull, 0.5 s squeeze, 2 s return' },
  rx: { reps: '10-15', tempo: '1-0.5-2-0.5', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: [
    { id: 'setup', label: 'Arms long', end: 0.5, cue: 'Chest on the incline pad facing the low pulley, rope ends in both hands, palms facing, arms long toward the pulley.', w: 0.3 },
    { id: 'pull', label: 'Row back', end: 1.7, breath: 'exhale', cue: 'Breathe out and drive the elbows back close to the sides, rope ends toward the lower chest.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 2.2, cue: 'Squeeze the shoulder blades together with the chest still on the pad.', w: 1 },
    { id: 'return', label: 'Extend', end: 4.2, breath: 'inhale', cue: 'Breathe in and extend the arms back to full length slowly.', w: 0.5 },
    { id: 'reset', label: 'Stretch', end: 4.7, cue: 'Let the shoulder blades spread at full reach, then row again.', w: 0.3 },
  ],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest pressed on the pad; only the arms and shoulder blades move.'], ['Flaring the elbows', 'Keep the elbows close to the sides.'], ['Shrugging', 'Draw the shoulders down and back.'], ['Cutting the extension short', 'Reach to full length each rep.']],
  kin: [['Elbow flexion', 'From nearly straight to about 100-120 degrees (clinical opinion)', []], ['Shoulder extension', 'From the arms reaching forward and down to the elbows beside the trunk (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Grip', 'Neutral rope grip, hands a constant width (clinical opinion)', []], ['Chest on the pad', 'Chest stays on the 40-degree pad (clinical opinion)', []], ['Cable', 'Low pulley in front of the bench (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Set the bench so the pad does not tip forward under the pull.'], modify: ['Shoulder discomfort: shorten the reach.'], regressions: ['Band chest-supported row.'], progressions: ['Heavier stack.', 'Longer squeeze.'] },
  act: { rhomboids_midtrap_r: [0.12, 0.7], rhomboids_midtrap_l: [0.12, 0.7], lats_r: [0.12, 0.65], lats_l: [0.12, 0.65], post_deltoid_r: [0.08, 0.38], post_deltoid_l: [0.08, 0.38], biceps_r: [0.08, 0.45], biceps_l: [0.08, 0.45], forearm_flexors_r: [0.2, 0.3], forearm_flexors_l: [0.2, 0.3], spinal_extensors_r: [0.08, 0.12], spinal_extensors_l: [0.08, 0.12], core: [0.06, 0.1] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbows drive back' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const bd = W6.inclineChestBody({ ang: 40, sAlong: 23 });
const contacts = bd.contacts, solids = W6.benchSolids(bd.bench);
const trunkAt = (f, k) => { const p = clone(bd.pose); p.ch.sc_r = { protract: r1(8 - 24 * k), elevate: r1(-1 * k) }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W00 = L.fk(trunkAt(0, 0), contacts), W11 = L.fk(trunkAt(1, 1), contacts), S0 = W00.shoulder_r.p, S1 = W11.shoulder_r.p;
const HALF = ENV('HALF', 20), REACH = L.reach(10) + 7;
// start: arm long, reaching forward and down (FWD deg in front of straight down) toward the pulley
const FWD = ENV('FWD', 30) * L.R.DEG, dz = HALF - S0[2], rr = Math.sqrt(REACH * REACH - dz * dz);
const G0 = [r1(S0[0] + rr * Math.sin(FWD)), r1(S0[1] - rr * Math.cos(FWD)), HALF];
const G1 = V.add(V.add(S1, V.scale(bd.dir, -ENV('GB', 4))), V.scale(bd.nrm, -ENV('GN', 24))).map(r1); G1[2] = HALF;
const D0 = V.norm(V.sub(G0, S0)), D1 = V.norm(V.add(V.add(V.scale(bd.dir, -ENV('EB', 0.6)), V.scale(bd.nrm, ENV('EN', 0.25))), [0, 0, ENV('EO', 0.3)]));
const gripAt = (f, k) => B.lerpV(G0, G1, k);
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))), P = [0, 0, -1]; return V.norm(V.sub(P, V.scale(u, V.dot(u, P)))); };
const WE = ENV('WE', 0.3);
const { poses, err, names } = B.pullKeys({ N: +(process.env.NK ?? 20), contacts, trunkAt, gripAt, elbowAt, wElbowAt: (k) => 0.02 + WE * k * k * k, palmAt, wPalm: 2, guess: { plane: 85, elev: 40, axial: -10, pron: 90, flex: 10 } });
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
const A = [r1(G0[0] + ENV('AX', 75)), 14, 0];
ex.props = [bd.bench.prop, EQ.cableTower(A, { offset: [12, 0] }), X.ropeProp(A)];
const ck = X.twoHandChecks(ID, ex, { anchor: A, rope: true, bodyIds: ['chest', 'ribcage', 'abdomen', 'head', 'jaw'] });
const rep = ck.rep;
// rope, cable line and hands vs the bench solids
let bench = { d: 1e9 };
H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
  const knot = EQ.attachPoint(W, { two: true, rope: true, anchor: A }), pts = [];
  for (let i = 0; i <= 16; i++) pts.push(['cable', V.add(knot, V.scale(V.sub(A, knot), i / 16))]);
  for (const s of ['r', 'l']) { const g = EQ.gripPoint(W, s).p; for (let i = 0; i <= 6; i++) pts.push(['rope', V.add(g, V.scale(V.sub(knot, g), i / 6))]); pts.push(['hand', g]); }
  for (const [what, p] of pts) for (const sd of solids) { const dd = W6.obbDist(sd, p) - 1.5; if (dd < bench.d) bench = { d: +dd.toFixed(2), id: sd.id, what, t: +t.toFixed(2) }; }
} });
if (bench.d < 0) M.fail(ID, `rope / cable / hands into the bench ${JSON.stringify(bench)}`);
const maxE = Math.max(...Object.values(err).map((e) => e.grip || 0)); if (maxE > 1.5) M.fail(ID, `grip off target ${maxE}`);
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (arms long)`); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Shoulder extension', 'setup', `Upper arm ${d(B.armTrunk(Ws))} from the trunk line, reaching toward the pulley`); set('Shoulder extension', 'peak', `${d(B.armTrunk(We))} from the trunk line, elbows beside the trunk`);
set('Grip', 'setup', `Rope ends, palms facing, ${Math.round(EQ.barAt(Ws).width)} cm apart`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Chest on the pad', 'setup', `Chest on the 40-degree pad (gap ${r1(bd.gap)} cm)`); set('Chest on the pad', 'peak', 'Unchanged (the trunk does not move)');
set('Cable', 'setup', `Low pulley ${Math.round(A[0] - G0[0])} cm in front of the hands, ${A[1]} cm high`); set('Cable', 'peak', `Clears the body by ${rep.line.d} cm and the bench by ${bench.d} cm`);
set('Tempo', 'setup', 'Stretch 0.5 s with the arms long'); set('Tempo', 'peak', '1.2 s pull, 0.5 s squeeze, 2 s return');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${maxE} ${JSON.stringify(err.end)} ${JSON.stringify(rep)}\n  ${JSON.stringify({ strand: ck.strand, hand: ck.hand, bench })} G0 ${G0} G1 ${G1} A ${A}`);
