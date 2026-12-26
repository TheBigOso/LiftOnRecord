// Seated Single Leg Half Circle:
// sitting on a mat, legs long, trunk leaning back about 28 degrees on the hands (planted behind and outside the hips). The
// straight right leg lifts just off the floor beside the left leg and draws a half circle: up and out to about 25 degrees
// above the floor at the top, then down and out to the side, and back along the same arc. The left leg stays planted.
// Authored on the right leg. Base: b7-29 sitBack; the moving leg hands over to FK on a key matched to its planted IK.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;

const meta = F.meta({
  id: 'seated-single-leg-half-circle', name: 'Seated Single Leg Half Circle', url: '',
  aliases: ['Seated straight-leg half circles', 'Seated leg rainbow', 'Long-sit leg arc'],
  bodyPart: 'Hips (hip flexors and abductors)', secondary: ['Core', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip flexion and abduction)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['hip_flexors_r', 'glute_med_r'], synergist: ['quads_r', 'adductors_r'], stabilizer: ['core', 'obliques*', 'triceps*'] },
  notes: { hip_flexors_r: 'Hold the straight leg up off the floor through the arc (Andersson 1997 on hip flexor work).', glute_med_r: 'Takes the leg out to the side (clinical opinion; with the hip flexed the anterior fibres and tensor fasciae latae help).', quads_r: 'Keep the knee straight; rectus femoris also lifts the leg.', adductors_r: 'Bring the leg back in along the arc.', core: 'Holds the lean-back position still.', 'obliques*': 'Stop the trunk tipping toward the moving leg.', 'triceps*': 'Keep the elbows nearly straight on the hands.' },
  breathing: ['Breathe steadily: out on the way up and over, in on the way back.', 'About 2 s per half circle'],
  rx: ['2-3', '6-10 half circles each way per side', 'about 2 s per arc', '2-3 times a week', 'Bigger arcs, then a light ankle weight'],
  phases: [['setup', 'Lean back', 0, 0.6, 'natural', 0.3, 'Sit with the legs long, lean back on your hands, chest up.'],
    ['out', 'Arc out', 0.6, 2.8, 'exhale', 1, 'Lift the straight right leg just off the floor and draw a half circle: up and over, then down and out to the side.'],
    ['back', 'Arc back', 2.8, 5.0, 'inhale', 0.9, 'Trace the same half circle back to beside the left leg.'],
    ['reset', 'Reset', 5.0, 5.6, 'natural', 0.3, 'Set the heel down or keep it hovering and repeat; switch legs.']],
  mistakes: [['Leaning toward the moving leg', 'Keep the trunk still and square.'], ['Bending the knee', 'Keep the leg long, toes up.'], ['Rushing the arc', 'Draw it smoothly in about 2 s.']],
  kin: [['Hip flexion', 'Leg up to about 20-30 degrees above the floor at the top of the arc (clinical opinion; Andersson 1997)', ['andersson1997']], ['Hip abduction', 'Out to about 35-45 degrees at the end of the arc (clinical opinion)'], ['Trunk lean', 'About 25-35 degrees back on the hands, held still (clinical opinion)'], ['Tempo', 'About 2 s per half circle (clinical opinion)']],
  sources: ['andersson1997'],
  safety: { cautions: ['Wrist discomfort: lean back on the forearms.'], modify: ['Lean back on the forearms.', 'Bend the standing knee with the foot flat.'], regressions: ['Smaller arcs.', 'Straight leg raise only.'], progressions: ['Bigger arcs.', 'Light ankle weight.'] },
  camera: 'front', planted: ['leg_l', 'arm_r', 'arm_l'], still: ['pelvis'], props: [F.MAT(20, 190, 100)],
});

const B = F.sitBack({ lean: 28 });
const base = B.pose, h0 = base.ch.hip_r.flex, a0 = base.ch.hip_r.abd;
const LOW = 4, UP = 24, OUT = 40, START = a0 + 2;
// theta 0 = beside the left leg (just off the floor), 90 = top of the arc, 180 = out to the side, just off the floor
function arc(th) {
  const q = clone(base); q.ik.leg_r.weight = 0;
  const c = (START + OUT) / 2, rx = (OUT - START) / 2, t = th * F.R.DEG;
  q.ch.hip_r = { flex: r1(h0 + LOW + (UP - LOW) * Math.sin(t)), abd: r1(c - rx * Math.cos(t)), rot: r1(base.ch.hip_r.rot) };
  q.ch.knee_r = { flex: 3 }; q.ch.ankle_r = { dorsi: -5 };
  return q;
}
const rel = clone(base); rel.ik.leg_r.weight = 0;
const TH = [0, 30, 60, 90, 120, 150, 180];
const poses = { sit: base, rel };
TH.forEach((th) => { poses[`a${th}`] = arc(th); });
const kf = [['sit', 0], ['sit', 0.6], ['rel', 0.7], ['a0', 0.95]];
TH.slice(1).forEach((th, i) => kf.push([`a${th}`, 0.95 + ((2.8 - 0.95) * (i + 1)) / 6]));
TH.slice(0, -1).reverse().forEach((th, i) => kf.push([`a${th}`, 2.8 + ((4.75 - 2.8) * (i + 1)) / 6]));
kf.push(['rel', 4.95], ['sit', 5.05], ['sit', 5.6]);
const ex = H.module_(meta, B.contacts, poses, F.keys(kf));
const rep = F.CA.scan(ex, { foot: (W, q) => (q.ik.leg_r.weight < 0.5 ? Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'calf_r')) : 99), gap: (W) => F.legGap(W).d });
const Wt = L.fk(poses.a90, B.contacts), Wo = L.fk(poses.a180, B.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(h0)}° (leg on the floor)`); set('Hip flexion', 'peak', `≈${Math.round(poses.a90.ch.hip_r.flex)}° at the top (heel ${Math.round(H.bottomOf(Wt, 'foot_r'))} cm up)`);
set('Hip abduction', 'setup', `${a0}°`); set('Hip abduction', 'peak', `${poses.a180.ch.hip_r.abd}° at the end of the arc`);
set('Trunk lean', 'setup', '28° back on the hands'); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Lean back 0.6 s'); set('Tempo', 'peak', '1.85 s out, 1.95 s back');
F.finish(ex, rep, { extra: [rep.foot[0] < -0.3 && `leg drags ${rep.foot[0]}`, rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
