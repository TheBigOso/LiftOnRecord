// Dumbbell Learning Front Raise:
// feet hip width (planted), knees soft, the trunk leaning forward from the hips about 35 degrees with a
// flat back. The dumbbells hang under the shoulders with the palms facing back; both straight arms (soft elbows) rise
// forward and up until they are in line with the trunk (palms down), so the hardest point of the raise is near the top;
// pause; slow lowering. The hinge does not change. Bilateral (right solved, left mirrored).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-learning-front-raise.json');
const ID = meta.exercise.id;

const TRUNK = 55; // pelvis-to-C7 line above horizontal (35 degrees forward of vertical)
const base = F.hinge({ stance: 12, knee: 14, trunk: TRUNK });
const W0b = L.fk(base.pose, base.contacts);
const t = V.norm(V.sub(W0b.neck_c7.p, W0b.pelvis.p));
const N = 7, OUT = 0.1;
const keys = B.fsOf(N).map((f, i) => {
  const d0 = B.slerp([0, -1, 0], t, 0.04 + 0.96 * f), d = V.norm([d0[0], d0[1], OUT]), palm = [d0[1], -d0[0], 0];
  return { name: `k${i}`, dir: d, flex: 10, palm, hint: V.add(palm, [0, 0, 0.3]), sc: { protract: r1(4 + 2 * Math.sin(Math.PI * f)), elevate: r1(12 * f * f) } };
});
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: 80, elev: 30, axial: -60, flex: 10, pron: 160 } });
const ex = H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
ex.props = [B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
const trunkV = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const inLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
B.kin(ex, {
  'Trunk inclination': [`${B.deg(trunkV(W0))} forward of vertical, flat back`, 'Unchanged'],
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} from the trunk (arms hanging)`, `${B.deg(B.humElev(W1))} from the trunk (arms ${B.deg(inLine(W1))} off the trunk line)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  'Knee flexion': [`${B.deg(H.kneeOf(W0, 'r'))}`, 'Unchanged'],
  Tempo: ['Pause 0.6 s hanging', '1.6 s up, 0.4 s at the top, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err } });
