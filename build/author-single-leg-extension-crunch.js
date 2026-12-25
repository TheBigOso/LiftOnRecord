// Single Leg Extension Crunch:
// the seated in-and-out one leg at a time. Sitting on a mat leaning back on the hands (planted behind the hips), both
// knees drawn in toward the chest with the feet hovering. Extend the right leg out long just off the floor as the trunk
// leans back a little, then pull it back in and curl up to meet it; then the left leg. The other leg holds the tuck. Built
// on the seated lean-back solve of author-weighted-leg-extension-crunch.js (b8-26.js SEAT): buttocks pinned on the mat,
// hands planted (arm contacts), legs FK.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const M = require('./families/b8-26');
const meta = G.meta({
  id: 'single-leg-extension-crunch', name: 'Single Leg Extension Crunch', url: '',
  aliases: ['Seated single-leg in-and-out', 'Alternating seated leg extension crunch', 'Seated one-leg tuck and extend'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Hip flexors', 'Obliques'], equipment: ['Mat'],
  mechanics: 'Compound (hip and trunk flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['core', ...G.both('hip_flexors')], synergist: [...G.both('obliques'), ...G.both('quads')], stabilizer: [...G.both('triceps'), ...G.both('post_deltoid')], lengthened: G.both('spinal_extensors') },
  notes: { core: 'Rectus abdominis holds the lean-back and curls the trunk toward the returning knee (Escamilla 2006).', hip_flexors_r: 'Hold the tucked leg up and pull the extended leg back in.', hip_flexors_l: 'Hold the tucked leg up and pull the extended leg back in.', obliques_r: 'Keep the pelvis level as the legs alternate.', obliques_l: 'Keep the pelvis level as the legs alternate.', quads_r: 'Straighten the knee on the way out.', quads_l: 'Straighten the knee on the way out.', triceps_r: 'Prop the trunk on the hands.', triceps_l: 'Prop the trunk on the hands.', post_deltoid_r: 'Hold the arms behind the body.', post_deltoid_l: 'Hold the arms behind the body.', spinal_extensors_r: 'Lengthen as the trunk curls.', spinal_extensors_l: 'Lengthen as the trunk curls.' },
  breathing: { pattern: 'Inhale as a leg extends, exhale as it comes back in.', cadence: 'About 1 s out, 1 s in per leg' },
  rx: { reps: '10-12 per leg', tempo: '1-0-1-0', progression: 'Both legs together, then hands lifted' },
  phases: [
    { id: 'setup', label: 'Lean back, knees in', end: 0.6, cue: 'Sit leaning back on your hands, both knees pulled in, feet just off the floor.', w: 0.5 },
    { id: 'outR', label: 'Right leg out', end: 1.6, breath: 'inhale', cue: 'Extend the right leg long just off the floor as you lean back a little.', w: 0.7 },
    { id: 'inR', label: 'Right knee in, crunch', end: 2.6, breath: 'exhale', cue: 'Pull the right knee back in and curl the trunk up to meet it.', w: 1 },
    { id: 'outL', label: 'Left leg out', end: 3.6, breath: 'inhale', cue: 'Extend the left leg; the right knee stays tucked.', w: 0.7 },
    { id: 'inL', label: 'Left knee in, crunch', end: 4.6, breath: 'exhale', cue: 'Pull the left knee in and curl up.', w: 1 },
    { id: 'reset', label: 'Tuck', end: 5.0, cue: 'Both knees in, feet hovering; repeat.', w: 0.5 },
  ],
  mistakes: [['Feet touching down', 'Keep the feet hovering throughout.'], ['Arching the low back as the leg goes out', 'Ribs down; keep the extended leg higher.'], ['Collapsing onto the hands', 'Keep the chest lifted and the shoulders down.'], ['Rushing', 'One smooth second out, one in.']],
  kin: [['Hip flexion', 'Tucked leg about 110-120 degrees; extended leg about 45-50 degrees (clinical opinion)', []], ['Knee flexion', 'From about 100 degrees tucked to near straight (clinical opinion)', []], ['Trunk', 'Leaned back about 40-50 degrees, curls up as the knee comes in (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: keep the extended leg higher or rest the other foot on the floor.'], modify: ['Other foot on the floor.'], regressions: ['Seated knee tuck with one foot down.'], progressions: ['Both legs together (leg extension crunch).', 'Hands lifted off the floor.'] },
  act: { core: [0.3, 0.65], hip_flexors_r: [0.3, 0.6], hip_flexors_l: [0.3, 0.6], obliques_r: [0.15, 0.32], obliques_l: [0.15, 0.32], quads_r: [0.15, 0.3], quads_l: [0.15, 0.3], triceps_r: [0.2, 0.15], triceps_l: [0.2, 0.15], post_deltoid_r: [0.15, 0.12], post_deltoid_l: [0.15, 0.12] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }],
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.6, label: 'Right leg extends' }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});
const S = M.SEAT;
const TUCK = { hip: 112, knee: 100 }, OUT = { hip: 50, knee: 8, dorsi: -10 };
const lerp = (a, b, f) => a + (b - a) * f;
// f: 0 = both tucked (lean 40, curl 18), 1 = right leg out (lean 47, curl 8); side 'l' mirrors the legs
function at(f, side = 'r', crunch = 0) {
  const ext = { hip: lerp(TUCK.hip, OUT.hip, f), knee: lerp(TUCK.knee, OUT.knee, f), abd: S.ABD, dorsi: lerp(S.DORSI, OUT.dorsi, f) };
  const tuck = { hip: TUCK.hip + 4 * crunch, knee: TUCK.knee, abd: S.ABD };
  const lean = lerp(40, 47, f) - 3 * crunch, curl = lerp(18, 8, f) + 4 * crunch;
  return side === 'r' ? S.body(lean, curl, ext.hip, ext.knee, tuck) : (() => { const p = S.body(lean, curl, tuck.hip, tuck.knee, ext); return p; })();
}
// legs as the side wants: body(lean, curl, hipR, kneeR, legL); right ext -> pass ext as right; fix dorsi of the moving leg
function key(f, side, crunch = 0) {
  const p = at(f, side, crunch), s = side;
  p.ch[`ankle_${s}`] = { dorsi: r1(lerp(S.DORSI, OUT.dorsi, f)) };
  return p;
}
const SH = S.seatedHands(key(1, 'r'));
const pose = (f, side, c) => SH.armsOn(key(f, side, c));
const poses = { tuck: pose(0, 'r'), r1: pose(0.35, 'r'), r2: pose(0.7, 'r'), rOut: pose(1, 'r'), rIn: pose(0, 'r', 1), l1: pose(0.35, 'l'), l2: pose(0.7, 'l'), lOut: pose(1, 'l'), lIn: pose(0, 'l', 1) };
const keyframes = [{ t: 0, pose: 'tuck' }, { t: 0.6, pose: 'tuck' }, { t: 0.95, pose: 'r1' }, { t: 1.3, pose: 'r2' }, { t: 1.6, pose: 'rOut' }, { t: 1.95, pose: 'r2' }, { t: 2.3, pose: 'r1' }, { t: 2.6, pose: 'rIn' },
  { t: 2.95, pose: 'l1' }, { t: 3.3, pose: 'l2' }, { t: 3.6, pose: 'lOut' }, { t: 3.95, pose: 'l2' }, { t: 4.3, pose: 'l1' }, { t: 4.6, pose: 'lIn' }, { t: 5.0, pose: 'tuck' }];
