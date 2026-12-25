// Dumbbell Kroc Row:
// a heavy, high-rep one-arm row. Staggered stance (left foot forward, right foot back, both planted),
// soft knees, hip hinge with a flat back until the trunk is about 30 degrees above level; the left hand is braced flat on a
// box / low bench ahead of the left shoulder. The right hand holds a heavy dumbbell (neutral grip) at full stretch, the
// shoulder blade let forward, and rows it powerfully to the hip with the elbow driving up and back past the trunk; the
// shoulder blade squeezes back; the dumbbell is lowered under control to a full stretch. Kroc rows allow a little body
// English; here the hinge is held still so only the arm and shoulder blade move (kept honest). Authored right arm.
// Hinge and row arm from the b3 back family (B.hinge, B.rowArm); left hand solved onto the box top (b7-12).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const meta = require('./meta/dumbbell-kroc-row.json');

const F = makeFamily({ toe: 8, half: 14 });
const SIZE = [36, 14, 14], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const feet = { r: { c: 'flat', x: +(process.env.RX ?? -38), z: 15 }, l: { c: 'flat', x: +(process.env.LX ?? -14), z: -12 } };
const PITCH = +(process.env.P ?? -62), KNEE = +(process.env.K ?? 14), PALM = 2.6;
const ROW = { top: { du: -27, dz: 8, wx: 7, wz: 2, tilt: 12 }, sc: [{ protract: 12, elevate: -2 }, { protract: -17, elevate: -2 }], hang: [5, 3] };
let spot = null;
// left hand palm down on the box: ahead of and a little below the left shoulder, arm nearly straight
function braceBox(p) {
  const W = L.fk(p, F.contacts), S = W.shoulder_l.p, Rr = L.reach(12), fx = +(process.env.FX ?? 34);
  spot = [S[0] + fx, S[1] - Math.sqrt(Rr * Rr - fx * fx - 4), S[2] - 2];
  const tgt = [spot[0], spot[1], -spot[2]];
  const SCL = { protract: 8, elevate: 2 }, pm = clone(p); pm.ch.sc_r = clone(SCL);
  const q = B.holdArm(pm, tgt, { palm: [0, -1, 0], axis: [0, 0, -1], dirW: 1.2, minElev: 2, guesses: [[90, 60, 0, 12, 0], [90, 70, -20, 10, 20], [70, 50, 20, 15, -20], [100, 80, 0, 10, 0]] });
  const out = clone(p);
  for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  out.ch.sc_l = clone(SCL);
  out.__brace = +V.len(V.sub(L.fk(out, F.contacts).wrist_l.p, spot)).toFixed(2);
  return out;
}
let braceErr = 0;
const FL = Object.assign({}, F, { rootY: (spec, k) => F.rootY(spec, k, process.env.KS ?? 'r') }); // knee set on the front (left) leg
const base = B.hinge(FL, { pitch: PITCH, knee: KNEE, feet, spine: { l5: -3, t12: 0, t6: 1 }, sc: ROW.sc[0], size: DSZ, kg: 10, midfoot: 5,
  arms: (p) => { const q = B.rowArm(braceBox(p), 0, ROW, {}); braceErr = q.__brace; delete q.__brace; return q; } }).pose;
delete base.__brace;
// recompute the hand spot on the final (balanced) base
const Wb = L.fk(base, F.contacts), HAND = Wb.wrist_l.p.map(r1);
const box = { id: 'box', kind: 'box', center: [r1(HAND[0] + 5), 0, r1(HAND[2] - 1)], size: [28, r1(HAND[1] - PALM), 34] };
const boxes = [{ id: 'box', c: [box.center[0], box.size[1] / 2, box.center[2]], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [box.size[0] / 2, box.size[1] / 2, box.size[2] / 2] }];
const state = {};
function at(f) { const q = B.rowArm(base, f, ROW, state); return B.wrapPose(q); }
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`r${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'r0' }, ...X.eased('r', FS, ph.pull[0], ph.pull[1]), ...X.eased('r', FS, ph.lower[0], ph.lower[1], true), { t: D, pose: 'r0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [box, B.heldProp('r', 'handle', SIZE)];
const tf = V.angle(V.sub(L.fk(poses.r0, F.contacts).neck_c7.p, L.fk(poses.r0, F.contacts).pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 6), max: Math.ceil(tf + 6) };
const rep = B.sweep(ex, { held: [{ side: 'r', grip: 'handle', size: DSZ }], fixed: ['ankle_r', 'ankle_l', 'pelvis', 'wrist_l'], boxes, bodySkip: ['hand_l', 'thumb_l', 'forearm_l'] });
const W0 = F.fk(poses.r0), W1 = F.fk(poses[`r${N}`]);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk angle', 'setup', `${d(90 - B.trunkLean(W0))} above level, staggered stance, left hand on a ${box.size[1]} cm box`); set('Trunk angle', 'peak', 'Unchanged (no twist)');
set('Elbow flexion', 'setup', d(B.elbowOf(W0, 'r'))); set('Elbow flexion', 'peak', d(B.elbowOf(W1, 'r')));
set('Shoulder extension', 'setup', 'Arm hanging straight down, shoulder blade let forward'); set('Shoulder extension', 'peak', `Elbow ${r1(W1.elbow_r.p[1] - W1.shoulder_r.p[1])} cm above the shoulder joint, shoulder blade retracted (clavicle ${ROW.sc[0].protract}° to ${ROW.sc[1].protract}°)`);
set('Tempo', 'setup', `Hang ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.pull[1] - ph.pull[0])} s up (powerful), ${r1(ph.squeeze[1] - ph.squeeze[0])} s squeeze, ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(D - ph.lower[1])} s reset`);
console.log(`Dumbbell Kroc Row: wrote ${L.write(ex)}\n  trunk ${r1(90 - B.trunkLean(W0))} above level, elbow ${r1(B.elbowOf(W0, 'r'))}->${r1(B.elbowOf(W1, 'r'))}, brace err ${braceErr}, hand ${HAND}, box ${JSON.stringify(box)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.drift > 0.05) { console.error('FAIL: planted feet or the bracing hand move'); process.exitCode = 1; }
if (rep.dbFloor < 0 || rep.dbBody < -0.5 || rep.dbBox < 0 || rep.bodyBox < -0.5) { console.error('FAIL: dumbbell or body through the floor, box or body'); process.exitCode = 1; }
if (braceErr > 1.5) { console.error('FAIL: left hand off the box'); process.exitCode = 1; }
if (process.env.DBG) { const DBH = require('./families/dumbbell'); for (const k of ['r0', 'r2', 'r4', `r${N}`]) { const W = F.fk(poses[k]); console.log(k, 'db', DBH.dumbbellAt(W, 'r', 'handle', DSZ).c.map(r1), 'knee', W.knee_r.p.map(r1), 'ankle', W.ankle_r.p.map(r1), 'hip', W.hip_r.p.map(r1), 'sh', W.shoulder_r.p.map(r1)); } }
