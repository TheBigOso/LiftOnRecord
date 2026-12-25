// Weighted Counterbalanced Squat: feet about hip width, a weight plate held by
// its rim at 3 and 9 o'clock with the arms straight out in front at shoulder height. The plate acts as a counterweight, so
// the trunk stays fairly upright while the hips sit down to a deep squat (knees about 110 degrees), then stand. Feet stay
// planted. Bilateral. Squat family (build/families/squat.js) with the arms solved on the plate rim (gear-bars.js armTo).
const M = require('./families/b7-32');
const { L } = M;
const { V, r1 } = L;
const F = require('./families/squat');
const GB = require('./families/gear-bars');

const PD = 45, TH = 4, GW = GB.plateGripWidth(PD);
const meta = M.meta({
  id: 'weighted-counterbalanced-squat', name: 'Weighted Counterbalanced Squat', url: '',
  aliases: ['Plate counterbalance squat', 'Counterweight squat'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders'], equipment: ['Weight plate'],
  side: 'bilateral',
  muscles: { target: both('quads', 'glute_max'), synergist: both('adductors', 'hamstrings', 'calves'), stabilizer: ['core', ...both('spinal_extensors', 'ant_deltoid', 'upper_traps')] },
  notes: { quads: 'Knee extensors lower and raise the body; the deep squat loads them through a long range.', glute_max: 'Hip extensors drive out of the bottom.', adductors: 'Adductor magnus assists hip extension in the deep squat.', hamstrings: 'Co-contract to steady the knees.', calves: 'Steady the shins over the feet.', core: 'Keeps the trunk braced against the plate out in front.', spinal_extensors: 'Hold the trunk upright; the counterweight lets the hips sit lower with less forward lean.', ant_deltoid: 'Hold the plate straight out in front at shoulder height.', upper_traps: 'Steady the shoulder blades under the plate.' },
  breathing: { pattern: 'Inhale and brace as you sit down, exhale as you stand.', cadence: 'About 2 s down, short pause, 1.5 s up' },
  rx: { reps: '10-15', load: 'A light plate (5-10 kg) is enough as a counterweight', progression: 'Slower lowering, then a heavier plate or a goblet squat' },
  phases: [
    { id: 'setup', label: 'Stand, plate out', end: 0.8, cue: 'Stand tall, feet hip width, plate held at the rim with straight arms at shoulder height.', w: 0.15 },
    { id: 'lower', label: 'Sit down', end: 2.8, breath: 'inhale', cue: 'Sit straight down between the heels, chest up, plate staying at shoulder height.', w: 0.75 },
    { id: 'bottom', label: 'Bottom', end: 3.1, cue: 'Thighs below parallel, heels down, knees over the toes.', w: 0.85 },
    { id: 'rise', label: 'Stand up', end: 4.6, breath: 'exhale', cue: 'Drive through the whole foot to stand tall.', w: 1 },
    { id: 'reset', label: 'Reset', end: 5.4, cue: 'Keep the arms straight; repeat.', w: 0.15 },
  ],
  mistakes: [['Heels lifting', 'Sit back a little more and keep the whole foot down.'], ['Arms dropping', 'Keep the plate at shoulder height through the rep.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Rounding the low back at the bottom', 'Stop just before the pelvis tucks under.']],
  kin: [['Knee flexion', 'Deep squat, about 100-120 degrees (Straub 2024)', ['straub2024']], ['Hip flexion', 'Hips below the knees at the bottom (clinical opinion)', []], ['Trunk inclination', 'Fairly upright; a load held in front lets the trunk stay more upright, as in the front squat (Gullett 2009)', ['frontsquat2009']], ['Plate', 'Arms straight at shoulder height', []], ['Tempo', 'Controlled, about 2 s down (clinical opinion)', []]],
  sources: ['lorenzetti2018'],
  safety: { modify: ['Knee or hip pain: squat only as deep as is pain free.', 'Shoulder fatigue: hold the plate at the chest (goblet style).'], regressions: ['Bodyweight squat with the arms forward.', 'Box squat.'], progressions: ['Heavier plate.', 'Goblet squat.', 'Slow 3 s lowering.'] },
  act: { quads: [0.1, 0.8], glute_max: [0.08, 0.7], adductors: [0.06, 0.45], hamstrings: [0.06, 0.3], calves: [0.1, 0.3], core: [0.15, 0.4], spinal_extensors: [0.12, 0.4], ant_deltoid: [0.3, 0.45], upper_traps: [0.15, 0.25] },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 120], label: 'Deep squat' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 100, max: 120 } },
});
function both(...ids) { return ids.flatMap((i) => [`${i}_r`, `${i}_l`]); }

