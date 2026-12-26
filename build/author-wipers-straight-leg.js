// Wipers (straight leg). Supine on a
// mat, arms out to the sides palms down (planted hands), head and shoulders resting on the mat, straight legs together
// pointing up. Lower both legs to the right by rolling the pelvis (windshield wiper) while the upper back and both
// shoulders stay down, bring them back through the middle and lower them to the left. Built like
// author-lying-raised-shoulders-windshield-wiper.js (b7-37 makeTwist pelvis roll) on a flat, uncurled base.
const L = require('./lib');
const { V } = L;
const C = require('./families/core-a');
const K = require('./families/b7-37');
const P = require('./families/b8-64');
const ID = 'wipers-straight-leg';

const meta = P.derive('lying-raised-shoulders-windshield-wiper', ID, {
  url: '', name: 'Wipers (straight leg)',
  aliases: ['Straight-leg windshield wipers', 'Lying windshield wipers', 'Supine straight-leg wipers'],
  difficulty: 'Intermediate', mechanics: 'Compound (controlled trunk rotation with the legs held vertical)',
  muscles: { target: ['obliques*', 'core'], synergist: ['hip_flexors*'], stabilizer: ['adductors*', 'quads*', 'lats*', 'post_deltoid*'] },
  cueText: { c1: 'On your back, arms out to the sides palms down, head and shoulders down, straight legs together pointing up.', c2: 'Lower the straight legs together to the right by rolling the pelvis; both shoulders stay on the mat. Bring them back.', c4: 'Legs vertical, shoulders down.' },
  mistakes: [{ id: 'm1', mistake: 'Legs dropping fast', fix: 'Lower only as far as you can control and pull them back with the abdominals.' }, { id: 'm2', mistake: 'Opposite shoulder lifting off the mat', fix: 'Press both arms into the floor; stop before the shoulder lifts.' }, { id: 'm3', mistake: 'Bending the knees or splitting the legs', fix: 'Keep the legs straight and squeezed together, or bend them a little to regress.' }],
  kinNorm: { 'Pelvis roll': 'About 40-50 degrees each side, legs stopping well short of the floor (clinical opinion)', 'Upper trunk': 'Shoulders and head on the mat throughout (clinical opinion)' },
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Disc problems: skip it or keep the range small; loaded rotation stresses the disc (McGill 1998).', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Bend the knees to shorten the lever.', 'Smaller range of motion.'], regressions: ['Bent-knee lying twist.'], progressions: ['Slower lowering.', 'Lying raised shoulders windshield wiper.'] },
  noteFor: (k) => (/post_deltoid/.test(k) ? 'The arms press into the floor to anchor the shoulders.' : 'Helps steady the body.'),
});
meta.timeline.phases[0].label = 'Legs up';
meta.exercise.muscleNotes = Object.assign(meta.exercise.muscleNotes || {}, { core: 'The abdominals control the pelvis roll and pull the legs back to the middle (clinical opinion).' });

let base = K.supine90(0);
base = K.legHK(K.legHK(base, 'r', 88, 3, -25, -3), 'l', 88, 3, -25, -3);
const HC = C.handContacts();
base = C.plantHands(base, C.handTargets(base, { abd: 70, flex: 12 }), HC);
const twist = K.makeTwist(base);
const TW = +(process.env.TW || 41);
const poses = { mid: twist(0), r1: twist(TW * 0.45), r2: twist(TW), r2h: twist(TW + 2), r3: twist(TW * 0.5), l1: twist(-TW * 0.45), l2: twist(-TW), l2h: twist(-TW - 2), l3: twist(-TW * 0.5) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (p, ph) => { const a = ph.start, d = ph.end - ph.start; return [[`${p}1`, a + d * 0.22], [`${p}2`, a + d * 0.44], [`${p}2h`, a + d * 0.58], [`${p}3`, a + d * 0.8], ['mid', ph.end]]; };
const keyframes = K.keysFrom([['mid', 0], ['mid', T.right.start], ...side('r', T.right), ...side('l', T.left), ['mid', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const W0 = L.fk(poses.mid, HC), T6 = W0.spine_t6.p;
K.finish(ID, ex, { lo: 4, hi: 4, fns: { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), tilt: K.hipTilt, feet: (W) => C.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), sh: (W) => C.minOf(W, ['traps_r', 'traps_l', 'deltoid_r', 'deltoid_l']) },
  extra: (rep) => [rep.upperBack[1] > 1.5 && 'upper back moves', rep.feet[0] < 3 && 'legs reach the floor'] });
