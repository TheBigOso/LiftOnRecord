// Air Pillow Crunch.
// Supine with a round air cushion (about 32 cm,
// 5 cm high) under the low back and pelvis, knees bent about 90 degrees, feet flat (planted), fingertips lightly behind
// the head, elbows wide. Curl the head, shoulders and shoulder blades up, squeeze, lower: shoulder blades first, head last.
// The pelvis rests on the cushion and stays still. Crunch machinery from author-crunch.js (core-a lie, plantFeet, cradle);
// the whole lying body is raised onto the cushion first. The cushion is drawn as a soft blue box pad.
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/air-pillow-crunch.json');

const H = 5;               // cushion height (cm)
const B = C.lie({ kneeFlex: 90, headRest: 'hands' });
const base = clone(B.pose);
const LOW = ['pelvis', 'abdomen', 'buttock_r', 'buttock_l'];
const W0 = L.fk(base);
base.root.pos[1] = r1(base.root.pos[1] + (H - 0.3) - C.minOf(W0, LOW));
const Wb = L.fk(base);
const CUSH = { id: 'cushion', kind: 'box', center: [r1((Wb.pelvis.p[0] + Wb.spine_t12.p[0]) / 2 + 2), 0, 0], size: [32, H, 34], color: '#3d7fd6' };
const FP = C.plantFeet(base, 90);
const lie = FP.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
function curl(k, guess) {
  const p = C.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  C.neck(p, k.neck == null ? NECK0 : k.neck);
  return C.cradle(p, { floor: false, elbowAnt: k.elbowAnt, guess });
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, elbowAnt: -3 },
  { name: 'peel', l5: 0.5, t12: 7, t6: 10, neck: 24 },
  { name: 'top', l5: 2, t12: 20, t6: 16, neck: 30 },
  { name: 'topHold', l5: 2.5, t12: 21, t6: 16.5, neck: 30 },
  { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 22 },
  { name: 'touch', l5: 0, t12: 1, t6: 2, neck: 12, elbowAnt: -2 },
];
let best = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = { shoulder_r: { plane: -5, elev: 126, axial }, elbow_r: { flex: 136 }, wrist_r: { pron, flex: 16, dev: -20 }, sc_r: { protract: -2, elevate: 2 } };
  const p = curl(KEYS[2], g); if (!best || p.__cost < best.__cost) best = p;
}
const arm = (p) => ({ shoulder_r: p.ch.shoulder_r, elbow_r: p.ch.elbow_r, wrist_r: p.ch.wrist_r, sc_r: p.ch.sc_r });
const poses = {}; let prev = arm(best);
for (const k of KEYS) { const p = curl(k, prev); prev = arm(p); delete p.__cost; poses[k.name] = p; }
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'peel'], ['top', 'topHold'], ['down', 'touch', 'down'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, FP.contacts);
ex.props = [clone(F.MAT), CUSH];
F.hipMeasure(ex, 4, 4);
const cx0 = CUSH.center[0] - 16, cx1 = CUSH.center[0] + 16;
// lowest body point over the cushion footprint (must stay on or above the cushion top)
const overCush = (W) => { let m = 1e9; for (const id of ['pelvis', 'abdomen', 'buttock_r', 'buttock_l', 'ribcage', 'chest']) { const s = L.rig.shapes.find((x) => x.id === id), g = L.R.shapeWorld(W, s); const c = g.kind === 'capsule' ? g.a : g.c; if (c[0] > cx0 && c[0] < cx1) m = Math.min(m, C.bottomOf(W, id)); } return m; };
const rep = C.scan(ex, { upper: (W) => C.upperFromFloor(W), cush: overCush, lowBack: (W) => C.minOf(W, LOW) });
const Wl = L.fk(lie, FP.contacts), Wt = L.fk(poses.top, FP.contacts), set = F.setKin(ex), d = F.deg, pk = poses.top;
set('Upper trunk', `${d(C.upperFromFloor(Wl))} (lying back over the cushion)`, `${d(C.upperFromFloor(Wt))} (shoulder blades ${r1(C.bottomOf(Wt, 'chest'))} cm off the mat)`);
set('Lumbar spine', `${d(lie.ch.spine_l5.flex)} on the cushion (${H} cm)`, `${d(pk.ch.spine_l5.flex)}, low back stays on the cushion`);
set('Hips and knees', `Hip ${d(lie.ch.hip_r.flex)}, knee ${d(C.kneeOf(Wl, 'r'))}, feet flat`, 'Unchanged');
set('Tempo', 'Rest 0.8 s', '1.0 s up, 0.5 s squeeze, 1.6 s down, 0.6 s rest');
F.finish('Air Pillow Crunch', ex, rep, [rep.cush[0] < H - 1.2 && `body sinks into the cushion (${rep.cush[0]})`]);
