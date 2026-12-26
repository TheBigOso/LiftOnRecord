// Front Plank with Arm and Leg Lift, push-up position:
// a high plank on the hands (arms straight, hands under the shoulders, feet hip width or a little wider).
// The right arm reaches straight forward to about shoulder level while the straight left leg lifts a little past the body
// line; hold, return; then the left arm and the right leg. The pelvis and trunk stay still and square (root fixed), so the
// supporting hand and foot stay planted. Both sides in one loop. High-plank frame from prone.plank with foot contacts added;
// lifting limbs go FK (contact weight 0), with the lift-off channels fitted to the IK solution (as the forearm version).
const L = require('./lib');
const { V, Q, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const ID = 'front-plank-with-arm-and-leg-lift-push-up-position';

const meta = B.meta({
  id: ID, name: 'Front Plank with Arm and Leg Lift (push-up position)', aliases: ['High plank bird dog', 'Push-up position plank with opposite arm and leg raise', 'High plank two-point hold'],
  bodyPart: 'Hips (glutes)', secondary: ['Waist (abdominals, obliques)', 'Shoulders and upper back'], equipment: ['Body weight', 'Mat'],
  difficulty: 'Advanced', mechanics: 'Isometric trunk (anti-extension, anti-rotation) with shoulder flexion and hip extension', plane: 'Multiplanar', laterality: 'Alternating (both sides in one loop)',
  muscles: { target: ['core', 'obliques*', 'glute_max*'], synergist: ['ant_deltoid*', 'serratus*', 'spinal_extensors*', 'hamstrings*', 'triceps*'], stabilizer: ['glute_med*', 'lats*', 'quads*', 'lat_deltoid*', 'pec*'] },
  notes: { core: 'The two-point base asks the abdominals to resist both sagging and rotation (clinical opinion).', 'obliques*': 'Obliques resist the rotation created by lifting opposite limbs (clinical opinion; Ekstrom 2007 measured high oblique activity in the quadruped arm and leg lift).', 'glute_max*': 'Gluteus maximus extends the lifted leg; hip extension from a plank gave high gluteal activity in Boren 2011.', 'triceps*': 'The supporting arm stays locked on the hand (clinical opinion).' },
  breathing: ['Breathe out as the arm and leg lift, breathe in as they return; keep the brace on.', 'About 1 s out, 1 s hold, 1 s back per side'],
  rx: ['2-3', '5-8 per side', '1 s out, 1 s hold, 1 s back', '2-3 times a week', 'Longer holds, then slower reps; regress to the bird dog on all fours'],
  phases: [
    ['setup', 'High plank', 0, 0.8, 'natural', 0.5, 'High plank: hands under the shoulders, arms straight, feet hip width or a little wider for balance.'],
    ['liftA', 'Right arm and left leg lift', 0.8, 1.8, 'exhale', 1, 'Shift the weight a touch onto the left hand, then reach the right arm forward and lift the left leg; hips stay level.'],
    ['holdA', 'Hold', 1.8, 2.8, 'natural', 1, 'Hold briefly: long line from the fingertips to the lifted heel, no twisting.'],
    ['lowerA', 'Return', 2.8, 3.8, 'inhale', 0.6, 'Return the hand and the toes to the mat under control.'],
    ['liftB', 'Left arm and right leg: lift, hold, return', 3.8, 7.6, 'natural', 1, 'Other side: left arm forward, right leg up, hold, return.'],
    ['reset', 'Plank', 7.6, 8.4, 'natural', 0.5, 'Hold the plank, then repeat.'],
  ],
  mistakes: [['Hips twisting toward the lifted leg', 'Keep both hip bones facing the mat; lift less if needed.'], ['Low back arching as the leg lifts', 'Lift from the glute, only as high as the pelvis stays level.'], ['Supporting shoulder sinking', 'Push the floor away with the supporting hand.'], ['Feet too close together', 'Widen the feet a little for a stable base.']],
  kin: [['Arm elevation', 'Reaching arm forward, about level with the shoulder (clinical opinion)', []], ['Hip extension', 'A small lift past the body line keeps the pelvis level (clinical opinion); hip extension in a plank raised gluteal activity (Boren 2011)', ['boren2011']], ['Body line', 'Held straight on the two support points (clinical opinion)', []], ['Pelvis', 'Level and square; contralateral lifts load the obliques as anti-rotators (Ekstrom 2007 for the quadruped arm and leg lift)', ['ekstrom2007']], ['Tempo', 'About 1 s out, 1 s hold, 1 s back (clinical opinion)', []]],
  sources: ['ekstrom2007', 'boren2011'],
  safety: { cautions: ['Wrist pain: make fists or use push-up handles, or do the forearm version.', 'Low back pain that increases: shorten the hold or drop to the bird dog.'], modify: ['Feet wider for more balance.'], regressions: ['High plank with leg lift only.', 'Bird dog on all fours.'], progressions: ['Longer holds.', 'Slow 3 s reach.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } }, planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 62] }],
});

// High plank with feet planted too
const PL = P.plank();
const raw = clone(PL.pose); P.head(raw, -14);

const W0r = L.fk(raw, PL.contacts);
const contacts = [
  Object.assign(clone(PL.contacts[0]), { pole: [-0.8, 0.1, 0.4] }), Object.assign(clone(PL.contacts[1]), { pole: [-0.8, 0.1, -0.4] }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: P.qArr(W0r.ankle_r.q) }), Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: P.qArr(W0r.ankle_l.q) }),
];
raw.ik.leg_r = { target: W0r.ankle_r.p.map(S.r3), weight: 1 }; raw.ik.leg_l = { target: W0r.ankle_l.p.map(S.r3), weight: 1 };
const plank0 = P.fitAll(raw, contacts);
for (const s of ['r', 'l']) if (plank0.ch[`wrist_${s}`].pron <= -179.5) plank0.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(plank0, contacts);
const LIFT = 12, lineHip = plank0.ch.hip_r.flex;
const legOpt = (s) => ({ hipTop: S.r3(lineHip - LIFT), knee0: plank0.ch[`knee_${s}`].flex, ankle0: plank0.ch[`ankle_${s}`].dorsi, kneeTop: 2, ankleTop: -28 });
// right arm from the planted hand to straight forward (thumb up); the hand peels up first
const S0 = W0.shoulder_r.p, d0 = V.sub(W0.wrist_r.p, S0), L0 = V.len(d0), FWD = V.norm([1, 0.08, 0.05]);
function armR(f, guess) {
  const g = Math.min(1, f);
  const dir = V.norm(V.add(V.scale(V.norm(d0), 1 - S.ease(g)), V.scale(FWD, S.ease(g))));
  const len = L0 + (L.reach(6) - L0) * Math.min(1, g / 0.7);
  const tgt = V.add(V.add(S0, V.scale(dir, len)), [0, 10 * Math.sin(Math.PI * Math.min(1, g / 0.5)) * (g < 0.5 ? 1 : 0), 0]);
  const w0 = plank0.ch.wrist_r, h = Math.max(0, Math.min(1, (g - 0.12) / 0.55)), p0 = w0.pron + 360 * Math.round((90 - w0.pron) / 360);
  const wrist = { pron: S.r3(p0 + (90 - p0) * h), flex: S.r3(w0.flex * (1 - h)), dev: S.r3(w0.dev * (1 - h)) };
  return L.armToTarget(plank0, tgt, { wrist, axial: plank0.ch.shoulder_r.axial, axialW: 0.05, guess });
}
const ARM = {}; { let g = [plank0.ch.shoulder_r.plane, plank0.ch.shoulder_r.elev, plank0.ch.shoulder_r.axial || 0]; for (const f of [0.12, 0.55, 1, 1.03]) { const q = armR(f, g); ARM[f] = q; g = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial]; } }
function lift(arm, f, af) {
  const leg = arm === 'r' ? 'l' : 'r';
  const q = S.liftLeg(plank0, leg, f, legOpt(leg));
  const a = ARM[af];
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_${arm}`] = clone(a.ch[`${j}_r`]);
  q.ik[`arm_${arm}`].weight = 0;
  return q;
}
const poses = { plank: plank0, aPeel: lift('r', 0.1, 0.12), aMid: lift('r', 0.55, 0.55), aTop: lift('r', 1, 1), aHold: lift('r', 1.04, 1.03), bPeel: lift('l', 0.1, 0.12), bMid: lift('l', 0.55, 0.55), bTop: lift('l', 1, 1), bHold: lift('l', 1.04, 1.03) };
const keyframes = [
  [0, 'plank'], [0.8, 'plank'], [1.0, 'aPeel'], [1.4, 'aMid'], [1.8, 'aTop'], [2.3, 'aHold'], [2.8, 'aTop'], [3.3, 'aMid'], [3.65, 'aPeel'], [3.8, 'plank'],
  [4.6, 'plank'], [4.8, 'bPeel'], [5.2, 'bMid'], [5.6, 'bTop'], [6.1, 'bHold'], [6.6, 'bTop'], [7.1, 'bMid'], [7.45, 'bPeel'], [7.6, 'plank'], [8.4, 'plank'],
].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses.aTop, contacts);
const armAng = (W) => Math.atan2(W.wrist_r.p[1] - W.shoulder_r.p[1], W.wrist_r.p[0] - W.shoulder_r.p[0]) / (Math.PI / 180);
const legAbove = (W, s) => V.angle(V.sub(W[`ankle_${s}`].p, W[`hip_${s}`].p), V.sub(W0[`ankle_${s}`].p, W0[`hip_${s}`].p));
const set = H.setKin(ex);
set('Arm elevation', 'setup', 'Hand under the shoulder, arm straight'); set('Arm elevation', 'peak', `Straight forward, ${S.deg(armAng(Wt))} from level (hand ${Math.round(Wt.wrist_r.p[1])} cm above the mat)`);
set('Hip extension', 'setup', `Hip ${S.deg(lineHip)} (in line)`); set('Hip extension', 'peak', `Hip ${S.deg(poses.aTop.ch.hip_l.flex)}: leg ${S.deg(legAbove(Wt, 'l'))} above the body line`);
set('Body line', 'setup', `${S.deg(S.bodyLine(W0))} off straight`); set('Body line', 'peak', 'Unchanged (pelvis fixed)');
set('Pelvis', 'setup', 'Level, square to the mat'); set('Pelvis', 'peak', 'Unchanged (no rotation)');
set('Tempo', 'setup', '0.8 s plank'); set('Tempo', 'peak', '1 s out, 1 s hold, 1 s back per side');
B.setMeasure(ex, 'trunkFlexion', 1);
let limbMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W, pz) => { for (const s of ['r', 'l']) { if (pz.ik[`leg_${s}`].weight < 0.999) limbMin = Math.min(limbMin, H.bottomOf(W, `foot_${s}`)); if (pz.ik[`arm_${s}`].weight < 0.999) limbMin = Math.min(limbMin, H.bottomOf(W, `hand_${s}`)); } } });
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, limbMin: +limbMin.toFixed(2), arm: poses.aTop.ch.shoulder_r, body: S.bodyLine(W0).toFixed(1), jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', limbMin < -0.5 && 'lifted limb through the floor', B.limits(poses).length && 'limits']);
