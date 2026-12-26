// Alternate Oblique Pulse Twist Side Reach.
// Bilateral, alternating: supine on a mat, knees bent about 90 degrees with the feet flat (planted), arms
// straight. Curl the head and shoulder blades off the mat and hold the curl; side-bend and turn to the right so the right
// hand slides down toward the right heel and the left hand reaches across over the right knee, then pulse twice a little
// further; sweep through the centre to the left side and pulse twice; lower. The pelvis and feet stay still.
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const B = require('./families/b7-36');
const F6 = require('./families/b6-17');
const meta = require('./meta/alternate-oblique-pulse-twist-side-reach.json');

const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const F = CA.plantFeet(lie0, 90);
const lie = F.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const own = (W, s) => V.add(W[`knee_${s}`].p, [0, 20, s === 'r' ? 12 : -12]);           // centre: each hand over its own knee
const heelR = (W) => [W.ankle_r.p[0] + 2, 7, W.ankle_r.p[2] + 13];                      // right side reach: past the right heel
const overKneeR = (W) => V.add(W.knee_r.p, [2, 14, 6]);                                // left hand across, over the right knee
function key(k, refs) {
  let p = B.twist(lie, lie, k);
  if (k.neck == null) CA.neck(p, NECK0);
  if (k.reach === 0) return CA.mirrorArm(B.reachArm(p, 'r', { reach: 0, target: own, contacts: F.contacts }, refs && refs.r));
  const tg = k.side ? { r: heelR, l: overKneeR } : { r: own, l: own };
  for (const s of ['r', 'l']) p = B.reachArm(p, s, { reach: k.reach, target: tg[s], contacts: F.contacts }, refs && refs[s]);
  return p;
}
const refsOf = (p) => ({ r: B.armRef(p, 'r'), l: B.armRef(p, 'l') });
const CURL = { l5: 2, t12: 19, t6: 15, neck: 24 };
const centre = key({ ...CURL, reach: 0.85 });
const sideR = key({ ...CURL, t12: 18, lat: 12, rot: -8, reach: 1, side: true });
const pulseR = key({ ...CURL, t12: 19, lat: 16, rot: -11, reach: 1, side: true }, refsOf(sideR));
const lift = key({ l5: 0.3, t12: 3, t6: 4, neck: 10, reach: 0.35 }, refsOf(centre));
const down = key({ l5: 0.5, t12: 5, t6: 6, neck: 16, reach: 0.4 }, refsOf(centre));
const lieP = key({ l5: 0, t12: 0, t6: 0, neck: null, reach: 0 }, { r: (() => { const c = require('../src/exercises/crunch-arms-straight.json').poses.lie.ch; return { shoulder: c.shoulder_r, elbow: c.elbow_r, wrist: c.wrist_r, sc: c.sc_r }; })() });
const poses = { lie: lieP, lift, centre, sideR, pulseR, sideL: CB.mirror(sideR), pulseL: CB.mirror(pulseR), down };
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.5, pose: 'lie' }, { t: 0.75, pose: 'lift' }, { t: 1.1, pose: 'centre' }, { t: 1.6, pose: 'sideR' }, { t: 1.85, pose: 'pulseR' }, { t: 2.1, pose: 'sideR' }, { t: 2.35, pose: 'pulseR' }, { t: 2.9, pose: 'centre' },
  { t: 3.4, pose: 'sideL' }, { t: 3.65, pose: 'pulseL' }, { t: 3.9, pose: 'sideL' }, { t: 4.15, pose: 'pulseL' }, { t: 4.7, pose: 'centre' }, { t: 5.2, pose: 'down' }, { t: 5.6, pose: 'lie' }, { t: 6.0, pose: 'lie' }];
const ex = CA.buildModule(meta, poses, keyframes, F.contacts);
const latOf = (p) => p.ch.spine_t12.latFlex + p.ch.spine_t6.latFlex, rotOf = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot;
const legGap = (W) => Math.min(...['thigh_r', 'thigh_l', 'shank_r', 'shank_l', 'quad_r', 'quad_l'].flatMap((id) => [F6.gapTo(W, id, W.handtip_r.p), F6.gapTo(W, id, W.handtip_l.p), F6.gapTo(W, id, W.wrist_r.p), F6.gapTo(W, id, W.wrist_l.p)]));
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), legGap });
const Wl = L.fk(lie, F.contacts), Wc = L.fk(centre, F.contacts), Wp = L.fk(pulseR, F.contacts);
B.kinRow(ex, 'Upper trunk', B.d(CA.upperFromFloor(Wl)), `${B.d(CA.upperFromFloor(Wc))} held through the reaches (C7 up ${r1(Wc.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
B.kinRow(ex, 'Trunk side bend', 'Facing the ceiling', `Side bend ${B.d(Math.abs(latOf(pulseR)))} with a ${B.d(Math.abs(rotOf(pulseR)))} turn toward the reaching side at the pulse`);
B.kinRow(ex, 'Thoracic flexion', B.d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex) + ' (resting curve)', B.d(centre.ch.spine_t12.flex + centre.ch.spine_t6.flex));
B.kinRow(ex, 'Hip and knee', `Hip ${B.d(lie.ch.hip_r.flex)}, knee ${B.d(CA.kneeOf(Wl, 'r'))}`, 'Unchanged (pelvis and feet still)');
B.kinRow(ex, 'Arms', 'Straight by the sides on the mat', `Straight; the near hand slides down the side toward the heel (fingertips ${Math.round(Wp.ankle_r.p[0] - Wp.handtip_r.p[0])} cm short of the ankle, ${Math.round(Wp.handtip_r.p[1])} cm off the mat), the far hand over the knee`);
B.kinRow(ex, 'Tempo', 'Rest 0.5 s', '0.6 s up, 2 pulses per side (about 0.25 s each), 0.9 s down; 6 s loop');
console.log(`Alternate oblique pulse twist side reach: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
for (const n of Object.keys(poses)) { const p = poses[n], W = L.fk(p, F.contacts); console.log(`  ${n.padEnd(7)} R=${p.ch.shoulder_r.plane}/${p.ch.shoulder_r.elev}/${p.ch.shoulder_r.axial} L=${p.ch.shoulder_l.plane}/${p.ch.shoulder_l.elev}/${p.ch.shoulder_l.axial} tipR=${W.handtip_r.p.map(r1)} tipL=${W.handtip_l.p.map(r1)}`); }
M.guard('alternate-oblique-pulse-twist-side-reach', ex, rep, [rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts', rep.legGap[0] < -0.5 && `hand inside a leg (${rep.legGap[0]})`]);
