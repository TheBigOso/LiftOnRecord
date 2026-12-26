// Narrow to Normal Squat: stand
// with the feet close together, arms reaching forward. Squat with the narrow stance (knees forward over the toes, hips
// back), stand, step the right foot out to a normal hip-to-shoulder-width stance and squat again, stand, step the right
// foot back in. Authored stepping out with the right foot (the player mirrors it; alternate sides in practice). The
// standing foot stays planted; the stepping foot is planted whenever it is on the floor. Lunge / single family feet (flat
// feet on contacts, swing foot at weight 0) with root height from the wanted knee angle.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeSingle, com } = require('./families/single');
const P = require('./families/b8-64');
const ID = 'narrow-to-normal-squat';
const both = P.M.both;
const meta = P.meta({
  id: ID, name: 'Narrow to Normal Squat', url: '',
  aliases: ['Narrow and normal stance squat', 'Close-stance to hip-width squat', 'Step-out squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Calves', 'Core'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', side: 'alternating',
  muscles: { target: both('quads', 'glute_max'), synergist: both('adductors', 'hamstrings', 'calves'), stabilizer: ['core', ...both('glute_med', 'spinal_extensors')] },
  notes: { quads: 'Main knee extensors; the narrow stance shifts a little more work to the quadriceps (clinical opinion).', glute_max: 'Extends the hips out of the bottom (clinical opinion).', adductors: 'Assist hip extension, more in the wider stance (clinical opinion).', hamstrings: 'Assist hip extension (clinical opinion).', calves: 'Steady the shins, more with the knees forward in the narrow squat (clinical opinion).', core: 'Keeps the trunk braced (clinical opinion).', glute_med: 'Holds the pelvis level during the step (clinical opinion).', spinal_extensors: 'Hold the back flat (clinical opinion).' },
  breathing: { pattern: 'Inhale on the way down, exhale as you stand; breathe normally during the step.', cadence: 'About 1.2 s down, 1 s up per squat' },
  rx: { reps: '6-10 per side (one narrow and one normal squat each)', tempo: 'About 1.2 s down, 1 s up', progression: 'Deeper squats, then hold a dumbbell at the chest' },
  phases: [
    { id: 'setup', label: 'Feet together', end: 0.5, cue: 'Stand with the feet close together, arms reaching forward.', w: 0.1 },
    { id: 'narrow', label: 'Narrow squat', end: 2.9, breath: 'inhale', cue: 'Sit the hips back and down, knees forward over the toes, heels down; stand.', w: 1 },
    { id: 'stepOut', label: 'Step out', end: 3.8, cue: 'Step the right foot out to about hip-to-shoulder width.', w: 0.3 },
    { id: 'normal', label: 'Normal squat', end: 6.2, breath: 'inhale', cue: 'Squat again with the wider stance, knees over the toes; stand.', w: 1 },
    { id: 'stepIn', label: 'Step in', end: 7.1, cue: 'Step the right foot back in beside the left.', w: 0.3 },
    { id: 'reset', label: 'Stand tall', end: 7.6, cue: 'Stand tall; next time step out with the left.', w: 0.1 },
  ],
  mistakes: [['Heels lifting in the narrow squat', 'Sit the hips back and keep the weight over the whole foot; squat less deep.'], ['Knees caving in', 'Keep the knees over the 2nd-3rd toe.'], ['Rounding the back', 'Chest up, arms reaching forward.'], ['Rushing the step', 'Step out and in with control, then squat.']],
  kin: [['Stance width', 'Feet close together, then about hip-to-shoulder width (clinical opinion)', []], ['Knee flexion', 'About 90-100 degrees at the bottom (clinical opinion)', []], ['Trunk inclination', 'Moderate forward lean, more in the narrow squat (clinical opinion)', []], ['Tempo', 'About 1.2 s down, 1 s up (clinical opinion)', []]],
  sources: ['zawadka2020', 'straub2024'],
  safety: { cautions: ['Knee pain: squat to a shallower depth.'], modify: ['Squat to a chair or box.'], regressions: ['Bodyweight squat, one stance only.'], progressions: ['Goblet dumbbell squat with the same stances.', 'Pause at the bottom.'] },
  act: { quads: [0.08, 0.8], glute_max: [0.06, 0.7], adductors: [0.05, 0.4], hamstrings: [0.05, 0.3], calves: [0.1, 0.35], core: [0.12, 0.35], glute_med: [0.1, 0.4], spinal_extensors: [0.1, 0.35] },
  cam: 'threeQuarter',
  guides: [{ id: 'step', kind: 'path', joint: 'ankle_r', from: 2.9, to: 3.8, label: 'Right foot steps out' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 0 } },
});

const F = makeSingle({ toe: 8, half: 7 });
const NZ = 7, WIDE = +(process.env.WIDE || 31);          // narrow: ankles 14 cm apart; normal: right ankle WIDE cm from the left
const ZR = { n: NZ, w: r1(-NZ + WIDE) }, CZ = { n: 0, w: r1((ZR.w - NZ) / 2) };
const KB = +(process.env.KB || 95);
// squat key at depth f (0 standing .. 1 bottom), stance 'n' | 'w'
function squat(st, f) {
  const spec = { root: [r1(-14 * f), 80, CZ[st]], pitch: r1(-(st === 'n' ? 34 : 28) * f), spine: { l5: r1(-3 * f), t12: r1(2 * f), t6: r1(3 * f) },
    feet: { r: { c: 'flat', x: 0, z: ZR[st] }, l: { c: 'flat', x: 0, z: -NZ } }, arms: F.armsForward };
  const s = F.rootY(spec, Math.max(3, KB * f), 'r');
  return F.pose(s);
}
// step: weight shifted over the left foot, right foot lifted `lift` cm at z
function step(z, lift, shift) {
  const spec = { root: [0, 80, r1(shift)], pitch: 0, spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0, z: r1(z), lift, w: 0, pitch: 2 }, l: { c: 'flat', x: 0, z: -NZ } }, arms: F.armsForward };
  return F.pose(F.rootY(spec, 5, 'l'));
}
const poses = {};
for (const st of ['n', 'w']) for (const [k, f] of [['Stand', 0], ['25', 0.25], ['55', 0.55], ['80', 0.8], ['Bot', 1], ['Up50', 0.5]]) poses[`${st}${k}`] = squat(st, f);
poses.shiftL = step(NZ, 0.8, -6);
poses.lift1 = step(r1(NZ + WIDE * 0.15), 6, -7);
poses.lift2 = step(r1(NZ + (ZR.w - NZ) * 0.7), 6, -5);
poses.lift3 = step(ZR.w, 0.8, 0);
poses.back1 = step(r1(ZR.w - (ZR.w - NZ) * 0.3), 6, -5);
poses.back2 = step(r1(NZ + 2), 5, -7);
poses.back3 = step(NZ, 0.8, -3);
const sq = (st, t0) => [[t0 + 0.3, `${st}25`], [t0 + 0.6, `${st}55`], [t0 + 0.9, `${st}80`], [t0 + 1.2, `${st}Bot`], [t0 + 1.4, `${st}Bot`], [t0 + 1.9, `${st}Up50`], [t0 + 2.4, `${st}Stand`]];
const keys = [[0, 'nStand'], [0.5, 'nStand'], ...sq('n', 0.5), [3.05, 'shiftL'], [3.25, 'lift1'], [3.45, 'lift2'], [3.65, 'lift3'], [3.8, 'wStand'], ...sq('w', 3.8), [6.35, 'lift3'], [6.55, 'back1'], [6.75, 'back2'], [6.95, 'back3'], [7.1, 'nStand'], [7.6, 'nStand']];
const keyframes = keys.map(([t, pose]) => ({ t: +t.toFixed(2), pose }));
const ex = P.M.module_(meta, F.contacts, poses, keyframes);
P.setMeasure(ex, 'kneeFlexion', 4);
const rep = F.report(ex);
// centre of mass over the left foot while the right foot is up
const comOff = Math.max(...['lift1', 'lift2', 'back1', 'back2'].map((n) => { const W = F.fk(poses[n]); return Math.abs(com(W)[2] - W.ankle_l.p[2]); }));
const set = P.M.setKin(ex), Wn = F.fk(poses.nBot), Ww = F.fk(poses.wBot), Ws = F.fk(poses.nStand);
set('Stance width', 'setup', `Ankles ${2 * NZ} cm apart`); set('Stance width', 'peak', `Ankles ${WIDE} cm apart after the step`);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wn, 'r'))}° in both squats`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wn))}° narrow, ≈${Math.round(F.trunkLean(Ww))}° normal`);
set('Tempo', 'setup', 'Stand 0.5 s'); set('Tempo', 'peak', 'Each squat 1.2 s down, 0.2 s pause, 1 s up; steps about 0.8 s');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} comOff ${comOff.toFixed(1)} lim ${JSON.stringify(P.limits(poses))}`);
P.fail(ID, [rep.slide > 0.05 && 'planted foot slides', rep.floor < -0.5 && 'below the floor', P.limits(poses).length && 'joint limits']);
