// Kettlebell Double Windmill:
// a windmill with two kettlebells, authored on the right. Feet wider than the
// hips, both turned about 40 degrees to the left (planted); one kettlebell pressed overhead in the right hand (grip 'rack',
// bell on the back of the forearm, arm locked vertical), the other hanging in the left hand (handle grip) in front of the
// left thigh. Push the right hip out and back, hinge and side-bend to the left so the low bell travels straight down
// between the feet, just inside the left leg, toward the floor while the right arm stays vertical and the eyes follow the
// top bell; the chest turns open toward it. Stand back up the same way. Copied from author-dumbbell-windmill.js (core-a
// solves: pelvis from the planted legs, the right wrist straight above the right shoulder) with the left hand path moved
// in front of and inside the left leg so the hanging bell clears it (build/families/b8-11.js).
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const B3 = require('./families/b3-legs');
const BB = require('./families/b8-11');
const meta = BB.meta('dumbbell-windmill', {
  id: 'kettlebell-double-windmill', name: 'Kettlebell Double Windmill',
  aliases: ['Double kettlebell windmill', 'Kettlebell high-low windmill', 'Two-kettlebell windmill'],
  exercise: { equipment: ['Kettlebells (2)'], difficulty: 'Advanced' }, swap: BB.DB2KB,
  cues: ['Feet wider than the hips, both turned about 45 degrees to the left. Right bell pressed overhead and locked, left bell hanging in front of the left thigh; eyes on the top bell.',
    'Push the right hip out and back, then hinge and side-bend to the left; let the low bell travel straight down just inside the left leg.',
    'Pause with the low bell near the floor: right arm vertical, chest open toward the top bell, right knee straight, left knee soft.',
    'Drive the hips forward and stand back up the same path, eyes still on the top bell.',
    'Stand tall with the arm locked; finish the set, then switch sides.'],
  mistakes: [['The overhead arm drifting forward or bending', 'Keep the top bell stacked over the shoulder, elbow locked.'], ['Rounding forward instead of hinging at the hips', 'Push the hip out and back first, then bend.'], ['Low bell swinging or pulling you down', 'Let it hang straight down; lower only as far as the hinge allows.'], ['Looking down at the floor', 'Eyes stay on the top bell.']],
  safety: { regressions: ['Kettlebell low windmill (one bell, low hand).', 'Kettlebell overhead windmill (one bell).'], progressions: ['Heavier top bell.', 'Bottoms-up top bell.'] },
  muscles: { target: ['obliques_r', 'spinal_extensors_r', 'glute_max_r', 'glute_max_l'], synergist: ['obliques_l', 'glute_med_r', 'glute_med_l', 'hamstrings_r', 'hamstrings_l', 'core'], stabilizer: ['lat_deltoid_r', 'ant_deltoid_r', 'serratus_r', 'infraspinatus_r', 'triceps_r', 'upper_traps_r', 'forearm_flexors_r', 'forearm_flexors_l', 'lats_l'] },
});

const DX = +(process.env.DX ?? 6), DZ = +(process.env.DZ ?? 6); // left arm hangs straight down, a little forward and toward the midline (bell clears the left leg)
const YAW = 40, HALF = +(process.env.HALF || 22);
const KNEE_R = +(process.env.KNEE_R || 9); // right knee nearly straight (soft enough that the leg never overreaches between keys)
const contacts = ['r', 'l'].map((s) => Object.assign(L.legContact(s), { pole: [Math.cos(YAW * R.DEG), 0.05, -Math.sin(YAW * R.DEG) + (s === 'r' ? 0.1 : -0.1)], handRot: CA.qArr(L.footRot(YAW)) }));
const FEET = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
const legD = (knee) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(knee * R.DEG));
const st = L.POSES.standing({ stance: HALF, toeOut: 0 }).pose;
delete st.ik;

