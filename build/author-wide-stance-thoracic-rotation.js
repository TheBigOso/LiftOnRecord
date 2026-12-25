// Wide Stance Thoracic Rotation.
// Standing with the feet wide (about twice shoulder width, toes slightly out, planted), knees soft, hinged forward at the
// hips with a long back and the arms hanging. Rotate the upper back to the right: the right arm opens straight up toward
// the ceiling while the left hand reaches down toward the right ankle; return through the centre and rotate to the left.
// Hips stay square and level; the rotation comes from the thoracic spine. Bilateral, alternating.
// Body: hip hinge on planted feet (the medicine-ball slam body solve: root pitch + legs fitted to the foot spots); arms
// solved each key with b6-17 armReach (straight arms, wrist targets).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const CB = require('./families/core-b');
const F6 = require('./families/b6-17');
const B = require('./families/b7-36');

const NOTE = (t) => `${t} (clinical opinion).`;
const meta = G.meta({
  id: 'wide-stance-thoracic-rotation', name: 'Wide Stance Thoracic Rotation', url: '',
  aliases: ['Wide-stance windmill reach', 'Standing bent-over thoracic rotation', 'Wide-stance T-spine rotation'], bodyPart: 'Waist (obliques)', secondary: ['Upper back (thoracic rotation)', 'Hamstrings and adductors (lengthened)'], equipment: ['Body weight'],
  mechanics: 'Isolation (thoracic rotation in a hip hinge)', plane: 'Transverse', side: 'bilateral', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['obliques_r', 'obliques_l'], synergist: ['spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], stabilizer: ['core', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], lengthened: ['adductors_r', 'adductors_l'] },
  notes: { obliques_r: 'Turn the rib cage each way; trunk rotation recruits the obliques (Konrad 2001).', obliques_l: 'Turn the rib cage each way; trunk rotation recruits the obliques (Konrad 2001).', spinal_extensors_r: NOTE('Hold the hinged back long'), spinal_extensors_l: NOTE('Hold the hinged back long'), rhomboids_midtrap_r: NOTE('Draw the shoulder blade back as the arm opens to the ceiling'), rhomboids_midtrap_l: NOTE('Draw the shoulder blade back as the arm opens to the ceiling'), core: NOTE('Keeps the pelvis square'), glute_max_r: NOTE('Hold the hip hinge'), glute_max_l: NOTE('Hold the hip hinge'), hamstrings_r: NOTE('Hold the hip hinge'), hamstrings_l: NOTE('Hold the hip hinge'), adductors_r: NOTE('Lengthened by the wide stance'), adductors_l: NOTE('Lengthened by the wide stance') },
  breathing: { pattern: 'Exhale as you rotate and reach, inhale back through the centre.', cadence: 'About 1.2 s each way' },
  rx: { reps: '6-10 each side', tempo: 'Slow, pause at the top of each reach', progression: 'Larger rotation with the hips still, then a light weight in the lower hand' },
  phases: [
    { id: 'setup', label: 'Wide stance, hinge', end: 0.7, cue: 'Feet wide, toes slightly out, knees soft; hinge forward with a long back, arms hanging.', w: 0.2 },
    { id: 'rotR', label: 'Rotate right', end: 1.9, breath: 'exhale', cue: 'Breathe out and turn the chest to the right: right arm up to the ceiling, left hand down toward the right ankle.', w: 1 },
    { id: 'centreR', label: 'Back to centre', end: 3.1, breath: 'inhale', cue: 'Pause, then breathe in and lower back through the centre.', w: 0.3 },
    { id: 'rotL', label: 'Rotate left', end: 4.3, breath: 'exhale', cue: 'Turn to the left: left arm up, right hand toward the left ankle.', w: 1 },
    { id: 'reset', label: 'Back to centre', end: 5.5, breath: 'inhale', cue: 'Return to the centre and repeat.', w: 0.2 },
  ],
  mistakes: [['Hips turning or shifting with the arms', 'Keep the hips square and level over the feet; turn from the upper back.'], ['Rounding the low back', 'Hinge only as far as the back stays long.'], ['Bending the top arm', 'Reach the top arm long toward the ceiling and follow it with the eyes.'], ['Rushing', 'Pause at the top of each reach.']],
  kin: [['Trunk rotation', 'Upper-back rotation with the pelvis still; trunk rotation recruits the obliques (Konrad 2001)', ['konrad2001']], ['Hip hinge', 'Forward hinge at the hips with a long back, knees soft (clinical opinion)', []], ['Arms', 'Top arm toward the ceiling, lower hand toward the opposite ankle (clinical opinion)', []], ['Stance', 'Feet about twice shoulder width, toes slightly out (clinical opinion)', []], ['Tempo', 'Slow, with a pause each side (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: hinge less and keep the turn small and pain-free.', 'Dizziness when bending forward: hinge less and rise slowly.'], modify: ['Hand on the knee or shin instead of the ankle.', 'Smaller hinge.'], regressions: ['Quadruped thoracic rotation.', 'Half-kneeling torso twist.'], progressions: ['Light dumbbell in the lower hand.', 'Slower reps with a 2 s pause.'] },
  act: { obliques_r: [0.1, 0.35], obliques_l: [0.1, 0.35], spinal_extensors_r: [0.2, 0.35], spinal_extensors_l: [0.2, 0.35], rhomboids_midtrap_r: [0.1, 0.35], rhomboids_midtrap_l: [0.1, 0.35], core: [0.15, 0.25], glute_max_r: [0.15, 0.25], glute_max_l: [0.15, 0.25], hamstrings_r: [0.15, 0.25], hamstrings_l: [0.15, 0.25] },
  props: [{ id: 'mat', kind: 'mat', center: [5, 0, 0], size: [110, 0.6, 130] }],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 1.9, label: 'Top arm opens to the ceiling' }, { id: 't12Angle', kind: 'jointAngle', joint: 'spine_t12', label: 'Thoracic rotation' }],
  checks: { stillJoints: ['pelvis', 'ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const HALF = 36, TOE = 15, HINGE = +(process.env.HINGE || 70); // GYM-242: was 55; deeper so the lower hand reaches the opposite shin
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, s === 'r' ? -TOE : TOE), pole: [1, 0.1, s === 'r' ? 0.5 : -0.5] }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const FOOT = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
// hinged body: pelvis pitched forward, hips pushed back (x), height y; legs fitted to the planted feet
function body(rot) {
  const p = clone(st); p.root.pos = [-10, +(process.env.RY || 84), 0]; p.root.rot = { pitch: r1(-HINGE) };
  Object.assign(p.ch, { spine_l5: { rot: r1(rot * 0.1), flex: 0, latFlex: 0 }, spine_t12: { rot: r1(rot * 0.45), flex: 4, latFlex: 0 }, spine_t6: { rot: r1(rot * 0.45), flex: 4, latFlex: 0 } });
  p.ch.neck_c7 = { rot: r1(rot * 0.25), flex: -12 }; p.ch.head_c1 = { rot: r1(rot * 0.25), flex: -10 };
  p.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
  let q = H.fitLeg(p, 'r', contacts[0], FOOT.r, { rot: -TOE }); q = H.fitLeg(q, 'l', contacts[1], FOOT.l, { rot: -TOE });
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  q.ch.sc_r = { protract: 4, elevate: 4 }; q.ch.sc_l = { protract: 4, elevate: 4 };
  return q;
}
// f = 0 (centre, arms hanging) .. 1 (rotated right: right arm up, left hand toward the right ankle)
function key(f, ref) {
  const rot = 54 * f; // GYM-242: spine channel rot > 0 turns the chest to the right (left shoulder forward, so down in the hinge)
  let p = body(rot);
  const W = L.fk(p, contacts);
  const down = [0, -1, 0], up = V.norm([-0.1, 1, 0.1]);
  const ankleR = V.add(FOOT.r, [-10, 20, -4]); // aim point just behind the shin, so the hand ends beside the lower shin
  const dirR = V.norm(V.add(V.scale(down, 1 - f), V.scale(up, f)));
  const dirL = V.norm(V.add(V.scale(down, 1 - f), V.scale(V.norm(V.sub(ankleR, W.shoulder_l.p)), f)));
  const tR = V.add(W.shoulder_r.p, V.scale(dirR, L.reach(5))), tL = V.add(W.shoulder_l.p, V.scale(dirL, L.reach(5)));
  const g = (s) => (ref ? { [`shoulder_${s}`]: ref[s].shoulder, [`elbow_${s}`]: ref[s].elbow, [`wrist_${s}`]: ref[s].wrist, [`sc_${s}`]: ref[s].sc } : null);
  p = F6.armReach(p, 'r', { wrist: tR, fingers: dirR, elbow: 5, guess: g('r'), ref: g('r') }); delete p.__cost;
  p = F6.armReach(p, 'l', { wrist: tL, fingers: dirL, elbow: 5, guess: g('l'), ref: g('l') }); delete p.__cost;
  return p;
}
const refs = (p) => ({ r: B.armRef(p, 'r'), l: B.armRef(p, 'l') });
const c0 = key(0);
const centre = key(0, { r: B.armRef(c0, 'r'), l: B.armRef(c0, 'r') });
const r25 = key(0.25, refs(centre)), r55 = key(0.55, refs(r25)), r85 = key(0.85, refs(r55)), top = key(1, refs(r85)), hold = key(1.03, refs(top));
const poses = { centre, r25, r55, r85, top, hold };
for (const n of ['r25', 'r55', 'r85', 'top', 'hold']) poses[`m_${n}`] = CB.mirror(poses[n]);
const seq = (pre, t0) => [[0, 'r25'], [0.3, 'r55'], [0.6, 'r85'], [0.9, 'top'], [1.2, 'hold'], [1.6, 'r85'], [1.9, 'r55'], [2.15, 'r25']].map(([dt, n]) => ({ t: +(t0 + dt + 0.25).toFixed(2), pose: pre + n }));
const keyframes = [{ t: 0, pose: 'centre' }, { t: 0.7, pose: 'centre' }, ...seq('', 0.7), { t: 3.1, pose: 'centre' }, ...seq('m_', 3.1), { t: 5.5, pose: 'centre' }];
const ex = H.module_(meta, contacts, poses, keyframes);
let handLow = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { handLow = Math.min(handLow, W.wrist_r.p[1], W.wrist_l.p[1]); } });
const sc = require('./families/core-a').scan(ex);
const Wt = L.fk(top, contacts), Wc = L.fk(centre, contacts);
const rotSum = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot;
B.kinRow(ex, 'Trunk rotation', 'Facing the floor', `≈${Math.round(Math.abs(rotSum(top)))}° each way through the spine; pelvis still`);
B.kinRow(ex, 'Hip hinge', `≈${Math.round(G.trunkLean(Wc))}° trunk lean, hip ≈${Math.round(centre.ch.hip_r.flex)}°, knee ≈${Math.round(H.kneeOf(Wc, 'r'))}°`, 'Held');
B.kinRow(ex, 'Arms', 'Hanging under the shoulders', `Top hand ${Math.round(Wt.wrist_r.p[1])} cm high; lower hand ${Math.round(Wt.wrist_l.p[1])} cm off the floor toward the opposite ankle`);
B.kinRow(ex, 'Stance', `Feet ${2 * HALF} cm apart (ankles), toes out ${TOE}°`, 'Planted');
B.kinRow(ex, 'Tempo', 'Hinge 0.7 s', 'About 1.2 s each way with a 0.3 s pause at the top');
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(G.trunkLean(Wc) - 8), max: Math.ceil(G.trunkLean(Wc) + 8) };
console.log(`Wide stance thoracic rotation: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} scan ${JSON.stringify(sc)} handLow ${handLow.toFixed(1)} lean ${G.trunkLean(Wc).toFixed(1)}`);
if (rep.slide > 0.05 || sc.floor < -0.5 || sc.limits.length || sc.still > 0.05 || handLow < 2) { console.error('FAIL wide-stance-thoracic-rotation'); process.exitCode = 1; }
