// Sitting Air Bike on a Chair:
// a seated bicycle crunch. Sitting on the chair leaning back a little, fingertips behind the head with the elbows wide.
// Lift the right knee while the trunk curls and turns to the right, bringing the left elbow toward the right knee; lower
// the foot, then lift the left knee and turn to the left (right elbow toward left knee). The buttocks stay on the seat.
// Both sides in one loop.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const C = require('./families/core-b');
const B5 = require('./families/b5-cablepull');
const F = require('./families/b7-21');

const ID = 'sitting-air-bike-on-a-chair';
const meta = G.meta({
  id: ID, name: 'Sitting Air Bike on a Chair', url: '',
  aliases: ['Seated bicycle crunch', 'Chair bicycle crunch', 'Seated elbow-to-knee twist'], bodyPart: 'Waist (obliques and abdominals)', secondary: ['Hip flexors'], equipment: ['Chair'],
  mechanics: 'Compound (trunk rotation and flexion, hip flexion)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 10, label: 'Front' } },
  muscles: { target: [...G.both('obliques'), 'core'], synergist: G.both('hip_flexors'), stabilizer: G.both('quads', 'spinal_extensors'), lengthened: [] },
  notes: { obliques_r: 'Turn and curl the trunk toward the rising knee (Escamilla 2006).', obliques_l: 'Turn and curl the trunk toward the rising knee (Escamilla 2006).', core: 'Rectus abdominis curls the trunk (Escamilla 2006).', hip_flexors_r: 'Lift the knee (clinical opinion).', hip_flexors_l: 'Lift the knee (clinical opinion).', quads_r: 'Rectus femoris helps lift the thigh (clinical opinion).', quads_l: 'Rectus femoris helps lift the thigh (clinical opinion).', spinal_extensors_r: 'Control the lean (clinical opinion).', spinal_extensors_l: 'Control the lean (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the elbow and knee come together, breathe in as you open back up.', cadence: 'About 1 s in, 1 s out per side' },
  rx: { reps: '10-16 per side', tempo: '1-0-1-0', load: 'Bodyweight', progression: 'Slower turns, then a longer pause at the knee' },
  phases: [
    { id: 'setup', label: 'Lean back, hands to head', end: 0.6, cue: 'Sit on the chair, lean back a little, fingertips behind the head and elbows wide.', w: 0.15 },
    { id: 'rightIn', label: 'Right knee, left elbow', end: 1.6, breath: 'exhale', cue: 'Breathe out, lift the right knee and turn the left elbow toward it.', w: 1 },
    { id: 'rightHold', label: 'Squeeze', end: 1.9, breath: 'hold', cue: 'Squeeze the side of the waist; elbows stay wide.', w: 1 },
    { id: 'rightOut', label: 'Open back up', end: 2.8, breath: 'inhale', cue: 'Breathe in and lower the foot as you turn back to the middle.', w: 0.15 },
    { id: 'leftIn', label: 'Left knee, right elbow', end: 3.8, breath: 'exhale', cue: 'Lift the left knee and turn the right elbow toward it.', w: 1 },
    { id: 'leftHold', label: 'Squeeze', end: 4.1, breath: 'hold', cue: 'Squeeze, then let go.', w: 1 },
    { id: 'leftOut', label: 'Open back up', end: 5.0, breath: 'inhale', cue: 'Back to the middle and keep alternating.', w: 0.15 },
  ],
  mistakes: [['Pulling on the head', 'Fingertips only; the trunk does the turning.'], ['Bringing the elbows together in front of the face', 'Keep the elbows wide.'], ['Turning only the head', 'Turn the ribcage toward the knee.'], ['Rushing', 'Pause at each knee.']],
  kin: [['Trunk rotation', 'About 25-40 degrees toward the rising knee (clinical opinion)', []], ['Hip flexion', 'Thigh lifts about 35-50 degrees off the seat (clinical opinion)', []], ['Trunk lean', 'About 10-20 degrees back, curling forward at the turn (clinical opinion)', []], ['Tempo', 'About 1 s in, 1 s out (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain: smaller turn, keep the movement slow (clinical opinion).'], modify: ['Hands on the chest instead of behind the head.'], regressions: ['Seated march with a small trunk turn.'], progressions: ['Floor air bike.', 'Slower tempo.'] },
  act: { obliques_r: [0.12, 0.6], obliques_l: [0.12, 0.6], core: [0.15, 0.55], hip_flexors_r: [0.1, 0.45], hip_flexors_l: [0.1, 0.45], quads_r: [0.05, 0.2], quads_l: [0.05, 0.2], spinal_extensors_r: [0.12, 0.18], spinal_extensors_l: [0.12, 0.18] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.6, label: 'Right knee rises to meet the left elbow' }],
  checks: { stillJoints: ['pelvis'] },
});

