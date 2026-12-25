// Dumbbell Full Front Raise Catch: standing tall, feet hip
// width (planted), knees soft, dumbbells in front of the thighs with the palms facing each other. Both straight arms
// (soft, fixed elbows) rise forward past shoulder height all the way to overhead (biceps by the ears), the dumbbells are
// "caught" there with a short controlled hold, then lowered slowly the same way. Neutral grip throughout (thumbs lead on
// the way up). Bilateral (right arm solved from nominal channels with a thumb direction, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-full-front-raise-catch.json');
const ID = meta.exercise.id;

const base = F.standing({ stance: 12, knee: 6 });
const PLANE = 84, E0 = 22, E1 = 166, N = 8;
const keys = B.fsOf(N).map((f, i) => { const e = (E0 + (E1 - E0) * f) * B.D2R; return { name: `k${i}`, nom: { plane: r1(PLANE - 34 * Math.max(0, 1 - f / 0.35) ** 2), elev: E0 + (E1 - E0) * f, axial: 0, flex: 10, pron: 90 }, thumb: [Math.cos(e), Math.sin(e), 0], sc: { protract: r1(2 + 4 * Math.sin(Math.PI * f)), elevate: r1(14 * f * f) } }; });
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: PLANE - 34, elev: E0, axial: 0, flex: 10, pron: 90 } });
poses.hold = clone(poses[`k${N}`]); poses.hold.ch.sc_r.elevate = poses.hold.ch.sc_l.elevate = r1(poses.hold.ch.sc_r.elevate - 2);
const ex = H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N, { hold: 'hold' }));
ex.props = [B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (dumbbells in front of the thighs)`, `${B.deg(B.humElev(W1))} (overhead)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Grip: ['Neutral, palms facing each other', 'Neutral (thumbs pointing back overhead)'],
  Trunk: ['Upright, knees soft', 'Unchanged (no lean back)'],
  Tempo: ['Pause 0.6 s at the thighs', '2.0 s up, 0.5 s catch overhead, 2.2 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err } });
