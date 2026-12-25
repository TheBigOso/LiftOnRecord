// Crunch Bent Knee against Wall.
// Supine with the hips and knees bent 90 degrees and the soles flat on a wall
// (shins level), arms long and reaching toward the knees. Curl the head and shoulder blades off the mat, reaching the hands
// up toward the knees, squeeze, and lower under control. Pelvis and legs still (the feet rest on the wall). Lying base and
// wall placement as the b7-39 90-degree heel touch against the wall; arms aimed with b7-40 armsAt.
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/crunch-bent-knee-against-wall.json');

const B = C.lie({ kneeFlex: 0, headRest: 'floor' });
let lie = clone(B.pose);
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
for (const s of ['r', 'l']) lie = F.legThigh(lie, s, { thigh: 90, knee: 90, dorsi: 2, abd: 1 });
const W0 = L.fk(lie);
const footX = Math.max(...['foot_r', 'foot_l'].flatMap((id) => { const g = L.R.shapeWorld(W0, L.rig.shapes.find((x) => x.id === id)); return g.kind === 'capsule' ? [g.a[0] + g.r[0], g.b[0] + g.r[1]] : [g.c[0] + Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0])]; }));
const WALL = { id: 'wall', kind: 'wall', center: [r1(footX + 5.2), 0, 0], size: [10, 120, 150] };
function key(curl, neck, a) {
  const p = C.spine(clone(lie), lie, { l5: 2 * curl, t12: 16 * curl, t6: 12 * curl });
  C.neck(p, curl ? neck : NECK0);
  p.ch.sc_r = { protract: r1(4 + 8 * curl), elevate: 3 }; p.ch.sc_l = clone(p.ch.sc_r);
  return F.armsAt(p, a, { out: 0.14, guess: [90, 60, 0] });
}
const poses = { rest: key(0, NECK0, 12), mid: key(0.5, 18, 22), up: key(1, 28, 34), upH: key(1.06, 29, 35) };
const keyframes = F.byPhases(meta, 'rest', [['rest', 'rest'], ['curl', 'up', 'mid'], ['hold', 'upH'], ['lower', 'rest', 'mid'], ['pause', 'rest']]);
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props = [clone(F.MAT), WALL];
F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { shoulderLift: (W) => W.shoulder_r.p[1] - W0.shoulder_r.p[1], arms: (W) => C.minOf(W, ['hand_r', 'hand_l', 'forearm_r', 'forearm_l']) });
const Wu = L.fk(poses.upH), set = F.setKin(ex), d = F.deg;
set('Trunk lift', 'Head and shoulders on the mat', `Shoulders ${r1(Wu.shoulder_r.p[1] - W0.shoulder_r.p[1])} cm up, upper trunk ${d(C.upperFromFloor(Wu))} from the floor`);
set('Hips and knees', `Hip ${d(lie.ch.hip_r.flex)} (thighs vertical), knee ${d(C.kneeOf(W0, 'r'))}, soles on the wall`, 'Unchanged');
set('Tempo', 'Rest 0.6 s', '0.9 s up, 0.4 s squeeze, 1.2 s down');
F.finish('Crunch Bent Knee against Wall', ex, rep, [rep.arms[0] < 0.3 && 'arms into the mat']);
