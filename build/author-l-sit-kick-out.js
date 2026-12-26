// L-Sit Kick Out: floor L-sit
// support on a mat (copied from author-l-sit.js: hands flat beside the hips, planted contacts; elbows locked, shoulders
// pulled down so the hips lift a few centimetres). Press up into a tuck (knees to the chest, feet off the mat), shoot both
// legs out straight into the L, tuck again, kick out again, then sit down. The tuck knee angle is the deepest that keeps
// the feet clear of the mat with the hips at the rig's 140 degree flexion limit.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const CA = require('./families/core-a');
const B = require('./families/b6-18');
const ID = 'l-sit-kick-out';
const meta = require('./families/b8-27-meta').write(ID);
const K = require('./families/b8-27');
const X = require('./families/b6-14');

const st = clone(L.POSES.standing().pose); delete st.ik;
const BUT = ['buttock_r', 'buttock_l', 'pelvis'], LEGS = ['thigh_r', 'thigh_l', 'calf_r', 'calf_l', 'shank_r', 'shank_l', 'foot_r', 'foot_l', 'quad_r', 'quad_l'];
const contacts = [Object.assign(L.handContact('r'), { pole: [-1, 0.1, 0.35] }), Object.assign(L.handContact('l'), { pole: [-1, 0.1, -0.35] })];
// Seated frame: pitch (deg, - = trunk leans forward), sc elevation, root height chosen by the caller.
function seated({ y, pitch = -4, hip = 94, elev = 0, ankle = 0, spine = 0, knee = 2 }) {
  const p = clone(st); p.root.pos = [0, y, 0]; p.root.rot = { pitch };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hip), abd: 1, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi: ankle }; p.ch[`sc_${s}`] = { protract: 2, elevate: elev }; p.ch[`shoulder_${s}`] = { plane: 20, elev: 12, axial: 0 }; p.ch[`elbow_${s}`] = { flex: 20 }; p.ch[`wrist_${s}`] = { pron: 0, flex: -70, dev: 0 }; }
  p.ch.spine_l5 = { rot: 0, flex: r1(spine * 0.6), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(spine * 0.4), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(-pitch * 0.4 + 4) }; p.ch.head_c1 = { rot: 0, flex: r1(-pitch * 0.4 + 2) };
  return p;
}
// Sitting: buttocks resting on the mat (pelvis height by bisection), legs straight on the mat.
const sit0 = (() => { const p = seated({ y: 10 }); let a = 0, b = 20; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; p.root.pos[1] = m; if (Math.min(CA.minOf(L.fk(p), BUT), CA.minOf(L.fk(p), LEGS)) < 0.15) a = m; else b = m; } p.root.pos[1] = r1(b); return p; })();
const W0 = L.fk(sit0);
// Hands beside the hips: a little outside the shoulders, level with the hip joints.
const HX = r1(W0.shoulder_r.p[0] + 6), HZ = r1(W0.shoulder_r.p[2] + 6); // a little ahead of and outside the shoulders, beside the upper thighs
const HT = { r: [HX, P.PALM, HZ], l: [HX, P.PALM, -HZ] };
const withHands = (p) => { p.ik = { arm_r: { target: HT.r.slice(), weight: 1 }, arm_l: { target: HT.l.slice(), weight: 1 } }; return P.fitAll(p, contacts); };
// Lifted: u = 0..1 from sitting to the full L. Shoulders depress, the root rises until the elbows are nearly straight.
const ELB_TOP = 4;
function lifted(u, extra = {}) {
  const e = B.ease(u);
  const p = seated({ y: sit0.root.pos[1], pitch: -4 - 4 * e, hip: 94 + 6 * e, elev: -10 * e, ankle: -35 * e, spine: 4 * e, ...extra });
  p.ik = { arm_r: { target: HT.r.slice(), weight: 1 }, arm_l: { target: HT.l.slice(), weight: 1 } };
  if (u > 0) { // root height: elbow flexion goes from the sitting value to ELB_TOP
    const elb0 = P.elbowAngle(L.fk(withHands(clone(sit0)), contacts), 'r'), target = elb0 + (ELB_TOP - elb0) * e;
    let a = sit0.root.pos[1], b = sit0.root.pos[1] + 10;
    for (let i = 0; i < 50; i++) { const m = (a + b) / 2; p.root.pos[1] = m; if (P.elbowAngle(L.fk(p, contacts), 'r') > target) a = m; else b = m; }
    p.root.pos[1] = r1((a + b) / 2);
  }
  return P.fitAll(p, contacts);
}
// Tuck: hips at 134 degrees, knee bent as far as the feet stay `clr` cm above the mat (bisection on the knee).
const LEGLOW = ['calf_r', 'calf_l', 'foot_r', 'foot_l', 'shank_r', 'shank_l'];
function kneeFor(u, extra, clr) {
  let a = 0, b = 140, best = lifted(u, Object.assign({}, extra, { knee: 0 }));
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2, q = lifted(u, Object.assign({}, extra, { knee: m })); if (CA.minOf(L.fk(q, contacts), LEGLOW) > clr) { a = m; best = q; } else b = m; }
  return best;
}
const tuck = (clr = 3, hip = 134) => kneeFor(1, { hip, ankle: -30, pitch: -10 }, clr);
const poses = { sit: withHands(clone(sit0)), p1: kneeFor(0.5, { hip: 112, ankle: -15 }, 0.4), tuck: tuck(), half: kneeFor(1, { hip: 118, ankle: -32, pitch: -9 }, 4), L: lifted(1), Lh: lifted(1, { hip: 101 }), s1: kneeFor(0.5, { hip: 104, ankle: -15 }, 0.4) };
const keyframes = K.kf(meta, [['sit', 'setup', 0], ['sit', 'setup', 1], ['p1', 'press', 0.45], ['tuck', 'press', 1], ['half', 'kick', 0.45], ['L', 'kick', 1],
  ['half', 'tuck', 0.45], ['tuck', 'tuck', 1], ['half', 'kick2', 0.45], ['L', 'kick2', 0.8], ['Lh', 'kick2', 1], ['L', 'lower', 0.3], ['s1', 'lower', 0.7], ['sit', 'lower', 1], ['sit', 'end']]);
