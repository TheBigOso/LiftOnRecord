// 90 degrees Heel Touch against Wall.
// Supine with the hips and knees bent 90 degrees and the soles flat on a wall (shins
// level), arms long by the sides. Curl the head and shoulders up so the hands float above the mat, side-bend to the right
// and slide the right hand toward the right heel, pass through the middle and reach the left hand toward the left heel;
// come back to the middle and lower. Pelvis and legs still (the feet rest on the wall). Arm reach and side bend as
// author-alternate-heel-touchers.js; the legs are fixed channels (thighs vertical, shins level) and the wall is placed at
// the soles.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/90-degrees-heel-touch-against-wall.json');

const B = C.lie({ kneeFlex: 0, headRest: 'floor' });
let lie = clone(B.pose);
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// thighs vertical, knees 90, soles facing the wall
for (const s of ['r', 'l']) { lie = F.legThigh(lie, s, { thigh: 90, knee: 90, dorsi: 2, abd: 1 }); }
const W0 = L.fk(lie);
const footX = Math.max(...['foot_r', 'foot_l'].flatMap((id) => { const g = L.R.shapeWorld(W0, L.rig.shapes.find((x) => x.id === id)); return g.kind === 'capsule' ? [g.a[0] + g.r[0], g.b[0] + g.r[1]] : [g.c[0] + Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0])]; }));
const WALL = { id: 'wall', kind: 'wall', center: [r1(footX + 5.2), 0, 0], size: [10, 120, 150] };
const SPL = { spine_l5: 0.3, spine_t12: 0.4, spine_t6: 0.3 };
// arm wrist targets: reaching toward the heel along the outside of the thigh, or long toward the feet
const reachT = (s, toward, handY) => { const H = W0[`hip_${s}`].p, z = s === 'r' ? 1 : -1; return toward ? [H[0] + 12, handY, H[2] + 15 * z] : [H[0] - 4, handY + 3, H[2] + 15 * z]; };
function key({ lat = 0, curl = 1, reach = null, neck = 26, handY = 13 }) {
  const p = C.spine(clone(lie), lie, { l5: 2 * curl, t12: 16 * curl, t6: 12 * curl });
  for (const j in SPL) p.ch[j].latFlex = r1(lat * SPL[j]);
  C.neck(p, curl ? neck : NECK0);
  p.ch.sc_r = { protract: reach === 'r' ? 12 : 6, elevate: 4 }; p.ch.sc_l = { protract: reach === 'l' ? 12 : 6, elevate: 4 };
  return F.armsTo(p, reachT('r', reach === 'r', handY), reachT('l', reach === 'l', handY), { guess: [20, 40, 0], flex: 8, wrist: { pron: 70, flex: 0, dev: 0 } });
}
const LAT = 24;
const rest = (() => { const q = F.armsSide(lie, 12); return q; })();
const poses = { rest, curl: key({}), right: key({ lat: LAT, reach: 'r' }), left: key({ lat: -LAT, reach: 'l' }), midR: key({ lat: 6 }), midL: key({ lat: -6 }),
  rightH: key({ lat: LAT + 1, reach: 'r', handY: 12.6 }), leftH: key({ lat: -LAT - 1, reach: 'l', handY: 12.6 }) };
const keyframes = F.byPhases(meta, 'rest', [['rest', 'rest'], ['curl', 'curl'], ['reachR', 'right', 'midR'], ['holdR', 'rightH'], ['reachL', 'left', 'midR', 'midL'], ['holdL', 'leftH'], ['center', 'curl', 'midL'], ['lower', 'rest']]);
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props = [clone(F.MAT), WALL];
F.hipMeasure(ex, 4, 4);
const tl = L.R.buildTimeline(ex); let armMin = 1e9;
for (let t = 1.2; t <= 4.0; t += 0.01) { const W = L.R.evalPose(L.rig, tl.pose(t)); armMin = Math.min(armMin, C.minOf(W, ['hand_r', 'hand_l', 'forearm_r', 'forearm_l'])); }
const rep = C.scan(ex, { shoulderLift: (W) => W.shoulder_r.p[1] - W0.shoulder_r.p[1] });
const Wc = L.fk(poses.curl), Wr = L.fk(poses.right), set = F.setKin(ex), d = F.deg;
set('Trunk lift', 'Head and shoulders on the mat', `Shoulders ${r1(Wc.shoulder_r.p[1] - W0.shoulder_r.p[1])} cm up, upper trunk ${d(C.upperFromFloor(Wc))} from the floor`);
set('Lateral flexion', '0°', `${LAT}° each way (lumbar and thoracic segments)`);
set('Hips and knees', `Hip ${d(lie.ch.hip_r.flex)} (thighs vertical), knee ${d(C.kneeOf(W0, 'r'))}, soles on the wall`, 'Unchanged');
set('Tempo', 'Rest 0.6 s, curl 0.6 s', 'About 1 s per side with a short squeeze');
F.finish('90 degrees Heel Touch against Wall', ex, rep, [armMin < 0.5 && `arm touches the mat while reaching (${armMin.toFixed(1)})`]);
console.log('  armMin', armMin.toFixed(1), 'tip to ankle', V.len(V.sub(Wr.handtip_r.p, Wr.ankle_r.p)).toFixed(1), 'wall x', WALL.center[0]);
