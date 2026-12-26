// Seated In-Out Leg Raise on Floor:
// seated knee tucks. Sitting on a mat leaning back about 32 degrees on the hands (planted behind and outside
// the hips), lift both straight legs so the heels hover, then draw both knees in toward the chest and push the legs long
// again without touching down; two reps per loop, then set the heels down. Base: b7-29 sitBack (as
// author-seated-alternate-knee-tuck.js); the legs hand over to FK on a key whose channels match their planted IK.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const CB = require('./families/core-b');

const meta = F.meta({
  id: 'seated-in-out-leg-raise-on-floor', name: 'Seated In-Out Leg Raise on Floor', url: '',
  aliases: ['Seated knee tucks', 'Seated in and outs', 'Seated knee-ins'],
  bodyPart: 'Waist (lower abdominals)', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip and knee flexion with the feet held off the floor)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['quads*', 'obliques*'], stabilizer: ['triceps*', 'post_deltoid*', 'spinal_extensors*'] },
  notes: { core: 'Holds the lean-back position and the pelvis while both legs hang out in front, the hardest point being the legs long (Escamilla 2006).', 'hip_flexors*': 'Iliopsoas and rectus femoris pull both knees in toward the chest and hold the legs up (Andersson 1997).', 'quads*': 'Straighten the legs back out.', 'obliques*': 'Steady the trunk.', 'triceps*': 'Keep the elbows nearly straight on the hands.', 'post_deltoid*': 'Hold the arms back.', 'spinal_extensors*': 'Keep the chest up.' },
  breathing: ['Breathe out as the knees come in, breathe in as the legs extend.', 'About 0.9 s in, 0.9 s out'],
  rx: ['2-3', '10-15', 'about 1 s in, 1 s out', '2-3 times a week', 'Lean back further, then hands off the floor'],
  phases: [['setup', 'Lean back', 0, 0.6, 'natural', 0.3, 'Sit with the legs long, lean back on your hands behind you, chest up.'],
    ['lift', 'Lift the legs', 0.6, 1.2, 'exhale', 0.7, 'Lift both straight legs so the heels hover just off the floor.'],
    ['in1', 'Knees in', 1.2, 2.1, 'exhale', 1, 'Draw both knees in toward the chest, feet off the floor.'],
    ['out1', 'Legs out', 2.1, 3.0, 'inhale', 0.85, 'Push both legs long again without touching down.'],
    ['in2', 'Knees in', 3.0, 3.9, 'exhale', 1, 'Knees in again.'],
    ['out2', 'Legs out', 3.9, 4.8, 'inhale', 0.85, 'And long again.'],
    ['lower', 'Lower', 4.8, 5.4, 'natural', 0.3, 'Set the heels down and reset.']],
  mistakes: [['Slumping the back', 'Keep the chest up and the lean steady.'], ['Feet touching down between reps', 'Keep the heels just off the floor.'], ['Rushing', 'Pull in and push out with control.']],
  kin: [['Hip flexion', 'Knees pulled well in toward the chest (clinical opinion)'], ['Knee flexion', 'About 110-130 degrees in, nearly straight out (clinical opinion)'], ['Trunk lean', 'About 30-40 degrees back on the hands, held still (clinical opinion; Andersson 1997)', ['andersson1997']], ['Tempo', 'About 1 s in, 1 s out (clinical opinion)']],
  sources: ['andersson1997', 'escamilla2006'],
  safety: { cautions: ['Wrist discomfort: turn the fingers out or lean back on the forearms.', 'Low-back discomfort: lean back less and keep the heels closer to the floor.'], modify: ['Lean back on the forearms.'], regressions: ['Seated alternate knee tuck.', 'Heel touch between reps.'], progressions: ['Hands off the floor.', 'Lean back further.'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], still: ['pelvis'], props: [F.MAT(20, 190, 80)],
});

const B = F.sitBack({ lean: 32 });
const base = B.pose;
const h0 = base.ch.hip_r.flex;
function both(f) {
  // f < 0: heels on the floor (planted) .. 0: legs long, heels hovering; 0..1: knees in
  const q = clone(base);
  if (f < 0) return q;
  for (const s of ['r', 'l']) q.ik[`leg_${s}`].weight = 0;
  const pts = [[0, h0 + 9, 4, -10], [0.35, h0 + 28, 40, 6], [0.7, h0 + 52, 86, 12], [1, h0 + 66, 116, 14]];
  let i = 0; while (i < pts.length - 2 && f > pts[i + 1][0]) i++;
  const a = pts[i], b = pts[i + 1], u = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])));
  for (const s of ['r', 'l']) {
    q.ch[`hip_${s}`] = { flex: r1(a[1] + (b[1] - a[1]) * u), abd: r1(base.ch[`hip_${s}`].abd), rot: r1(base.ch[`hip_${s}`].rot) };
    q.ch[`knee_${s}`] = { flex: r1(a[2] + (b[2] - a[2]) * u) }; q.ch[`ankle_${s}`] = { dorsi: r1(a[3] + (b[3] - a[3]) * u) };
  }
  return q;
}
// release key: FK legs on the planted channels, weight 0 (no jump at hand-over)
const rel = clone(base); for (const s of ['r', 'l']) rel.ik[`leg_${s}`].weight = 0;
const poses = { sit: base, rel, long: both(0), a: both(0.3), b: both(0.6), c: both(0.85), in: both(1), inH: both(1) };
for (const s of ['r', 'l']) poses.inH.ch[`hip_${s}`].flex = r1(poses.inH.ch[`hip_${s}`].flex + 2);
const kf = [['sit', 0], ['sit', 0.6], ['rel', 0.7], ['long', 1.2]];
const cyc = (t0) => kf.push(['a', t0 + 0.25], ['b', t0 + 0.5], ['c', t0 + 0.72], ['in', t0 + 0.85], ['inH', t0 + 0.95], ['c', t0 + 1.15], ['b', t0 + 1.38], ['a', t0 + 1.6], ['long', t0 + 1.8]);
cyc(1.2); cyc(3.0); kf.push(['rel', 5.25], ['sit', 5.4]);
const ex = H.module_(meta, B.contacts, poses, F.keys(kf));
const rep = F.CA.scan(ex, { foot: (W, q) => Math.min(q.ik.leg_r.weight < 0.5 ? H.bottomOf(W, 'foot_r') : 99, q.ik.leg_l.weight < 0.5 ? H.bottomOf(W, 'foot_l') : 99), gap: (W) => F.legGap(W).d });
const Wb = L.fk(poses.long, B.contacts), Wi = L.fk(poses.in, B.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.long.ch.hip_r.flex)}° (legs long, heels ${r1(H.bottomOf(Wb, 'foot_r'))} cm off the floor)`); set('Hip flexion', 'peak', `≈${Math.round(poses.in.ch.hip_r.flex)}° (knees ${Math.round(V.len(V.sub(Wi.knee_r.p, Wi.spine_t12.p)))} cm from the lower chest)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wi, 'r'))}°, feet ${r1(H.bottomOf(Wi, 'foot_r'))} cm off the floor`);
set('Trunk lean', 'setup', '32° back on the hands'); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Lean back 0.6 s, 0.6 s to lift'); set('Tempo', 'peak', '0.9 s in, 0.9 s out, twice');
F.finish(ex, rep, { extra: [rep.foot[0] < -0.3 && `foot drags ${rep.foot[0]}`, rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
