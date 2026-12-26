// Cable Lying Single Leg Hip Flexion: lying face
// up on a mat with the feet toward a cable tower, hands flat beside the hips (planted), an ankle strap on the right ankle
// clipped to a low pulley past the feet. From the right leg long with the heel hovering just off the mat, the knee is
// drawn toward the chest (hip and knee bending together) against the cable, held briefly, then the leg is pushed back
// out long under control. The left leg rests long on the mat; the low back stays down. Authored on the right.
// Helpers: build/families/b7-05.js lyingHipFlex (b6-16 supine base, ankle strap), gear-g3attach.js (strap probe).
const L = require('./lib');
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-g3attach');
const M = require('./families/b7-05');

const ID = 'cable-lying-single-leg-hip-flexion';
const meta = M.meta({
  id: ID, name: 'Cable Lying Single Leg Hip Flexion', url: '',
  aliases: ['Supine cable knee drive', 'Lying ankle-strap knee to chest', 'Cable supine single-leg hip flexion'], bodyPart: 'Hips (hip flexors)', secondary: ['Abdominals', 'Thighs'], equipment: ['Cable machine (low pulley)', 'Ankle strap', 'Mat'],
  mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['hip_flexors_r'], synergist: ['quads_r', 'core'], stabilizer: ['obliques_r', 'obliques_l', 'hip_flexors_l', 'triceps_r', 'triceps_l'], lengthened: ['glute_max_r', 'hamstrings_r'] },
  notes: { hip_flexors_r: 'Iliopsoas draws the thigh to the chest against the cable (Andersson 1997).', quads_r: 'Rectus femoris assists hip flexion (clinical opinion).', core: 'Keeps the low back on the mat as the leg loads the pelvis (Andersson 1997).', obliques_r: 'Steady the pelvis (clinical opinion).', obliques_l: 'Steady the pelvis (clinical opinion).', hip_flexors_l: 'Hold the resting leg and pelvis (clinical opinion).', triceps_r: 'Hands press the mat for support (clinical opinion).', triceps_l: 'Hands press the mat for support (clinical opinion).', glute_max_r: 'Lengthens at the top (clinical opinion).', hamstrings_r: 'Lengthen at the top (clinical opinion).' },
  breathing: { pattern: 'Exhale as the knee comes in, inhale as the leg pushes out.', cadence: 'About 1.2 s in, 0.5 s hold, 1.8 s out' },
  rx: { reps: '10-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 controlled reps are easy' },
  phases: [
    { id: 'setup', label: 'Lie down, strap on', end: 0.8, cue: 'Lie on your back, feet toward the tower, right ankle strapped to the low pulley; hands flat beside the hips.', w: 0.1 },
    { id: 'in', label: 'Knee to chest', end: 2.0, breath: 'exhale', cue: 'Breathe out and draw the right knee toward the chest, keeping the low back on the mat.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.5, cue: 'Hold the knee in for a moment.', w: 1 },
    { id: 'out', label: 'Leg out long', end: 4.3, breath: 'inhale', cue: 'Breathe in and push the leg back out long, slowly, against the cable.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Heel hovers just over the mat; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Low back arching off the mat as the leg goes out', 'Brace the abs; stop the heel a little higher.'], ['Letting the cable snap the leg out', 'Control the return.'], ['Lifting the head and shoulders', 'Keep the head down and relaxed.'], ['Dropping the heel on the mat', 'Hover the heel between reps.']],
  kin: [['Hip flexion', 'From near 0 to about 100 degrees (clinical opinion); iliopsoas is the prime mover (Andersson 1997)', ['andersson1997']], ['Knee flexion', 'From near straight to about 110 degrees (clinical opinion)', []], ['Body', 'Supine, low back down, other leg long (clinical opinion)', []], ['Cable line', 'Low pulley past the feet, in line with the strapped ankle (standard setup)', []], ['Tempo', 'Controlled, slower out (clinical opinion)', []]],
  safety: { cautions: ['Check the strap is snug and the clip is closed before each set.', 'Lie far enough from the tower that the leg cannot be pulled into it.'], modify: ['Low-back discomfort: bend the resting knee with the foot flat.'], regressions: ['Lying knee raise without load.'], progressions: ['Heavier stack.', 'Longer hold.'] },
  act: { hip_flexors_r: [0.1, 0.72], quads_r: [0.08, 0.38], core: [0.15, 0.4], obliques_r: [0.1, 0.25], obliques_l: [0.1, 0.25], hip_flexors_l: [0.1, 0.18], triceps_r: [0.08, 0.14], triceps_l: [0.08, 0.14] },
  props: [{ id: 'mat', kind: 'mat', center: [15, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 2.0, label: 'Knee to the chest' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['arm_r', 'arm_l'] },
});

const r = M.lyingHipFlex({ both: false });
const { poses, keyframes, contacts, strapR, pulley } = r;
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = ex.props.concat([EQ.cableTower(pulley, { offset: [12, 0], id: 'tower' }), strapR]);
const CP = G.strapProbe(strapR); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { CP.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const W0 = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.rest.ch.hip_r.flex)}° (heel ${H.bottomOf(W0, 'foot_r').toFixed(0)} cm off the mat)`); set('Hip flexion', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}°`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Body', 'setup', 'Supine, hands flat beside the hips, left leg long'); set('Body', 'peak', 'Pelvis and hands unchanged');
set('Cable line', 'setup', `Pulley ${pulley[1]} cm high past the feet; cable ${Math.round(CP.cable[0])} cm`); set('Cable line', 'peak', `Cable ${Math.round(CP.cable[1])} cm; clears the body by ${CP.line.d.toFixed(1)} cm or more`);
set('Tempo', 'setup', 'Hover 0.8 s'); set('Tempo', 'peak', '1.2 s in, 0.5 s hold, 1.8 s out');
ex.checks.measure = { name: 'hipFlexion', min: 90, max: 115 };
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} foot ${footMin.toFixed(2)} line ${JSON.stringify(CP.line)} cable ${G.fmt(CP.cable)}`);
if (rep.slide > 0.05) M.fail(ID, 'planted hands slide');
if (footMin < 0.5) M.fail(ID, 'foot touches the mat');
if (CP.line.d < 0.5) M.fail(ID, 'cable passes through the body');
