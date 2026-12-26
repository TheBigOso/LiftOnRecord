// Dumbbell Straight Arm Bicep Swing: standing tall, feet hip
// width (planted), knees soft, dumbbells in front of the thighs with the palms facing forward (supinated). Both straight
// arms swing briskly forward and up, palms up, to just above shoulder height (about 1 s), then lower under control
// (about 1.6 s). The elbows stay straight, so the biceps work as a shoulder flexor. Bilateral (right solved, left mirrored).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-straight-arm-bicep-swing.json');
const ID = meta.exercise.id;

const base = F.standing({ stance: 12, knee: 6 });
const PLANE = 78, E0 = 16, E1 = 100, N = 6;
const keys = B.fsOf(N).map((f, i) => { const el = E0 + (E1 - E0) * f, e = el * B.D2R; return { name: `k${i}`, nom: { plane: PLANE, elev: el, axial: -65, flex: 8, pron: 5 }, palm: [Math.cos(e), Math.sin(e), 0], sc: { protract: r1(2 + 4 * f), elevate: r1(5 * f * f) } }; });
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: PLANE, elev: E0, axial: -65, flex: 8, pron: 5 } });
const ex = H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
ex.props = [B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (dumbbells in front of the thighs)`, `${B.deg(B.humElev(W1))} (just above shoulder height)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Grip: ['Supinated, palms forward', 'Palms up'],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.4 s at the thighs', '1.0 s up, 0.2 s at the top, 1.6 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err, k0: poses.k0.ch.shoulder_r, w0: poses.k0.ch.wrist_r } });
