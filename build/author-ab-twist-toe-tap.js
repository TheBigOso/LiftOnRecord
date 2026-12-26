// Ab Twist Toe Tap. Bilateral,
// alternating: supine on a mat, both legs straight up over the hips (knees soft, feet together), arms long on the mat by
// the sides. Curl up and turn the right shoulder toward the left leg while the straight right arm reaches up across to
// tap toward the left foot (the fingertips reach the lower shin; the toes are out of reach with straight legs); lower;
// then the left hand toward the right foot. The resting arm stays on the mat; pelvis and legs stay still.
const L = require('./lib');
const { V, r1 } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const B = require('./families/b7-36');
const F6 = require('./families/b6-17');
const meta = require('./meta/ab-twist-toe-tap.json');

const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const lie = CA.setLegs(lie0, { deg: 82, knee: 8, dorsi: -12, abd: -2 }), NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// right hand aims at the left lower shin, just above the ankle (outside face toward the body midline)
const target = (W) => V.add(W.ankle_l.p, V.add(V.scale(V.norm(V.sub(W.knee_l.p, W.ankle_l.p)), +(process.env.UP || 12)), [-8, 0, 3]));
const restRef = (() => { const c = require('../src/exercises/crunch-arms-straight.json').poses.lie.ch; return { shoulder: c.shoulder_r, elbow: c.elbow_r, wrist: c.wrist_r, sc: c.sc_r }; })();
let lieArm = null;
function key(k, ref) {
  let p = B.twist(lie, lie, k);
  if (k.neck == null) CA.neck(p, NECK0);
  const rest = B.reachArm(p, 'r', { reach: 0, target }, restRef);
  p = CA.mirrorArm(rest);
  if (!lieArm) lieArm = { shoulder: p.ch.shoulder_r, elbow: p.ch.elbow_r, wrist: p.ch.wrist_r, sc: p.ch.sc_r };
  if (k.reach > 0) p = B.reachArm(p, 'r', { reach: k.reach, target, protract: 10 }, ref);
  { // supporting left arm: long, pointing at a spot on the mat beside the left hip (hovers just off the mat as the trunk curls)
    const spot = (W) => [W.hip_l.p[0] + 18, 3, W.hip_l.p[2] - 16];
    p = B.reachArm(p, 'l', { reach: 1, target: spot, protract: 0, extra: [L.obj.reg('ch.shoulder_l.plane', +(process.env.SP || 20), 0.4), L.obj.reg('ch.shoulder_l.axial', -40, 0.3)] }, lieArm);
  }
  return p;
}
const lieP = key({ l5: 0, t12: 0, t6: 0, rot: 0, neck: null, reach: 0 });
const top = key({ l5: 2, t12: 22, t6: 18, rot: 26, lat: 3, neck: 26, reach: 1 });
const hold = key({ l5: 2.5, t12: 23, t6: 18.5, rot: 27, lat: 3, neck: 26, reach: 1 }, B.armRef(top, 'r'));
const up = key({ l5: 1, t12: 10, t6: 11, rot: 12, neck: 20, reach: 0.6 }, B.armRef(top, 'r'));
const lift = key({ l5: 0.3, t12: 3, t6: 4, rot: 3, neck: 10, reach: 0.25 }, B.armRef(up, 'r'));
const back = key({ l5: 1.5, t12: 15, t6: 14, rot: 18, lat: 2, neck: 22, reach: +(process.env.BR || 0.5) }, B.armRef(hold, 'r'));
const down = key({ l5: 0.5, t12: 5, t6: 6, rot: 6, neck: 16, reach: 0.4 }, B.armRef(up, 'r'));
const poses = { lie: lieP, liftR: lift, upR: up, tapR: top, holdR: hold, backR: back, downR: down };
for (const n of ['liftR', 'upR', 'tapR', 'holdR', 'backR', 'downR']) poses[n.replace('R', 'L')] = CB.mirror(poses[n]);
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.5, pose: 'lie' }, { t: 0.7, pose: 'liftR' }, { t: 1.0, pose: 'upR' }, { t: 1.5, pose: 'tapR' }, { t: 1.8, pose: 'holdR' }, { t: 2.2, pose: 'backR' }, { t: 2.6, pose: 'downR' }, { t: 3.0, pose: 'lie' }, { t: 3.4, pose: 'lie' },
  { t: 3.6, pose: 'liftL' }, { t: 3.9, pose: 'upL' }, { t: 4.4, pose: 'tapL' }, { t: 4.7, pose: 'holdL' }, { t: 5.1, pose: 'backL' }, { t: 5.5, pose: 'downL' }, { t: 5.9, pose: 'lie' }, { t: 6.4, pose: 'lie' }];
