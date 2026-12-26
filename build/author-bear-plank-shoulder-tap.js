// Bear Plank Shoulder Tap: bear
// hover on a mat (hands flat under the shoulders, balls of the feet planted hip width, knees under the hips hovering a few
// centimetres off the floor, back flat). The right hand lifts and taps the left shoulder while the body shifts a little
// onto the left hand, then returns; then the left hand taps the right shoulder. Hips stay level and the knees keep
// floating. Bilateral, alternating (the left tap is the mirror of the right). Bear base: b7-29 bearBase; planted limbs
// refitted every key (b8-55 refit); tapping arm by IK to the top of the other shoulder (as author-kneeling-shoulder-tap.js).
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const B8 = require('./families/b8-55');
const CB = require('./families/core-b');
const S20 = require('./families/b6-20');

const meta = F.meta({
  id: 'bear-plank-shoulder-tap', name: 'Bear Plank Shoulder Tap', url: '',
  aliases: ['Bear hover shoulder tap', 'Bear position shoulder taps', 'Quadruped hover shoulder tap'],
  bodyPart: 'Core (abdominals and obliques)', secondary: ['Shoulders', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (anti-rotation hold on three points)', plane: 'Transverse', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['core', 'obliques*'], synergist: ['ant_deltoid*', 'serratus*', 'quads*'], stabilizer: ['spinal_extensors*', 'triceps*', 'glute_med*', 'hip_flexors*', 'pec*'] },
  notes: { core: 'Holds the back flat while one hand leaves the floor (clinical opinion; quadruped work, Kelly 2016).', 'obliques*': 'Resist the trunk rotating toward the lifted hand (clinical opinion).', 'ant_deltoid*': 'The support arm carries more of the body during each tap.', 'serratus*': 'Keep the shoulder blades flat on the ribs.', 'quads*': 'Hold the knees bent and hovering.', 'spinal_extensors*': 'Keep the back flat (Kelly 2016).', 'triceps*': 'Keep the support elbow straight.', 'glute_med*': 'Keep the pelvis level.', 'hip_flexors*': 'Hold the knees up off the floor.', 'pec*': 'Steady the support shoulder.' },
  breathing: ['Breathe steadily; breathe out on each tap.', 'About 1 s per tap and return'],
  rx: ['2-3', '16-24 taps (alternating)', 'about 1 s per tap', '2-3 times a week', 'More taps, then a slower tap with a 1 s hold'],
  phases: [['setup', 'Bear hover', 0, 0.6, 'natural', 0.5, 'Hands under the shoulders, balls of the feet hip width, knees hovering just off the floor, back flat.'],
    ['tapR', 'Right hand', 0.6, 2.8, 'exhale', 1, 'Shift a little onto the left hand, tap the left shoulder with the right hand, put it back down.'],
    ['tapL', 'Left hand', 2.8, 5.0, 'exhale', 1, 'Now the left hand taps the right shoulder; hips stay level.'],
    ['reset', 'Hold', 5.0, 5.2, 'natural', 0.5, 'Hold the hover and keep tapping.']],
  mistakes: [['Hips rocking side to side', 'Widen the feet a little and tap slowly.'], ['Knees touching the floor', 'Keep them hovering a few centimetres up.'], ['Hips rising into a pike', 'Keep the hips over the knees and the back flat.']],
  kin: [['Bear position', 'Hips over the knees, knees 3-5 cm off the floor, back flat (clinical opinion)'], ['Tap', 'Hand to the top of the opposite shoulder (clinical opinion)'], ['Pelvis', 'Level and square on three points (clinical opinion; Kelly 2016)', ['kelly2016']], ['Tempo', 'About 1 s per tap (clinical opinion)']],
  sources: ['kelly2016'],
  safety: { cautions: ['Wrist discomfort: make fists or use push-up handles.'], modify: ['Knees down on the floor (kneeling shoulder tap).'], regressions: ['Bear plank hold.', 'Kneeling shoulder tap.'], progressions: ['Bear plank floating march with the taps.', 'Bear crawl.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' } }, planted: ['leg_r', 'leg_l'], props: [F.MAT(0, 190, 70)],
});

const B = B8.bear();
const base = B.pose;
const BODY = ['head', 'jaw', 'nose', 'chest', 'pecs_l', 'pecs_r', 'neck', 'upperarm_l', 'deltoid_l'];
function tap(shift, roll, reach) {
  let p = clone(base);
  p.root.pos[2] = r1(base.root.pos[2] - shift); p.root.pos[1] = r1(base.root.pos[1] - (process.env.DYS ? +process.env.DYS : 0.4) * shift);
  p.root.rot = Object.assign({}, base.root.rot, { roll: r1(roll) });
  p = B.refit(p, reach ? ['arm_r'] : []);
  if (reach) {
    const W = L.fk(p), tgt = V.add(W.shoulder_l.p, reach);
    const a0 = base.ch.shoulder_r;
    const q = L.armToTarget(p, tgt, { wrist: { pron: 150, flex: 0, dev: 0 }, axial: a0.axial, axialW: 0.01, guess: [a0.plane, a0.elev + 20, a0.axial], extra: (Wx) => [Math.min(0, S20.shapeGap(Wx, ['forearm_r', 'hand_r'], BODY).d - 0.5) * 3] });
    for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) p.ch[j] = q.ch[j];
    p.__err = r1(V.len(V.sub(L.fk(p).wrist_r.p, tgt)));
  }
  return p;
}
const TAP = JSON.parse(process.env.TAP || '[10, -6, 12]');
const SH = JSON.parse(process.env.SH || '[0.5, 1.0, -0.6]');
const shift = tap(SH[0], 0, null), tapR = tap(SH[1], SH[2], TAP), holdR = tap(SH[1] + 0.1, SH[2] - 0.1, TAP);
// hand half way: hovering over its spot (lifts straight up first)
const lift = clone(tapR);
{ const a0 = shift.ch.shoulder_r, q = L.armToTarget(shift, V.add(B.HAND.r, [-2, 14, -4]), { wrist: { pron: shift.ch.wrist_r.pron, flex: -45, dev: 0 }, axial: a0.axial, axialW: 0.01, guess: [a0.plane, a0.elev, a0.axial] }); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) lift.ch[j] = q.ch[j]; }
const tgtErr = tapR.__err;
const mirrorFix = (p, free) => B.refit(CB.mirror(p), free);
const poses = { bear: base, shift, lift, tapR, holdR, shiftL: mirrorFix(shift, []), liftL: mirrorFix(lift, ['arm_l']), tapL: mirrorFix(tapR, ['arm_l']), holdL: mirrorFix(holdR, ['arm_l']) };
for (const p of Object.values(poses)) delete p.__err;
const keyframes = F.keys([['bear', 0], ['bear', 0.6], ['shift', 0.9], ['lift', 1.15], ['tapR', 1.4], ['holdR', 1.8], ['lift', 2.1], ['shift', 2.4], ['bear', 2.8],
  ['shiftL', 3.1], ['liftL', 3.35], ['tapL', 3.6], ['holdL', 4.0], ['liftL', 4.3], ['shiftL', 4.6], ['bear', 5.0], ['bear', 5.2]]);