// k: { u (0 top .. 1 bottom), yaw, pitch (pelvis; - = hinge forward), lat (spine, - = toward the left), rot (spine, + = chest
// turns right/open), kneeL, hand (left wrist target [x, y, z]) }
function key(k) {
  let p = clone(st);
  p.root.rot = { yaw: k.yaw, pitch: k.pitch, roll: 0 };
  const sp = { spine_l5: 0.2, spine_t12: 0.4, spine_t6: 0.4 };
  for (const j in sp) p.ch[j] = { rot: r1(k.rot * sp[j]), latFlex: r1(k.lat * sp[j]), flex: r1((k.flex || 0) * sp[j]) };
  // pelvis position from the two planted legs (right knee nearly straight, left knee kneeL); roll free, x pulled back
  p = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.roll'], [
    (W) => [(V.len(V.sub(W.hip_r.p, FEET.r)) - legD(KNEE_R)) * 3, (V.len(V.sub(W.hip_l.p, FEET.l)) - legD(k.kneeL)) * 3],
    L.obj.reg('root.pos.0', k.x ?? 0, 0.3), L.obj.reg('root.pos.2', k.z ?? 0, 0.3), L.obj.reg('root.rot.roll', 0, 0.05)], { iters: 400 }).pose;
  p.ik = { leg_r: { target: FEET.r.slice(), weight: 1 }, leg_l: { target: FEET.l.slice(), weight: 1 } };
  for (const s of ['r', 'l']) { p = CA.fitLeg(p, s, FEET[s], contacts); for (const [j, c] of [[`ankle_${s}`, 'dorsi'], [`hip_${s}`, 'rot'], [`hip_${s}`, 'abd']]) p.ch[j][c] = r1(L.wrap(p.ch[j][c])); }
  // right arm locked straight up (world vertical) above the shoulder, palm facing forward-ish
  p.ch.sc_r = { protract: 4, elevate: 12 };
  const S = L.fk(p).shoulder_r.p;
  p = L.armToTarget(p, V.add(S, [0, L.reach(4), 0]), { flex: 4, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, guess: k.armGuess || [90, 170, 0] });
  // left arm: solved as the right arm of the mirrored pose, then mirrored back
  const m = CB.mirror(p); m.ch.sc_r = { protract: 6, elevate: 0 };
  // left arm: hangs straight down under the shoulder with the low bell, offset DX forward and DZ toward the midline in the
  // pelvis's (yawed) frame; solved on the left arm channels with the joint limits as penalties
  { const W0 = L.fk(p), SL = W0.shoulder_l.p, hz = (v) => V.norm([v[0], 0, v[2]]);
    const fw = hz(Q.rot(W0.pelvis.q, [1, 0, 0])), sd = hz(Q.rot(W0.pelvis.q, [0, 0, 1]));
    const tg = V.add(SL, V.add([0, -L.reach(6) * 0.985, 0], V.add(V.scale(fw, k.dx ?? DX), V.scale(sd, k.dz ?? DZ))));
    p.ch.sc_l = { protract: 6, elevate: 0 }; p.ch.elbow_l = { flex: 6 }; p.ch.wrist_l = { pron: 0, flex: 0, dev: 0 };
    const paths = ['ch.shoulder_l.plane', 'ch.shoulder_l.elev', 'ch.shoulder_l.axial'];
    const lim = (W, q) => { const e = L.getPath(q, 'ch.shoulder_l.elev'), pl = L.getPath(q, 'ch.shoulder_l.plane'); return [Math.max(0, 3 - e) * 5, Math.max(0, -55 - pl) * 5, Math.max(0, pl - 135) * 5]; };
    let best = null;
    for (const g of [k.lGuess || [40, 20, 0], [60, 15, 0], [20, 25, 0], [90, 20, 0]]) {
      const q0 = clone(p); paths.forEach((pp, i) => L.setPathV(q0, pp, g[i]));
      const r = L.solvePose(q0, paths, [L.obj.at('wrist_l', tg, 3), lim, L.obj.reg('ch.shoulder_l.axial', 0, 0.02)], { iters: 400 });
      if (!best || r.cost < best.cost) best = r;
    }
    for (const pp of paths) L.setPathV(best.pose, pp, r1(L.getPath(best.pose, pp)));
    for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) p.ch[`${j}_l`] = clone(best.pose.ch[`${j}_l`]);
  }
  // eyes on the dumbbell (capped neck rotation and extension)
  p = L.gaze(p, 'wrist_r', 10, [k.headRot ?? 0, k.headFlex ?? 0], { rot: 60, ext: 30 });
  return p;
}
const KEYS = {
  top: { yaw: 25, pitch: 0, lat: 0, rot: -15, kneeL: 6, x: 0, z: 0, hand: [4, 72, -24], headRot: 0, headFlex: 0 },
  d1: { yaw: 30, pitch: -20, lat: -9, rot: 3, kneeL: 10, x: -3, z: 1.5, hand: [9, 62, -22], headRot: 15, headFlex: -10 },
  d2: { yaw: 34, pitch: -40, lat: -17, rot: 16, kneeL: 15, x: -7, z: 3, hand: [12, 50, -20], headRot: 30, headFlex: -20 },
  bottom: { yaw: 38, pitch: -66, lat: -26, rot: 28, kneeL: 22, x: -10, z: 4, hand: [14, 36, -19], headRot: 40, headFlex: -25 },
  bottomHold: { yaw: 38.5, pitch: -67.5, lat: -26.5, rot: 29, kneeL: 22.5, x: -10.2, z: 4.1, hand: [14, 34.5, -19], headRot: 40, headFlex: -25 },
};
// low bell: outside the left thigh at the top, inside the left leg at the bottom
const LOW = JSON.parse(process.env.LOW || '{"top":[4,-8],"d1":[6,-4],"d2":[9,1],"bottom":[14,5],"bottomHold":[14,5]}');
for (const n in LOW) Object.assign(KEYS[n], { dx: LOW[n][0], dz: LOW[n][1] });
const poses = {};
let prevArm = null, prevL = null;
for (const n of ['top', 'd1', 'd2', 'bottom', 'bottomHold']) {
  const p = key(Object.assign({ armGuess: prevArm, lGuess: prevL }, KEYS[n]));
  prevArm = [p.ch.shoulder_r.plane, p.ch.shoulder_r.elev, p.ch.shoulder_r.axial];
  prevL = [p.ch.shoulder_l.plane, p.ch.shoulder_l.elev, p.ch.shoulder_l.axial];
  poses[n] = p;
}
poses.u2 = poses.d2; poses.u1 = poses.d1; // the rise retraces the descent
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.6, pose: 'd1' }, { t: 2.4, pose: 'd2' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'bottomHold' },
  { t: 4.6, pose: 'd2' }, { t: 5.4, pose: 'd1' }, { t: 6.2, pose: 'top' }, { t: 7.0, pose: 'top' }];
