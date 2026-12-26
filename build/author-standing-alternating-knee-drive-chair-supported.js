// Standing Alternating Knee Drive Chair Supported:
// standing tall beside a sturdy chair, left hand resting on top of its backrest, right hand on the
// hip. Drive the right knee up to about hip height, lower it, then drive the left knee up: alternating knee drives, the
// trunk tall. Both legs in one loop (the chair stays on the left; the player's mirror puts it on the right).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'standing-alternating-knee-drive-chair-supported';
const meta = G.meta({
  id: ID, name: 'Standing Alternating Knee Drive Chair Supported', url: '',
  aliases: ['Chair-supported alternating knee raise', 'Standing march holding a chair', 'Supported high-knee march'], bodyPart: 'Thighs (hip flexors)', secondary: ['Glutes (stance leg)', 'Core'], equipment: ['Chair (support)'],
  mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: G.both('hip_flexors'), synergist: [...G.both('quads'), 'core'], stabilizer: G.both('glute_med', 'glute_max', 'calves'), lengthened: [] },
  notes: { hip_flexors_r: 'Drive the knee up (clinical opinion).', hip_flexors_l: 'Drive the knee up (clinical opinion).', quads_r: 'Rectus femoris helps lift the thigh; steadies the stance knee (clinical opinion).', quads_l: 'Rectus femoris helps lift the thigh; steadies the stance knee (clinical opinion).', core: 'Keeps the trunk tall as each leg lifts (Escamilla 2006).', glute_med_r: 'Holds the pelvis level when standing on the right (Boren 2011).', glute_med_l: 'Holds the pelvis level when standing on the left (Boren 2011).', glute_max_r: 'Keeps the stance hip tall (clinical opinion).', glute_max_l: 'Keeps the stance hip tall (clinical opinion).', calves_r: 'Balance (clinical opinion).', calves_l: 'Balance (clinical opinion).' },
  sources: ['boren2011'],
  breathing: { pattern: 'Breathe out as the knee drives up, breathe in as the foot lowers.', cadence: 'About 0.7 s up, 0.3 s pause, 0.9 s down per leg' },
  rx: { reps: '10-20 per leg', tempo: '1-0-1-0', load: 'Bodyweight; an ankle weight makes it harder', progression: 'Lighter touch on the chair, then an ankle weight' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.6, cue: 'Stand tall beside a sturdy chair, left hand on top of the backrest, right hand on the hip.', w: 0.05 },
    { id: 'rightUp', label: 'Right knee up', end: 1.3, breath: 'exhale', cue: 'Breathe out and drive the right knee up to hip height.', w: 1 },
    { id: 'rightHold', label: 'Pause', end: 1.6, breath: 'hold', cue: 'Pause: thigh level, standing leg tall, trunk upright.', w: 1 },
    { id: 'rightDown', label: 'Right foot down', end: 2.5, breath: 'inhale', cue: 'Lower the foot quietly to the floor.', w: 0.05 },
    { id: 'leftUp', label: 'Left knee up', end: 3.2, breath: 'exhale', cue: 'Drive the left knee up the same way.', w: 1 },
    { id: 'leftHold', label: 'Pause', end: 3.5, breath: 'hold', cue: 'Pause, tall.', w: 1 },
    { id: 'leftDown', label: 'Left foot down', end: 4.4, breath: 'inhale', cue: 'Lower it and keep alternating.', w: 0.05 },
  ],
  mistakes: [['Leaning back or hunching to lift the knee', 'Stay tall; lift only as high as the trunk allows.'], ['Leaning on the chair', 'Use the chair lightly for balance.'], ['Dropping the foot', 'Lower it with control.'], ['Stance knee locked hard', 'Keep it soft.']],
  kin: [['Hip flexion', 'About 80-100 degrees at the top (thigh about level) (clinical opinion)', []], ['Knee flexion', 'About 80-100 degrees at the top (clinical opinion)', []], ['Trunk', 'Upright (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'About 0.7 s up, 0.4 s pause, 1.0 s down (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot slide or tip; stand on a non-slip floor.', 'Hip pinching at the top: lift lower.'], modify: ['Lower knee lift.', 'Both hands on the chair.'], regressions: ['Seated march.'], progressions: ['Ankle weight.', 'No hand support.'] },
  act: { hip_flexors_r: [0.05, 0.55], quads_r: [0.05, 0.25], core: [0.1, 0.25], glute_med_l: [0.15, 0.35], glute_max_l: [0.1, 0.2], calves_l: [0.15, 0.25], quads_l: [0.1, 0.18] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.3, label: 'Right knee drives up' }],
  checks: { stillJoints: ['pelvis', 'wrist_l'], plantedContacts: ['arm_l'] },
});

const S = F.standBeside();
const base = S.pose, L0 = F.legOf(base, 'r'), HIP1 = 92, KNEE1 = 95;
const legAt = (p, s, f) => { const l0 = F.legOf(base, s), k = Math.min(1, f * 1.25); F.leg(p, s, l0.hip.flex + (HIP1 - l0.hip.flex) * f, l0.knee + (KNEE1 - l0.knee) * k, { dorsi: l0.ankle.dorsi + (8 - l0.ankle.dorsi) * f }); return p; };
// the chair stays on the left for both legs, so the left-leg rep is built directly (no mirror)
const atR = (f) => legAt(clone(base), 'r', f), atL = (f) => legAt(clone(base), 'l', f);
const A = F.loop(meta, atR, [['rightUp', 'rightHold', 'rightDown']], { rest: clone(base) }), Bq = F.loop(meta, atL, [['leftUp', 'leftHold', 'leftDown']], { rest: clone(base) });
const poses = { ...A.poses }; for (const [k, v] of Object.entries(Bq.poses)) if (k !== 'rest') poses[`L${k}`] = v;
const keyframes = [...A.keyframes.filter((k) => k.t <= meta.timeline.phases.find((p) => p.id === 'rightDown').end), ...Bq.keyframes.filter((k) => k.t > meta.timeline.phases.find((p) => p.id === 'rightDown').end).map((k) => ({ t: k.t, pose: k.pose === 'rest' ? 'rest' : `L${k.pose}` }))];
const ex = H.module_(meta, S.contacts, poses, keyframes);
for (const p of Object.values(ex.poses)) p.ik = { arm_l: { target: S.HAND.slice(), weight: 1 } };
ex.props = S.props;
let footMin = 1e9;
const rep = F.scan(ex, { planted: ['arm_l'], boxes: S.props, skip: /^(hand_l|thumb_l)/, probe: (W, pz, t) => { if (t > 0.85 && t < 2.25) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); if (t > 2.75 && t < 4.15) footMin = Math.min(footMin, H.bottomOf(W, 'foot_l')); } });
const Wt = L.fk(poses.s0top, S.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip.flex)}° standing`); set('Hip flexion', 'peak', `≈${HIP1}° (knee ${Math.round(Wt.knee_r.p[1])} cm high, hip joint ${Math.round(Wt.hip_r.p[1])} cm)`);
set('Knee flexion', 'setup', `≈${Math.round(L0.knee)}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Upright');
set('Tempo', 'setup', '0.6 s stand'); set('Tempo', 'peak', '0.7 s up, 0.3 s pause, 0.9 s down per leg');
ex.checks.measure = { name: 'hipFlexion', min: HIP1 - 5, max: HIP1 + 5 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footMin ${r1(footMin)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, footMin < 0.3 && 'moving foot scuffs the floor']);