const ex = CA.buildModule(meta, poses, keyframes, []);
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(lie.ch.hip_r.flex - 4), max: Math.ceil(lie.ch.hip_r.flex + 4) };

const rotOf = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot;
const shR = (W) => W.shoulder_r.p[1] - W.shoulder_l.p[1];
const legGap = (W) => Math.min(...['shank_l', 'calf_l', 'thigh_l', 'shank_r', 'calf_r'].map((id) => F6.gapTo(W, id, W.handtip_r.p)), ...['shank_r', 'calf_r', 'thigh_r', 'shank_l', 'calf_l'].map((id) => F6.gapTo(W, id, W.handtip_l.p)));
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), shoulderTilt: shR, legGap });
const Wl = L.fk(lie), Wt = L.fk(hold), pk = hold;
const tipToShin = F6.gapTo(Wt, 'shank_l', Wt.handtip_r.p);
B.kinRow(ex, 'Upper trunk', B.d(CA.upperFromFloor(Wl)), `${B.d(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
B.kinRow(ex, 'Trunk rotation', 'Facing the ceiling', `${B.d(Math.abs(rotOf(pk)))} toward the opposite leg; working shoulder ${r1(shR(Wt))} cm higher than the other`);
B.kinRow(ex, 'Thoracic flexion', B.d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex) + ' (resting curve)', B.d(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex));
B.kinRow(ex, 'Hip and knee', `Legs up: hip ${B.d(lie.ch.hip_r.flex)}, legs ${B.d(CA.legFromFloor(Wl, 'r'))} from the floor, knee ${B.d(CA.kneeOf(Wl, 'r'))}`, 'Unchanged (pelvis and legs still)');
B.kinRow(ex, 'Arms', 'Long on the mat by the sides', `Reaching arm straight (elbow ${B.d(pk.ch.elbow_r.flex)}), fingertips ${r1(Math.max(0, tipToShin))} cm from the opposite lower shin; the other arm rests on the mat`);
B.kinRow(ex, 'Tempo', 'Rest 0.5 s', '1 s up and reach, 0.3 s tap, 1.2 s down, 0.4 s rest per side; 6.4 s loop');
console.log(`Ab twist toe tap: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} tipToShin ${tipToShin.toFixed(1)}`);
for (const n of ['lie', 'liftR', 'upR', 'tapR', 'holdR', 'downR']) { const p = poses[n], W = L.fk(p); console.log(`  ${n.padEnd(7)} upper=${CA.upperFromFloor(W).toFixed(1)} R=${p.ch.shoulder_r.plane}/${p.ch.shoulder_r.elev}/${p.ch.shoulder_r.axial} e${p.ch.elbow_r.flex} L=${p.ch.shoulder_l.plane}/${p.ch.shoulder_l.elev}/${p.ch.shoulder_l.axial} tipR=${W.handtip_r.p.map(r1)} min=${L.shapeMinY(W).id}:${L.shapeMinY(W).y.toFixed(2)}`); }
M.guard('ab-twist-toe-tap', ex, rep, [shR(Wt) < 4 && 'working shoulder barely turns up', rep.legGap[0] < -0.5 && `hand inside a leg (${rep.legGap[0]})`]);
