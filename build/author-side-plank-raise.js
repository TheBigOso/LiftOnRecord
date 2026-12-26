// Side Plank Raise: forearm side
// plank on the right elbow (authored on the right; the player mirrors), feet stacked, top hand resting on the hip. The
// straight top (left) leg lifts toward the ceiling in hip abduction and lowers back onto the bottom foot, three times,
// while the hips stay up and still. Side plank frame from author-side-plank.js (family b7-35 sidePlank); the left foot
// contact is released (weight 0) while the leg is up, its channels fitted to the stacked position so lift-off is seamless.
const L = require('./lib');
const { V, clone } = L;
const P = require('./families/prone');
const F = require('./families/b7-35');
const meta = require('./meta/side-plank-raise.json');

const S = F.sidePlank({ topArm: { shoulder_l: { plane: 20, elev: 12, axial: 10 }, elbow_l: { flex: 60 }, wrist_l: { pron: 30, flex: 0, dev: 0 } } });
const hold = S.hold, contacts = S.contacts;
// top hand on the hip: solve the left arm so the wrist rests just above the left hip, toward the ceiling side
const W0 = L.fk(hold, contacts), fr = F.bodyFrame(W0);
const hipTgt = V.add(W0.hip_l.p, V.add(V.scale(fr.side, 9), V.add(V.scale(fr.up, 10), V.scale(fr.front, 2))));
const withArm = F.armTo(hold, 'l', hipTgt, { guess: { plane: 20, elev: 20, axial: 10, flex: 70 }, wrist: { pron: 20, flex: 10, dev: 0 } });
console.log('  hand on hip cost', withArm.__cost.toFixed(3));
const base = F.strip(withArm);
const RAISE = 34;
function up(f) {
  const q = clone(base), h = base.ch.hip_l;
  q.ch.hip_l = { flex: F.r3(h.flex * (1 - f) + 2 * f), abd: F.r3(h.abd + RAISE * f), rot: F.r3(h.rot * (1 - f)) };
  q.ch.knee_l = { flex: F.r3(base.ch.knee_l.flex * (1 - f) + 3 * f) };
  q.ch.ankle_l = { dorsi: F.r3(base.ch.ankle_l.dorsi * (1 - f) + 5 * f) };
  q.ik.leg_l.weight = f > 0 ? 0 : 1;
  return q;
}
const poses = { hold: base, off: up(0.0001), lift: up(0.12), mid: up(0.55), top: up(1), topHold: up(1.03) };
poses.off.ik.leg_l.weight = 0;
const keyframes = [[0, 'hold'], [0.8, 'hold']];
for (const [a, b] of [[0.8, 1.7], [2.6, 3.5], [4.4, 5.3]]) {
  keyframes.push([a + 0.05, 'off'], [a + 0.2, 'lift'], [a + 0.5, 'mid'], [b - 0.1, 'top'], [b + 0.05, 'topHold'], [b + 0.4, 'mid'], [b + 0.7, 'lift'], [b + 0.85, 'off'], [b + 0.9, 'hold']);
}
keyframes.push([6.6, 'hold']);
const ex = F.mod(meta, poses, F.kf(keyframes), contacts);
F.setMeasure(ex, 'trunkFlexion', 1, 1);
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const lim = require('./families/core-a').scan(ex).limits;
const Wt = L.fk(poses.top, contacts), Wh = L.fk(base, contacts);
const legAng = V.angle(V.sub(Wt.ankle_l.p, Wt.hip_l.p), V.sub(Wh.ankle_l.p, Wh.hip_l.p));
F.setKin(ex, 'Body line', 'Straight from head to feet, hips up', 'Unchanged (pelvis held still)');
F.setKin(ex, 'Hip abduction', 'Top leg resting on the bottom foot', `${F.deg(legAng)} lift of the top leg; foot ${Math.round(V.len(V.sub(Wt.ankle_l.p, Wh.ankle_l.p)))} cm above the bottom foot`);
F.setKin(ex, 'Supporting elbow', 'Under the shoulder, forearm pointing forward', 'Unchanged (planted)');
F.setKin(ex, 'Tempo', 'Hold 0.8 s', 'About 0.9 s up, 0.9 s down, three raises');
F.report('side-plank-raise', ex, { floor: sw.floor, floorAt: sw.floorAt, slide: sw.slide, still: sw.drift, limits: lim, legAng: +legAng.toFixed(1) }, [legAng < 25 && 'leg lift too small']);