const ex = H.module_(meta, SH.contacts, poses, keyframes);
let footLow = 1e9, legGap = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { footLow = Math.min(footLow, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'calf_r'), H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'calf_l')); } });
const W0 = L.fk(poses.tuck), Wo = L.fk(poses.rOut), set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.tuck.ch.hip_r.flex)}° both legs tucked`); set('Hip flexion', 'peak', `≈${Math.round(poses.rOut.ch.hip_r.flex)}° extended leg, ≈${Math.round(poses.rOut.ch.hip_l.flex)}° tucked leg`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wo, 'r'))}° extended`);
set('Trunk', 'setup', `Leaned back ≈${Math.round(G.trunkLean(W0))}° from vertical`); set('Trunk', 'peak', `≈${Math.round(G.trunkLean(Wo))}° with the leg out`);
set('Tempo', 'setup', 'Tuck 0.6 s'); set('Tempo', 'peak', '1 s out, 1 s in per leg');
require('./families/b6-14').fitMeasure(ex, 'hipFlexion', 4);

console.log(`Single Leg Extension Crunch: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footLow ${footLow.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands slide'); process.exitCode = 1; }
if (rep.floor < -0.5 || footLow < 1) { console.error('FAIL: legs touch the floor'); process.exitCode = 1; }
require('./families/b6-14').finishChecks(ex, 'single-leg-extension-crunch', { slide: rep.slide, floor: rep.floor });
