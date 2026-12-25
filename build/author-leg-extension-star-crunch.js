// Leg Extension Star Crunch: the
// seated in-and-out with a star-shaped extension. Sitting on a mat leaning back on the hands (planted behind the hips),
// knees pulled in to the chest with the feet hovering. Push both legs out long and wide into a V (a star with the arms
// propping behind) just off the floor as the trunk leans back, then draw the knees back together and in while the trunk
// curls up to meet them. Bilateral. Built on the seated lean-back solve of author-weighted-leg-extension-crunch.js
// (b8-26.js SEAT): buttocks pinned on the mat, hands planted (arm contacts), legs FK with hip abduction on the way out.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const M = require('./families/b8-26');
const meta = G.meta({
  id: 'leg-extension-star-crunch', name: 'Leg Extension Star Crunch', url: '',
  aliases: ['Seated star in-and-out', 'Wide leg extension crunch', 'Seated V-leg tuck crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Hip flexors', 'Hip abductors and adductors', 'Obliques'], equipment: ['Mat'],
  mechanics: 'Compound (hip and trunk flexion with hip abduction)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: ['core', ...G.both('hip_flexors')], synergist: [...G.both('obliques'), ...G.both('quads'), ...G.both('glute_med'), ...G.both('adductors')], stabilizer: [...G.both('triceps'), ...G.both('post_deltoid')], lengthened: G.both('spinal_extensors') },
  notes: { core: 'Rectus abdominis curls the pelvis and trunk together (Escamilla 2006).', hip_flexors_r: 'Draw the legs in and hold them off the floor.', hip_flexors_l: 'Draw the legs in and hold them off the floor.', obliques_r: 'Assist trunk flexion.', obliques_l: 'Assist trunk flexion.', quads_r: 'Straighten the knees on the way out.', quads_l: 'Straighten the knees on the way out.', glute_med_r: 'Opens the legs into the V.', glute_med_l: 'Opens the legs into the V.', adductors_r: 'Bring the legs back together.', adductors_l: 'Bring the legs back together.', triceps_r: 'Prop the trunk on the hands.', triceps_l: 'Prop the trunk on the hands.', post_deltoid_r: 'Hold the arms behind the body.', post_deltoid_l: 'Hold the arms behind the body.', spinal_extensors_r: 'Lengthen as the trunk curls.', spinal_extensors_l: 'Lengthen as the trunk curls.' },
  breathing: { pattern: 'Inhale as the legs go out wide, exhale as the knees come in.', cadence: 'About 1.2 s out, 1.2 s in' },
  rx: { reps: '10-15', tempo: '1-0-1-0', progression: 'Hands lifted, then a light weight between the feet on the way in' },
  phases: [
    { id: 'setup', label: 'Lean back, knees in', end: 0.8, cue: 'Sit leaning back on your hands, knees pulled to the chest, feet just off the floor.', w: 0.7 },
    { id: 'out', label: 'Legs out wide', end: 2.2, breath: 'inhale', cue: 'Push both legs out long and wide into a V just off the floor as you lean back.', w: 0.5 },
    { id: 'hold', label: 'Star', end: 2.6, cue: 'Hold the star: legs wide and long, feet hovering, chest lifted.', w: 0.55 },
    { id: 'in', label: 'Knees in, crunch', end: 4.0, breath: 'exhale', cue: 'Bring the legs together and pull the knees in as the trunk curls up to meet them.', w: 1 },
    { id: 'reset', label: 'Tuck', end: 4.6, cue: 'Squeeze in the tuck, then repeat.', w: 0.8 },
  ],
  mistakes: [['Feet touching down in the star', 'Keep the legs a little higher; make the V smaller.'], ['Arching the low back', 'Ribs down; lean back only as far as you can control.'], ['Knees bending in the star', 'Reach long through the heels.'], ['Rushing the return', 'Draw the legs in smoothly; pause in the tuck.']],
  kin: [['Hip flexion', 'From about 115 degrees tucked to about 45-50 degrees out (clinical opinion)', []], ['Hip abduction', 'Legs open to about 25-30 degrees each side in the star (clinical opinion)', []], ['Knee flexion', 'From about 100 degrees to near straight (clinical opinion)', []], ['Trunk', 'Leaned back about 40-50 degrees, curls up in the tuck (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: keep the legs higher.'], modify: ['Smaller V.'], regressions: ['Leg extension crunch with the legs together.'], progressions: ['Hands lifted off the floor.'] },
  act: { core: [0.3, 0.7], hip_flexors_r: [0.35, 0.65], hip_flexors_l: [0.35, 0.65], obliques_r: [0.15, 0.35], obliques_l: [0.15, 0.35], quads_r: [0.3, 0.15], quads_l: [0.3, 0.15], glute_med_r: [0.3, 0.12], glute_med_l: [0.3, 0.12], adductors_r: [0.15, 0.3], adductors_l: [0.15, 0.3], triceps_r: [0.2, 0.15], triceps_l: [0.2, 0.15], post_deltoid_r: [0.15, 0.12], post_deltoid_l: [0.15, 0.12] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 90] }],
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.2, label: 'Legs out wide' }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});
const S = M.SEAT, ABD_OUT = +(process.env.ABD || 28);
const lerp = (a, b, f) => a + (b - a) * f;
// f: 0 = star (legs out wide), 1 = tucked crunch
function at(f) {
  const hip = lerp(50, 116, f), knee = lerp(8, 100, f), abd = lerp(ABD_OUT, S.ABD, Math.min(1, f * 1.4)), dorsi = lerp(-10, S.DORSI, f);
  const p = S.body(lerp(50, 38, f), lerp(2, 22, f), hip, knee, { hip, knee, abd, dorsi });
  p.ch.hip_r.abd = r1(abd); p.ch.ankle_r = { dorsi: r1(dorsi) };
  return p;
}
const SH = S.seatedHands(at(0));
const poseAt = (f) => SH.armsOn(at(1 - f));
// G.rep rhythm: rest = tuck (poseAt(0)), top = star (poseAt(1))
const { poses, keyframes } = G.rep(poseAt, { rest: 0.8, top: 2.2, hold: 2.6, back: 4.0, end: 4.6 });
const ex = H.module_(meta, SH.contacts, poses, keyframes);
let footLow = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { footLow = Math.min(footLow, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'calf_r'), H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'calf_l')); } });
const Wr = L.fk(poses.rest), Wt = L.fk(poses.top), set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.rest.ch.hip_r.flex)}° (tucked)`); set('Hip flexion', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° (star)`);
set('Hip abduction', 'setup', 'Legs together'); set('Hip abduction', 'peak', `≈${Math.round(poses.top.ch.hip_r.abd)}° each side, ankles ${Math.round(Wt.ankle_r.p[2] - Wt.ankle_l.p[2])} cm apart`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Trunk', 'setup', `≈${Math.round(G.trunkLean(Wr))}° from vertical, spine curled`); set('Trunk', 'peak', `Leaned back ≈${Math.round(G.trunkLean(Wt))}°`);
set('Tempo', 'setup', 'Tuck 0.8 s'); set('Tempo', 'peak', '1.4 s out, 0.4 s star, 1.4 s in');
require('./families/b6-14').fitMeasure(ex, 'hipFlexion', 4);

console.log(`Leg Extension Star Crunch: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footLow ${footLow.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands slide'); process.exitCode = 1; }
if (rep.floor < -0.5 || footLow < 1) { console.error('FAIL: legs touch the floor'); process.exitCode = 1; }
require('./families/b6-14').finishChecks(ex, 'leg-extension-star-crunch', { slide: rep.slide, floor: rep.floor });
