// Lying Raised Shoulders Windshield Wiper.
// Supine on a mat, arms out to the sides palms down (planted hands), head and shoulders curled up off the mat
// and held there, straight legs together pointing up. Lower the legs to the right by rolling the pelvis (windshield
// wiper) while the curled upper back stays put, bring them back through the middle and lower them to the left.
// Pelvis roll with the upper back locked as author-bent-knee-lying-twist.js (b7-37 makeTwist) on a curled base.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const CB = require('./families/core-b');
const K = require('./families/b7-37');
const meta = require('./meta/lying-raised-shoulders-windshield-wiper.json');

let base = K.supine90(0);
base = C.spine(base, base, { l5: 1, t12: 13, t6: 11 });
CB.neck(base, 22);
base = K.legHK(K.legHK(base, 'r', 86, 3, -25, -3), 'l', 86, 3, -25, -3);
const HC = C.handContacts();
base = C.plantHands(base, C.handTargets(base, { abd: 62, flex: 18 }), HC);
const twist = K.makeTwist(base);
const TW = 40, DROP = 0;
const poses = { mid: twist(0), r1: twist(TW * 0.45, DROP), r2: twist(TW, DROP), r2h: twist(TW + 2, DROP), r3: twist(TW * 0.5, DROP), l1: twist(-TW * 0.45, DROP), l2: twist(-TW, DROP), l2h: twist(-TW - 2, DROP), l3: twist(-TW * 0.5, DROP) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (p, ph) => { const a = ph.start, d = ph.end - ph.start; return [[`${p}1`, a + d * 0.22], [`${p}2`, a + d * 0.44], [`${p}2h`, a + d * 0.58], [`${p}3`, a + d * 0.8], ['mid', ph.end]]; };
const keyframes = K.keysFrom([['mid', 0], ['mid', T.right.start], ...side('r', T.right), ...side('l', T.left), ['mid', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const W0 = L.fk(poses.mid, HC), T6 = W0.spine_t6.p;
K.finish('lying-raised-shoulders-windshield-wiper', ex, { lo: 4, hi: 4, fns: { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), tilt: K.hipTilt, upper: (W) => C.upperFromFloor(W), feet: (W) => C.minOf(W, ['foot_r', 'foot_l']), sh: (W) => C.minOf(W, ['traps_r', 'traps_l', 'deltoid_r', 'deltoid_l']) },
  extra: (rep) => [rep.upperBack[1] > 0.8 && 'upper back moves'] });
console.log('  arms', JSON.stringify(poses.mid.ch.shoulder_r), poses.mid.ch.elbow_r.flex);
