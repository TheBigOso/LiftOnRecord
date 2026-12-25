// Bodyweight Lying Reach Over:
// a cross-body reach crunch. Supine on a mat, knees bent with the feet flat (planted), arms resting by the sides palms
// down. Curl the head and shoulders up and turn the upper trunk to the left while the right hand lifts and reaches
// across the body to the outside of the left knee; the left hand stays on the mat. Lower, then the same with the left
// hand toward the right knee. Curl and turn as author-twisting-crunch.js (thoracic rotation, pelvis and feet still).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const K = require('./families/b7-37');
const meta = require('./meta/bodyweight-lying-reach-over.json');

const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const F = C.plantFeet(lie0, 90);
const HC = C.handContacts();
const contacts = [...F.contacts, ...HC];
const HT = C.handTargets(F.pose, { abd: 12 });
let base = C.plantHands(F.pose, HT, HC); base.ik = Object.assign({}, F.pose.ik, base.ik);
const NECK0 = r1(base.ch.neck_c7.flex + base.ch.head_c1.flex);
const SPLIT = { spine_l5: 0.08, spine_t12: 0.46, spine_t6: 0.46 };
// k: curl per segment, rot (+ = turns toward the left knee), neck, reach (0..1 of the right hand toward the left knee)
function key(k) {
  let p = C.spine(clone(base), base, { l5: k.l5, t12: k.t12, t6: k.t6 });
  for (const j of Object.keys(SPLIT)) Object.assign(p.ch[j], { rot: r1(-(k.rot || 0) * SPLIT[j]) });
  CB.neck(p, k.neck, -(k.rot || 0) * 0.4);
  p.ik = clone(base.ik);
  p = C.fitArm(p, 'l', HT.l, HC);  // left hand stays planted
  if (k.reach > 0) {
    const W = L.fk(p, contacts), kneeOut = V.add(W.knee_l.p, [-20, 10, -8]), from = V.add(HT.r, [0, 6, 0]);
    const tgt = V.add(from, V.scale(V.sub(kneeOut, from), k.reach));
    const a0 = base.ch.shoulder_r;
    p = L.armToTarget(p, tgt, { wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.01, guess: [60, 60, 0], extra: (Wx) => [Math.min(0, C.minOf(Wx, ['hand_r', 'forearm_r', 'upperarm_r']) - 1) * 4] });
    p.ik.arm_r.weight = 0; p.__err = +V.len(V.sub(L.fk(p, contacts).wrist_r.p, tgt)).toFixed(1);
  }
  return p;
}
const lie = base;
const R1 = key({ l5: 1, t12: 9, t6: 9, rot: 12, neck: 20, reach: 0.45 });
const R2 = key({ l5: 3, t12: 23, t6: 18, rot: 34, neck: 26, reach: 1 });
const R3 = key({ l5: 3, t12: 24, t6: 18.5, rot: 35, neck: 26, reach: 1.03 });
const R4 = key({ l5: 0.5, t12: 5, t6: 5, rot: 8, neck: 14, reach: 0.3 });
const err = R2.__err; for (const p of [R1, R2, R3, R4]) delete p.__err;
const lift = clone(base); lift.ik.arm_r.weight = 0; // right hand just released (same channels)
const poses = { lie, liftR: lift, upR: R1, reachR: R2, holdR: R3, downR: R4 };
for (const n of ['liftR', 'upR', 'reachR', 'holdR', 'downR']) poses[n.replace(/R$/, 'L')] = CB.mirror(poses[n]);
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (s, ph) => { const a = ph.start; return [[`lift${s}`, a + 0.1], [`up${s}`, a + 0.55], [`reach${s}`, a + 1.0], [`hold${s}`, a + 1.4], [`down${s}`, a + 2.3], [`lift${s}`, a + 2.75], ['lie', ph.end]]; };
const keyframes = K.keysFrom([['lie', 0], ['lie', T.right.start], ...side('R', T.right), ...side('L', T.left), ['lie', T.rest.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
K.finish('bodyweight-lying-reach-over', ex, { lo: 4, hi: 4, fns: { upper: (W) => C.upperFromFloor(W), pelvis: (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), handKnee: (W) => V.len(V.sub(W.wrist_r.p, W.knee_l.p)) },
  extra: [err > 6 && `reach misses by ${err} cm`] });
console.log('  reach err', err, JSON.stringify(R2.ch.shoulder_r), R2.ch.elbow_r.flex);
