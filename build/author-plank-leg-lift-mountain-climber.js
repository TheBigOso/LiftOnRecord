// Plank Leg Lift Mountain Climber.
// High plank on a mat: hands under the shoulders (planted), body in one line on the balls of the feet. Lift
// the straight right leg behind to about hip height, then sweep it forward and drive the knee toward the chest, and set
// the foot back on its mat point; then the left leg. The pelvis and trunk stay still (root fixed), so the hands and the
// supporting foot stay planted; the moving leg's contact goes to weight 0 and its channels at the planted keys are the
// IK-fitted ones (b7-37 highPlank; leg lift as b6-18 liftLeg).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const F = require('./families/b6-20');
const K = require('./families/b7-37');
const meta = require('./meta/plank-leg-lift-mountain-climber.json');

const HPk = K.highPlank();
const { plank0, contacts, HT } = HPk;
const W0 = L.fk(plank0, contacts);
const lineHip = plank0.ch.hip_r.flex;
const ARM = ['r', 'l'].map((s) => V.len(V.sub(W0[`shoulder_${s}`].p, HT[s])));
const LEGLEN = V.len(L.rig.byId.knee_r.offset) + V.len(L.rig.byId.ankle_r.offset);
const arms = (W) => ['r', 'l'].map((s, i) => (V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - ARM[i]) * 6);
// body with the hips raised dh cm (small pike while a knee drives in): shoulders keep their arm length, the supporting
// foot stays within reach
const bodyCache = {};
function bodyUp(s, dh) {
  const key = `${s}${dh}`; if (bodyCache[key]) return bodyCache[key];
  if (!dh) return plank0;
  const o = s === 'r' ? 'l' : 'r', seed = clone(plank0); seed.ik[`leg_${s}`].weight = 0;
  const P0y = W0.pelvis.p[1];
  const b = K.bodySolve(seed, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [arms, (W) => [(W.pelvis.p[1] - P0y - dh) * 2], (W) => [Math.max(0, V.len(V.sub(W[`hip_${o}`].p, HPk.AT[o])) - LEGLEN + 1.5) * 6], (W) => [(W.shoulder_r.p[0] - HT.r[0]) * 0.2]], contacts).pose;
  let f = K.fitArmLim(K.fitArmLim(b, 'r', contacts), 'l', contacts); delete f.__fitCost;
  return (bodyCache[key] = f);
}
function leg(s, hip, knee, dorsi, w = 0, dh = 0) {
  const base = bodyUp(s, dh);
  const q = clone(base), h0 = plank0.ch[`hip_${s}`];
  q.ch[`hip_${s}`] = { flex: r1(hip), abd: r1(h0.abd || 0), rot: r1(h0.rot || 0) }; q.ch[`knee_${s}`] = { flex: r1(knee) }; q.ch[`ankle_${s}`] = { dorsi: r1(dorsi) };
  q.ik = clone(base.ik); q.ik[`leg_${s}`].weight = w; return q;
}
const k0 = plank0.ch.knee_r.flex, a0 = plank0.ch.ankle_r.dorsi;
const KD = +(process.env.KD || 92), KK = +(process.env.KK || 120), DH = +(process.env.DH || 9);
const side = (s) => ({
  peel: leg(s, lineHip - 3, k0 + 6, a0 - 4), lift: leg(s, lineHip - 12, 4, -25), hold: leg(s, lineHip - 13, 4, -26),
  swing: leg(s, lineHip + 25, 75, -20, 0, DH * 0.4), drive: leg(s, KD, KK, -18, 0, DH), driveH: leg(s, KD + 2, KK + 2, -18, 0, DH), back: leg(s, lineHip + 25, 80, -10, 0, DH * 0.4), touch: leg(s, lineHip + 2, k0 + 8, a0 - 2),
});
const R = side('r'), Lf = side('l'), poses = { plank: plank0 };
for (const [n, p] of Object.entries(R)) poses[`r_${n}`] = p;
for (const [n, p] of Object.entries(Lf)) poses[`l_${n}`] = p;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const seq = (s, ph) => { const a = ph.start, d = ph.end - ph.start; return [['peel', 0.05], ['lift', 0.2], ['hold', 0.3], ['swing', 0.5], ['drive', 0.66], ['driveH', 0.74], ['back', 0.86], ['touch', 0.95]].map(([n, f]) => [`${s}_${n}`, a + d * f]).concat([['plank', ph.end]]); };
const keyframes = K.keysFrom([['plank', 0], ['plank', T.right.start], ...seq('r', T.right), ...seq('l', T.left), ['plank', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
let footMin = 1e9, bodyGap = 1e9;
const LEG = (s) => [`thigh_${s}`, `shank_${s}`, `calf_${s}`, `foot_${s}`, `quad_${s}`], BODY = ['chest', 'abdomen', 'ribcage', 'upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l'];
K.finish('plank-leg-lift-mountain-climber', ex, { fns: { probe: (W, pz) => { for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999) { footMin = Math.min(footMin, C.minOf(W, [`foot_${s}`, `shank_${s}`])); bodyGap = Math.min(bodyGap, F.shapeGap(W, LEG(s), BODY.filter((x) => L.rig.shapes.some((y) => y.id === x))).d); } return 0; } },
  extra: () => [footMin < -0.3 && `moving foot below the mat ${footMin.toFixed(1)}`, bodyGap < -0.5 && `knee into the body ${bodyGap.toFixed(1)}`] });
console.log('  footMin', footMin.toFixed(1), 'bodyGap', bodyGap.toFixed(1), 'lineHip', lineHip);
if (process.env.DBG) for (const n of Object.keys(R)) { const W = L.fk(poses[`r_${n}`], contacts); console.log(n, r1(C.minOf(W, ['foot_r', 'shank_r', 'calf_r'])), r1(F.shapeGap(W, LEG('r'), ['chest', 'abdomen', 'ribcage', 'upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l']).d)); }
