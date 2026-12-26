// StrongMan Crucifix Hold:
// standing tall, feet hip width (planted), knees soft, a dumbbell in each hand at the sides. Raise both straight arms out to
// the sides (frontal plane) to shoulder height with the palms down, hold the cross for 5 s (longer in practice) with small
// settling motions, then lower under control. Arms keyed with b7-14 chain (arm direction plus palm), right solved, left
// mirrored. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/strongman-crucifix-hold.json');
const ID = meta.exercise.id;

const base = F.standing({ stance: 12, knee: 6 });
const ctc = base.contacts;
const PLANE = +(process.env.PLANE || 6), N = 5, TOP = 90;
const keys = B.fsOf(N).map((f, i) => { const e = 12 + (TOP - 12) * f; return { name: `k${i}`, dir: B.dirOf(PLANE, e), flex: 6, palm: B.slerp([0, 0, -1], [0, -1, 0], Math.min(1, f * 1.4)), hint: [0, -0.3, 1], sc: { protract: 2, elevate: r1(10 * f * f) } }; });
keys.push({ name: 'h1', dir: B.dirOf(PLANE + 2, TOP - 1.5), flex: 7, palm: [0, -1, 0], hint: [0, -0.3, 1], sc: { protract: 2, elevate: 11 } });
const { poses, err } = B.chain(base.pose, ctc, keys, { guess: { plane: PLANE, elev: 12, axial: 0, flex: 6, pron: 90 } });
const kf = B.seqFrames(meta, [['setup', []], ['raise', ['k1', 'k2', 'k3', 'k4', 'k5']], ['hold', ['h1', 'k5', 'h1', 'k5']], ['lower', ['k4', 'k3', 'k2', 'k1', 'k0']], ['reset', []]], 'k0');
const ex = H.module_(meta, ctc, poses, kf);
ex.props = [B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, ctc), Wt = L.fk(poses[`k${N}`], ctc);
const lvl = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
B.kin(ex, {
  'Shoulder abduction': [`Arms at the sides (${B.deg(lvl(W0))} from vertical)`, `${B.deg(lvl(Wt))} from vertical (level with the shoulders), held`],
  'Plane of elevation': [`${PLANE}° in front of the frontal plane`, 'Unchanged'],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), `${B.deg(B.elbowAng(Wt))} (arms straight)`],
  'Hold time': ['–', '5 s in this loop (longer in practice)'],
  Tempo: ['Stand 0.6 s', 'Raise 1.6 s, hold 5.0 s, lower 1.6 s, rest 0.8 s'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err } });
