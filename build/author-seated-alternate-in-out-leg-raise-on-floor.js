// Seated Alternate In Out Leg Raise on Floor:
// sitting on a mat leaning back about 30 degrees on the hands (planted behind and outside the hips),
// both feet lifted off the floor. The legs work like a slow scissor in the sagittal plane: the right knee pulls in toward
// the chest while the left leg pushes out long, then they switch; the feet never touch down. Both legs are channel-driven
// (their floor contacts released after the lean-back setup). Base: b7-29 sitBack (hands planted), as
// author-seated-alternate-knee-tuck.js, with both legs hovering instead of setting the heel down between tucks.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const K = require('./families/b8-52');
const ID = 'seated-alternate-in-out-leg-raise-on-floor';
const meta = F.meta({
  id: ID, name: 'Seated Alternate In Out Leg Raise on Floor', url: K.GV(16973, ID),
  aliases: ['Seated alternating in-and-outs', 'Seated scissor knee tucks', 'Lean-back alternating leg in-out'],
  bodyPart: 'Waist (lower abdominals) and hips (hip flexors)', secondary: ['Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Isolation (alternating hip and knee flexion with the legs held off the floor)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['hip_flexors*', 'core'], synergist: ['quads*', 'obliques*'], stabilizer: ['triceps*', 'post_deltoid*', 'spinal_extensors*'] },
  notes: { 'hip_flexors*': 'Iliopsoas and rectus femoris pull each knee in and hold both legs off the floor (Andersson 1997).', core: 'Holds the lean-back position against the weight of the hovering legs (Andersson 1997).', 'quads*': 'Straighten the leg on the push out.', 'obliques*': 'Steady the trunk as the legs alternate.', 'triceps*': 'Keep the elbows nearly straight on the hands.', 'post_deltoid*': 'Hold the arms back.', 'spinal_extensors*': 'Keep the chest up.' },
  breathing: ['Breathe out as each knee comes in; keep breathing steadily.', 'One breath per leg'],
  rx: ['2-3', '12-20 (alternating)', 'about 1 s per leg', '2-3 times a week', 'Lean back further; then both legs in and out together'],
  phases: [['setup', 'Lean back, feet up', 0, 0.8, 'natural', 0.5, 'Sit and lean back on your hands, chest up, and lift both feet just off the floor.'],
    ['inR', 'Right knee in', 0.8, 1.8, 'exhale', 1, 'Pull the right knee in toward the chest while the left leg pushes out long.'],
    ['inL', 'Left knee in', 1.8, 2.8, 'exhale', 1, 'Switch: left knee in, right leg out long.'],
    ['inR2', 'Right knee in', 2.8, 3.8, 'exhale', 1, 'Pull the right knee in toward the chest while the left leg pushes out long.'],
    ['inL2', 'Left knee in', 3.8, 4.8, 'exhale', 1, 'Switch: left knee in, right leg out long.'],
    ['reset', 'Both legs out', 4.8, 5.4, 'inhale', 0.6, 'Both legs out, feet still off the floor; keep going.']],
  mistakes: [['Feet touching the floor', 'Keep both heels hovering throughout.'], ['Slumping the back', 'Chest up; lean from the hips.'], ['Fast kicking', 'Push out and pull in with control.']],
  kin: [['Hip flexion', 'Knee pulled well in toward the chest on each side (clinical opinion)'], ['Knee flexion', 'About 110-130 degrees in the tuck, nearly straight on the push out (clinical opinion)'], ['Leg height', 'Heel of the extended leg just off the floor (clinical opinion)'], ['Trunk lean', 'About 25-35 degrees back on the hands, held still (clinical opinion; Andersson 1997)', ['andersson1997']], ['Tempo', 'About 1 s per leg (clinical opinion)']],
  sources: ['andersson1997'],
  safety: { cautions: ['Wrist discomfort: turn the fingers out or lean back on the forearms.', 'Low-back pain: rest one heel on the floor.'], modify: ['Lean back on the forearms.'], regressions: ['Seated alternate knee tuck (heel down between reps).'], progressions: ['Both legs in and out together.', 'Hands off the floor (V-sit in-and-out).'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], still: ['pelvis'], props: [F.MAT(20, 190, 80)],
});
const B = F.sitBack({ lean: 30 });
const base = B.pose;
const h0 = base.ch.hip_r.flex;
// leg at f (0 = out long, heel hovering; 1 = knee tucked in), channels
const PTS = [[0, h0 + 9, 6, -15], [0.35, h0 + 26, 40, 0], [0.7, h0 + 50, 86, 8], [1, h0 + 62, 112, 10]];
function legAt(q, s, f) {
  let i = 0; while (i < PTS.length - 2 && f > PTS[i + 1][0]) i++;
  const a = PTS[i], b = PTS[i + 1], u = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])));
  q.ch[`hip_${s}`] = { flex: r1(a[1] + (b[1] - a[1]) * u), abd: r1(base.ch[`hip_${s}`].abd), rot: r1(base.ch[`hip_${s}`].rot) };
  q.ch[`knee_${s}`] = { flex: r1(a[2] + (b[2] - a[2]) * u) }; q.ch[`ankle_${s}`] = { dorsi: r1(a[3] + (b[3] - a[3]) * u) };
}
// planted-leg setup -> both legs released at f = 0 (hovering): first key matches the planted channels
function key(fr, fl) { const q = clone(base); q.ik.leg_r.weight = 0; q.ik.leg_l.weight = 0; legAt(q, 'r', fr); legAt(q, 'l', fl); return q; }
const rel = clone(base); rel.ik.leg_r.weight = 0; rel.ik.leg_l.weight = 0;
const poses = { sit: base, rel, out: key(0, 0) };
const steps = [0.25, 0.5, 0.75, 1];
for (const f of steps) { poses[`r${f * 100}`] = key(f, 1 - f); poses[`l${f * 100}`] = key(1 - f, f); }
poses.rH = key(1.03, 0); poses.lH = key(0, 1.03);
// sequence: setup (lift both feet), then R in (L out), L in, R in, L in, both out
const kf = [['sit', 0], ['rel', 0.3], ['out', 0.8]];
const sweep = (t0, t1, names) => names.forEach((n, i) => kf.push([n, t0 + ((t1 - t0) * (i + 1)) / names.length]));
// out -> R in: right from 0 to 1, left stays 0 then the alternation continues as a scissor
const toR = ['a1', 'a2', 'a3']; poses.a1 = key(0.3, 0); poses.a2 = key(0.65, 0); poses.a3 = key(1, 0);
sweep(0.8, 1.6, toR); kf.push(['rH', 1.8]);
sweep(1.8, 2.6, ['l25', 'l50', 'l75', 'l100']); kf.push(['lH', 2.8]);
sweep(2.8, 3.6, ['r25', 'r50', 'r75', 'r100']); kf.push(['rH', 3.8]);
sweep(3.8, 4.6, ['l25', 'l50', 'l75', 'l100']); kf.push(['lH', 4.8]);
poses.b1 = key(0, 0.6); poses.b2 = key(0, 0.25);
sweep(4.8, 5.1, ['b1', 'b2']); kf.push(['out', 5.2], ['rel', 5.32], ['sit', 5.4]);
const ex = H.module_(meta, B.contacts, poses, F.keys(kf));
const rep = F.CA.scan(ex, { foot: (W, q) => Math.min(q.ik.leg_r.weight < 0.5 ? H.bottomOf(W, 'foot_r') : 99, q.ik.leg_l.weight < 0.5 ? H.bottomOf(W, 'foot_l') : 99), gap: (W) => F.legGap(W).d });
let hover = 1e9; { const tl = L.R.buildTimeline(ex); for (let t = 0.8; t <= 5.2; t += 0.01) { const W = L.R.evalPose(L.rig, tl.pose(t), B.contacts); hover = Math.min(hover, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')); } }
const Wb = L.fk(poses.out, B.contacts), Wi = L.fk(poses.r100, B.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.out.ch.hip_r.flex)}° (both legs out, hovering)`); set('Hip flexion', 'peak', `≈${Math.round(poses.r100.ch.hip_r.flex)}° on the tucked side (knee ${Math.round(V.len(V.sub(Wi.knee_r.p, Wi.spine_t12.p)))} cm from the lower chest)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wi, 'r'))}° tucked`);
set('Leg height', 'setup', `Heels ${r1(H.bottomOf(Wb, 'foot_r'))} cm off the floor`); set('Leg height', 'peak', `Lowest foot ${r1(hover)} cm off the floor while the legs work`);
set('Trunk lean', 'setup', '30° back on the hands'); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.8 s set'); set('Tempo', 'peak', 'About 1 s per leg; four tucks per loop');
F.finish(ex, rep, { extra: [hover < 0.8 && `foot touches ${r1(hover)}`, rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
