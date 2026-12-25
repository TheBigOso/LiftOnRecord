// Dumbbell Prone W Raise: adjustable bench with the back pad at
// 45 degrees; straddle the seat and lie chest-down on the pad, chin just over the top, balls of the feet planted behind
// (the chest-supported row set-up). The arms hang straight down beside the pad, palms facing in. The shoulder blades draw
// back and down while the elbows bend back and out and the forearms rotate up, into a W: upper arms about 50 degrees out
// from the trunk and level with the back, elbows about 90 degrees, hands higher than the elbows, palms toward the floor;
// hold; slow lowering. The chest stays on the pad. Bilateral (right arm keyed by world directions, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-prone-w-raise.json');
const ID = meta.exercise.id;

const P = B.prone45();
const { t, nb, side } = P;
const comb = (a, b, c) => V.norm(V.add(V.add(V.scale(t, a), V.scale(side, b)), V.scale(nb, c)));
const DOWN = V.norm([0, -1, 0.12]);
const UA1 = comb(-Math.cos(50 * B.D2R), Math.sin(50 * B.D2R), +(process.env.UL || 0.12)), FA1 = comb(Math.cos(42 * B.D2R), Math.sin(42 * B.D2R), 0.12);
const N = 5;
const keys = B.fsOf(N).map((f, i) => {
  const e = B.ease(f), ua = B.slerp(DOWN, UA1, e), fa = B.slerp(B.slerp(DOWN, [1, 0, 0], 0.06), FA1, Math.pow(e, 1.3));
  return { name: `k${i}`, ua, fa, palm: B.slerp([0, 0, -1], V.scale(nb, -1), f), sc: { protract: r1(6 - 22 * f), elevate: r1(-2 * f) } };
});
const { poses, err } = B.chain(P.body, P.contacts, keys, { guess: { plane: 90, elev: 50, axial: 0, flex: 8, pron: 0 } });
poses.hold = clone(poses[`k${N}`]); poses.hold.ch.sc_r.protract = poses.hold.ch.sc_l.protract = r1(poses.hold.ch.sc_r.protract - 2);
const ex = H.module_(meta, P.contacts, poses, B.raiseFrames(meta, N, { hold: 'hold' }));
ex.props = [P.bench.prop, B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, P.contacts), W1 = L.fk(poses[`k${N}`], P.contacts);
const uaOut = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
B.kin(ex, {
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  'Upper-arm angle': [`Arms hanging (${B.deg(uaOut(W0))} from the trunk line)`, `${B.deg(uaOut(W1))} out from the trunk, elbow ${r1(V.dot(V.sub(W1.elbow_r.p, W1.shoulder_r.p), nb))} cm above the back plane`],
  'Humeral rotation': ['Palms facing in', `Forearms turned up: hand ${r1(W1.wrist_r.p[1] - W1.elbow_r.p[1])} cm higher than the elbow`],
  'Bench angle': ['45° back pad (80 cm), seat 45 cm', 'Unchanged; chest on the pad'],
  Tempo: ['Arms hanging 0.6 s', '1.4 s up, 0.6 s hold, 2.0 s down'],
});
B.fitMeasure(ex);
B.proneFinish(ID, ex, P, { held: ['r', 'l'].map((side) => ({ side, grip: 'handle', size: { length: 32, diameter: 12 } })), log: { err } });
