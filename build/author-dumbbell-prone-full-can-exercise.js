// Dumbbell Prone Full Can Exercise: adjustable bench with the
// back pad at 45 degrees; straddle the seat and lie chest-down on the pad, chin just over the top, balls of the feet
// planted behind. The arms hang straight down beside the pad, thumbs forward. The straight arms (soft elbows) rise forward
// and out, between a T and a Y (about 60 degrees out from the line of the trunk), to about level with the back with the
// thumbs turning up (the "full can", external rotation); hold; slow lowering. The chest stays on the pad. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-prone-full-can-exercise.json');
const ID = meta.exercise.id;

const P = B.prone45();
const { t, nb, side } = P;
const OUT = +(process.env.OUT || 60) * B.D2R, LIFT = +(process.env.LIFT || 0.08);
const DOWN = V.norm([0, -1, 0.12]), TOP = V.norm(V.add(V.add(V.scale(t, Math.cos(OUT)), V.scale(side, Math.sin(OUT))), V.scale(nb, LIFT)));
const N = 5;
const keys = B.fsOf(N).map((f, i) => ({ name: `k${i}`, dir: B.slerp(DOWN, TOP, f), flex: 8, thumb: B.slerp([1, 0, 0], nb, f), wElbow: 0, sc: { protract: r1(6 - 14 * f), elevate: r1(6 * f * f) } }));
const { poses, err } = B.chain(P.body, P.contacts, keys, { guess: { plane: 90, elev: 50, axial: 0, flex: 6, pron: 90 } });
poses.hold = clone(poses[`k${N}`]); poses.hold.ch.sc_r.protract = poses.hold.ch.sc_l.protract = r1(poses.hold.ch.sc_r.protract - 2);
const ex = H.module_(meta, P.contacts, poses, B.raiseFrames(meta, N, { hold: 'hold' }));
ex.props = [P.bench.prop, B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, P.contacts), W1 = L.fk(poses[`k${N}`], P.contacts);
const outOfLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
const thumbUp = (W) => V.angle(L.Q.rot(W.wrist_r.q, [0, 0, 1]), nb);
B.kin(ex, {
  'Shoulder elevation': [`Arms hanging (${B.deg(B.humElev(W0))} from the trunk)`, `${B.deg(B.humElev(W1))} from the trunk, about level with the back`],
  'Plane of elevation': ['Hanging beside the pad', `${B.deg(outOfLine(W1))} out from the line of the trunk (between a T and a Y)`],
  'Humeral rotation': ['Thumbs forward', `Thumbs up (thumb ${B.deg(thumbUp(W1))} from the back normal)`],
  'Bench angle': ['45° back pad (80 cm), seat 45 cm', 'Unchanged; chest on the pad'],
  Tempo: ['Arms hanging 0.6 s', '1.6 s up, 0.5 s hold, 2.0 s down'],
});
B.fitMeasure(ex);
B.proneFinish(ID, ex, P, { held: ['r', 'l'].map((side) => ({ side, grip: 'handle', size: { length: 32, diameter: 12 } })), log: { err } });
