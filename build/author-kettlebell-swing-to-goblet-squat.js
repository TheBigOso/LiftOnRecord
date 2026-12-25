// Kettlebell Swing to Goblet Squat:
// feet a little wider than the hips. One two-hand Russian swing (hike the
// bell back between the thighs with a hip hinge, snap the hips forward so the straight arms float it to chest height), then
// on the float bend the elbows and catch the bell by the horns against the chest, squat to below parallel with the chest
// up, stand, and lower the bell back to the hang in front of the thighs. Both feet planted. Bilateral. The swing keys are
// the kettlebell swing author's (b4-power hinge solve, captured); the goblet squat keys use the same family and feet
// (b4-power body) with the b7-10 goblet arms. The bell is the grip-changing kettlebell of src/gear/b8-39-kbgrip.js
// ('goblet': past the knuckles on the handle while the elbows are long, by the horns at the chest once they bend).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-39');
const { D, T } = B;

const meta = D.mkMeta('kettlebell-swing', {
  id: 'kettlebell-swing-to-goblet-squat', name: 'Kettlebell Swing to Goblet Squat', url: '',
  aliases: ['Kettlebell swing and goblet squat', 'Swing to goblet squat combo', 'Russian swing into goblet squat'],
  exercise: { type: 'Power and strength combination (swing, then squat)', bodyPart: 'Thighs and hips', secondaryBodyParts: ['Hips (glutes, hamstrings)', 'Lower back', 'Shoulders (front deltoid)', 'Core', 'Forearms (grip)'],
    mechanics: 'Compound (ballistic hip hinge, catch, then knee-and-hip squat)',
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], synergist: ['adductors_r', 'adductors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'forearm_flexors_l', 'biceps_r', 'biceps_l', 'lats_r', 'lats_l'] } },
  guides: [{ id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [60, 100], label: 'Swing: hinge, not squat' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 135], label: 'Squat below parallel' }],
});
const DUR = 7.6;
B.timeline(meta, DUR, [['setup', 'Stand, bell hanging', 0, 0.6], ['hike', 'Hike back', 0.6, 1.35, 'inhale'], ['swing', 'Snap the hips, float', 1.35, 2.08, 'exhale'], ['catch', 'Catch at the chest', 2.08, 2.6], ['squat', 'Goblet squat', 2.6, 4.3, 'inhale'], ['up', 'Drive up', 4.3, 5.5, 'exhale'], ['lower', 'Lower the bell to the hang', 5.5, 6.6], ['reset', 'Reset', 6.6, DUR]], [
  'Feet a little wider than the hips, a kettlebell held by the handle in both hands hanging in front of the thighs.',
  'Hike the bell back between the thighs with a hip hinge: flat back, soft knees, forearms against the inner thighs.',
  'Snap the hips forward to stand tall; the straight arms float the bell to chest height.',
  'As the bell floats, bend the elbows and pull it in to the chest, hands moving to the horns, elbows down.',
  'Squat down between the heels, chest tall, knees out, to below parallel.',
  'Drive up through the whole foot to stand tall.',
  'Lower the bell from the chest back to the hang with straight arms.',
  'Reset and repeat.',
]);
for (const s of ['r', 'l']) { B.actFrom(meta, `adductors_${s}`, `quads_${s}`, 0.6); B.actFrom(meta, `biceps_${s}`, 'core', 0.5); B.actFrom(meta, `ant_deltoid_${s}`, 'core', 0.6); }
B.actPhases(meta, { setup: 0.2, hike: 0.6, swing: 1, catch: 0.5, squat: 0.7, up: 1, lower: 0.4, reset: 0.2 });
meta.exercise.mistakes = [
  ['Squatting the swing', 'The swing is a hinge: hips back, shins nearly vertical; save the knee bend for the squat.'],
  ['Lifting the bell with the arms', 'The hip snap floats the bell; the arms only guide it.'],
  ['Catching the bell with a jolt on the chest', 'Bend the elbows early and pull the bell in as it floats.'],
  ['Kettlebell drifting off the chest in the squat', 'Keep it pinned to the sternum, elbows down.'],
  ['Rounding the back', 'Flat back in the hike and in the bottom of the squat.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.kinematics = [
  { measure: 'Hip flexion', setup: '', peak: '', norm: 'Swing: hinge about 70-100° with the knees soft; squat about 110-125° (clinical opinion)', sources: [] },
  { measure: 'Knee flexion', setup: '', peak: '', norm: 'Swing about 20-40°, squat about 110-130°', sources: [] },
  { measure: 'Arm swing', setup: '', peak: '', norm: 'Arms float to about chest height on the hip snap', sources: [] },
  { measure: 'Tempo', setup: '', peak: '', norm: '', sources: [] },
];
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Practise the swing and the goblet squat separately.', 'Lighter bell.'], progressions: ['Heavier bell.', 'Two swings before each squat.'] });
meta.checks = Object.assign({}, meta.checks, { measure: { name: 'kneeFlexion', min: 0, max: 999 }, stillJoints: [] });

const sw = D.runAuthor('kettlebell-swing');
const F = P.makeFamily({ toe: 12, half: 23 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const KN = +(process.env.KN ?? 112), PBT = +(process.env.PB ?? -30), SHX = +(process.env.SHX ?? 0);
const sp = (l5, t12, t6) => ({ l5, t12, t6 });
const gcfg = {
  g0: { feet: flat, knee: 4, pitch: 0, sc: { protract: 8, elevate: 4 } },
  g33: { feet: flat, knee: KN * 0.33, pitch: PBT * 0.4, shX: SHX + 2, spine: sp(-1, -1, 0), sc: { protract: 8, elevate: 4 } },
  g66: { feet: flat, knee: KN * 0.66, pitch: PBT * 0.75, shX: SHX + 1, spine: sp(-3, -2, 0), sc: { protract: 8, elevate: 4 } },
  gb: { feet: flat, knee: KN, pitch: PBT, shX: SHX, spine: sp(-4, -3, 0), sc: { protract: 8, elevate: 4 } },
};
const gp = {}; for (const [k, c] of Object.entries(gcfg)) { const b = P.body(F, c); delete b.__spec; gp[k] = b; }
const GB = T.goblet(gp.g0);
for (const k of Object.keys(gp)) { gp[k] = GB.apply(gp[k]); gp[k].ch.neck_c7 = { rot: 0, flex: r1(-P.trunkLean(L.fk(gp[k], F.contacts)) * 0.35) }; gp[k].ch.head_c1 = { rot: 0, flex: r1(-P.trunkLean(L.fk(gp[k], F.contacts)) * 0.4) }; }
// catch in-between: standing, elbows half bent, hands at chest height in front (between the swing top and the goblet)
const mid = clone(sw.poses.top);
for (const s of ['r', 'l']) { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) { const a = sw.poses.top.ch[`${j}_${s}`], b = gp.g0.ch[`${j}_${s}`]; if (!a || !b) continue; const o = {}; for (const c of Object.keys(b)) o[c] = r1(((a[c] ?? b[c]) + b[c]) / 2); mid.ch[`${j}_${s}`] = o; } }
const poses = Object.assign({}, sw.poses, gp, { catchMid: mid });
// swing keys up to the first float, then the catch, squat and lowering
const swk = sw.keyframes.filter((k) => k.t <= 2.08 + 1e-6);
const back = sw.keyframes.filter((k) => k.t >= 4.08 - 1e-6 && k.t <= 4.85 + 1e-6); // rise -> dip -> stand (bell back to the hang)

const keyframes = [...swk, { t: 2.32, pose: 'catchMid' }, { t: 2.6, pose: 'g0' }, { t: 3.15, pose: 'g33' }, { t: 3.7, pose: 'g66' }, { t: 4.3, pose: 'gb' }, { t: 4.5, pose: 'gb' }, { t: 5.0, pose: 'g66' }, { t: 5.5, pose: 'g0' }, { t: 6.05, pose: 'catchMid' }, { t: 6.6, pose: 'stand' }, { t: DUR, pose: 'stand' }];
void back;
const used = new Set(keyframes.map((k) => k.pose)); for (const k of Object.keys(poses)) if (!used.has(k)) delete poses[k];
const KBP = B.kbGrip('kb', { grip839: 'goblet', f0: 60, f1: 105 });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [KBP]));
const W = (n) => L.fk(poses[n], F.contacts), Wb = W('back'), Wt = W('top'), Wg = W('gb');
const set = T.setKin(ex);
const armAng = (Wx) => { const d = V.sub(Wx.wrist_r.p, Wx.shoulder_r.p); return Math.round(Math.atan2(d[0], -d[1]) * 180 / Math.PI); };
set('Hip flexion', 'setup', `Swing ≈${Math.round(poses.back.ch.hip_r.flex)}° at the bottom of the hike`); set('Hip flexion', 'peak', `Squat ≈${Math.round(poses.gb.ch.hip_r.flex)}°`);
set('Knee flexion', 'setup', `Swing ≈${Math.round(P.kneeOf(Wb, 'r'))}° in the hike`); set('Knee flexion', 'peak', `Squat ≈${Math.round(P.kneeOf(Wg, 'r'))}°`);
set('Arm swing', 'setup', `Arms ${-armAng(Wb)}° behind vertical in the hike`); set('Arm swing', 'peak', `Arms ≈${armAng(Wt)}° forward at the float, then the catch`);
set('Tempo', 'setup', 'Stand 0.6 s, hike 0.75 s, swing 0.7 s'); set('Tempo', 'peak', 'Catch 0.5 s, squat 1.7 s down, 0.2 s pause, 1.0 s up, 1.1 s back to the hang');
D.measureRange(ex, meta, { pad: 8 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], maxJump: 30, holds: [{ type: 'grip', params: KBP.params }] });
