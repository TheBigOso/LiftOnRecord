// Sitting Alternate Abduction Twist on a Chair:
// sitting tall near the front of a chair, hands clasped in front of the chest, feet flat. Turn the chest to the right
// while the right knee opens out to the right (hip abduction with outward rotation, the foot rolling just off the floor),
// pause, return to the middle; the next rep goes to the left. Authored on the right (the player mirrors for the left).
// Right leg FK; the left foot stays planted.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const B = require('./families/b5-cablepull');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'sitting-alternate-abduction-twist-on-a-chair', name: 'Sitting Alternate Abduction Twist on a Chair', url: '',
  aliases: ['Seated knee-out twist', 'Chair abduction twist'], bodyPart: 'Hips (gluteus medius)', secondary: ['Core (obliques)'], equipment: ['Chair'],
  mechanics: 'Compound (hip abduction and outward rotation with trunk rotation)', plane: 'Transverse', side: 'right', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['glute_med_r', 'obliques_r', 'obliques_l'], synergist: ['glute_max_r'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_l'], lengthened: ['adductors_r'] },
  notes: { glute_med_r: 'Opens the right knee out (Macadam 2015).', obliques_r: 'Turn the chest to the right (Konrad 2001).', obliques_l: 'Turn the chest to the right (Konrad 2001).', glute_max_r: 'Upper fibres assist outward rotation (clinical opinion).', core: 'Keeps the trunk tall while it turns.', spinal_extensors_r: 'Hold the trunk tall.', spinal_extensors_l: 'Hold the trunk tall.', glute_med_l: 'Steadies the pelvis on the seat.', adductors_r: 'Lengthen as the knee opens.' },
  breathing: { pattern: 'Breathe out as you turn and open, breathe in as you return.', cadence: 'About 1.2 s out, 0.5 s pause, 1.3 s back' },
  rx: { sets: '2-3', reps: '8-12 per side, alternating', tempo: '1-0.5-1.5-0', progression: 'A mini band around the knees' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall near the front of a sturdy chair, hands clasped in front of the chest, feet flat.', w: 0.1 },
    { id: 'twist', label: 'Turn and open', end: 1.8, breath: 'exhale', cue: 'Breathe out, turn the chest to the right and open the right knee out to the right.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.3, cue: 'Pause; hips stay on the seat.', w: 1 },
    { id: 'return', label: 'Back to the middle', end: 3.6, breath: 'inhale', cue: 'Breathe in and return to the middle.', w: 0.2 },
    { id: 'reset', label: 'Switch sides', end: 4.1, cue: 'Repeat to the left side.', w: 0.1 },
  ],
  mistakes: [['Leaning instead of turning', 'Keep the trunk tall and rotate around it.'], ['Hips sliding on the seat', 'Keep both sitting bones down.'], ['Rushing', 'Pause at the end of each turn.']],
  kin: [['Trunk rotation', 'Chest turns about 25-35 degrees toward the open knee (clinical opinion; Konrad 2001)', ['konrad2001']], ['Hip abduction', 'Knee opens about 20-30 degrees (clinical opinion; Macadam 2015)', ['macadam2015']], ['Tempo', 'Controlled with a pause (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain: turn less.'], modify: ['Only the knee opening, no twist.'], regressions: ['Seated abduction on a chair.'], progressions: ['Mini band around the knees.'] },
  act: { glute_med_r: [0.05, 0.42], obliques_r: [0.1, 0.4], obliques_l: [0.1, 0.4], glute_max_r: [0.05, 0.25], core: [0.1, 0.25], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22], glute_med_l: [0.05, 0.15] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.8, label: 'Right knee opens out' }],
  checks: { plantedContacts: ['leg_l'] },
});

const b = C.seated(), ch0 = b.pose.ch, ROT = 30, ABD = 24, XR = 16;
function poseAt(f) {
  const rot = ROT * f;
  let p = C.sit(b, { spine: C.spineRot(rot), neck: { rot: r1(rot * 0.3), flex: 0 }, head: { rot: r1(rot * 0.3), flex: 0 } });
  p = C.legFK(p, 'r', { flex: ch0.hip_r.flex, abd: ch0.hip_r.abd + ABD * f, rot: ch0.hip_r.rot - XR * f, knee: ch0.knee_r.flex, ankle: ch0.ankle_r.dorsi }, { minFoot: f > 0.02 ? 0.3 : null });
  p.ch.sc_r = { protract: 8, elevate: 2 }; p.ch.sc_l = { protract: 8, elevate: 2 };
  const W = L.fk(p, b.contacts), mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), up = V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
  const sN = V.norm(V.sub(W.shoulder_r.p, W.shoulder_l.p)), fwd = V.norm(V.cross(up, sN)), c = V.add(V.add(mid, V.scale(up, -15)), V.scale(fwd, 28));
  let q = C.armTo(p, 'r', V.add(c, V.scale(sN, 3.5)), { wrist: { pron: -70, flex: 10, dev: 0 }, axial: 0, axialW: 0.01, guess: [60, 70, 0] });
  q = C.armTo(q, 'l', V.sub(c, V.scale(sN, 3.5)), { wrist: { pron: -70, flex: 10, dev: 0 }, axial: 0, axialW: 0.01, guess: [60, 70, 0] });
  return q;
}
const G = require('./families/gear-g3attach');
const { poses, keyframes } = G.rep(poseAt, { rest: 0.6, top: 1.8, hold: 2.3, back: 3.6, end: 4.1 });
const yaw = (W) => Math.round(Math.atan2(W.shoulder_l.p[0] - W.shoulder_r.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / L.R.DEG);
const Wt = L.fk(poses.top, b.contacts);
C.finish({
  meta: m, contacts: b.contacts, poses, keyframes, props: b.chair, planted: ['leg_l'], measure: 'hipFlexion', label: 'sitting-alternate-abduction-twist-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], freeFeet: ['r'], minFootFree: -0.3, kin: (set) => {
    set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `Shoulder line turned ≈${Math.abs(yaw(Wt))}° to the right`);
    set('Hip abduction', 'setup', `≈${Math.round(poses.rest.ch.hip_r.abd)}°`); set('Hip abduction', 'peak', `≈${Math.round(poses.top.ch.hip_r.abd)}° with ${XR}° outward rotation`);
    set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.2 s out, 0.5 s pause, 1.3 s back');
  },
});
