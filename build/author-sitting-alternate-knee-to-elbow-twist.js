// Sitting Alternate Knee to Elbow Twist.
// Seated on a mat, knees bent, feet flat (planted), trunk leaned back about 40 degrees with a long spine,
// fingertips behind the head with the elbows wide. Lift the right foot and draw the right knee up while the trunk turns
// to the right so the left elbow comes toward it; return the foot to the mat; then the left knee to the right elbow.
// The pelvis stays still. Seated frame and planted feet as author-russian-twist.js; the lifting leg's contact goes to
// weight 0 (its planted channels are the IK-fitted ones); arms by core-b cradle, solved per side on each key.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./families/core-b');
const K = require('./families/b7-37');
const meta = require('./meta/sitting-alternate-knee-to-elbow-twist.json');

const sitBottom = (W) => Math.min(C.bottomOf(W, 'pelvis'), C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'));
const LEAN = 40, KNEE = 95;

/* ---------------- 1) Seated lean: pelvis rolled back, long spine, trunk 45 degrees from vertical ---------------- */
let base = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
Object.assign(base.ch, { spine_l5: { rot: 0, latFlex: 0, flex: 10 }, spine_t12: { rot: 0, latFlex: 0, flex: 6 }, spine_t6: { rot: 0, latFlex: 0, flex: 2 } });
C.neck(base, 6);
const setPitch = (p, P) => { p.root.rot = { pitch: r1(P) }; return p; };
{ let lo = 0, hi = 90; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, a = C.trunkFromVertical(L.fk(setPitch(clone(base), m))); if (a < LEAN) lo = m; else hi = m; } setPitch(base, (lo + hi) / 2); }
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 100, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: KNEE }; base.ch[`ankle_${s}`] = { dorsi: -20 }; }
base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);

/* ---------------- 2) Feet planted: ankle on the floor so the knee sits at ~95 degrees ---------------- */
const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
const W0 = L.fk(base), HIP = W0.hip_r.p;
const hipToAnkle = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos((180 - KNEE) * R.DEG));
const ankleX = r1(HIP[0] + Math.sqrt(hipToAnkle ** 2 - (HIP[1] - L.ANKLE_H) ** 2));
const T = { r: [ankleX, L.ANKLE_H, r1(HIP[2] - 1)], l: [ankleX, L.ANKLE_H, -r1(HIP[2] - 1)] };
const contacts = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { pole: [0.2, 1, sd === 'r' ? 0.06 : -0.06] }));
function fitLeg(pose, s) {
  const c = contacts.find((x) => x.id === `leg_${s}`), q = clone(pose); q.ik = { [c.id]: { target: T[s], weight: 1 } };
  const Wi = R.evalPose(rig, q, [c]);
  return L.solvePose(pose, [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`],
    [L.obj.at(`knee_${s}`, Wi[`knee_${s}`].p, 2), L.obj.at(`ankle_${s}`, Wi[`ankle_${s}`].p, 3), L.obj.at(`toe_${s}`, Wi[`toe_${s}`].p, 2), L.obj.reg(`ch.hip_${s}.abd`, 0, 0.05), L.obj.reg(`ch.hip_${s}.rot`, 0, 0.05)], { iters: 300 }).pose;
}
base = fitLeg(fitLeg(base, 'r'), 'l');
base.ik = { leg_r: { target: T.r, weight: 1 }, leg_l: { target: T.l, weight: 1 } };
base.ch.sc_r = { protract: 8, elevate: 2 }; base.ch.sc_l = { protract: 8, elevate: 2 };


const KH = +(process.env.KH || 42), TURN = +(process.env.TURN || 50), FL = +(process.env.FL || 18);
const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
let REF = null;
function key(theta, k = {}) {
  let p = clone(base);
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(theta * SPLIT[j]), latFlex: r1((k.lat || 0) * (j === 'spine_l5' ? 0.2 : 0.4)), flex: r1(base.ch[j].flex + (k.flex || 0) * (j === 'spine_l5' ? 0.2 : 0.4)) });
  C.neck(p, 10, theta * 0.4);
  for (const s of ['r', 'l']) { const g = REF ? REF[s] : null; p = C.cradle(p, { side: s, elbowAnt: -3, elbowOut: 18, guess: g, ref: g }); delete p.__cost; }
  if (k.knee) { // right knee drawn up (contact released)
    const f = k.knee, h0 = base.ch.hip_r, k0 = base.ch.knee_r.flex, a0 = base.ch.ankle_r.dorsi;
    p.ch.hip_r = { flex: r1(h0.flex + KH * f), abd: r1(h0.abd * (1 - f) - 10 * f), rot: r1(h0.rot * (1 - f)) };
    p.ch.knee_r = { flex: r1(k0 + 35 * f) }; p.ch.ankle_r = { dorsi: r1(a0 + (-25 - a0) * f) };
    p.ik = clone(base.ik); p.ik.leg_r.weight = 0;
  }
  return p;
}
{ let best = null; for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) { const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } }; const q = C.cradle(clone(base), { guess: g }); if (!best || q.__cost < best.__cost) best = q; } REF = { r: C.armOf(best, 'r'), l: C.armOf(best, 'r') }; }
const center = key(0);
REF = { r: C.armOf(center, 'r'), l: C.armOf(center, 'l') };
const peel = clone(center); peel.ik.leg_r.weight = 0;
const poses = { center, peelR: peel, r1: key(TURN * 0.4, { knee: 0.45, flex: FL * 0.4, lat: 2 }), r2: key(TURN, { knee: 1, flex: FL, lat: 4 }), r2h: key(TURN + 1.5, { knee: 1.04, flex: FL + 0.5, lat: 4 }), r3: key(TURN * 0.35, { knee: 0.4, flex: FL * 0.35, lat: 2 }) };
for (const n of ['peelR', 'r1', 'r2', 'r2h', 'r3']) poses[n.replace('R', 'L').replace(/^r/, 'l')] = C.mirror(poses[n]);
const PH = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (s, ph) => { const a = ph.start; const P = s === 'r' ? ['peelR', 'r1', 'r2', 'r2h', 'r3', 'peelR'] : ['peelL', 'l1', 'l2', 'l2h', 'l3', 'peelL']; return [[P[0], a + 0.12], [P[1], a + 0.55], [P[2], a + 1.0], [P[3], a + 1.35], [P[4], a + 1.9], [P[5], a + 2.35], ['center', ph.end]]; };
const ex = C.moduleOf(meta, poses, K.keysFrom([['center', 0], ['center', PH.right.start], ...side('r', PH.right), ...side('l', PH.left), ['center', PH.reset.end]]), contacts);
let footMin = 1e9;
const Wt = L.fk(poses.r2h, contacts), gap = V.len(V.sub(Wt.elbow_l.p, Wt.knee_r.p));
K.finish('sitting-alternate-knee-to-elbow-twist', ex, { fns: { lean: (W) => C.trunkFromVertical(W), foot: (W, pz) => { if (pz.ik.leg_r.weight < 0.999) footMin = Math.min(footMin, C.bottomOf(W, 'foot_r')); return 0; } },
  extra: () => [footMin < -0.3 && `lifting foot dips into the mat ${footMin.toFixed(2)}`] });
console.log('  elbow-knee', gap.toFixed(1), 'footMin', footMin.toFixed(1));
