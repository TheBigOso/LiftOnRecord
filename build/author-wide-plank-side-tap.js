// Wide Plank Side Tap.
// High plank with the hands wider than the shoulders,
// feet together on the balls, body in one line. The right foot lifts, taps the floor out to the side and comes back, then
// the left; hips stay level and square. Hands planted throughout; each foot is planted (weight 1) while home and released
// (weight 0) for the tap, with its channels fitted to an IK solve at the tap point, so the switches are seamless (scheme of
// author-plank-jack.js). Plank solved with the push-up family (push.js makePush).
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/wide-plank-side-tap.json');

const HAND_X = 46, OUT = 30;
const P = makePush({ handY: 0, handZ: 32, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const plank = P.key(HAND_X, { armD: L.reach(8), u: 0 }).pose;
// right foot free at ankle point A (channels fitted to an IK solve there; weight 0)
function foot(p, A) { const q = clone(p); q.ik.leg_r = { target: A.map(r1), weight: 1 }; const m = F.matchLeg(q, 'r', P.contacts); m.ik.leg_r = { target: p.ik.leg_r.target.slice(), weight: 0 }; return m; }
const A0 = plank.ik.leg_r.target;
const poses = {
  plank,
  relR: (() => { const q = clone(F.matchLeg(plank, 'r', P.contacts)); q.ik.leg_r.weight = 0; return q; })(),
  liftR: foot(plank, [A0[0] + 2, A0[1] + 9, A0[2] + OUT * 0.5]),
  tapR: foot(plank, [A0[0] + 3, A0[1] + 0.4, A0[2] + OUT]),
  tapHR: foot(plank, [A0[0] + 3, A0[1] + 0.9, A0[2] + OUT]),
  backR: foot(plank, [A0[0] + 2, A0[1] + 8, A0[2] + OUT * 0.45]),
};
for (const n of ['relR', 'liftR', 'tapR', 'tapHR', 'backR']) poses[n.slice(0, -1) + 'L'] = F.mirrorPose(poses[n]);
const ph = F.phaseT(meta), t = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = F.seq([['plank', 0], ['plank', ph.plank[1]], ['relR', ph.plank[1] + 0.03], ['liftR', t('tapR', 0.5)], ['tapR', ph.tapR[1]], ['tapHR', ph.holdR[1]], ['backR', t('backR', 0.5)], ['relR', ph.backR[1] - 0.03], ['plank', ph.backR[1]],
  ['relL', ph.backR[1] + 0.03], ['liftL', t('tapL', 0.5)], ['tapL', ph.tapL[1]], ['tapHL', ph.holdL[1]], ['backL', t('backL', 0.5)], ['relL', ph.backL[1] - 0.03], ['plank', ph.backL[1]], ['plank', ph.reset[1]]]);
const ex = C.buildModule(meta, poses, keyframes, P.contacts);
ex.checks.measure = { name: 'shoulderLineIncl', min: -6, max: 6 };
const rep = C.scan(ex, { toe: (W) => Math.min(W.toe_r.p[1], W.toe_l.p[1]), hipY: (W) => W.pelvis.p[1] });
const Wt = L.fk(poses.tapR, P.contacts), st = P.stats(plank), set = F.setKin(ex), d = F.deg;
set('Body line', `Trunk ${d(st.bodyAng)} above horizontal, bend ${st.bend.toFixed(1)}°`, 'Held through each tap');
set('Tapping leg', 'Feet together', `Hip abduction ${d(poses.tapR.ch.hip_r.abd)}; foot ${Math.round(Wt.ankle_r.p[2] - A0[2])} cm out to the side`);
set('Hands', `Wrists ${2 * P.handZ} cm apart (wide), elbows ${d(st.elbow)}`, 'Planted');
set('Tempo', 'Plank 0.6 s', 'About 1.2 s per tap');
F.finish('Wide Plank Side Tap', ex, rep, [rep.toe[0] < -0.5 && 'toes through the floor']);
console.log('  tap ankle', Wt.ankle_r.p.map(r1), 'hip', JSON.stringify(poses.tapR.ch.hip_r), 'knee', poses.tapR.ch.knee_r.flex);
