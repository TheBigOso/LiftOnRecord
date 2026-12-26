// Cross Standing Crunch.
// Unilateral (authored right; the player mirrors): standing tall on the left leg (right foot just lifting), fingertips
// behind the head with the elbows wide. Drive the right knee up and across the body while the trunk crunches and turns
// right so the left elbow comes down toward the right knee; squeeze, then return to standing tall. Built on the
// b7-36 standCrunch helper (gear-g3attach standLeg base + core-b cradle arms).
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const B = require('./families/b7-36');
const NOTE = (t) => `${t} (clinical opinion).`;
const meta = G.meta({
  id: 'cross-standing-crunch', name: 'Cross Standing Crunch', url: '',
  aliases: ['Standing cross-body crunch', 'Standing elbow to opposite knee', 'Standing oblique knee crunch'], bodyPart: 'Waist (obliques, abdominals)', secondary: ['Hip flexors', 'Balance'], equipment: ['Body weight'],
  mechanics: 'Isolation (trunk flexion with rotation, hip flexion)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['hip_flexors_r'], stabilizer: ['glute_med_l', 'quads_l', 'calves_l'], lengthened: [] },
  notes: { obliques_r: 'Turn and side-bend the trunk toward the lifting knee; trunk rotation recruits the obliques (Konrad 2001).', obliques_l: 'Turn and side-bend the trunk toward the lifting knee; trunk rotation recruits the obliques (Konrad 2001).', core: 'Rectus abdominis curls the trunk down toward the knee (clinical opinion).', hip_flexors_r: NOTE('Drive the knee up and across'), glute_med_l: NOTE('Keeps the pelvis level on the standing leg'), quads_l: NOTE('Hold the standing knee'), calves_l: NOTE('Balance on the standing foot') },
  breathing: { pattern: 'Exhale as the elbow and knee come together, inhale as you stand tall.', cadence: 'About 0.9 s up, short squeeze, about 1.1 s down' },
  rx: { reps: '10-20 each side', tempo: 'Controlled, about 1 s up and 1 s down', progression: 'Faster rhythm, then a light dumbbell held at the chest' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.5, cue: 'Stand tall on the left leg, right foot just lifting; fingertips behind the head, elbows wide.', w: 0.1 },
    { id: 'crunch', label: 'Knee up and across', end: 1.4, breath: 'exhale', cue: 'Breathe out, drive the right knee up and across and bring the left elbow down toward it, crunching and turning the trunk.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 1.8, cue: 'Squeeze the waist; elbow and knee close, standing knee soft.', w: 1 },
    { id: 'return', label: 'Stand tall', end: 2.9, breath: 'inhale', cue: 'Breathe in and return to standing tall, the right foot lowering.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 3.4, cue: 'Balance, then repeat; switch sides after the set.', w: 0.1 },
  ],
  mistakes: [['Pulling the head down with the hands', 'Fingertips only; the trunk brings the elbow down.'], ['Leaning back as the knee lifts', 'Crunch forward and turn; keep the chest over the hips.'], ['Knee only coming straight up', 'Drive the knee across toward the opposite elbow.'], ['Locking the standing knee', 'Keep the standing knee soft.']],
  kin: [['Hip flexion', 'Knee driven up to about hip height and across the midline (clinical opinion)', []], ['Trunk', 'Trunk flexion with rotation toward the knee recruits the obliques (Konrad 2001)', ['konrad2001']], ['Elbow to knee', 'Elbow and knee drawn toward each other in front of the body (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 1 s down (clinical opinion)', []]],
  safety: { cautions: ['Poor balance: stand next to a wall or chair and touch it lightly.'], modify: ['Smaller knee lift.', 'Hands at the chest instead of behind the head.'], regressions: ['Standing knee raise.', 'Seated cross-body knee crunch.'], progressions: ['Faster tempo.', 'Light dumbbell held at the chest.'] },
  act: { obliques_r: [0.1, 0.5], obliques_l: [0.1, 0.5], core: [0.1, 0.45], hip_flexors_r: [0.1, 0.5], glute_med_l: [0.25, 0.4], quads_l: [0.2, 0.3], calves_l: [0.2, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 90] }],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.5, to: 1.4, label: 'Knee up and across' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'] },
});

const S = B.standCrunch({
  leg: (f) => ({ hip: { flex: 8 + 92 * f, abd: 2 - 14 * f, rot: 0 }, knee: 12 + 83 * f, ankle: -6 - 10 * f }),
  spine: (f) => ({ flex: 42 * f, rot: 30 * f, lat: 8 * f, neck: 16 * f }), hinge: (f) => 10 * f, kneeL: (f) => 8 + 8 * f,
});
const { poses, keyframes } = G.rep(S.poseAt, { rest: 0.5, top: 1.4, hold: 1.8, back: 2.9, end: 3.4 });
const ex = H.module_(meta, S.contacts, poses, keyframes);
let gap = 1e9, footMin = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { gap = Math.min(gap, V.len(V.sub(W.elbow_l.p, W.knee_r.p))); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts), pk = poses.top;
const rot = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot, flex = (p) => p.ch.spine_l5.flex + p.ch.spine_t12.flex + p.ch.spine_t6.flex;
B.kinRow(ex, 'Hip flexion', `≈${Math.round(poses.rest.ch.hip_r.flex)}° (foot just off the floor)`, `≈${Math.round(pk.ch.hip_r.flex)}° with ≈${Math.round(-pk.ch.hip_r.abd)}° adduction (knee across the midline), knee ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
B.kinRow(ex, 'Trunk', 'Tall', `Spine flexion ≈${Math.round(flex(pk))}° with ≈${Math.round(rot(pk))}° turn toward the knee`);
B.kinRow(ex, 'Elbow to knee', `${Math.round(V.len(V.sub(Wr.elbow_l.p, Wr.knee_r.p)))} cm apart`, `${Math.round(gap)} cm apart (joint centres)`);
B.kinRow(ex, 'Tempo', 'Stand 0.5 s', '0.9 s up, 0.4 s squeeze, 1.1 s down');
const trunk = Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, S.contacts))));
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(trunk + 3) };
console.log(`Cross standing crunch: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} gap ${gap.toFixed(1)} footMin ${footMin.toFixed(1)} trunk ${trunk.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL cross-standing-crunch'); process.exitCode = 1; }
