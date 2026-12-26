// Kettlebell Hip Hinge to Goblet Squat:
// feet about shoulder width, toes slightly out, one kettlebell held by the
// horns against the chest. One hip hinge (soft knees, hips back, flat back, trunk tipping toward level, like a goblet good
// morning), stand tall, then one goblet squat to below parallel with the chest up, stand. The pair teaches the difference
// between hinging and squatting. Both feet planted. Bilateral. Both halves from the squat family (squat.js, as the
// kettlebell goblet pulse squat) with the same stance and feet: the hinge is a shallow-knee, deep-pitch "squat" with the
// hips pushed back; goblet hold from b7-10.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/squat');
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('kettlebell-goblet-pulse-squat', {
  id: 'kettlebell-hip-hinge-to-goblet-squat', name: 'Kettlebell Hip Hinge to Goblet Squat', url: '',
  aliases: ['Goblet hinge to goblet squat', 'Kettlebell good morning to goblet squat', 'Hinge and squat combo with a kettlebell'],
  exercise: { type: 'Strength (hinge and squat combination)', bodyPart: 'Hips (glutes and hamstrings) and thighs', secondaryBodyParts: ['Thighs (quadriceps)', 'Lower back', 'Core'],
    mechanics: 'Compound (hip-dominant hinge, then knee-and-hip squat)',
    muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'quads_r', 'quads_l'], synergist: ['adductors_r', 'adductors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l', 'calves_r', 'calves_l'] } },
  guides: [{ id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [60, 100], label: 'Hinge: hips back, knees soft' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 135], label: 'Squat: knees and hips bend together' }],
});
const DUR = 7.4;
B.timeline(meta, DUR, [['setup', 'Stand tall, kettlebell at the chest', 0, 0.6], ['hinge', 'Hip hinge', 0.6, 2.0, 'inhale'], ['up1', 'Stand up from the hinge', 2.0, 3.2, 'exhale'], ['squat', 'Goblet squat down', 3.2, 4.9, 'inhale'], ['up2', 'Drive up', 4.9, 6.3, 'exhale'], ['reset', 'Stand, reset', 6.3, DUR]], [
  'Feet about shoulder width, toes slightly out, a kettlebell held by the horns against your chest, elbows down.',
  'Hinge: soften the knees and push the hips straight back, flat back, until you feel the hamstrings stretch; the shins stay nearly vertical.',
  'Drive the hips forward to stand tall, glutes squeezed.',
  'Squat: sit down between your heels, knees forward and out, chest tall, to below parallel.',
  'Drive up through the whole foot, hips and chest rising together.',
  'Stand tall; repeat the pair.',
]);
for (const s of ['r', 'l']) { B.actFrom(meta, `hamstrings_${s}`, `glute_max_${s}`, 0.9); B.actFrom(meta, `biceps_${s}`, 'core', 0.5); }
B.actPhases(meta, { setup: 0.2, hinge: 0.8, up1: 1, squat: 0.7, up2: 1, reset: 0.2 });
meta.exercise.mistakes = [
  ['Squatting the hinge', 'In the hinge the hips go back and the knees stay soft; the shins stay nearly vertical.'],
  ['Hinging the squat', 'In the squat the knees travel forward and the chest stays tall.'],
  ['Rounding the back in the hinge', 'Keep a long, flat back; stop when the hamstrings are tight.'],
  ['Kettlebell drifting off the chest', 'Keep it pinned to the sternum with the elbows down.'],
  ['Knees caving in the squat', 'Push the knees out over the toes.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.kinematics = [
  { measure: 'Hip flexion', setup: '', peak: '', norm: 'Hinge about 70-90° with soft knees; squat 100-120° with the knees deep (clinical opinion)', sources: [] },
  { measure: 'Knee flexion', setup: '', peak: '', norm: 'Hinge 15-25°, squat 110-130°', sources: [] },
  { measure: 'Trunk inclination', setup: '', peak: '', norm: 'Hinge far forward, squat more upright', sources: [] },
  { measure: 'Tempo', setup: '', peak: '', norm: '', sources: [] },
];
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Body weight, hands on the hips for the hinge.', 'Squat to a box.'], progressions: ['Heavier kettlebell.', 'Pause in each bottom position.'] });
meta.checks = Object.assign({}, meta.checks, { measure: { name: 'hipFlexion', min: 0, max: 999 } });

const STANCE = 19.5, TOE = 16;
const GB = T.goblet(L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose);
const SQ = F.author({ stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 118, pitchBottom: -32, backBottom: -17, kneeOut: 1.5, spine: { l5: -4, t12: -3, t6: 0 }, arms: 'none', armsFn: GB.apply, lead: 1.5, settle: 0,
  depths: { stand: 0, s33: 0.33, s66: 0.66, bottom: 1, r50: 0.5 }, keyframes: [] }, meta);
const HG = F.author({ stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: +(process.env.HK ?? 22), pitchBottom: +(process.env.HP ?? -68), backBottom: +(process.env.HB ?? -21), kneeOut: 1, spine: { l5: 0, t12: 1, t6: 2 }, arms: 'none', armsFn: GB.apply, lead: 1.2, settle: 0,
  depths: { stand: 0, h33: 0.33, h66: 0.66, bottom: 1, hr50: 0.5 }, keyframes: [] }, meta);
const ex = SQ.ex;
ex.poses.sq = ex.poses.bottom; delete ex.poses.bottom;
for (const k of ['h33', 'h66', 'hr50']) ex.poses[k] = HG.poses[k];
ex.poses.hinge = HG.poses.bottom;
// stored leg channels (the IK contacts drive the legs): any key whose fitted channels left the joint limits takes the mean
// of its neighbours' channels
{ const lim = L.rig.byId, bad = (p) => ['hip_r', 'knee_r', 'ankle_r'].some((j) => Object.entries(p.ch[j] || {}).some(([c, v]) => lim[j].limits[c] && (v < lim[j].limits[c][0] || v > lim[j].limits[c][1])));
  const nb = { h33: ['stand', 'h66'], h66: ['h33', 'hinge'], hr50: ['stand', 'hinge'] };
  for (const [k, [a, b]] of Object.entries(nb)) if (bad(ex.poses[k])) for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) { const o = {}; for (const c of Object.keys(ex.poses[a].ch[j])) o[c] = r1((ex.poses[a].ch[j][c] + ex.poses[b].ch[j][c]) / 2); ex.poses[k].ch[j] = o; } }
