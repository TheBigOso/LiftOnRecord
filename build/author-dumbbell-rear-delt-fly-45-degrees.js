// Dumbbell Rear Delt Fly (45 degrees): adjustable bench with the
// back pad at 45 degrees; straddle the seat and lie chest-down on the pad, chin just over the top, balls of the feet
// planted behind (the chest-supported set-up of author-dumbbell-prone-w-raise.js, b7-14 prone45). The arms hang straight
// down beside the pad, palms facing in, elbows soft. Both arms sweep out to the sides in a wide arc with a fixed soft elbow
// until the upper arms are about level with the back (palms turning to face the floor), squeeze, lower slowly. The chest
// stays on the pad. Bilateral (right arm keyed by world directions, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-rear-delt-fly-45-degrees.json');
const ID = meta.exercise.id;

const P = B.prone45();
const { t, nb, side } = P;
const comb = (a, b, c) => V.norm(V.add(V.add(V.scale(t, a), V.scale(side, b)), V.scale(nb, c)));
const DOWN = V.norm([0.04, -1, 0.14]);
const TOP = comb(+(process.env.TT || 0.05), 1, +(process.env.UL || 0.08));
const N = 5;
const keys = B.fsOf(N).map((f, i) => {
  const e = B.ease(f), dir = B.slerp(DOWN, TOP, e);
  return { name: `k${i}`, dir, flex: 16, hint: B.slerp(comb(0, 1, 0.3), comb(0.1, 0.2, 1), e), palm: B.slerp([0, 0, -1], V.scale(nb, -1), f), sc: { protract: r1(6 - 20 * f), elevate: r1(-2 * f) } };
});
const { poses, err } = B.chain(P.body, P.contacts, keys, { guess: { plane: 90, elev: 50, axial: 0, flex: 16, pron: 90 } });
poses.hold = clone(poses[`k${N}`]); poses.hold.ch.sc_r.protract = poses.hold.ch.sc_l.protract = r1(poses.hold.ch.sc_r.protract - 2);
const ex = H.module_(meta, P.contacts, poses, B.raiseFrames(meta, N, { hold: 'hold' }));
ex.props = [P.bench.prop, B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, P.contacts), W1 = L.fk(poses[`k${N}`], P.contacts);
const uaOut = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
B.kin(ex, {
  'Horizontal abduction': [`Arms hanging (${B.deg(V.angle(V.sub(W0.elbow_r.p, W0.shoulder_r.p), [0, -1, 0]))} from vertical)`, `${B.deg(uaOut(W1))} from the trunk line, elbow ${r1(V.dot(V.sub(W1.elbow_r.p, W1.shoulder_r.p), nb))} cm above the back plane`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), `${B.deg(B.elbowAng(W1))} (held)`],
  Grip: ['Palms facing in', 'Palms toward the floor at the top'],
  'Bench angle': ['45° back pad (80 cm), seat 45 cm', 'Unchanged; chest on the pad'],
  Tempo: ['Arms hanging 0.6 s', '1.4 s out, 0.6 s squeeze, 2.0 s down'],
});
B.fitMeasure(ex);
B.proneFinish(ID, ex, P, { held: ['r', 'l'].map((side) => ({ side, grip: 'handle', size: { length: 32, diameter: 12 } })), log: { err } });
