// Squat to Leg Extension: stand
// tall, feet hip width, hands together at the chest; squat to about thigh-parallel, stand up, then shift onto the left
// leg, lift the right knee and straighten the right leg out in front (a controlled front kick / standing leg
// extension), pause and set the foot back down. Authored on the right leg (the player mirrors). Same squat and
// single-leg engine as author-cable-squat-side-leg-kick.js (lunge.js makeFamily), without the cable, the kick in the
// sagittal plane.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const X = require('./families/b6-12');
const M = require('./families/b7-05');

const ID = 'squat-to-leg-extension';
const meta = M.meta({
  id: ID, name: 'Squat to Leg Extension', url: '',
  aliases: ['Squat to front kick', 'Squat and knee extension kick', 'Bodyweight squat with leg extension'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes, hip flexors)', 'Core'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (squat plus a standing hip flexion and knee extension)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['hip_flexors_r', 'adductors_r', 'adductors_l', 'hamstrings_l'], stabilizer: ['glute_med_l', 'core', 'obliques_l', 'calves_l'], lengthened: ['hamstrings_r'] },
  notes: { quads_r: 'Extend the knees out of the squat, then straighten the lifted knee in the kick (clinical opinion).', quads_l: 'Extend the knees out of the squat and hold the standing knee (clinical opinion).', glute_max_r: 'Drives the squat up (Contreras 2015).', glute_max_l: 'Drives the squat up (Contreras 2015).', hip_flexors_r: 'Lift the right thigh in front for the kick (clinical opinion).', adductors_r: 'Assist hip extension in the squat (clinical opinion).', adductors_l: 'Assist hip extension in the squat (clinical opinion).', hamstrings_l: 'Assist hip extension (clinical opinion).', glute_med_l: 'Holds the pelvis level while standing on the left leg (Boren 2011).', core: 'Keeps the trunk tall through the kick (clinical opinion).', obliques_l: 'Steady the trunk on one leg (clinical opinion).', calves_l: 'Balance on one leg (clinical opinion).', hamstrings_r: 'Lengthen as the right knee straightens in front (clinical opinion).' },
  breathing: { pattern: 'Inhale on the way down, exhale standing up and through the kick.', cadence: 'About 1.3 s down, 1.1 s up, 0.9 s kick, 0.4 s pause, 0.9 s back' },
  rx: { reps: '8-12 per side', tempo: 'Controlled', progression: 'Slower kick and longer pause, then a light ankle weight' },
  phases: [
    { id: 'setup', label: 'Stand', end: 0.6, cue: 'Stand tall, feet hip width, hands together at the chest.', w: 0.1 },
    { id: 'squat', label: 'Squat down', end: 1.9, breath: 'inhale', cue: 'Breathe in and sit back and down until the thighs are about level.', w: 0.7 },
    { id: 'up', label: 'Stand up', end: 3.0, breath: 'exhale', cue: 'Drive up through the whole foot to standing.', w: 0.7 },
    { id: 'kick', label: 'Leg extension', end: 3.9, breath: 'exhale', cue: 'Shift onto the left leg, lift the right knee and straighten the leg out in front.', w: 1 },
    { id: 'hold', label: 'Pause', end: 4.3, cue: 'Pause with the leg long and the trunk tall.', w: 1 },
    { id: 'down', label: 'Foot back down', end: 5.2, breath: 'inhale', cue: 'Bend the knee and set the foot back down beside the left foot.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.6, cue: 'Settle on both feet; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Leaning back to kick higher', 'Kick only as high as you can with the trunk tall.'], ['Knees caving in the squat', 'Push the knees out over the toes.'], ['Snapping the knee straight', 'Straighten the knee under control.'], ['Rushing the foot back down', 'Lower the leg with control.']],
  kin: [['Stance', 'Feet about hip width (clinical opinion)', []], ['Knee flexion', 'Squat to about thigh-parallel, 90-110 degrees (clinical opinion; Contreras 2015)', ['contreras2015']], ['Leg extension', 'Thigh raised in front, knee straightened (clinical opinion)', []], ['Balance', 'Standing on the left leg with the pelvis level (Boren 2011)', ['boren2011']], ['Tempo', 'Squat, stand, kick, pause, return (clinical opinion)', []]],
  safety: { cautions: ['Hold a wall or chair if balance on one leg is unsteady.'], modify: ['Knee discomfort: shallower squat.', 'Smaller kick.'], regressions: ['Bodyweight squat.', 'Standing knee raise.'], progressions: ['Jump squat to kick.', 'Light ankle weight.'] },
  act: { quads_r: [0.1, 0.75], quads_l: [0.1, 0.7], glute_max_r: [0.1, 0.55], glute_max_l: [0.1, 0.55], hip_flexors_r: [0.05, 0.5], adductors_r: [0.05, 0.25], adductors_l: [0.05, 0.25], hamstrings_l: [0.05, 0.25], glute_med_l: [0.15, 0.45], core: [0.12, 0.3], obliques_l: [0.08, 0.25], calves_l: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 90] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 3.0, to: 3.9, label: 'Right leg extends in front' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const HALF = 12, TOE = 8;
const F = makeFamily({ toe: TOE, half: HALF });
const KNEE_S = 95, PITCH_S = -34, HIPK = 62, ROLL = 4;
const flat = (s, o = {}) => Object.assign({ c: 'flat', x: 0, z: s === 'r' ? HALF : -HALF }, o);
const clasp = (p) => X.claspArms(p);
function squatKey(u) {
  const spec = F.rootY({ root: [r1(-12 * u), 80, 0], pitch: r1(PITCH_S * u), spine: { l5: r1(-3 * u), t12: r1(2 * u), t6: r1(3 * u) }, feet: { r: flat('r'), l: flat('l') } }, 5 + (KNEE_S - 5) * u, 'r');
  const arms = (p0) => { const p = clasp(p0); const lean = -PITCH_S * u; p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.2) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.22) }; return p; };
  return F.pose(Object.assign(spec, { arms }));
}
function onLeft(kick, rollDeg, shiftZ) {
  const spec = F.rootY({ root: [0, 88, r1(-shiftZ)], pitch: 0, rot: { roll: r1(rollDeg) }, spine: { l5: 0, t12: 0, t6: 0 }, feet: { l: flat('l'), r: flat('r', { lift: 4, w: 0 }) } }, 9, 'l');
  const p = F.pose(Object.assign(spec, { arms: clasp }));
  if (kick > 0) { // knee lifts first (thigh up, knee bent), then the knee straightens in front
    const lift = Math.min(1, kick / 0.5), ext = Math.max(0, Math.min(1, (kick - 0.5) / 0.5));
    p.ch.hip_r = { flex: r1(HIPK * lift + 4 * (kick > 1 ? kick - 1 : 0) * 10), abd: 2, rot: 0 }; p.ch.knee_r = { flex: r1(12 + 78 * lift - 84 * ext) }; p.ch.ankle_r = { dorsi: r1(-15 + 20 * ext) };
  }
  return p;
}
const rollSign = (() => { const a = F.fk(onLeft(0, ROLL, 0)).head_c1.p[2], b = F.fk(onLeft(0, -ROLL, 0)).head_c1.p[2]; return a < b ? 1 : -1; })();
const stand = F.pose(Object.assign(F.stand({ r: flat('r'), l: flat('l') }, { knee: 6 }), { arms: clasp }));
const poses = {
  stand, d1: squatKey(0.35), d2: squatKey(0.7), bottom: squatKey(1), bottomS: squatKey(1.015),
  shift: onLeft(0, rollSign * ROLL * 0.3, 4), k50: onLeft(0.5, rollSign * ROLL * 0.6, 5), kick: onLeft(1, rollSign * ROLL, 6), kickS: onLeft(1.04, rollSign * ROLL * 1.05, 6),
};
for (const p of Object.values(poses)) p.root.rot = { pitch: p.root.rot.pitch ?? 0, roll: p.root.rot.roll ?? 0 };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const [a1, a2] = X.easeTimes([0.35, 0.7], ph.squat.start, ph.squat.end - 0.15), [b1, b2] = X.easeTimes([0.3, 0.65], ph.up.start, ph.up.end - 0.1);
const kick = ph.kick, ho = ph.hold, dn = ph.down;
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.setup.end, pose: 'stand' }, { t: a1, pose: 'd1' }, { t: a2, pose: 'd2' }, { t: +(ph.squat.end - 0.15).toFixed(3), pose: 'bottom' }, { t: +(ph.squat.end - 0.05).toFixed(3), pose: 'bottomS' }, { t: ph.squat.end, pose: 'bottom' },
  { t: b1, pose: 'd2' }, { t: b2, pose: 'd1' }, { t: +(ph.up.end - 0.04).toFixed(3), pose: 'stand' }, { t: +(kick.start + 0.04).toFixed(3), pose: 'stand' }, { t: +(kick.start + 0.2).toFixed(3), pose: 'shift' }, { t: +(kick.start + 0.48).toFixed(3), pose: 'k50' },
  { t: kick.end, pose: 'kick' }, { t: +((ho.start + ho.end) / 2).toFixed(3), pose: 'kickS' }, { t: ho.end, pose: 'kick' }, { t: +(dn.start + 0.35).toFixed(3), pose: 'k50' }, { t: +(dn.start + 0.62).toFixed(3), pose: 'shift' }, { t: +(dn.end - 0.04).toFixed(3), pose: 'stand' }, { t: D, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
const Ws = F.fk(stand), Wb = F.fk(poses.bottom), Wk = F.fk(poses.kick);
let kickFoot = 1e9;
const rep = X.scan(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz) => { if ((pz.ik.leg_r.weight ?? 1) < 0.5 && (pz.ik.ball_r?.weight ?? 0) < 0.5) kickFoot = Math.min(kickFoot, H.bottomOf(W, 'foot_r')); } });
const set = H.setKin(ex), d = M.deg;
const legUp = (W) => 90 - V.angle(V.sub(W.ankle_r.p, W.hip_r.p), [1, 0, 0]);
set('Stance', 'setup', `Ankles ${2 * HALF} cm apart, toes out ${TOE}°`); set('Stance', 'peak', 'Back to the same spot after the kick');
set('Knee flexion', 'setup', d(F.kneeOf(Ws, 'r'))); set('Knee flexion', 'peak', `${d(F.kneeOf(Wb, 'r'))} R / ${d(F.kneeOf(Wb, 'l'))} L at the bottom; trunk ${d(F.trunkLean(Wb))} forward`);
set('Leg extension', 'setup', 'Both feet down'); set('Leg extension', 'peak', `Right hip ${d(poses.kick.ch.hip_r.flex)}, knee ${d(F.kneeOf(Wk, 'r'))}; foot ${r1(Wk.ankle_r.p[1])} cm up in front`);
set('Balance', 'setup', 'Both feet'); set('Balance', 'peak', 'On the left leg during the kick');
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', '1.3 s down, 1.1 s up, 0.9 s knee lift and extension, 0.4 s pause, 0.9 s back');
const pk = Math.max(F.kneeOf(Wb, 'r'), F.kneeOf(Wb, 'l'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log(`${ID}: wrote ${L.write(ex)}\n  knee ${r1(pk)} kick ${r1(legUp(Wk))} kickFoot ${r1(kickFoot)}\n  ${JSON.stringify(rep)}`);
X.gate(ID, rep, poses, { extra: [kickFoot < 0.5 && `kicking foot scuffs ${r1(kickFoot)}`] });
