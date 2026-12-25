// Dumbbell Empty Can Exercise: standing tall, feet hip width
// (planted), knees soft, light dumbbells at the sides with the arms turned in (thumbs toward the thighs). The straight
// arms (soft elbows) rise in the scapular plane, 30 degrees in front of the frontal plane, to shoulder height with the
// thumbs pointing down (internal rotation: the "empty can" of Reinold 2007); pause; slow lowering. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-empty-can-exercise.json');
const ID = meta.exercise.id;

const base = F.standing({ stance: 12, knee: 6 });
const PLANE = 30, E0 = 20, E1 = 88, N = 5;
const keys = B.fsOf(N).map((f, i) => ({ name: `k${i}`, nom: { plane: PLANE, elev: E0 + (E1 - E0) * f, axial: 55, flex: 10, pron: 90 }, thumb: B.slerp([-0.9, 0.1, -0.3], [0.15, -1, -0.15], f), sc: { protract: r1(2 + 3 * f), elevate: r1(6 * f * f) } }));
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: 30, elev: 12, axial: 55, flex: 10, pron: 90 } });
const ex = H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
ex.props = [B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
const planeDeg = (W) => { const u = V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / B.D2R; };
const thumbY = (W) => L.Q.rot(W.wrist_r.q, [0, 0, 1])[1];
B.kin(ex, {
  'Shoulder elevation': [`${B.deg(B.humElev(W0))} (arms at the sides)`, `${B.deg(B.humElev(W1))} (hands at shoulder height)`],
  'Plane of elevation': ['Scapular plane', `${B.deg(planeDeg(W1))} in front of the frontal plane`],
  'Humeral rotation': [`Turned in, thumbs toward the thighs (shoulder axial ${poses.k0.ch.shoulder_r.axial}°)`, `Thumbs down (thumb axis ${Math.round(Math.asin(Math.max(-1, Math.min(1, -thumbY(W1)))) / B.D2R)}° below horizontal; axial ${poses[`k${N}`].ch.shoulder_r.axial}°)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Tempo: ['Pause 0.6 s at the sides', '1.6 s up, 0.4 s at the top, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err, ch: [poses.k0.ch.shoulder_r, poses.k0.ch.wrist_r, poses.k5.ch.shoulder_r, poses.k5.ch.wrist_r] } });
