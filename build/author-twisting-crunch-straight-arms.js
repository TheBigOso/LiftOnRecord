// Twisting Crunch (Straight Arms).
// Bilateral, alternating: supine on a mat, knees bent about 90 degrees with the feet flat (planted), arms straight by the
// sides on the mat. Curl up and turn the upper trunk so the right shoulder travels toward the left knee while both straight
// arms reach past the outside of the left knee; squeeze, lower with the arms returning to the mat; repeat to the other
// side. Pelvis and feet stay still. Built on the twisting crunch (spine split) and crunch (arms straight) arm reach.
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const B = require('./families/b7-36');
const meta = require('./meta/twisting-crunch-straight-arms.json');

const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const F = CA.plantFeet(lie0, 90);
const lie = F.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// both hands point at a spot just outside the LEFT knee (twist to the right shoulder up)
const target = (W) => V.add(W.knee_l.p, [0, +(process.env.TY || 6), -(+(process.env.TZZ || 13))]);
function key(k, refs) {
  let p = B.twist(lie, lie, k);
  if (k.neck == null) CA.neck(p, NECK0);
  if (k.reach === 0) return CA.mirrorArm(B.reachArm(p, 'r', { reach: 0, target, contacts: F.contacts }, refs && refs.r));
  const own = (W, s) => V.add(W[`knee_${s}`].p, [0, 20, s === 'r' ? 12 : -12]);
  for (const s of ['r', 'l']) p = B.reachArm(p, s, { reach: k.reach, target: k.own ? own : target, contacts: F.contacts }, refs && refs[s]);
  return p;
}
const refsOf = (p) => ({ r: B.armRef(p, 'r'), l: B.armRef(p, 'l') });
const top = key({ l5: 2, t12: 21, t6: 17, rot: 28, lat: 4, neck: 26, reach: 1 });
const hold = key({ l5: 2.5, t12: 22, t6: 17.5, rot: 30, lat: 4.5, neck: 26, reach: 1 }, refsOf(top));
const up = key({ l5: 1, t12: 9, t6: 11, rot: 12, neck: 20, reach: 0.8, own: true }, refsOf(top));
const down = key({ l5: 0.5, t12: 5, t6: 6, rot: 8, neck: 16, reach: 0.75, own: true }, refsOf(up));
const lift = key({ l5: 0.3, t12: 3, t6: 4, rot: 4, neck: 10, reach: 0.3, own: true }, refsOf(down));
const lieP = key({ l5: 0, t12: 0, t6: 0, rot: 0, neck: null, reach: 0 }, process.env.LREF === 'c' ? { r: (() => { const c = require('../src/exercises/crunch-arms-straight.json').poses.lie.ch; return { shoulder: c.shoulder_r, elbow: c.elbow_r, wrist: c.wrist_r, sc: c.sc_r }; })() } : refsOf(down));
const poses = { lie: lieP, liftR: lift, upR: up, twistR: top, holdR: hold, downR: down };
for (const n of ['liftR', 'upR', 'twistR', 'holdR', 'downR']) poses[n.replace('R', 'L')] = CB.mirror(poses[n]);
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.6, pose: 'lie' }, { t: 0.8, pose: 'liftR' }, { t: 1.05, pose: 'upR' }, { t: 1.6, pose: 'twistR' }, { t: 2.0, pose: 'holdR' }, { t: 2.9, pose: 'downR' }, { t: 3.4, pose: 'lie' }, { t: 3.9, pose: 'lie' },
  { t: 4.1, pose: 'liftL' }, { t: 4.35, pose: 'upL' }, { t: 4.9, pose: 'twistL' }, { t: 5.3, pose: 'holdL' }, { t: 6.2, pose: 'downL' }, { t: 6.7, pose: 'lie' }, { t: 7.2, pose: 'lie' }];
const ex = CA.buildModule(meta, poses, keyframes, F.contacts);

const rotOf = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot;
const shR = (W) => W.shoulder_r.p[1] - W.shoulder_l.p[1];
const thighGap = (W) => Math.min(...['r', 'l'].flatMap((s) => [F6gap(W, `thigh_${s}`, W.handtip_r.p), F6gap(W, `thigh_${s}`, W.handtip_l.p), F6gap(W, `thigh_${s}`, W.wrist_r.p)]));
function F6gap(W, id, pt) { return require('./families/b6-17').gapTo(W, id, pt); }
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), shoulderTilt: shR, thighGap });
const Wl = L.fk(lie, F.contacts), Wt = L.fk(hold, F.contacts), pk = hold;
B.kinRow(ex, 'Upper trunk', B.d(CA.upperFromFloor(Wl)), `${B.d(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
B.kinRow(ex, 'Trunk rotation', 'Facing the ceiling', `${B.d(Math.abs(rotOf(pk)))} toward the opposite knee; working shoulder ${r1(shR(Wt))} cm higher than the other`);
B.kinRow(ex, 'Thoracic flexion', B.d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex) + ' (resting curve)', `${B.d(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex)}`);
B.kinRow(ex, 'Hip and knee', `Hip ${B.d(lie.ch.hip_r.flex)}, knee ${B.d(CA.kneeOf(Wl, 'r'))}`, 'Unchanged (pelvis and feet still)');
B.kinRow(ex, 'Arms', 'Straight by the sides on the mat', `Both arms straight (elbows ${B.d(pk.ch.elbow_r.flex)}/${B.d(pk.ch.elbow_l.flex)}), hands reaching past the outside of the opposite knee`);
B.kinRow(ex, 'Tempo', 'Rest 0.6 s', '1.0 s up and turn, 0.4 s squeeze, 1.4 s down, 0.5 s rest per side; 7.2 s loop');
console.log(`knee_l=${Wt.knee_l.p.map(r1)} Twisting crunch straight arms: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
for (const n of ['lie', 'upR', 'twistR', 'holdR', 'downR']) { const p = poses[n], W = L.fk(p, F.contacts); console.log(`  ${n.padEnd(7)} upper=${CA.upperFromFloor(W).toFixed(1)} shTilt=${shR(W).toFixed(1)} R=${p.ch.shoulder_r.plane}/${p.ch.shoulder_r.elev}/${p.ch.shoulder_r.axial} e${p.ch.elbow_r.flex} L=${p.ch.shoulder_l.plane}/${p.ch.shoulder_l.elev}/${p.ch.shoulder_l.axial} e${p.ch.elbow_l.flex} tipR=${W.handtip_r.p.map(r1)} tipL=${W.handtip_l.p.map(r1)}`); }
M.guard('twisting-crunch-straight-arms', ex, rep, [shR(Wt) < 4 && 'working shoulder barely turns up', rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts', rep.thighGap[0] < 0 && `hand inside a thigh (${rep.thighGap[0]})`]);
