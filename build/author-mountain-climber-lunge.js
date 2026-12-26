// Mountain Climber Lunge: from a high
// plank on the hands, the right foot steps forward and lands flat on the floor just outside the right hand (a low lunge
// position, knee outside the elbow), pause, then steps back to the plank. Hands and the left foot stay planted; the hips
// rise about 5 cm and the lower back rounds slightly so the hip stays within its range. The foot travels on FK channels (knee folding first so it clears the floor), then plants with
// the leg contact (weight 1, flat foot frame) and the stored channels are fitted to the IK solution (b4-floorpush
// matchLeg). Plank from push.js makePush. Authored on the right leg (the player mirrors).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/b8-25');
const X = require('./families/b6-14');
const B4 = require('./families/b4-floorpush');
const K = require('./families/b7-27');
const ID = 'mountain-climber-lunge';
const meta = C.spec({
  id: ID, name: 'Mountain Climber Lunge', url: '', bodyPart: 'Hips',
  aliases: ['Plank step-up to lunge', 'Lunge mountain climber', 'Plank to low lunge step'], secondary: ['Waist', 'Thighs'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip flexion from a plank, plank hold)', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['hip_flexors_r', 'core'], synergist: ['obliques*', 'quads_r', 'serratus*'], stabilizer: ['ant_deltoid*', 'pec*', 'triceps*', 'glute_med_l', 'glute_max_l', 'adductors_l'] },
  notes: { hip_flexors: 'Bring the knee all the way forward so the foot lands beside the hand.', core: 'Holds the plank while one foot travels.', obliques: 'Resist the hips twisting as the foot steps out.', quads: 'Place the foot softly.', glute_max: 'Keeps the back leg long; the stretch is in the back hip.' },
  breathing: ['Breathe out as the foot steps forward, breathe in as it steps back.', 'About 0.9 s forward, 0.6 s pause, 0.9 s back'],
  rx: ['2-3', '6-10 each side', 'Controlled', '2-4 times a week', 'Faster alternating steps, then add a reach or rotation in the lunge'],
  phases: [
    ['setup', 'Plank', 0, 0.8, 'natural', 0.4, 'High plank, hands under the shoulders, body in one line.'],
    ['step', 'Step forward', 0.8, 1.8, 'exhale', 0.9, 'Lift the right foot and step it forward to land flat just outside the right hand.'],
    ['lunge', 'Lunge', 1.8, 2.4, 'hold', 0.8, 'Hold the low lunge: front foot flat, back leg long, shoulders over the hands.'],
    ['back', 'Step back', 2.4, 3.4, 'inhale', 0.6, 'Step the foot back to the plank.'],
    ['reset', 'Plank', 3.4, 3.9, 'natural', 0.4, 'Reset the plank line.'],
  ],
  mistakes: [['Foot landing short of the hand', 'Drive the knee forward; open the hip to reach the hand.'], ['Hips piking high', 'Keep the hips low in the lunge.'], ['Shoulders drifting back', 'Shoulders stay over the hands.'], ['Stamping the foot', 'Place it softly.']],
  kin: [['Hip flexion', 'Front hip deeply flexed in the lunge, about 110-125 degrees (clinical opinion)'], ['Foot placement', 'Front foot flat just outside the hand (clinical opinion)'], ['Body line', 'Plank before and after; back leg long (Schoenfeld et al. 2014 for plank loading)', ['schoenfeld2014']], ['Support', 'Hands and the back foot planted (clinical opinion)'], ['Tempo', 'Controlled steps (clinical opinion)']],
  sources: ['schoenfeld2014'],
  safety: { cautions: ['Wrist pain: use fists or handles.', 'Groin or hip pinching: land the foot a little further back.'], modify: ['Step the foot only halfway.'], regressions: ['Plank knee drive.', 'Kneeling lunge.'], progressions: ['Alternating faster steps.', 'Lunge with a thoracic rotation.'] },
  planted: ['arm_r', 'arm_l', 'leg_l'], measure: 'hipFlexion', camera: 'threeQuarter',
});
const { makePush } = require('./families/push');
const F = makePush({ handY: 0, handZ: 25, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const plank = F.rep(46, { topElbow: 8, botChest: 11, T: { hold: 0.8, down: 1.8, pause: 0.3, up: 1.1, D: 5.0 } }).poses.top;
// Lunge pose: the right ankle lands on T (beside and a little behind the right hand, sole level). The pelvis may rise and
// the trunk round (root height and pitch, lumbar flexion) so the hip stays within its flexion range; the shoulders keep
// their straight-arm distance to the planted hands and the back leg stays reachable. Then the planted hands and back foot
// are refitted (b4-floorpush matchArm / matchLeg).
const W0 = L.fk(plank, F.contacts), HAND = W0.wrist_r.p;
const T = [r1(HAND[0] - +(process.env.DX ?? 24)), L.ANKLE_H, r1(HAND[2] + +(process.env.DZ ?? 16))];
const footShape = L.rig.shapes.find((x) => x.id === 'foot_r');
const solePitch = (W) => { const g = L.R.shapeWorld(W, footShape); return g.axes[0][1] / V.len(g.axes[0]); };
const ARM = L.reach(12), LEG = 82, AT = plank.ik;
const pen = (v, lo, hi, w = 5) => Math.max(0, lo - v) * w + Math.max(0, v - hi) * w;
let lq = clone(plank); lq.ch.hip_r = { flex: 120, abd: 18, rot: 0 }; lq.ch.knee_r = { flex: 110 }; lq.ch.ankle_r = { dorsi: 10 }; lq.ik.leg_r = Object.assign({}, lq.ik.leg_r, { weight: 0 });
const sol = L.solvePose(lq, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.spine_l5.flex', 'ch.spine_t12.flex', 'ch.hip_r.flex', 'ch.hip_r.abd', 'ch.hip_r.rot', 'ch.knee_r.flex', 'ch.ankle_r.dorsi'], [
  (W) => V.sub(W.ankle_r.p, T).map((v) => v * 3), (W) => [solePitch(W) * 20],
  (W) => ['r', 'l'].map((sd) => (V.len(V.sub(W[`shoulder_${sd}`].p, AT[`arm_${sd}`].target)) - ARM) * 3),
  (W) => [Math.max(0, V.len(V.sub(W.hip_l.p, AT.leg_l.target)) - LEG) * 4],
  (W, q) => [pen(q.ch.hip_r.flex, -20, 132), pen(q.ch.ankle_r.dorsi, -60, 30), pen(q.ch.knee_r.flex, 0, 145), pen(q.ch.hip_r.abd, -20, 40), pen(q.ch.hip_r.rot, -35, 35), pen(q.ch.spine_l5.flex, -20, 40), pen(q.ch.spine_t12.flex, -15, 25),
    q.ch.spine_l5.flex * 0.03, q.ch.spine_t12.flex * 0.03, q.ch.hip_r.rot * 0.03, (W.shoulder_r.p[0] - HAND[0]) * 0.3],
  (W) => [Math.min(0, H.bottomOf(W, 'thigh_r') - 2) * 3, Math.min(0, H.bottomOf(W, 'shank_r') - 1) * 3],
  (W) => [Math.min(0, require('./families/b6-20').shapeGap(W, ['thigh_r', 'shank_r', 'calf_r'], ['upperarm_r', 'forearm_r']).d - 1.5) * 4],
], { iters: 600, contacts: F.contacts });
function refit(q) { for (const sd of ['r', 'l']) q = B4.matchArm(q, sd, F.contacts); return B4.matchLeg(q, 'l', F.contacts); }
let lunge = refit(sol.pose);
const Wf = L.fk(lunge, F.contacts);
const target = Wf.ankle_r.p.map((v) => +v.toFixed(2)), flatQ = H.qArr(Wf.ankle_r.q);
const nH = V.norm(V.sub(target, Wf.hip_r.p)), kRel = V.sub(Wf.knee_r.p, Wf.hip_r.p), POLE = V.norm(V.sub(kRel, V.scale(nH, V.dot(kRel, nH)))).map((v) => +v.toFixed(4));
const contacts = F.contacts.map((c) => (c.id === 'leg_r' ? Object.assign(clone(c), { pole: POLE }) : c));
lunge.ik.leg_r = { target: target.slice(), weight: 1, handRot: flatQ };
const DX = r1(HAND[0] - target[0]), DZ = r1(target[2] - HAND[2]), SHY = r1(lunge.root.pos[1] - plank.root.pos[1]), DOR = lunge.ch.ankle_r.dorsi;
// in-between body: root and spine blended from the plank to the lunge
function shifted(f) {
  const q = clone(plank);
  q.root.pos = plank.root.pos.map((v, k) => r1(v + (lunge.root.pos[k] - v) * f)); q.root.rot = { pitch: r1(plank.root.rot.pitch + (lunge.root.rot.pitch - plank.root.rot.pitch) * f), yaw: 0, roll: 0 };
  for (const j of ['spine_l5', 'spine_t12']) q.ch[j] = { rot: 0, latFlex: 0, flex: r1((plank.ch[j].flex || 0) + ((lunge.ch[j].flex || 0) - (plank.ch[j].flex || 0)) * f) };
  return refit(q);
}
lunge.root.rot = Object.assign({ yaw: 0, roll: 0 }, lunge.root.rot);
const LT = lunge.ch.hip_r, LK = lunge.ch.knee_r.flex, LA = lunge.ch.ankle_r.dorsi;
const h0 = plank.ch.hip_r, k0 = plank.ch.knee_r.flex, a0 = plank.ch.ankle_r.dorsi;
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// swing: f 0 plank -> 1 just above the target (knee higher, foot lifted)
function swing(f) {
  const q = shifted(sm(f)), fk1 = Math.sin(Math.PI * Math.min(1, f) * 0.5), ff = sm(f);
  const lift = Math.sin(Math.PI * f) * +(process.env.LIFT ?? 60);   // extra knee bend mid-swing so the foot clears the floor
  q.ch.hip_r = { flex: r1(h0.flex + (LT.flex + 4 - h0.flex) * ff), abd: r1(h0.abd + (LT.abd - h0.abd) * ff + Math.sin(Math.PI * f) * +(process.env.SABD ?? 12)), rot: r1(h0.rot + (LT.rot - h0.rot) * ff) };
  q.ch.knee_r = { flex: r1(Math.min(148, k0 + (LK - k0) * fk1 + lift)) }; q.ch.ankle_r = { dorsi: r1(a0 + (LA - a0) * ff) };
  q.ik.leg_r = { target: target.slice(), weight: 0, handRot: flatQ };
  return q;
}
// the right leg runs on FK channels everywhere except the planted lunge (weight 1); every pose carries the same target and foot frame
const plankF = clone(plank); plankF.root.rot = { pitch: plank.root.rot.pitch, yaw: 0, roll: 0 }; plankF.ik.leg_r = { target: target.slice(), weight: 0, handRot: flatQ };
const poses = { plank: plankF, s1: swing(0.2), s2: swing(0.45), s3: swing(0.7), s4: swing(+(process.env.S4 ?? 0.85)), lunge, lungeHold: clone(lunge) };
const keyframes = K.kf(meta, [['plank', 'setup', 0], ['plank', 'setup', 1], ['s1', 'step', 0.2], ['s2', 'step', 0.45], ['s3', 'step', 0.7], ['s4', 'step', 0.88], ['lunge', 'step', 1], ['lungeHold', 'lunge', 0.5], ['lunge', 'lunge', 1],
  ['s4', 'back', 0.12], ['s3', 'back', 0.3], ['s2', 'back', 0.55], ['s1', 'back', 0.8], ['plank', 'back', 1], ['plank', 'end']]);
// last part of the step (and first of the return) on the leg IK: the ankle hovers above its landing point
{ const hv = shifted(sm(0.9)); hv.ch.hip_r = clone(LT); hv.ch.knee_r = { flex: LK }; hv.ch.ankle_r = { dorsi: LA }; hv.ik.leg_r = { target: V.add(target, [+(process.env.HOX ?? -15), +(process.env.HOV ?? 8), 0]).map((v) => +v.toFixed(2)), weight: 1, handRot: flatQ };
  poses.s4 = B4.matchLeg(hv, 'r', contacts); }
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes); ex.props = [K.MAT(10, 200)];
const B620 = require('./families/b6-20');
let legMin = 1e9, legArm = 1e9, legTrunk = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W, pz) => {
  if (pz.ik.leg_r.weight < 0.5) legMin = Math.min(legMin, ...['foot_r', 'shank_r', 'calf_r'].map((s) => H.bottomOf(W, s)));
  legArm = Math.min(legArm, B620.shapeGap(W, ['thigh_r', 'shank_r', 'calf_r', 'foot_r'], ['forearm_r', 'upperarm_r', 'hand_r']).d);
  legTrunk = Math.min(legTrunk, B620.shapeGap(W, ['shank_r', 'calf_r', 'foot_r'], ['ribcage', 'chest', 'abdomen', 'thigh_l']).d);
} });
const Wl = L.fk(lunge, contacts);
const footErr = V.len(V.sub(Wl.ankle_r.p, target));
const set = H.setKin(ex), dg = (v) => `≈${Math.round(v)}°`;
set('Hip flexion', 'setup', `${dg(h0.flex)} (plank)`); set('Hip flexion', 'peak', `${dg(LT.flex)} in the lunge, knee ${dg(LK)}`);
set('Foot placement', 'setup', 'On the toes behind'); set('Foot placement', 'peak', `Flat, ${DX} cm behind and ${DZ} cm outside the right wrist`);
set('Body line', 'setup', `${dg(require('./families/b6-18').bodyLine(W0))} off straight`); set('Body line', 'peak', 'Hips shift a little and the trunk rounds slightly; back leg long');
set('Support', 'setup', 'Both hands and feet'); set('Support', 'peak', 'Hands, the back foot and the front foot in the lunge');
set('Tempo', 'setup', '0.8 s plank'); set('Tempo', 'peak', '1 s forward, 0.6 s hold, 1 s back');
const m = X.fitMeasure(ex, 'hipFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  SHY ${SHY} DOR ${DOR} DX ${DX} DZ ${DZ} pole ${POLE}\n  ${JSON.stringify(rep)} lunge ${JSON.stringify(LT)} knee ${LK} ankle ${LA} footErr ${r1(footErr)} legMin ${r1(legMin)} legArm ${r1(legArm)} legTrunk ${r1(legTrunk)} m ${r1(m)}`);
X.finishChecks(ex, ID, rep);
const fails = [];
if (footErr > 0.8) fails.push(`front foot off its target ${r1(footErr)}`);
if (legMin < 0) fails.push(`swinging leg into the floor ${r1(legMin)}`);
if (legArm < -0.5) fails.push(`leg through the arm ${r1(legArm)}`);
if (legTrunk < -0.5) fails.push(`leg into the body ${r1(legTrunk)}`);
if (fails.length) { console.error(`FAIL ${ID}: ${fails.join('; ')}`); process.exitCode = 1; }
module.exports = { ex };