delete poses.u2; delete poses.u1;
const props = [BB.kbR('r'), BB.D.kb('l')];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props, contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };

{ const pk = Math.max(poses.bottomHold.ch.hip_r.flex, poses.bottomHold.ch.hip_l.flex); ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 4) }; }
const armVert = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, 1, 0]);
const trunkFlex = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const segGap = (P, a, b) => { const ab = V.sub(b, a), t = Math.max(0, Math.min(1, V.dot(V.sub(P, a), ab) / V.dot(ab, ab))); return V.len(V.sub(P, V.add(a, V.scale(ab, t)))); };
const legGap = (W) => Math.min(segGap(W.wrist_l.p, W.hip_l.p, W.knee_l.p), segGap(W.wrist_l.p, W.knee_l.p, W.ankle_l.p)); // left hand to the left leg's bone line (cm)
const rep = CA.scan(ex, { armVert, trunk: trunkFlex, hipFlexR: (W, p) => p.ch.hip_r.flex, hipFlexL: (W, p) => p.ch.hip_l.flex, handY: (W) => W.wrist_l.p[1], legGap });

const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottomHold, contacts), kin = ex.exercise.kinematics, d = (v) => `≈${Math.round(v)}°`, pb = poses.bottomHold;
kin[0].setup = `Upright (${d(trunkFlex(Wt))} from vertical)`; kin[0].peak = `${d(trunkFlex(Wb))} from vertical (pelvis to C7): hips hinge ${d(-pb.root.rot.pitch)}, spine side-bends ${d(-(pb.ch.spine_l5.latFlex + pb.ch.spine_t12.latFlex + pb.ch.spine_t6.latFlex))} to the left and turns ${d(pb.ch.spine_l5.rot + pb.ch.spine_t12.rot + pb.ch.spine_t6.rot)} open toward the dumbbell`;
kin[1].setup = `Vertical (${d(armVert(Wt))} off vertical)`; kin[1].peak = `Stays vertical (${d(rep.armVert[1])} max off vertical over the rep)`;
kin[2].setup = `Hips ${d(poses.top.ch.hip_r.flex)} R / ${d(poses.top.ch.hip_l.flex)} L; knees ${d(CA.kneeOf(Wt, 'r'))} R / ${d(CA.kneeOf(Wt, 'l'))} L`; kin[2].peak = `Hips ${d(pb.ch.hip_r.flex)} R / ${d(pb.ch.hip_l.flex)} L; knees ${d(CA.kneeOf(Wb, 'r'))} R (locked) / ${d(CA.kneeOf(Wb, 'l'))} L (soft)`;
kin[3].setup = `Low bell in front of the left thigh, hand ${Math.round(Wt.wrist_l.p[1])} cm up`; kin[3].peak = `Low bell hand ${Math.round(Wb.wrist_l.p[1])} cm above the floor, just inside the left shin (wrist ${r1(legGap(Wb))} cm from the leg's bone line)`;
kin[4].setup = `Feet ${2 * HALF} cm apart, both turned ${YAW}° to the left`; kin[4].peak = 'Unchanged (planted)';
kin[5].setup = 'Stand 0.8 s'; kin[5].peak = '2.4 s down, 0.6 s pause, 2.4 s up, 0.8 s at the top';
kin[3].measure = 'Low bell';
const bad = [rep.armVert[1] > 12 && `right arm leaves vertical by ${rep.armVert[1]} degrees`, rep.legGap[1] > 40 && 'left hand far from the leg'].filter(Boolean);
const r2 = BB.D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }, { side: 'l' }], extra: bad });
console.log(`  windmill ${JSON.stringify({ armVert: rep.armVert, legGap: rep.legGap })}`);
for (const k of ex.exercise.kinematics) for (const f of ['setup', 'peak']) if (typeof k[f] === 'string') k[f] = BB.DB2KB.reduce((a, [re, to]) => a.replace(re, to), k[f]).replace('toward the kettlebell', 'toward the top bell');
BB.D.finish(ex, r2, 'Kettlebell Double Windmill');
