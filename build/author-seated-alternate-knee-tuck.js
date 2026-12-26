// Seated Alternate Knee Tuck:
// sitting on a mat, legs long, trunk leaning back about 28 degrees on the hands (planted behind and outside the hips). Pull
// the right knee in toward the chest with the foot just off the floor, then extend the leg long again and set the heel
// down; then the left. Both sides in one loop (alternating). Base: b7-29 sitBack (b4-shoulders2 longSit, hands planted);
// a tucking leg hands over to FK on a key whose channels match its planted IK.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const CB = require('./families/core-b');

const meta = F.meta({
  id: 'seated-alternate-knee-tuck', name: 'Seated Alternate Knee Tuck', url: '',
  aliases: ['Seated alternating knee pull-in', 'Seated single-leg tuck', 'Alternating seated knee-ins'],
  bodyPart: 'Hips (hip flexors)', secondary: ['Core (lower abdominals)', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip and knee flexion)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['hip_flexors*', 'core'], synergist: ['quads*', 'obliques*'], stabilizer: ['triceps*', 'post_deltoid*', 'spinal_extensors*'] },
  notes: { 'hip_flexors*': 'Iliopsoas and rectus femoris pull each knee in toward the chest (Andersson 1997 on hip flexor work in trunk exercises).', core: 'Holds the lean-back position and keeps the low back from sagging (clinical opinion).', 'quads*': 'Rectus femoris assists the knee pull; the quadriceps straighten the leg back out.', 'obliques*': 'Steady the trunk as the legs alternate.', 'triceps*': 'Keep the elbows nearly straight on the hands.', 'post_deltoid*': 'Hold the arms back.', 'spinal_extensors*': 'Keep the chest up.' },
  breathing: ['Breathe out as the knee comes in, breathe in as the leg extends.', 'About 0.9 s in, 0.9 s out'],
  rx: ['2-3', '10-16 (alternating)', 'about 1 s in, 1 s out', '2-3 times a week', 'Keep both heels off the floor between tucks, then both knees together (seated knee tuck)'],
  phases: [['setup', 'Lean back', 0, 0.6, 'natural', 0.3, 'Sit with the legs long, lean back on your hands behind you, chest up.'],
    ['tuckR', 'Right knee in', 0.6, 2.4, 'exhale', 1, 'Draw the right knee in toward the chest, foot just off the floor; then push the leg long and set the heel down.'],
    ['tuckL', 'Left knee in', 2.4, 4.2, 'exhale', 1, 'Now the left knee in, and back out.'],
    ['reset', 'Reset', 4.2, 4.8, 'inhale', 0.3, 'Stay tall in the lean and keep alternating.']],
  mistakes: [['Rounding the back and slumping', 'Keep the chest up and the lean steady.'], ['Kicking the leg out fast', 'Control the extension; set the heel down softly.'], ['Shrugging into the hands', 'Shoulders down and back.']],
  kin: [['Hip flexion', 'Knee pulled well in toward the chest (clinical opinion)'], ['Knee flexion', 'About 110-130 degrees in the tuck, straight when extended (clinical opinion)'], ['Trunk lean', 'About 25-35 degrees back on the hands, held still (clinical opinion; Andersson 1997)', ['andersson1997']], ['Tempo', 'About 1 s in, 1 s out (clinical opinion)']],
  sources: ['andersson1997'],
  safety: { cautions: ['Wrist discomfort: turn the fingers out or lean back on the forearms.'], modify: ['Lean back on the forearms.'], regressions: ['Smaller tuck.', 'Heel slides along the floor.'], progressions: ['Heels hovering between tucks.', 'Both knees in together.'] },
  camera: 'side', planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'], still: ['pelvis'], props: [F.MAT(20, 190, 80)],
});

const B = F.sitBack({ lean: 28 });
const base = B.pose;
const h0 = base.ch.hip_r.flex;
function tuck(f, s = 'r') {
  const q = clone(base); q.ik[`leg_${s}`].weight = 0;
  const pts = [[0, h0, base.ch[`knee_${s}`].flex, base.ch[`ankle_${s}`].dorsi], [0.35, h0 + 22, 40, 12], [0.7, h0 + 50, 86, 14], [1, h0 + 64, 114, 14]];
  let i = 0; while (i < pts.length - 2 && f > pts[i + 1][0]) i++;
  const a = pts[i], b = pts[i + 1], u = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])));
  q.ch[`hip_${s}`] = { flex: r1(a[1] + (b[1] - a[1]) * u), abd: r1(base.ch[`hip_${s}`].abd), rot: r1(base.ch[`hip_${s}`].rot) };
  q.ch[`knee_${s}`] = { flex: r1(a[2] + (b[2] - a[2]) * u) }; q.ch[`ankle_${s}`] = { dorsi: r1(a[3] + (b[3] - a[3]) * u) };
  return q;
}
const poses = { sit: base };
for (const s of ['r', 'l']) { poses[`rel_${s}`] = tuck(0, s); for (const [n, f] of [['a', 0.2], ['b', 0.45], ['c', 0.75], ['in', 1]]) poses[`${s}_${n}`] = tuck(f, s); poses[`${s}_inH`] = tuck(1, s); poses[`${s}_inH`].ch[`hip_${s}`].flex = r1(poses[`${s}_inH`].ch[`hip_${s}`].flex + 2); }
const kf = [['sit', 0], ['sit', 0.6]];
const one = (s, t0) => kf.push([`rel_${s}`, t0 + 0.08], [`${s}_a`, t0 + 0.3], [`${s}_b`, t0 + 0.5], [`${s}_c`, t0 + 0.72], [`${s}_in`, t0 + 0.92], [`${s}_inH`, t0 + 1.05], [`${s}_c`, t0 + 1.25], [`${s}_b`, t0 + 1.45], [`${s}_a`, t0 + 1.62], [`rel_${s}`, t0 + 1.72], ['sit', t0 + 1.8]);
one('r', 0.6); one('l', 2.4); kf.push(['sit', 4.8]);
const ex = H.module_(meta, B.contacts, poses, F.keys(kf));
const rep = F.CA.scan(ex, { foot: (W, q) => Math.min(q.ik.leg_r.weight < 0.5 ? H.bottomOf(W, 'foot_r') : 99, q.ik.leg_l.weight < 0.5 ? H.bottomOf(W, 'foot_l') : 99), gap: (W) => F.legGap(W).d });
const Wb = L.fk(base, B.contacts), Wi = L.fk(poses.r_in, B.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(h0)}° (legs long)`); set('Hip flexion', 'peak', `≈${Math.round(poses.r_in.ch.hip_r.flex)}° (knee ${Math.round(V.len(V.sub(Wi.knee_r.p, Wi.spine_t12.p)))} cm from the lower chest)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wi, 'r'))}°, foot ${r1(H.bottomOf(Wi, 'foot_r'))} cm off the floor`);
set('Trunk lean', 'setup', `${Math.round(F.G ? 28 : 28)}° back on the hands`); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Lean back 0.6 s'); set('Tempo', 'peak', '0.9 s in, 0.9 s out per leg');
F.finish(ex, rep, { extra: [rep.foot[0] < -0.3 && `foot drags ${rep.foot[0]}`, rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) { const W = L.fk(p, B.contacts); console.log(n, r1(H.bottomOf(W, 'foot_r')), r1(H.bottomOf(W, 'foot_l')), JSON.stringify(p.ch.hip_l), JSON.stringify(p.ik.leg_l)); }
