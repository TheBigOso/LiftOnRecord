// Lying Crossed Legs Twist.
// Supine on a mat, arms out in a T palms down (planted hands), hips and knees bent about 90 degrees with the right leg
// crossed over the left at the shins (right ankle resting above the left). Lower the crossed legs to the right by
// rolling the pelvis while the shoulders and upper back stay down, return through the middle and lower to the left.
// Pelvis roll with the upper back locked as author-bent-knee-lying-twist.js (b7-37 makeTwist); legs fixed to the pelvis.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const K = require('./families/b7-37');
const F = require('./families/b6-20');
const meta = require('./meta/lying-crossed-legs-twist.json');

let base = K.supine90(0);
// crossed: right thigh tilted a little toward the head and the right shin across, above the left one
base = K.legHK(K.legHK(base, 'r', 100, 90, -15, -4), 'l', 80, 90, -15, -4); base.ch.hip_r.rot = 0; base.ch.hip_l.rot = -30;
const HC = C.handContacts();
base = C.plantHands(base, C.handTargets(base, { abd: 80, flex: 22 }), HC);
const twist = K.makeTwist(base);
const TW = 52, DROP = -0.4; // GYM-242: was 46; about the most the spine rotation limits allow with the upper back down
const poses = { mid: twist(0), r1: twist(TW * 0.45, DROP), r2: twist(TW, DROP), r2h: twist(TW + 2, DROP), r3: twist(TW * 0.5, DROP), l1: twist(-TW * 0.45, DROP), l2: twist(-TW, DROP), l2h: twist(-TW - 2, DROP), l3: twist(-TW * 0.5, DROP) };
// GYM-242: the legs also tip toward the floor at the hips (outer hip abducts, inner hip adducts), so the knees drop well
// past what the locked-shoulder spine roll gives (review: knees stopped 0.41 m up). The lower leg leans 1.5x, the upper
// one 0.5x, so the crossed shins stay apart.
const LEAN = 18, leanOf = { r1: 0.45, r2: 1, r2h: 1.05, r3: 0.5, l1: -0.45, l2: -1, l2h: -1.05, l3: -0.5 };
for (const n in leanOf) { const a = LEAN * leanOf[n], hp = poses[n]; const kr = a > 0 ? 1.5 : 2 - 1.5, kl = 2 - kr; hp.ch.hip_r = Object.assign({}, hp.ch.hip_r, { abd: r1(hp.ch.hip_r.abd + a * kr) }); hp.ch.hip_l = Object.assign({}, hp.ch.hip_l, { abd: r1(hp.ch.hip_l.abd - a * kl) }); }
for (const [n, sg] of [['r2', -1], ['r2h', -1], ['l2', 1], ['l2h', 1]]) { const hp = poses[n]; hp.ch.neck_c7 = Object.assign({}, hp.ch.neck_c7, { rot: r1(sg * 8) }); hp.ch.head_c1 = Object.assign({}, hp.ch.head_c1, { rot: r1(sg * 12) }); }
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (p, ph) => { const a = ph.start, d = ph.end - ph.start; return [[`${p}1`, a + d * 0.22], [`${p}2`, a + d * 0.44], [`${p}2h`, a + d * 0.58], [`${p}3`, a + d * 0.8], ['mid', ph.end]]; };
const keyframes = K.keysFrom([['mid', 0], ['mid', T.right.start], ...side('r', T.right), ...side('l', T.left), ['mid', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const W0 = L.fk(poses.mid, HC), T6 = W0.spine_t6.p;
const A = ['thigh_r', 'quad_r', 'shank_r', 'calf_r', 'foot_r'], B = ['thigh_l', 'quad_l', 'shank_l', 'calf_l', 'foot_l'];
K.finish('lying-crossed-legs-twist', ex, { lo: 4, hi: 4, fns: { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), tilt: K.hipTilt, legGap: (W) => Math.min(F.shapeGap(W, A, B).d, F.shapeGap(W, B, A).d) },
  extra: (rep) => [rep.upperBack[1] > 0.8 && 'upper back moves', rep.legGap[0] < 0 && 'legs interpenetrate', W0.ankle_r.p[2] - W0.ankle_l.p[2] > -2 && 'legs not crossed', W0.ankle_r.p[1] < W0.ankle_l.p[1] && 'right ankle not on top'] });
