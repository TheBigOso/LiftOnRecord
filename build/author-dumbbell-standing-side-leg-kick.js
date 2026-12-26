// Dumbbell Standing Side Leg Kick:
// stand tall on the left leg (planted contact), the left hand on the hip, the right hand pressing one
// dumbbell against the outside of the right thigh (palm toward the thigh, handle front to back). Kick the straight right
// leg out to the side to about 38 degrees of hip abduction, toes forward, pause, and lower it slowly until the feet are
// almost together; the dumbbell rides on the thigh. Stance from gear-g3attach.js standLeg / rep; the right arm is solved
// each key so the dumbbell's inner plate edge sits 0.5 cm off the outer thigh (b3-shoulders.js solveArm). Authored right.
const L = require('./lib');
const { V, r1, rig } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F3 = require('./families/b3-shoulders');
const DB = require('./families/dumbbell');
const B = require('./families/b8-22');
const ID = 'dumbbell-standing-side-leg-kick';
const meta = require('./families/b8-22-meta').write(ID);

const ABD0 = 3, ABD1 = +(process.env.ABD ?? 38), GAP = 6.5;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: 8, abd: ABD0 + (ABD1 - ABD0) * f, rot: 0 }, knee: 10, ankle: 0 }), lift: 2.5, lean: (f) => 3 * f });
const THIGH = rig.shapes.filter((s) => /^(thigh|quad)_r$/.test(s.id));
let guess = { plane: 20, elev: 20, axial: -10, flex: 25, pron: 0 };
function poseAt(f) {
  let p = S.poseAt(f);
  const W = L.fk(p, S.contacts), u = V.norm(V.sub(W.knee_r.p, W.hip_r.p)), n = V.norm(V.cross(u, [1, 0, 0]));
  const thighPt = V.add(W.hip_r.p, V.scale(V.sub(W.knee_r.p, W.hip_r.p), 0.42));
  // surface distance along n at that point (step out until outside the thigh shapes)
  let rad = 4; while (Math.min(...THIGH.map((s) => F3.shapeDist(W, s, V.add(thighPt, V.scale(n, rad))))) < 0 && rad < 20) rad += 0.25;
  const want = V.add(thighPt, V.scale(n, rad + GAP));
  let target = V.add(want, V.scale(n, 3));
  for (let it = 0; it < 4; it++) {
    const q = F3.solveArm(p, { wrist: target, palm: V.scale(n, -1), wPalm: 5, thumb: [1, 0, 0], wThumb: 3, guess });
    const Wq = L.fk(q, S.contacts), c = DB.dumbbellAt(Wq, 'r', 'handle').c;
    target = V.add(target, V.sub(want, c));
    if (it === 3) { guess = F3.armGuess(q); delete q.__err; return q; }
  }
}
const { poses, keyframes } = G.rep(poseAt, { rest: 0.8, top: 1.4, hold: 1.7, back: 3.2, end: 4.0, holdF: 1.02 });
const ex = H.module_(meta, S.contacts, poses, keyframes);
ex.props = [F3.DUMBBELLS[0]].map(L.clone);
const BODY = rig.shapes.filter((s) => !/^(eye|brow|hand_r|thumb_r|forearm_r|finger)/.test(s.id));
let clr = { d: 1e9 }, footMin = 1e9, trunkMax = 0;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W, pz, t) => {
  for (const pt of F3.dbPoints(W, 'r')) for (const s of BODY) { const d = F3.shapeDist(W, s, pt); if (d < clr.d) clr = { d: +d.toFixed(2), what: s.id, t: +t.toFixed(2) }; }
  footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); trunkMax = Math.max(trunkMax, G.trunkLean(W));
} });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts), set = H.setKin(ex);
set('Hip abduction', 'setup', `≈${ABD0}° (feet almost together)`); set('Hip abduction', 'peak', `≈${ABD1}° (joint channel); leg ${Math.round(G.legAbd(Wt))}° from vertical`);
set('Pelvis and trunk', 'setup', 'Tall, pelvis over the stance foot'); set('Pelvis and trunk', 'peak', `≈${Math.round(trunkMax)}° lean (small)`);
set('Dumbbell', 'setup', 'On the outer right thigh, palm toward the thigh'); set('Dumbbell', 'peak', `Rides on the thigh (plate ${clr.d} cm from the body at the closest)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '0.6 s out, 0.3 s pause, 1.5 s back');
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(trunkMax + 2) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} clear ${JSON.stringify(clr)} footR ${footMin.toFixed(2)} trunk ${trunkMax.toFixed(1)} leg ${r1(G.legAbd(Wr))}->${r1(G.legAbd(Wt))}`);
const fails = [];
if (rep.slide > 0.05) fails.push('planted foot slides');
if (footMin < 0.5) fails.push('moving foot scuffs the floor');
if (clr.d < -0.5) fails.push('dumbbell through the body');
B.fail(ID, fails);
