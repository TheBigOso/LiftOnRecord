// Dumbbell Super Rom Lateral Raise:
// standing tall, feet hip width (planted leg contacts), light dumbbells at the sides, palms in, elbows soft.
// The arms sweep out to the sides in the scapular plane to shoulder height, then the palms turn up (humeral external
// rotation) and the arms keep rising until the dumbbells are over the head (about 160 degrees), then sweep back down the
// same arc. Bilateral, a dumbbell in each hand (handle grip). Arm channels set directly (b8-22.js armCh), mirrored.
const L = require('./lib');
const { V, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b8-22');
const ID = 'dumbbell-super-rom-lateral-raise';
const meta = require('./families/b8-22-meta').write(ID);

const base = F.standing({ stance: 12, knee: 6 });
base.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
const ENV = (k, d) => +(process.env[k] ?? d);
const PL = ENV('PL', 22);
// f 0..1 along the arc: elevation 9 -> 160, axial rotation -20 until shoulder height, then turning out to -85 overhead
const arm = (f) => {
  const elev = 9 + (ENV('TOP', 147) - 9) * f, g = Math.max(0, Math.min(1, (elev - 80) / 80));
  return { plane: PL + 8 * (1 - g), elev, axial: -20 - 65 * g * g * (3 - 2 * g), flex: 14 - 4 * g, pron: 90, sc: { protract: +(2 + 3 * f).toFixed(1), elevate: +(4 + 20 * f * f).toFixed(1) } };
};
const FS = [0, 0.2, 0.4, 0.55, 0.7, 0.85, 1], poses = {};
FS.forEach((f, i) => { poses[`a${i}`] = B.armCh(base.pose, arm(f)); });
const P = B.ph(meta), N = FS.length - 1;
const up = (t0, t1) => FS.map((f, i) => ({ t: +(t0 + (t1 - t0) * f).toFixed(3), pose: `a${i}` }));
const down = (t0, t1) => FS.map((f, i) => ({ t: +(t0 + (t1 - t0) * (1 - f)).toFixed(3), pose: `a${i}` })).reverse();
const keyframes = [{ t: 0, pose: 'a0' }, ...up(P.raise.start, P.raise.end), ...down(P.lower.start, P.lower.end), { t: P.reset.end, pose: 'a0' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = F.scan(ex);
F.gate(ID, rep);
B.fit(ex, 'kneeFlexion', 5);
const W = (n) => L.fk(poses[n], base.contacts);
const humElev = (w) => V.angle(V.sub(w.elbow_r.p, w.shoulder_r.p), V.sub(w.pelvis.p, w.neck_c7.p));
const elb = (w) => 180 - V.angle(V.sub(w.shoulder_r.p, w.elbow_r.p), V.sub(w.wrist_r.p, w.elbow_r.p));
const Wt = W(`a${N}`), set = H.setKin(ex);
set('Shoulder abduction', 'setup', `≈${Math.round(humElev(W('a0')))}°`); set('Shoulder abduction', 'peak', `≈${Math.round(humElev(Wt))}° overhead, dumbbells ${Math.round(2 * Wt.wrist_r.p[2])} cm apart`);
set('Humeral rotation', 'setup', 'palms in, then down at shoulder height'); set('Humeral rotation', 'peak', 'palms turned up and in overhead');
set('Elbow flexion', 'setup', `≈${Math.round(elb(W('a0')))}°`); set('Elbow flexion', 'peak', `≈${Math.round(elb(Wt))}°`);
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '2.2 s up, 0.4 s overhead, 2.4 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} wrists ${Wt.wrist_r.p.map(Math.round)} head ${Wt.head_c1.p.map(Math.round)}`);
