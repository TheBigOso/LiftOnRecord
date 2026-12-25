// Ear to Knee Side Bend: the
// standing side crunch. Unilateral (authored right; the player mirrors): standing tall on the left leg, fingertips behind
// the head with the elbows wide. Lift the right knee up and out to the side (hip flexed, abducted and turned out) while
// the trunk side-bends right, bringing the right ear and elbow down toward the right knee; squeeze, return tall. Built on the
// b7-36 standCrunch helper (gear-g3attach standLeg base + core-b cradle arms).
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const B = require('./families/b7-36');
const NOTE = (t) => `${t} (clinical opinion).`;
const meta = G.meta({
  id: 'ear-to-knee-side-bend', name: 'Ear to Knee Side Bend', url: '',
  aliases: ['Standing side crunch', 'Standing oblique crunch (knee out)', 'Elbow to knee side bend'], bodyPart: 'Waist (obliques)', secondary: ['Hip flexors and abductors', 'Balance'], equipment: ['Body weight'],
  mechanics: 'Isolation (trunk lateral flexion, hip flexion and abduction)', plane: 'Frontal', side: 'right', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['obliques_r'], synergist: ['core', 'hip_flexors_r', 'glute_med_r'], stabilizer: ['obliques_l', 'glute_med_l', 'quads_l', 'calves_l'], lengthened: [] },
  notes: { obliques_r: NOTE('Side-bend the trunk down toward the lifting knee (external and internal oblique on the bending side)'), obliques_l: NOTE('Control the side bend from the other side'), core: NOTE('Rectus abdominis and quadratus lumborum help the side crunch'), glute_med_r: NOTE('Lifts the knee out to the side'), hip_flexors_r: NOTE('Lift the knee'), glute_med_l: NOTE('Keeps the pelvis level on the standing leg'), quads_l: NOTE('Hold the standing knee'), calves_l: NOTE('Balance on the standing foot') },
  breathing: { pattern: 'Exhale as the elbow and knee come together at the side, inhale as you stand tall.', cadence: 'About 0.9 s up, short squeeze, about 1.1 s down' },
  rx: { reps: '10-20 each side', tempo: 'Controlled, about 1 s up and 1 s down', progression: 'Faster rhythm, then a light dumbbell held at the chest' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.5, cue: 'Stand tall on the left leg, right foot just lifting; fingertips behind the head, elbows wide.', w: 0.1 },
    { id: 'crunch', label: 'Knee out, side bend', end: 1.4, breath: 'exhale', cue: 'Breathe out, lift the right knee up and out to the side and side-bend right, bringing the right ear and elbow down toward the knee.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 1.8, cue: 'Squeeze the side of the waist; chest faces forward, standing knee soft.', w: 1 },
    { id: 'return', label: 'Stand tall', end: 2.9, breath: 'inhale', cue: 'Breathe in and return to standing tall, the right foot lowering.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 3.4, cue: 'Balance, then repeat; switch sides after the set.', w: 0.1 },
  ],
  mistakes: [['Pulling the head down with the hands', 'Fingertips only; the waist does the bending.'], ['Bending forward instead of sideways', 'Keep the chest facing forward and bend straight to the side.'], ['Knee coming up in front instead of out to the side', 'Turn the knee out and lift it toward the elbow at the side.'], ['Leaning the whole body over the standing leg', 'Keep the standing hip under you; bend at the waist.']],
  kin: [['Hip flexion', 'Knee lifted up and out to the side, hip flexed, abducted and turned out (clinical opinion)', []], ['Trunk', 'Lateral flexion toward the lifting knee (clinical opinion)', []], ['Elbow to knee', 'Elbow and knee drawn toward each other at the side (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 1 s down (clinical opinion)', []]],
  safety: { cautions: ['Poor balance: stand next to a wall or chair and touch it lightly.'], modify: ['Smaller knee lift.', 'Hands at the chest instead of behind the head.'], regressions: ['Standing side bend without the knee lift.', 'Hand on a wall for balance.'], progressions: ['Faster tempo.', 'Light dumbbell in the opposite hand.'] },
  act: { obliques_r: [0.1, 0.55], obliques_l: [0.1, 0.25], core: [0.1, 0.3], hip_flexors_r: [0.1, 0.4], glute_med_r: [0.08, 0.35], glute_med_l: [0.25, 0.4], quads_l: [0.2, 0.3], calves_l: [0.2, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 90] }],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.5, to: 1.4, label: 'Knee up and out' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'] },
});

const S = B.standCrunch({
  leg: (f) => ({ hip: { flex: 8 + 62 * f, abd: 2 + 38 * f, rot: -30 * f }, knee: 12 + 83 * f, ankle: -6 - 10 * f }),
  spine: (f) => ({ flex: 8 * f, rot: 0, lat: 42 * f, neck: 4 * f }), hinge: (f) => 2 * f, kneeL: (f) => 8 + 6 * f, shiftZ: -4.5,
});
const { poses, keyframes } = G.rep(S.poseAt, { rest: 0.5, top: 1.4, hold: 1.8, back: 2.9, end: 3.4 });
const ex = H.module_(meta, S.contacts, poses, keyframes);
let gap = 1e9, footMin = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { gap = Math.min(gap, V.len(V.sub(W.elbow_r.p, W.knee_r.p))); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts), pk = poses.top;
const rot = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot, flex = (p) => p.ch.spine_l5.flex + p.ch.spine_t12.flex + p.ch.spine_t6.flex;
B.kinRow(ex, 'Hip flexion', `≈${Math.round(poses.rest.ch.hip_r.flex)}° (foot just off the floor)`, `≈${Math.round(pk.ch.hip_r.flex)}° flexion, ≈${Math.round(pk.ch.hip_r.abd)}° abduction, ≈${Math.round(-pk.ch.hip_r.rot)}° turned out; knee ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
const lat = (p) => p.ch.spine_l5.latFlex + p.ch.spine_t12.latFlex + p.ch.spine_t6.latFlex;
B.kinRow(ex, 'Trunk', 'Tall', `Side bend ≈${Math.round(lat(pk))}° toward the knee (flexion ≈${Math.round(flex(pk))}°)`);
B.kinRow(ex, 'Elbow to knee', `${Math.round(V.len(V.sub(Wr.elbow_r.p, Wr.knee_r.p)))} cm apart`, `${Math.round(gap)} cm apart (joint centres)`);
B.kinRow(ex, 'Tempo', 'Stand 0.5 s', '0.9 s up, 0.4 s squeeze, 1.1 s down');
const trunk = Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, S.contacts))));
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(trunk + 3) };
const latDeg = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
console.log(`Ear to knee side bend: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} gap ${gap.toFixed(1)} footMin ${footMin.toFixed(1)} trunk ${trunk.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL ear-to-knee-side-bend'); process.exitCode = 1; }