const ex = H.module_(meta, B.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { knees: (W) => Math.min(H.bottomOf(W, 'shank_l'), H.bottomOf(W, 'shank_r')), armGap: (W, p) => (p.ik.arm_r.weight < 0.5 ? S20.shapeGap(W, ['forearm_r', 'hand_r'], ['head', 'jaw', 'nose', 'chest', 'pecs_l', 'neck']).d : 99), hipLevel: (W) => W.hip_r.p[1] - W.hip_l.p[1] });
const set = H.setKin(ex);
set('Bear position', 'setup', `Trunk ${B.A}° above level, knees ${r1(H.bottomOf(B.W, 'shank_r'))} cm off the floor`); set('Bear position', 'peak', `Knees stay ${r1(rep.knees[0])} cm or more off the floor`);
set('Tap', 'setup', 'Hands under the shoulders'); set('Tap', 'peak', `Right hand on top of the left shoulder (wrist target missed by ${tgtErr} cm), then the mirror`);
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', `Shifts 2 cm toward the support hand, rolls 1.5°; hips within ${r1(Math.max(Math.abs(rep.hipLevel[0]), Math.abs(rep.hipLevel[1])))} cm of level`);
set('Tempo', 'setup', 'Hover 0.6 s'); set('Tempo', 'peak', '0.8 s to tap, 0.4 s hold, 1 s back; then the other hand');
F.finish(ex, rep, { measure: 'trunkFlexion', extra: [rep.knees[0] < 1 && `knee touches ${rep.knees[0]}`, rep.armGap[0] < -0.5 && `tapping arm into the body ${rep.armGap[0]}`, tgtErr > 2 && `tap target missed ${tgtErr}`] });
if (process.env.DBG) for (const [k, p] of Object.entries(poses)) { const W = L.fk(p, B.contacts); console.log(k, ['arm_r', 'arm_l', 'leg_r', 'leg_l'].map((c) => p.ik[c].weight ? r1(V.len(V.sub(W[{ arm_r: 'wrist_r', arm_l: 'wrist_l', leg_r: 'ankle_r', leg_l: 'ankle_l' }[c]].p, p.ik[c].target)) * 100) / 100 : '-').join(' '), r1(S20.shapeGap(W, ['forearm_r', 'hand_r'], ['head', 'jaw', 'nose', 'chest', 'pecs_l', 'neck']).d), S20.shapeGap(W, ['forearm_r', 'hand_r'], ['head', 'jaw', 'nose', 'chest', 'pecs_l', 'neck']).id); }