const state = {};
let worst = 0;
// plate rim grips straight out in front of the shoulders at about shoulder height, palms facing in, thumbs up
function armsPlate(p) {
  const W = L.fk(p), S = W.shoulder_r.p;
  const g = [r1(S[0] + +(process.env.REACH || 58)), r1(S[1] - 5), r1(GW / 2)];
  p.ch.sc_r = { protract: 8, elevate: 4 }; p.ch.sc_l = { protract: 8, elevate: 4 };
  const q = GB.armTo(p, g, { grip: 'handle', thumb: [0, 1, 0], palm: [0, 0, -1], guesses: state.g ? [state.g] : undefined, mirror: true });
  worst = Math.max(worst, q.__err); state.g = GB.guessOf(q); delete q.__err; delete q.__cost;
  return q;
}
const KB = +(process.env.KB || 112);
const { ex, report: r, poses } = F.author({
  stance: 12, toe: 14, footX: 0, rootX: 0, kneeTop: 6, kneeBottom: KB, pitchTop: 0, pitchBottom: +(process.env.PB || -30), backBottom: +(process.env.BB || -20), kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 2 }, armsFn: armsPlate, lead: 1.4, settle: 0.4,
  depths: { stand: 0, d25: 0.25, d50: 0.5, d75: 0.75, bottom: 1, r50: 0.5, r85: 0.15 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'd25' }, { t: 1.8, pose: 'd50' }, { t: 2.3, pose: 'd75' }, { t: 2.8, pose: 'bottom' },
    { t: 2.95, pose: 'bottomSettle' }, { t: 3.1, pose: 'bottom' }, { t: 3.85, pose: 'r50' }, { t: 4.35, pose: 'r85' }, { t: 4.6, pose: 'stand' }, { t: 5.4, pose: 'stand' }],
}, meta);
ex.props = [GB.plateProp({ two: true, D: PD, thick: TH })];
const tl = L.R.buildTimeline(ex); const pl = { width: [1e9, -1e9], clear: { d: 1e9 }, minY: 1e9 };
for (let i = 0; i <= 200; i++) { const t = (i / 200) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const d = GB.plateAt(W, { two: true, D: PD, thick: TH }); pl.width = [Math.min(pl.width[0], d.width), Math.max(pl.width[1], d.width)]; const c = GB.plateClear(W, { two: true, D: PD, thick: TH }, /^(hand|thumb|forearm)_/); if (c.d < pl.clear.d) pl.clear = { d: r1(c.d), id: c.id, t: r1(t) }; pl.minY = Math.min(pl.minY, d.c[1] - PD / 2); }
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(r.Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}°`);
set('Plate', 'setup', `${PD} cm plate held at 3 and 9 o'clock (${r1(GW)} cm between the grips), arms straight at shoulder height`); set('Plate', 'peak', `Grip width steady within ${r1(pl.width[1] - pl.width[0])} cm; plate at least ${pl.clear.d} cm off the body`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.5 s up');
delete r.Wb; delete r.Wt;
console.log(`Weighted Counterbalanced Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)} armErr ${worst} plate ${JSON.stringify(pl)}`);
if (worst > 0.6) { console.error('FAIL: hands off the plate'); process.exitCode = 1; }
if (pl.width[1] - pl.width[0] > 1.2) { console.error('FAIL: grip width varies'); process.exitCode = 1; }
if (pl.clear.d < 0 || pl.minY < 0) { console.error('FAIL: plate into the body or the floor'); process.exitCode = 1; }
