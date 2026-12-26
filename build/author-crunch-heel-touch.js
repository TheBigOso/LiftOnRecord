// Crunch Heel Touch.
// Supine, knees bent, feet flat (planted leg contacts), arms long by the sides. Curl the head
// and shoulders up, side-bend to the right and touch the right hand toward the right heel, come back to the middle and
// lower; curl up again and touch the left heel. Pelvis and feet still. Side-bend reach as the b7-39 alternate heel
// touchers (right arm aimed at the heel, left arm solved on the mirrored pose).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/crunch-heel-touch.json');

const KNEE = 105;
const B = C.lie({ kneeFlex: 90, headRest: 'floor' });
const FP = C.plantFeet(B.pose, KNEE), contacts = FP.contacts, lie = FP.pose;
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const W0 = L.fk(lie, contacts);
const SPL = { spine_l5: 0.3, spine_t12: 0.4, spine_t6: 0.3 };
const aimR = (p, tgt) => L.armToTarget(p, tgt, { flex: 8, wrist: { pron: 70, flex: 0, dev: 0 }, axial: 0, guess: [20, 40, 0] });
function key({ lat = 0, curl = 1, reach = null, neck = 26, handY = 8 }) {
  const p = C.spine(clone(lie), lie, { l5: 2 * curl, t12: 16 * curl, t6: 12 * curl });
  for (const j in SPL) p.ch[j].latFlex = r1(lat * SPL[j]);
  C.neck(p, curl ? neck : NECK0); p.ch.neck_c7.rot = 0; p.ch.head_c1.rot = 0;
  const sideT = (s, toward) => { const A = W0[`ankle_${s}`].p, H = W0[`hip_${s}`].p, z = s === 'r' ? 1 : -1; return toward ? [A[0] - 6, handY, A[2] + 14 * z] : [H[0] + 10, handY + 2, H[2] + 14 * z]; };
  p.ch.sc_r = { protract: reach === 'r' ? 12 : 6, elevate: 4 }; p.ch.sc_l = { protract: reach === 'l' ? 12 : 6, elevate: 4 };
  const q = aimR(p, sideT('r', reach === 'r'));
  const m = F.mirrorPose(q); delete m.ik; const tl = sideT('l', reach === 'l'); const ml = aimR(m, [tl[0], tl[1], -tl[2]]);
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(ml.ch[`${j}_r`]);
  q.ik = clone(lie.ik);
  return q;
}
const LAT = 24;
const rest = (() => { const q = C.plantHands(clone(lie), C.handTargets(lie, { abd: 12, wristY: 2.8 }), C.handContacts()); q.ik = clone(lie.ik); return q; })();
const poses = { rest, curl: key({}), right: key({ lat: LAT, reach: 'r' }), rightH: key({ lat: LAT + 1, reach: 'r', handY: 7.6 }), left: key({ lat: -LAT, reach: 'l' }), leftH: key({ lat: -LAT - 1, reach: 'l', handY: 7.6 }), midR: key({ lat: 8 }), midL: key({ lat: -8 }) };
const keyframes = F.byPhases(meta, 'rest', [['rest', 'rest'], ['curl1', 'curl'], ['reachR', 'rightH', 'midR', 'right'], ['back1', 'rest', 'midR', 'curl'], ['curl2', 'curl'], ['reachL', 'leftH', 'midL', 'left'], ['back2', 'rest', 'midL', 'curl'], ['rest2', 'rest']]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(lie.ch.hip_r.flex - 4), max: Math.ceil(lie.ch.hip_r.flex + 4) };
const tl = L.R.buildTimeline(ex); let armMin = 1e9;
for (const [a, b] of [[1.1, 2.0], [3.5, 4.4]]) for (let t = a; t <= b; t += 0.01) { const W = L.R.evalPose(L.rig, tl.pose(t), contacts); armMin = Math.min(armMin, C.minOf(W, ['hand_r', 'hand_l', 'forearm_r', 'forearm_l'])); }
const rep = C.scan(ex, { shoulderLift: (W) => W.shoulder_r.p[1] - W0.shoulder_r.p[1] });
const Wc = L.fk(poses.curl, contacts), Wr = L.fk(poses.rightH, contacts), set = F.setKin(ex), d = F.deg;
set('Trunk lift', 'Head and shoulders on the mat', `Shoulders ${r1(Wc.shoulder_r.p[1] - W0.shoulder_r.p[1])} cm up, upper trunk ${d(C.upperFromFloor(Wc))} from the floor`);
set('Lateral flexion', '0°', `${LAT}° to each side in turn (lumbar and thoracic segments); fingertips ${Math.round(V.len(V.sub(Wr.handtip_r.p, Wr.ankle_r.p)))} cm from the heel`);
set('Knees', `${d(C.kneeOf(W0, 'r'))}, feet planted`, 'Unchanged');
set('Tempo', 'Rest 0.5 s', '0.6 s curl, 0.6 s reach, 0.9 s back and down per side');
F.finish('Crunch Heel Touch', ex, rep, [armMin < 0.5 && `arm touches the mat while reaching (${armMin.toFixed(1)})`]);
console.log('  armMin', armMin.toFixed(1));
