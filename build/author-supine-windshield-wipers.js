// Supine Windshield Wipers.
// Lying on the back on a mat, head down, arms out to the sides palms down (planted hands), straight legs together
// pointing up. Lower the legs to the right by rolling the pelvis (windshield wiper) while both shoulders stay on the mat,
// bring them back through the middle and lower them to the left. The classic wiper: the upper back lies flat (no curl).
// Pelvis roll with the upper back locked from author-lying-raised-shoulders-windshield-wiper.js (b7-37 makeTwist).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const CB = require('./families/core-b');
const K = require('./families/b7-37');
const meta = require('./families/b8-28-meta').derive('lying-raised-shoulders-windshield-wiper', {
  id: 'supine-windshield-wipers', name: 'Supine Windshield Wipers', url: '',
  aliases: ['Lying windshield wipers', 'Straight-leg windshield wipers', 'Supine leg wipers'],
  ex: { bodyPart: 'Hips (hip flexors) and waist (obliques)', difficulty: 'Intermediate', mechanics: 'Isolation (lower-trunk rotation, legs vertical)', secondaryBodyParts: ['Waist (obliques, abdominals)', 'Hips (hip flexors, adductors)'],
    breathing: { pattern: 'Breathe in as the legs lower to a side, out as they come back.', cadence: 'About 1.6 s down, 1.5 s back' },
    prescription: { sets: '2-3', reps: '6-10 per side', tempo: 'Slow, about 1.5 s each way', frequency: '2-3 times a week', progression: 'Lower the legs further, then hold a light ball between the feet' } },
  phases: [['Legs up', 0.6, 'natural', 'Lie on your back, arms out to the sides palms down, head on the mat, straight legs together pointing up.'],
    ['To the right', 3.4, 'inhale', 'Lower the straight legs together to the right by rolling the pelvis; both shoulders stay on the mat. Bring them back.'],
    ['To the left', 3.4, 'inhale', 'Lower to the left and back, only as far as the opposite shoulder stays down.'],
    ['Middle', 0.4, 'natural', 'Legs vertical, low back heavy on the mat.']],
  mistakes: [['Opposite shoulder lifting off the mat', 'Press the arms into the floor; lower the legs only as far as the shoulders stay down.'], ['Legs dropping fast to the side', 'Control the lowering; pull back with the obliques.'], ['Knees bending and legs splitting', 'Squeeze the legs together, knees long.']],
  kin: [['Pelvis roll', 'About 45-60 degrees each side (clinical opinion)', [], 'Legs vertical', 'Pelvis rolled about 50 degrees to each side'], ['Upper trunk', 'Flat on the mat throughout (clinical opinion)', [], 'Flat on the mat', 'Unchanged (shoulders down)'], ['Hip flexion', 'About 90 degrees, legs vertical (clinical opinion)'], ['Tempo', 'Slow, about 3 s per side (clinical opinion)', [], 'Middle 0.6 s', 'About 3.4 s per side']],
});

let base = K.supine90(0);
base = K.legHK(K.legHK(base, 'r', 86, 3, -25, -3), 'l', 86, 3, -25, -3);
const HC = C.handContacts();
base = C.plantHands(base, C.handTargets(base, { abd: 62, flex: 18 }), HC);
const twist = K.makeTwist(base);
const TW = +(process.env.TW ?? 50), DROP = 0;
const poses = { mid: twist(0), r1: twist(TW * 0.45, DROP), r2: twist(TW, DROP), r2h: twist(TW + 2, DROP), r3: twist(TW * 0.5, DROP), l1: twist(-TW * 0.45, DROP), l2: twist(-TW, DROP), l2h: twist(-TW - 2, DROP), l3: twist(-TW * 0.5, DROP) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (p, ph) => { const a = ph.start, d = ph.end - ph.start; return [[`${p}1`, a + d * 0.22], [`${p}2`, a + d * 0.44], [`${p}2h`, a + d * 0.58], [`${p}3`, a + d * 0.8], ['mid', ph.end]]; };
const keyframes = K.keysFrom([['mid', 0], ['mid', T.right.start], ...side('r', T.right), ...side('l', T.left), ['mid', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const W0 = L.fk(poses.mid, HC), T6 = W0.spine_t6.p;
K.finish('supine-windshield-wipers', ex, { lo: 4, hi: 4, fns: { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), tilt: K.hipTilt, upper: (W) => C.upperFromFloor(W), feet: (W) => C.minOf(W, ['foot_r', 'foot_l']), sh: (W) => C.minOf(W, ['traps_r', 'traps_l', 'deltoid_r', 'deltoid_l']) },
  extra: (rep) => [rep.upperBack[1] > 0.8 && 'upper back moves'] });
console.log('  arms', JSON.stringify(poses.mid.ch.shoulder_r), poses.mid.ch.elbow_r.flex);