const ex = H.module_(meta, contacts, poses, keyframes);
const pk = X.fitMeasure(ex, 'hipFlexion');
const rep = CA.scan(ex, { butt: (W) => CA.minOf(W, BUT), legs: (W) => CA.minOf(W, LEGLOW), elbow: (W) => P.elbowAngle(W, 'r') });
const Wt = L.fk(poses.L, contacts), Wk = L.fk(poses.tuck, contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `${B.deg(poses.sit.ch.hip_r.flex)}, legs on the mat`); set('Hip flexion', 'peak', `${B.deg(poses.L.ch.hip_r.flex)} in the L, ${B.deg(poses.tuck.ch.hip_r.flex)} in the tuck`);
set('Knee', 'setup', 'Straight'); set('Knee', 'peak', `${B.deg(poses.tuck.ch.knee_r.flex)} in the tuck, straight in the L`);
set('Elbow', 'setup', `${B.deg(P.elbowAngle(L.fk(poses.sit, contacts), 'r'))} (hands beside the hips)`); set('Elbow', 'peak', `${B.deg(P.elbowAngle(Wt, 'r'))} (locked)`);
set('Clearance', 'setup', 'Buttocks and legs on the mat'); set('Clearance', 'peak', `Hips ${r1(CA.minOf(Wt, BUT))} cm off the mat; feet ${r1(CA.minOf(Wk, LEGLOW))} cm up in the tuck, legs ${r1(CA.minOf(Wt, LEGLOW))} cm in the L`);
set('Tempo', 'setup', 'Sit 1 s'); set('Tempo', 'peak', '0.7 s press to the tuck, 0.7 s kick out, 0.8 s tuck, 0.7 s kick out, 0.9 s down');

const tl = L.R.buildTimeline(ex); let liftMin = 1e9; for (let t = 1.7; t <= 3.9; t += 0.01) { const W = L.R.evalPose(L.rig, tl.pose(t), contacts); liftMin = Math.min(liftMin, CA.minOf(W, BUT), CA.minOf(W, LEGLOW)); }
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [liftMin > 0.5, `touches the mat during the kicks ${r1(liftMin)}`]]);
console.log(`L-Sit Kick Out: wrote ${L.write(ex)} peak ${pk.toFixed(1)} tuck knee ${poses.tuck.ch.knee_r.flex} liftMin ${r1(liftMin)}\n  ${JSON.stringify(rep)}`);
