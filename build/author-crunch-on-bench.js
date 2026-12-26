// Crunch (on bench): the floor
// crunch performed lying on a flat bench: lying on the back along the bench, knees bent about 90 degrees with the feet
// flat on the bench (planted), fingertips lightly behind the head with the elbows wide. Curl the head, shoulders and
// shoulder blades up while the low back and pelvis stay on the pad, squeeze briefly, then lower. The motion is exactly
// author-crunch.js (core-a lie / plantFeet / spine / cradle) lifted onto a 45 cm bench: every root and foot target is
// raised by the bench height, the pad sits under the body from the head to the feet. Bilateral.
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const H = require('./families/hips');
const F7 = require('./families/b7-21');

const ID = 'crunch-on-bench', BH = 45;
// meta: the floor crunch's meta with this exercise's identity, equipment and cues
const meta = clone(require('./meta/crunch.json'));
const e = meta.exercise;
Object.assign(e, { id: ID, name: 'Crunch (on bench)', aliases: ['Bench crunch', 'Flat bench crunch', 'Crunch lying on a bench'], equipment: ['Flat bench'] });
e.reference = { source: '', productRef: '9019', title: 'Crunch (on bench)', url: '', listing: 'Catalog entry only (the page not read; blocked by the proxy). Movement from the exercise name and standard coaching.', note: '' };
const setup = e.cues.find((c) => c.phase === 'setup'); if (setup) setup.text = 'Lie on your back along a flat bench, knees bent and feet flat on the end of the pad, fingertips lightly behind the head, elbows wide.';
e.safety.cautions = ['Use a stable bench; sit on it first, then lie back, and roll to the side to get up.', ...e.safety.cautions.filter((c) => !/mat/i.test(c))];
for (const k of e.kinematics) { k.setup = ''; k.peak = ''; }
const rowFloor = e.kinematics.find((k) => k.measure.startsWith('Upper trunk')); if (rowFloor) rowFloor.measure = 'Upper trunk (T12 to C7) from the bench';
fs.writeFileSync(path.join(__dirname, `meta/${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));

const B = C.lie({ kneeFlex: 90, headRest: 'hands' });
const Fp = C.plantFeet(B.pose, 90);
const lie = Fp.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
function curl(k, guess) {
  const p = C.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  C.neck(p, k.neck == null ? NECK0 : k.neck);
  return C.cradle(p, { floor: k.floor, elbowAnt: k.elbowAnt, guess, wristRef: k.floor && guess ? guess.wrist_r : null });
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, floor: true, elbowAnt: -3 },
  { name: 'peel', l5: 0.5, t12: 7, t6: 10, neck: 24 },
  { name: 'top', l5: 2, t12: 20, t6: 16, neck: 30 },
  { name: 'topHold', l5: 2.5, t12: 21, t6: 16.5, neck: 30 },
  { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 22 },
  { name: 'touch', l5: 0, t12: 1, t6: 2, neck: 12, floor: true, elbowAnt: -2 },
];
let best = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = { shoulder_r: { plane: -5, elev: 126, axial }, elbow_r: { flex: 136 }, wrist_r: { pron, flex: 16, dev: -20 }, sc_r: { protract: -2, elevate: 2 } };
  const p = curl(KEYS[2], g); if (!best || p.__cost < best.__cost) best = p;
}
const arm = (p) => ({ shoulder_r: p.ch.shoulder_r, elbow_r: p.ch.elbow_r, wrist_r: p.ch.wrist_r, sc_r: p.ch.sc_r });
const ARM0 = arm(best);
const poses = {}; let prev = ARM0;
for (const k of KEYS) { const p = curl(k, k.floor ? ARM0 : prev); prev = arm(p); delete p.__cost; poses[k.name] = p; }
// lift onto the bench
for (const p of Object.values(poses)) { p.root.pos[1] = +(p.root.pos[1] + BH).toFixed(2); for (const k of Object.values(p.ik || {})) k.target = [k.target[0], +(k.target[1] + BH).toFixed(2), k.target[2]]; }
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.2, pose: 'peel' }, { t: 1.8, pose: 'top' }, { t: 2.3, pose: 'topHold' }, { t: 3.3, pose: 'down' }, { t: 3.9, pose: 'touch' }, { t: 4.4, pose: 'lie' }, { t: 5.0, pose: 'lie' }];
const ex = C.buildModule(meta, poses, keyframes, Fp.contacts);
// bench pad from behind the head to just past the heels
const Wl = L.fk(poses.lie, Fp.contacts), Wt = L.fk(poses.top, Fp.contacts);
const minX = Math.min(...['hair', 'head'].map((id) => require('./families/b5-cablepull').extreme(Wl, id, [-1, 0, 0])[0])), maxX = Math.max(...['foot_r', 'foot_l'].map((id) => require('./families/b5-cablepull').extreme(Wl, id, [1, 0, 0])[0]));
const lo = Math.min(minX, maxX), hi = Math.max(minX, maxX), len = r1(hi - lo + 8);
ex.props = [{ id: 'bench', kind: 'bench', center: [r1((lo + hi) / 2), 0, 0], size: [len, BH, 30] }];
const rep = C.scan(ex, { upper: (W) => C.upperFromFloor(W), lowBack: (W) => C.minOf(W, ['abdomen', 'pelvis', 'buttock_r']) - BH });
const kin = ex.exercise.kinematics, d = (v) => `≈${Math.round(v)}°`, pk = poses.top;
const blade = (W) => C.bottomOf(W, 'chest') - BH;
kin[0].setup = d(C.upperFromFloor(Wl)); kin[0].peak = `${d(C.upperFromFloor(Wt))} (upper back ${r1(blade(Wt))} cm off the pad; C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`;
kin[1].setup = d(lie.ch.spine_l5.flex) + ' (slight lordosis)'; kin[1].peak = `${d(pk.ch.spine_l5.flex)} (low back stays on the pad)`;
kin[2].setup = d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex) + ' (resting curve)'; kin[2].peak = `${d(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex)}`;
kin[3].setup = `Hip ${d(lie.ch.hip_r.flex)}, knee ${d(C.kneeOf(Wl, 'r'))}, feet on the bench`; kin[3].peak = 'Unchanged (pelvis and feet still)';
kin[4].setup = d(NECK0) + ' (head resting in the hands)'; kin[4].peak = d(pk.ch.neck_c7.flex + pk.ch.head_c1.flex);
kin[5].setup = 'Rest 0.8 s'; kin[5].peak = '1.0 s up, 0.5 s squeeze, 1.6 s down, 1.1 s rest';
// body on the pad: lowest point of the trunk over the bench footprint
let pad = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * 5), Fp.contacts); pad = Math.min(pad, ...['pelvis', 'buttock_r', 'buttock_l', 'abdomen', 'foot_r', 'foot_l'].map((id) => H.bottomOf(W, id) - BH)); } }
console.log(`Crunch (on bench): wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} pad ${r1(pad)} bench ${JSON.stringify(ex.props[0])}`);
F7.report(ID, { slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt }, [pad < -1.5 && `body into the pad ${r1(pad)}`, rep.lowBack[1] > 1.5 && `low back lifts ${rep.lowBack[1]}`]);
