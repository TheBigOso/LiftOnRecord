// Dumbbell Bent Arm Lateral Raise: standing tall, feet hip
// width (planted), knees soft. Elbows bent 90 degrees at the sides with the forearms pointing forward and the palms facing
// in. The upper arms rise out to the sides in the scapular plane (25 degrees in front of the frontal plane) to shoulder
// height while the forearms keep pointing forward (the elbow angle stays at 90, no humeral rotation), so the palms end
// facing down; pause; slow lowering. Bilateral (right arm solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-bent-arm-lateral-raise.json');
const ID = meta.exercise.id;

const base = F.standing({ stance: 12, knee: 6 });
const PLANE = 25, E0 = 6, E1 = 84, N = 5;
const keys = B.fsOf(N).map((f, i) => {
  const ua = B.dirOf(PLANE, E0 + (E1 - E0) * f), fa = B.perp([1, -0.05, -0.08], ua);
  return { name: `k${i}`, ua, fa, thumb: V.scale(ua, -1), sc: { protract: r1(2 + 2 * f), elevate: r1(6 * f * f) } };
});
const { poses, err } = B.chain(base.pose, base.contacts, keys);
const ex = H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
ex.props = [B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
const planeDeg = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / B.D2R; };
B.kin(ex, {
  'Shoulder abduction': [`${B.deg(B.humElev(W0))} (elbows at the sides)`, `${B.deg(B.humElev(W1))} (elbow ${r1(W1.elbow_r.p[1] - W1.shoulder_r.p[1])} cm from shoulder height)`],
  'Plane of elevation': ['Scapular plane', `${B.deg(planeDeg(W1))} in front of the frontal plane`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.6 s at the sides', '1.6 s up, 0.4 s at the top, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err } });
