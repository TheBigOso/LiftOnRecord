// Ab Tuck: the seated knee tuck.
// Sit on the mat leaning back to about 50 degrees, balanced on the buttocks, hands planted on the mat behind and beside
// the hips (palms down, fingers forward), feet off the floor. Draw both knees in toward the chest, then extend the legs
// out long and low (feet just off the mat) without touching down; repeat. The trunk stays at about the same angle.
// Bilateral. Seated base from the 45-degree bicycle crunch (core-b lie, pelvis pitched until the pelvis-to-C7 line sits
// at the trunk angle, buttocks on the mat); hands planted with core-a hand contacts.
const L = require('./lib');
const { V, rig, r1, clone } = L;
const C = require('./families/core-b');
const CA = require('./families/core-a');
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const B = require('./families/b7-36');

const NOTE = (t) => `${t} (clinical opinion).`;
const meta = G.meta({
  id: 'ab-tuck', name: 'Ab Tuck', url: '',
  aliases: ['Seated knee tuck', 'Seated tuck and extend', 'Seated knee-in'], bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Isolation (hip flexion with a held trunk lean)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['core', 'hip_flexors_r', 'hip_flexors_l'], synergist: ['obliques_r', 'obliques_l', 'quads_r', 'quads_l'], stabilizer: ['triceps_r', 'triceps_l', 'post_deltoid_r', 'post_deltoid_l'], lengthened: [] },
  notes: { core: 'Rectus abdominis holds the leaned-back trunk and tilts the pelvis as the knees come in; seated and lying knee-ins are common rectus abdominis drills (clinical opinion).', hip_flexors_r: NOTE('Draw the knees in and hold the legs off the mat'), hip_flexors_l: NOTE('Draw the knees in and hold the legs off the mat'), obliques_r: NOTE('Help hold the trunk lean'), obliques_l: NOTE('Help hold the trunk lean'), quads_r: NOTE('Straighten the knees as the legs extend'), quads_l: NOTE('Straighten the knees as the legs extend'), triceps_r: NOTE('Keep the supporting arms straight'), triceps_l: NOTE('Keep the supporting arms straight'), post_deltoid_r: NOTE('Support the trunk on the hands behind'), post_deltoid_l: NOTE('Support the trunk on the hands behind') },
  breathing: { pattern: 'Exhale as the knees come in, inhale as the legs extend.', cadence: 'About 1 s in, 1.3 s out' },
  rx: { reps: '10-20', tempo: 'Controlled, legs never touch down mid-set', progression: 'Hands lighter on the floor, then hands off (hands by the hips), then a V-up' },
  phases: [
    { id: 'setup', label: 'Lean back, legs long', end: 0.6, cue: 'Sit and lean back about 45-50 degrees, hands on the mat behind the hips, legs long and just off the mat.', w: 0.4 },
    { id: 'tuck', label: 'Knees in', end: 1.6, breath: 'exhale', cue: 'Breathe out and draw both knees in toward the chest.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 1.9, cue: 'Short squeeze with the knees in; chest tall.', w: 1 },
    { id: 'extend', label: 'Legs out', end: 3.2, breath: 'inhale', cue: 'Breathe in and push the legs out long and low without touching the mat.', w: 0.45 },
    { id: 'reset', label: 'Hover', end: 3.6, cue: 'Hover briefly, then tuck again.', w: 0.4 },
  ],
  mistakes: [['Feet dropping to the mat between reps', 'Keep the heels hovering; shorten the extension if needed.'], ['Rounding and slumping onto the hands', 'Lift the chest and push the floor away lightly.'], ['Rocking the trunk back and forth', 'Hold the trunk angle; only the legs move.'], ['Holding the breath', 'Exhale on the tuck, inhale on the extension.']],
  kin: [['Trunk lean', 'Trunk leaned back about 45-50 degrees from the floor (clinical opinion)', []], ['Hip flexion', 'Knees drawn in toward the chest, then the legs extend long and low (clinical opinion)', []], ['Knee flexion', 'Knees bend deeply in the tuck and nearly straighten in the extension (clinical opinion)', []], ['Hands', 'Planted on the mat behind the hips, arms nearly straight (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s in and 1.3 s out (clinical opinion)', []]],
  safety: { cautions: ['Low-back discomfort: keep the legs higher (do not extend as low) and lean back less.', 'Wrist discomfort: turn the fingers out or rest on the forearms.'], modify: ['Rest on the forearms behind you.', 'One leg at a time.'], regressions: ['Lying knee raise.', 'Feet touching down between reps.'], progressions: ['Hands off the floor.', 'V-up hold or V-up.'] },
  act: { core: [0.2, 0.55], hip_flexors_r: [0.2, 0.55], hip_flexors_l: [0.2, 0.55], obliques_r: [0.15, 0.3], obliques_l: [0.15, 0.3], quads_r: [0.2, 0.1], quads_l: [0.2, 0.1], triceps_r: [0.2, 0.25], triceps_l: [0.2, 0.25], post_deltoid_r: [0.15, 0.2], post_deltoid_l: [0.15, 0.2] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [170, 0.6, 70] }],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.6, label: 'Knees in' }],
  checks: { stillJoints: ['pelvis', 'shoulder_r', 'shoulder_l'], plantedContacts: ['arm_r', 'arm_l'] },
});

