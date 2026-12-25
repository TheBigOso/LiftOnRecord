// Standing Side Crunch: standing
// tall, feet hip width, right fingertips behind the head with the elbow out to the side, left hand on the hip. Shift the
// weight onto the left foot, then draw the right knee up and out to the side while the trunk side-bends to the right so
// the right elbow and knee come toward each other; lower the foot back to the floor. Authored on the right (the player
// mirrors). The left foot stays planted; the right foot's contact is released while it is in the air (channels fitted to
// the planted foot, so lift-off is seamless). Standing base from family b7-35 stander.
const L = require('./lib');
const { V, clone } = L;
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/standing-side-crunch.json');

const S = F.stander();
const stand = S.key({ arms: 'cradleR' });
const shifted = S.key({ arms: 'cradleR', shift: 5 });
function up(f) {
  const lat = +(process.env.LATC || 38) * f;
  const q = S.key({ arms: 'cradleR', shift: 5 + 1.5 * f, lat, flex: 12 * f, rot: +(process.env.ROTC || -10) * f, neck: 0 });
  for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(stand.ch[`${j}_l`]);
  const h0 = shifted.ch.hip_r;
  q.ch.hip_r = { flex: F.r3(h0.flex + (+(process.env.HF || 72) - h0.flex) * f), abd: F.r3(h0.abd + (+(process.env.HA || 43) - h0.abd) * f), rot: F.r3(h0.rot + (+(process.env.HR || -25) - h0.rot) * f) };
  q.ch.knee_r = { flex: F.r3(shifted.ch.knee_r.flex + (100 - shifted.ch.knee_r.flex) * f) };
  q.ch.ankle_r = { dorsi: F.r3(shifted.ch.ankle_r.dorsi + (-10 - shifted.ch.ankle_r.dorsi) * f) };
  q.ik.leg_r.weight = 0;
  return q;
}
const off = clone(shifted); off.ik.leg_r.weight = 0;
const poses = { stand, shifted, off, u1: up(0.15), u2: up(0.5), top: up(1), topHold: up(1.04) };
const keyframes = [[0, 'stand'], [0.6, 'stand'], [1.0, 'shifted']];
let t = 1.0;
for (let i = 0; i < 3; i++) {
  keyframes.push([t + 0.1, 'off'], [t + 0.3, 'u1'], [t + 0.65, 'u2'], [t + 1.0, 'top'], [t + 1.3, 'topHold'], [t + 1.7, 'u2'], [t + 2.0, 'u1'], [t + 2.15, 'off'], [t + 2.25, 'shifted']);
  t += 2.25;
}
keyframes.push([t + 0.45, 'stand'], [8.4, 'stand']);
const ex = F.mod(meta, poses, F.kf(keyframes), S.contacts);
F.setMeasure(ex, 'hipFlexion', 4, 4);
const rep = CA.scan(ex, { footR: (W) => CA.minOf(W, ['foot_r']) });
const Wt = L.fk(poses.topHold, S.contacts), Ws = L.fk(stand, S.contacts);
const gap = V.len(V.sub(Wt.elbow_r.p, Wt.knee_r.p));
const lat = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[2], d[1]) / L.R.DEG; };
F.setKin(ex, 'Knee lift', 'Foot on the floor', `Hip flexion ${F.deg(poses.topHold.ch.hip_r.flex)}, abduction ${F.deg(poses.topHold.ch.hip_r.abd)}; knee ${Math.round(Wt.knee_r.p[1])} cm up, out to the side`);
F.setKin(ex, 'Trunk lateral flexion', 'Upright', `${F.deg(lat(Wt))} toward the knee; elbow and knee ${Math.round(gap)} cm apart`);
F.setKin(ex, 'Standing leg', 'Feet hip width', `Weight on the left foot; pelvis ${Math.abs(Wt.pelvis.p[2] - Ws.pelvis.p[2]).toFixed(1)} cm over to the left`);
F.setKin(ex, 'Tempo', 'Stand 0.6 s, shift 0.4 s', 'About 1 s up, 0.3 s squeeze, 1 s down, three reps');
console.log('  knee', Wt.knee_r.p.map(Math.round), 'elbow', Wt.elbow_r.p.map(Math.round));
F.report('standing-side-crunch', ex, rep, [rep.footR[0] < -0.3 && 'right foot through the floor', gap > 40 && `elbow and knee far apart (${gap.toFixed(0)} cm)`]);
