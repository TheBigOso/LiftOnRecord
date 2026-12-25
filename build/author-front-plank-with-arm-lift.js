// Front Plank with Arm Lift:
// forearm plank on a mat (elbows under the shoulders, feet hip width, body in one line). The right arm
// peels off the mat and reaches straight forward to about shoulder level (thumb up), holds, and returns; then the left
// arm. Pelvis, trunk and legs stay still and square (root fixed); both feet and the supporting forearm stay planted. Both
// sides in one loop. Forearm plank from b6-18 forearmPlank; the reaching arm as in author-front-plank-with-arm-and-leg-lift
// (lift-off channels fitted to the IK solution, contact weight 0), without the leg lift. Meta from b8-54.meta.
const L = require('./lib');
const { V, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const B = require('./families/b6-18');
const M = require('./families/b8-54');
const ID = 'front-plank-with-arm-lift';

const meta = M.meta({
  id: ID, name: 'Front Plank with Arm Lift', url: '',
  aliases: ['Forearm plank with arm reach', 'Plank alternating arm raise', 'Three-point forearm plank'], bodyPart: 'Waist', secondary: ['Shoulders', 'Back'],
  difficulty: 'Intermediate', mechanics: 'Isometric trunk (anti-extension, anti-rotation) with shoulder flexion', plane: 'Multiplanar', laterality: 'Alternating (both sides in one loop)',
  muscles: { target: ['core', 'obliques*'], synergist: ['ant_deltoid*', 'serratus*', 'spinal_extensors*', 'glute_max*'], stabilizer: ['lats*', 'quads*', 'lat_deltoid*', 'pec*', 'upper_traps*'] },
  notes: { core: 'Resists the low back sagging with one arm off the mat (Ekstrom 2007 measured high abdominal activity in plank variations).', obliques: 'Resist the trunk rotating toward the lifted arm (clinical opinion).', ant_deltoid: 'Lifts and holds the reaching arm forward.', serratus: 'Holds the supporting shoulder blade on the ribs.', spinal_extensors: 'Hold the back level.', glute_max: 'Keeps the hips in line.' },
  breathing: ['Breathe out as the arm reaches, breathe in as it returns; keep the brace on.', 'About 1 s out, 1 s hold, 1 s back per side'],
  rx: ['2-3', '6-10 per side', '1 s out, 1 s hold, 1 s back', '2-3 times a week', 'Longer holds, then add the opposite leg lift'],
  phases: [
    ['setup', 'Forearm plank', 0, 0.8, 'natural', 0.5, 'Forearm plank: elbows under the shoulders, feet hip width, body in one line from the head to the heels.'],
    ['liftA', 'Right arm reaches forward', 0.8, 1.8, 'exhale', 1, 'Shift a touch onto the left forearm and reach the right arm straight forward, thumb up; hips stay level.'],
    ['holdA', 'Hold', 1.8, 2.8, 'natural', 1, 'Hold briefly: arm at about shoulder height, no twisting.'],
    ['lowerA', 'Return', 2.8, 3.8, 'inhale', 0.6, 'Place the forearm back on the mat under the shoulder.'],
    ['liftB', 'Left arm: reach, hold, return', 3.8, 7.6, 'natural', 1, 'Other side: left arm forward, hold, return.'],
    ['reset', 'Plank', 7.6, 8.4, 'natural', 0.5, 'Hold the plank, then repeat.'],
  ],
  mistakes: [['Hips rotating toward the lifted arm', 'Keep both hip bones facing the mat; widen the feet a little.'], ['Low back sagging', 'Brace the abs and squeeze the glutes.'], ['Supporting shoulder sinking', 'Push the mat away with the supporting forearm.'], ['Holding the breath', 'Breathe out on the reach.']],
  kin: [['Arm elevation', 'Reaching arm forward, about level with the shoulder (clinical opinion)', []], ['Body line', 'Held straight on three support points (clinical opinion)', []], ['Pelvis', 'Level and square; plank variations load the abdominals and obliques (Ekstrom 2007)', ['ekstrom2007']], ['Tempo', 'About 1 s out, 1 s hold, 1 s back (clinical opinion)', []]],
  sources: ['ekstrom2007'],
  safety: { cautions: ['Low back pain that increases: shorten the hold or drop to the knees.'], modify: ['Feet wider for more balance.'], regressions: ['Forearm plank on the knees with arm lift.', 'Plain forearm plank.'], progressions: ['Opposite arm and leg lift.', 'Longer holds.'] },
  cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['pelvis'],
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 62] }],
});