const lie = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
const P0 = lie.root.rot.pitch, TRUNK = +(process.env.TRUNK || 50);
const sitBottom = (W) => Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'), C.bottomOf(W, 'pelvis'));
const leg = (p, s, [thigh, knee], P, dorsi) => { p.ch[`hip_${s}`] = { flex: r1(thigh + (P0 - P)), abd: -2, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi }; };
// trunk set once (pitch for the trunk angle, small upper-back curl, chin neutral)
const T = clone(lie);
T.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_l5.flex + 2) }; T.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_t12.flex + 4) }; T.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_t6.flex + 4) };
C.neck(T, 12);
{ let lo = 0, hi = P0; for (let i = 0; i < 50; i++) { const P = (lo + hi) / 2; T.root.rot.pitch = P; if (CA.trunkFromFloor(L.fk(T)) > TRUNK) lo = P; else hi = P; } T.root.rot.pitch = r1((lo + hi) / 2); }
const P = T.root.rot.pitch;
leg(T, 'r', [30, 20], P, -20); leg(T, 'l', [30, 20], P, -20);
T.root.pos[1] = r1(T.root.pos[1] - sitBottom(L.fk(T)));
// hands planted behind and beside the hips
const contacts = CA.handContacts();
const W0 = L.fk(T);
const tgt = (s) => { const S = W0[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1; return [r1(S[0] - 22), 2.4, r1(S[2] + 9 * sg)]; };
const targets = { r: tgt('r'), l: tgt('l') };
T.ch.sc_r = { protract: -4, elevate: 4 }; T.ch.sc_l = { protract: -4, elevate: 4 };
let base = CA.plantHands(T, targets, contacts);
// legs: thigh angle above the floor and knee flexion; feet kept just off the mat
function legs(thigh, knee) {
  const p = clone(base); leg(p, 'r', [thigh, knee], P, -18); leg(p, 'l', [thigh, knee], P, -18);
  return p;
}
const ext = legs(+(process.env.EXT_T || 6), 8), tuck = legs(78, 128);
const poses = { ext, e25: legs(36, 45), e50: legs(52, 82), e75: legs(66, 110), tuck, tuckHold: legs(80, 130) };
const keyframes = [{ t: 0, pose: 'ext' }, { t: 0.6, pose: 'ext' }, { t: 0.85, pose: 'e25' }, { t: 1.1, pose: 'e50' }, { t: 1.35, pose: 'e75' }, { t: 1.6, pose: 'tuck' }, { t: 1.9, pose: 'tuckHold' },
  { t: 2.25, pose: 'e75' }, { t: 2.6, pose: 'e50' }, { t: 2.9, pose: 'e25' }, { t: 3.2, pose: 'ext' }, { t: 3.6, pose: 'ext' }];
const ex = H.module_(meta, contacts, poses, keyframes);
let footMin = 1e9, thighChest = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { footMin = Math.min(footMin, C.bottomOf(W, 'foot_r'), C.bottomOf(W, 'calf_r'), C.bottomOf(W, 'shank_r')); } });
const sc = CA.scan(ex);
const Wt = L.fk(tuck, contacts), We = L.fk(ext, contacts);
B.kinRow(ex, 'Trunk lean', `≈${Math.round(CA.trunkFromFloor(We))}° from the floor`, 'Held (pelvis and shoulders still)');
B.kinRow(ex, 'Hip flexion', `≈${Math.round(ext.ch.hip_r.flex)}° (legs long, feet ${r1(footMin)} cm off the mat at the lowest)`, `≈${Math.round(tuck.ch.hip_r.flex)}° (knees in toward the chest)`);
B.kinRow(ex, 'Knee flexion', `≈${Math.round(H.kneeOf(We, 'r'))}°`, `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
B.kinRow(ex, 'Hands', `Planted behind the hips (${Math.round(V.len(V.sub(targets.r, targets.l)))} cm apart), elbows ≈${Math.round(require('./families/prone').elbowAngle(We, 'r'))}°`, 'Unchanged');
B.kinRow(ex, 'Tempo', 'Hover 0.6 s', '1 s in, 0.3 s squeeze, 1.3 s out');
const kPk = H.kneeOf(L.fk(poses.tuckHold, contacts), 'r');
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kPk - 6), max: Math.ceil(kPk + 4) };
console.log(`Ab tuck: wrote ${L.write(ex)} pitch ${P}\n  ${JSON.stringify(rep)} scan ${JSON.stringify(sc)} footMin ${footMin.toFixed(1)}`);
if (rep.slide > 0.05 || sc.floor < -0.5 || sc.limits.length || sc.still > 0.05 || footMin < 0.5) { console.error('FAIL ab-tuck'); process.exitCode = 1; }
