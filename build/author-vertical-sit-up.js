// Vertical Sit-up: supine on the
// mat with both legs straight up toward the ceiling (hips about 85 degrees, knees soft, still) and the arms reaching up.
// Curl the head and shoulder blades off the mat and reach the hands up along the legs toward the toes, pause, lower with
// control. The pelvis and legs stay still; the curl is spine and neck flexion (core-a lying base and setters).
const F = require('./families/b7-38');
const { L, V, r1, clone, CA } = F;
const meta = require('./meta/vertical-sit-up.json');

const B = CA.lie({ kneeFlex: 0, headRest: 'floor' });
let lie = CA.setLegs(B.pose, { deg: 84, knee: 8, dorsi: -10, abd: -1 });
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// arms: wrists on the line from the shoulders toward the mid-shin, nearly straight
function arms(p, frac, prev) {
  let q = p; const W = L.fk(q);
  for (const s of ['r', 'l']) {
    const Sh = W[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1, shin = V.scale(V.add(W[`knee_${s}`].p, W[`ankle_${s}`].p), 0.5);
    const up = V.add(Sh, [0, 1, 0]), dir = V.norm(V.add(V.scale([0, 1, 0], 1 - frac), V.scale(V.norm(V.sub([shin[0], shin[1], sg * 8], Sh)), frac)));
    q = F.armTo(q, s, V.add(Sh, V.scale(dir, L.reach(8))), { elbow: 8, wrist: { pron: 0, flex: 0, dev: 0 }, ref: prev ? F.armOf(prev, s) : null, refW: 0.005, guess: [{ plane: 90, elev: 90, axial: 0, elbow: 8 }] }); delete q.__cost;
  }
  return q;
}
function curl(k, prev) { const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 }); CA.neck(p, k.neck == null ? NECK0 : k.neck); return arms(p, k.reach, prev); }
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, reach: 0.15 },
  { name: 'peel', l5: 0.5, t12: 8, t6: 11, neck: 22, reach: 0.5 },
  { name: 'top', l5: 2, t12: 22, t6: 18, neck: 30, reach: 1 },
  { name: 'topHold', l5: 2.5, t12: 23, t6: 18.5, neck: 30, reach: 1 },
  { name: 'down', l5: 0.5, t12: 6, t6: 8, neck: 20, reach: 0.5 },
];
const poses = {}; let prev = null;
for (const k of KEYS) { poses[k.name] = curl(k, prev); prev = poses[k.name]; }
const ph = F.phaseEnds(meta);
const keyframes = [[0, 'lie'], [ph.setup, 'lie'], [ph.setup + 0.4, 'peel'], [ph.up, 'top'], [ph.pause, 'topHold'], [ph.pause + 0.8, 'down'], [ph.down, 'lie'], [ph.rest, 'lie']].map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = CA.buildModule(meta, poses, keyframes, []);
const Wl = L.fk(lie), Wt = L.fk(poses.topHold);
const set = F.H.setKin(ex);
set('Legs', 'setup', `${F.deg(CA.legFromFloor(Wl, 'r'))} from the floor, knees ${F.deg(CA.kneeOf(Wl, 'r'))}`); set('Legs', 'peak', 'Unchanged (pelvis and legs still)');
set('Upper trunk curl', 'setup', F.deg(CA.upperFromFloor(Wl))); set('Upper trunk curl', 'peak', `${F.deg(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Reach', 'setup', 'Arms pointing up'); set('Reach', 'peak', `Wrists ${r1(V.len(V.sub(Wt.wrist_r.p, Wt.ankle_r.p)))} cm from the ankles`);
set('Tempo', 'setup', `${ph.setup} s set`); set('Tempo', 'peak', '1 s up, 0.5 s pause, 1.4 s down');
F.finish(ex, 'vertical-sit-up', { measure: 'trunkFlexion' });
console.log('  legs', JSON.stringify(lie.ch.hip_r), 'upper', CA.upperFromFloor(Wt).toFixed(1));
