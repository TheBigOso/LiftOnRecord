// Crawl Switch.
// Bear position: hands under the shoulders, on the balls of the feet, knees bent
// under the hips and hovering just off the floor, back nearly level. Lift the right hand and the left foot a few cm, place
// them back softly, then the left hand and the right foot. Hips stay still. Hands and feet planted (IK, weight 1) while down;
// the lifting pair is released (weight 0) with its channels fitted to an IK solve at the lifted point (as
// author-plank-jack.js). Bear shape solved here from the lib plank base (root height and pitch, hip, knee, ankle, shoulder).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/crawl-switch.json');

const base = clone(L.POSES.plank().pose); delete base.ik;
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 85, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 95 }; base.ch[`ankle_${s}`] = { dorsi: 25 }; }
base.root.rot.pitch = -90;
const sym = (q) => { for (const j of ['hip', 'knee', 'ankle', 'shoulder']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); return q; };
const sol = L.solvePose(base, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.knee_r.flex', 'ch.ankle_r.dorsi', 'ch.shoulder_r.elev'], [
  (W, q) => { sym(q); const W2 = L.fk(q); return [(W2.wrist_r.p[1] - 2.6) * 3, (W2.wrist_r.p[0] - W2.shoulder_r.p[0] - 2) * 2, (W2.neck_c7.p[1] - W2.pelvis.p[1] - 3) * 0.2, (C.minOf(W2, ['shank_r', 'quad_r', 'thigh_r']) - 4) * 3, C.minOf(W2, ['foot_r']) * 3, Math.max(0, q.ch.ankle_r.dorsi - 33) * 3, (q.ch.knee_r.flex - 95) * 0.1]; },
], { iters: 400 });
let bear = sym(sol.pose);
bear.ch.neck_c7 = { rot: 0, flex: 4 }; bear.ch.head_c1 = { rot: 0, flex: 4 };
const W0 = L.fk(bear);
const contacts = [
  Object.assign(L.handContact('r'), { pole: [-1, 0.4, 0.45] }), Object.assign(L.handContact('l'), { pole: [-1, 0.4, -0.45] }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: W0.ankle_r.q.map((v) => +v.toFixed(6)) }), Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: W0.ankle_l.q.map((v) => +v.toFixed(6)) }),
];
const HZ = 21, HX = r1(W0.shoulder_r.p[0] + 2);
bear.ik = { arm_r: { target: [HX, 2.6, HZ], weight: 1 }, arm_l: { target: [HX, 2.6, -HZ], weight: 1 }, leg_r: { target: W0.ankle_r.p.map(r1), weight: 1 }, leg_l: { target: W0.ankle_l.p.map(r1), weight: 1 } };
for (const s of ['r', 'l']) { bear = F.matchArm(bear, s, contacts); bear = F.matchLeg(bear, s, contacts); }
// right hand and left foot lifted by h cm (fitted channels, weight 0)
function lift(h) {
  let q = clone(bear);
  q.ik.arm_r = { target: V.add(bear.ik.arm_r.target, [-1, h, 0]).map(r1), weight: 1 }; q.ik.leg_l = { target: V.add(bear.ik.leg_l.target, [1.5, h, 0]).map(r1), weight: 1 };
  q = F.matchLeg(F.matchArm(q, 'r', contacts), 'l', contacts);
  q.ik.arm_r = clone(bear.ik.arm_r); q.ik.leg_l = clone(bear.ik.leg_l); q.ik.arm_r.weight = 0; q.ik.leg_l.weight = 0;
  q.ch.ankle_l.dorsi = Math.min(q.ch.ankle_l.dorsi, h ? 12 : 34); // the lifted foot relaxes (points a little) off the floor
  return q;
}
const poses = { bear, relA: lift(0), upA: lift(6), upHA: lift(6.5) };
for (const n of ['relA', 'upA', 'upHA']) poses[n.slice(0, -1) + 'B'] = F.mirrorPose(poses[n]);
const ph = F.phaseT(meta);
const keyframes = F.seq([['bear', 0], ['bear', ph.bear[1]], ['relA', ph.bear[1] + 0.03], ['upA', ph.liftA[1]], ['upHA', ph.holdA[1]], ['relA', ph.downA[1] - 0.03], ['bear', ph.downA[1]],
  ['relB', ph.downA[1] + 0.03], ['upB', ph.liftB[1]], ['upHB', ph.holdB[1]], ['relB', ph.downB[1] - 0.03], ['bear', ph.downB[1]], ['bear', ph.rest[1]]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
ex.checks.stillJoints = ['pelvis'];
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(C.kneeOf(L.fk(bear, contacts), 'r') - 5), max: Math.ceil(C.kneeOf(L.fk(bear, contacts), 'r') + 13) };
const rep = C.scan(ex, { knee: (W) => C.minOf(W, ['shank_r', 'shank_l', 'quad_r', 'quad_l']) });
const Wb = L.fk(bear, contacts), set = F.setKin(ex), d = F.deg;
set('Back', `Trunk ${d(90 - V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))} above level, hips ${Math.round(Wb.pelvis.p[1])} cm up`, 'Unchanged (pelvis still)');
set('Knees', `${d(C.kneeOf(Wb, 'r'))}, ${r1(rep.knee[0])} cm off the floor`, 'Held');
set('Lifts', 'Hands and feet down', 'Right hand and left foot 6 cm up, then the other pair');
set('Tempo', 'Bear 0.6 s', 'About 1 s per switch');
F.finish('Crawl Switch', ex, rep, [rep.knee[0] < 1 && 'knees touch the floor']);
console.log('  bear', JSON.stringify(bear.root), 'knee', C.kneeOf(Wb, 'r').toFixed(0));