ex.keyframes = B.kfs([[0, 'stand'], [0.6, 'stand'], [1.05, 'h33'], [1.5, 'h66'], [2.0, 'hinge'], [2.3, 'hinge'], [2.75, 'hr50'], [3.2, 'stand'], [3.75, 's33'], [4.3, 's66'], [4.9, 'sq'], [5.15, 'sq'], [5.75, 'r50'], [6.3, 'stand'], [DUR, 'stand']]);
for (const p of Object.values(ex.poses)) if (p.ch.head_c1 && p.ch.head_c1.flex < -28) p.ch.head_c1.flex = -28;
const KBP = B.chestBell(ex, 'stand');
ex.props = [KBP];
T.finishRef(ex);
const set = T.setKin(ex), Wt = L.fk(ex.poses.stand, ex.contacts), Wh = L.fk(ex.poses.hinge, ex.contacts), Ws = L.fk(ex.poses.sq, ex.contacts);
set('Hip flexion', 'setup', `≈${Math.round(ex.poses.stand.ch.hip_r.flex)}° standing`); set('Hip flexion', 'peak', `Hinge ≈${Math.round(ex.poses.hinge.ch.hip_r.flex)}°, squat ≈${Math.round(ex.poses.sq.ch.hip_r.flex)}°`);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `Hinge ≈${Math.round(F.kneeOf(Wh, 'r'))}°, squat ≈${Math.round(F.kneeOf(Ws, 'r'))}°`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `Hinge ≈${Math.round(F.trunkLean(Wh))}°, squat ≈${Math.round(F.trunkLean(Ws))}° forward`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', 'Hinge 1.4 s down, 0.3 s hold, 0.9 s up; squat 1.7 s down, 0.25 s pause, 1.15 s up');
D.measureRange(ex, meta, { pad: 8 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
console.log('legs: hinge pole', HG.report.pole, 'squat pole', SQ.report.pole);
B.gateChest(ex, KBP, { planted: ['leg_r', 'leg_l'] });
