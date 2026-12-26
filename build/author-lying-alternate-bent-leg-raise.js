// Lying Alternate Bent Leg Raise:
// supine marching. On the back on a mat, knees bent about 90 degrees with the feet flat (planted), arms by
// the sides palms down (planted). Lift the right foot until the thigh is vertical and the shin level (tabletop), pause,
// lower it softly; then the left. The pelvis stays level and still. The lifting leg's contact goes to weight 0 and its
// channels at the planted keys are the ones fitted to the IK, so lift-off and touch-down blend without a jump.
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/lying-alternate-bent-leg-raise.json');

const B = C.lie({ kneeFlex: 90 });
const F = C.plantFeet(B.pose, 90);
const HC = C.handContacts();
const contacts = [...F.contacts, ...HC];
let base = C.plantHands(F.pose, C.handTargets(F.pose, { abd: 12 }), HC);
base.ik = Object.assign({}, F.pose.ik, base.ik);
function lift(s, f) {
  const p = clone(base), h0 = base.ch[`hip_${s}`].flex, k0 = base.ch[`knee_${s}`].flex, a0 = base.ch[`ankle_${s}`].dorsi;
  let hip = h0 + (90 - h0) * f;
  p.ch[`hip_${s}`] = { flex: r1(hip), abd: r1(base.ch[`hip_${s}`].abd * (1 - f)), rot: r1(base.ch[`hip_${s}`].rot * (1 - f)) };
  p.ch[`knee_${s}`] = { flex: r1(k0 + (90 - k0) * f) }; p.ch[`ankle_${s}`] = { dorsi: r1(a0 + (-15 - a0) * f) };
  p.ik = clone(base.ik); p.ik[`leg_${s}`].weight = 0;
  return p;
}
// thigh exactly vertical at the top
function top(s, extra = 0) { const p = lift(s, 1); let lo = 60, hi = 130; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; p.ch[`hip_${s}`].flex = m; if (C.thighFromFloor(L.fk(p, contacts), s) < 90 + extra) lo = m; else hi = m; } p.ch[`hip_${s}`].flex = r1((lo + hi) / 2); return p; }
const poses = { lie: base, rPeel: lift('r', 0.12), rMid: lift('r', 0.55), rTop: top('r'), rHold: top('r', 1.5), lPeel: lift('l', 0.12), lMid: lift('l', 0.55), lTop: top('l'), lHold: top('l', 1.5) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (s, ph) => { const a = ph.start; return [[`${s}Peel`, a + 0.15], [`${s}Mid`, a + 0.5], [`${s}Top`, a + 0.95], [`${s}Hold`, a + 1.35], [`${s}Mid`, a + 1.85], [`${s}Peel`, a + 2.2], ['lie', ph.end]]; };
const keyframes = K.keysFrom([['lie', 0], ['lie', T.right.start], ...side('r', T.right), ...side('l', T.left), ['lie', T.rest.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
let footMin = 1e9;
K.finish('lying-alternate-bent-leg-raise', ex, { fns: { pelvis: (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), lift: (W, pz) => { for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999) footMin = Math.min(footMin, C.bottomOf(W, `foot_${s}`)); return 0; } },
  extra: () => [footMin < -0.3 && `lifting foot dips into the mat (${footMin.toFixed(2)})`] });
console.log('  liftedFootMin', footMin.toFixed(2), 'hip planted', base.ch.hip_r.flex, 'top', poses.rTop.ch.hip_r.flex);
