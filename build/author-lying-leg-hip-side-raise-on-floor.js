// Lying Leg Hip Side Raise on Floor.
// Supine on a mat, arms by the sides palms
// down (planted hands), legs straight and together. Raise the straight legs to vertical, then curl the pelvis up off the
// mat while the legs angle out toward the right, so the feet drive up and over to that side (obliques with the lower
// abdominals); roll down to vertical, repeat toward the left, then lower the legs to the hover. The upper back, shoulders
// and head stay on the mat. Alternating, both sides in one loop. Same body, pelvis curl and hand contacts as the
// straight version (core-a lie, b6-13 curler); the side lean is hip abduction of the leading leg and adduction of the
// other, (the trunk stays square on the mat).
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const F = require('./families/b6-13');
const meta = require('./meta/lying-leg-hip-side-raise-on-floor.json');

const B = C.lie({ kneeFlex: 0 });
const HC = C.handContacts();
const base = C.plantHands(B.pose, C.handTargets(B.pose, { abd: 12 }), HC);
const K = F.curler(base);
const HEEL = 6, CURL = +(process.env.CURL || 28), LEG_TOP = 100, SIDE = +(process.env.SIDE || 16);
const legs = (c, deg, knee = 4, side = 0) => {
  const q = F.legsStraight(K.curl(c), deg, { knee, dorsi: -12 + 4 * Math.min(1, deg / 90) });
  if (side) {
    q.ch.hip_r.abd = r1(q.ch.hip_r.abd + side); q.ch.hip_l.abd = r1(q.ch.hip_l.abd - side);
  }
  return q;
};
const poses = {
  hover: C.setLegs(base, { heel: HEEL, knee: 3, dorsi: -12 }),
  up30: legs(0, 30), up60: legs(0, 60, 5), up90: legs(0, 90, 6),
};
for (const [nm, sg] of [['R', 1], ['L', -1]]) {
  poses[`a${nm}`] = legs(CURL * 0.4, 94, 6, sg * SIDE * 0.5); poses[`top${nm}`] = legs(CURL, LEG_TOP, 7, sg * SIDE); poses[`hold${nm}`] = legs(CURL + 1, LEG_TOP + 0.5, 7, sg * SIDE * 1.03); poses[`d${nm}`] = legs(CURL * 0.4, 94, 6, sg * SIDE * 0.45);
}
const keyframes = F.kf([[0, 'hover'], [0.6, 'hover'], [1.05, 'up30'], [1.5, 'up60'], [1.95, 'up90'], [2.35, 'aR'], [2.75, 'topR'], [3.05, 'holdR'], [3.45, 'dR'], [3.8, 'up90'],
  [4.2, 'aL'], [4.6, 'topL'], [4.9, 'holdL'], [5.3, 'dL'], [5.65, 'up90'], [6.15, 'up60'], [6.65, 'up30'], [7.15, 'hover'], [7.7, 'hover']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const peakHip = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(peakHip - 6), max: Math.ceil(peakHip + 4) };

const pelvisLift = (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']);
const rep = C.scan(ex, { upperBack: K.upperBack, hip: (W, p) => p.ch.hip_r.flex, leg: (W) => C.legFromFloor(W), lift: pelvisLift, heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'shank_r', 'foot_l', 'calf_l', 'shank_l']) });
const Wh = L.fk(poses.hover, HC), Wt = L.fk(poses.topR, HC), d = (v) => `≈${Math.round(v)}°`;
const set = (p, f, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(p)); if (!k) throw new Error(p); k[f] = v; };
const feetSide = (W) => r1((W.ankle_r.p[2] + W.ankle_l.p[2]) / 2 - (W.hip_r.p[2] + W.hip_l.p[2]) / 2);
set('Legs from the floor', 'setup', `${d(C.legFromFloor(Wh))} (heels ${r1(C.minOf(Wh, ['foot_r', 'calf_r']))} cm off the mat)`); set('Legs from the floor', 'peak', `About vertical, feet ${Math.abs(feetSide(Wt))} cm out to the side at the top`);
set('Hip flexion', 'setup', d(poses.hover.ch.hip_r.flex)); set('Hip flexion', 'peak', `${d(poses.up90.ch.hip_r.flex)} with the legs vertical, ${d(poses.topR.ch.hip_r.flex)} at the top`);
set('Side lean', 'setup', 'Legs straight up the midline'); set('Side lean', 'peak', `≈${SIDE}° toward each side (hip abduction of the leading leg, adduction of the other)`);
set('Pelvis roll', 'setup', 'Pelvis resting'); set('Pelvis roll', 'peak', `${d(CURL)} posterior tilt; buttocks ${r1(pelvisLift(Wt))} cm off the mat`);
set('Upper back', 'setup', 'On the mat'); set('Upper back', 'peak', `Stays down (T6 moves ${r1(rep.upperBack[1])} cm)`);
set('Tempo', 'setup', 'Hover 0.6 s'); set('Tempo', 'peak', '1.35 s legs up; per side 1.1 s up, 0.3 s pause, 0.75 s down; 1.5 s legs down');
console.log(`Lying Leg Hip Side Raise on Floor: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  lift ${r1(pelvisLift(Wt))} feetSide ${feetSide(Wt)}`);
C.guard('lying-leg-hip-side-raise-on-floor', rep, [pelvisLift(Wt) < 3 && 'pelvis barely leaves the mat', rep.upperBack[1] > 0.3 && `upper back moves ${rep.upperBack[1]} cm`, rep.heel[0] < 2 && `heels touch the mat (${rep.heel[0]})`]);