const F = B.forearmPlank();
const { plank0, contacts, E } = F;
for (const s of ['r', 'l']) if (plank0.ch[`wrist_${s}`].pron <= -179.5) plank0.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(plank0, contacts);
const S0 = W0.shoulder_r.p, d0 = V.sub(W0.wrist_r.p, S0), L0 = V.len(d0), FWD = V.norm([1, 0.06, 0.05]);
function armR(f, guess) {
  const g = Math.min(1, f);
  const dir = V.norm(V.add(V.scale(V.norm(d0), 1 - B.ease(g)), V.scale(FWD, B.ease(g))));
  const len = L0 + (L.reach(6) - L0) * Math.min(1, g / 0.7);
  const tgt = V.add(V.add(S0, V.scale(dir, len)), [0, 4 * Math.sin(Math.PI * Math.min(1, g / 0.5)) * (g < 0.5 ? 1 : 0), 0]);
  const w0 = plank0.ch.wrist_r, h = Math.min(1, g / 0.6), p0 = w0.pron + 360 * Math.round((90 - w0.pron) / 360);
  const wrist = { pron: B.r3(p0 + (90 - p0) * h), flex: B.r3(w0.flex * (1 - h)), dev: B.r3(w0.dev * (1 - h)) };
  return L.armToTarget(plank0, tgt, { wrist, axial: plank0.ch.shoulder_r.axial, axialW: 0.05, guess });
}
const ARM = {}; { let g = [plank0.ch.shoulder_r.plane, plank0.ch.shoulder_r.elev, plank0.ch.shoulder_r.axial || 0]; for (const f of [0.12, 0.55, 1, 1.03]) { const q = armR(f, g); ARM[f] = q; g = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial]; } }
const mirrorCh = (c) => clone(c); // arm channels are side-symmetric in the rig convention
function lift(arm, af) {
  const q = clone(plank0); const a = ARM[af];
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_${arm}`] = mirrorCh(a.ch[`${j}_r`]);
  q.ik[`arm_${arm}`].weight = 0;
  return q;
}
const poses = { plank: plank0, aPeel: lift('r', 0.12), aMid: lift('r', 0.55), aTop: lift('r', 1), aHold: lift('r', 1.03), bPeel: lift('l', 0.12), bMid: lift('l', 0.55), bTop: lift('l', 1), bHold: lift('l', 1.03) };
const keyframes = [
  [0, 'plank'], [0.8, 'plank'], [1.0, 'aPeel'], [1.4, 'aMid'], [1.8, 'aTop'], [2.3, 'aHold'], [2.8, 'aTop'], [3.3, 'aMid'], [3.65, 'aPeel'], [3.8, 'plank'],
  [4.6, 'plank'], [4.8, 'bPeel'], [5.2, 'bMid'], [5.6, 'bTop'], [6.1, 'bHold'], [6.6, 'bTop'], [7.1, 'bMid'], [7.45, 'bPeel'], [7.6, 'plank'], [8.4, 'plank'],
].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const trunkV = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunkV - 1), max: Math.ceil(trunkV + 1) };
const Wt = L.fk(poses.aTop, contacts), Wb = L.fk(poses.bTop, contacts);
const armAng = (W) => Math.atan2(W.wrist_r.p[1] - W.shoulder_r.p[1], W.wrist_r.p[0] - W.shoulder_r.p[0]) / (Math.PI / 180);
const set = H.setKin(ex);
set('Arm elevation', 'setup', 'Forearm on the mat, elbow under the shoulder'); set('Arm elevation', 'peak', `Straight forward, ${B.deg(armAng(Wt))} from level (hand ${Math.round(Wt.wrist_r.p[1])} cm above the mat)`);
set('Body line', 'setup', `${B.deg(B.bodyLine(W0))} off straight`); set('Body line', 'peak', 'Unchanged (pelvis fixed)');
set('Pelvis', 'setup', 'Level, square to the mat'); set('Pelvis', 'peak', 'Unchanged (no rotation)');
set('Tempo', 'setup', '0.8 s plank'); set('Tempo', 'peak', '1 s out, 1 s hold, 1 s back per side');
console.log(`${ID}: wrote ${L.write(ex)}  arm=${JSON.stringify(poses.aTop.ch.shoulder_r)} elb=${poses.aTop.ch.elbow_r.flex} leftWristZ=${Wb.wrist_l.p[2].toFixed(1)} leftWristY=${Wb.wrist_l.p[1].toFixed(1)}`);
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: E.r, when: (pz) => pz.ik.arm_r.weight >= 0.999 }, { joint: 'elbow_l', p: E.l, when: (pz) => pz.ik.arm_l.weight >= 0.999 }]);
let limbMin = 1e9; H.loopReport(ex, { probe: (W, pz) => { for (const s of ['r', 'l']) if (pz.ik[`arm_${s}`].weight < 0.999) limbMin = Math.min(limbMin, H.bottomOf(W, `hand_${s}`), H.bottomOf(W, `forearm_${s}`)); } });
const lim = require('./families/core-a').scan(ex).limits;
console.log('  sweep', JSON.stringify(sw), 'liftedLimbMin', limbMin.toFixed(2), 'limits', lim.length);
if (sw.slide > 0.05 || sw.drift > 0.05 || sw.floor < -0.5 || limbMin < -0.5 || lim.length) { console.error(`FAIL ${ID}`, lim.slice(0, 4)); process.exitCode = 1; }