const LEAN = +(process.env.LEAN ?? -8);
const S = F.seated({ lean: LEAN });
const sit = S.pose, L0 = F.legOf(sit, 'r');
const ROT = +(process.env.ROT ?? 38), CURL = { spine_l5: 4, spine_t12: +(process.env.CU ?? 22), spine_t6: +(process.env.CU ?? 22) }, LIFT = +(process.env.LIFT ?? 46);
let best = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) { const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } }; const q = C.cradle(sit, { guess: g, elbowOut: 18, floor: -100 }); if (!best || q.__cost < best.__cost) best = q; }
const REF = { r: C.armOf(best, 'r'), l: C.armOf(best, 'l') };
const at = (f) => {
  const p = clone(sit), rot = ROT * f;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) { const b = sit.ch[j]; p.ch[j] = { rot: r1(rot * (j === 'spine_l5' ? 0.1 : 0.45)), latFlex: 0, flex: r1((b.flex || 0) + CURL[j] * f) }; }
  p.ch.neck_c7 = { rot: r1(rot * 0.15), flex: r1(4 * f) }; p.ch.head_c1 = { rot: r1(rot * 0.1), flex: r1(4 * f) };
  F.leg(p, 'r', L0.hip.flex + LIFT * f, L0.knee + 10 * f, { dorsi: L0.ankle.dorsi - 8 * f });
  let q = C.cradle(p, { side: 'r', guess: REF.r, ref: REF.r, elbowOut: 18, floor: -100 });
  q = C.cradle(q, { side: 'l', guess: REF.l, ref: REF.l, elbowOut: 18, floor: -100 });
  delete q.__cost; return q;
};
const rest = at(0);
const { poses, keyframes } = F.loop(meta, at, [['rightIn', 'rightHold', 'rightOut'], ['leftIn', 'leftHold', 'leftOut', true]], { rest });
const ex = H.module_(meta, [], poses, keyframes);
const W0 = L.fk(rest), Wt = L.fk(poses.s0top);
const back = Math.min(...['ribcage', 'chest', 'pelvis', 'buttock_r'].map((id) => B5.extreme(W0, id, [-1, 0, 0])[0]));
const chair = F.seatChair(S, { backX: r1(back - 3) }); ex.props = chair;
let gap = 1e9;
const rep = F.scan(ex, { boxes: chair, skip: /^(buttock|thigh|quad|pelvis)/, probe: (W) => { gap = Math.min(gap, L.V.len(L.V.sub(W.elbow_l.p, W.knee_r.p))); } });
const yaw = (W) => Math.round(Math.atan2(W.shoulder_l.p[0] - W.shoulder_r.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / L.R.DEG);
const set = H.setKin(ex);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `Shoulder line ≈${Math.abs(yaw(Wt) - yaw(W0))}° toward the rising knee; left elbow ${Math.round(gap)} cm from the right knee at the closest`);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(L0.hip.flex + LIFT)}°`);
set('Trunk lean', 'setup', `≈${Math.round(B5.trunkDeg(W0))}° (back)`); set('Trunk lean', 'peak', `≈${Math.round(B5.trunkDeg(Wt))}° at the turn`);
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.0 s in, 0.3 s squeeze, 0.9 s out per side');
ex.checks.measure = { name: 'hipFlexion', min: Math.round(L0.hip.flex + LIFT - 5), max: Math.round(L0.hip.flex + LIFT + 5) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} gap ${r1(gap)} yaw ${yaw(W0)} ${yaw(Wt)} cost ${best.__cost}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, gap > 45 && 'elbow far from the knee']);
