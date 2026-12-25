// Sitting Russian Twist on a Chair:
// sitting near the front of a chair, feet flat (planted), trunk leaned back a little (about 12 degrees) with
// the back long. Hands clasped in front of the chest, elbows bent. Turn the chest and arms to the right, back through the
// middle, then to the left (thoracic rotation, hips square on the seat). Bilateral, alternating; both sides in one loop.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b7-20');

const m = C.meta({
  id: 'sitting-russian-twist-on-a-chair', name: 'Sitting Russian Twist on a Chair', url: '',
  aliases: ['Seated Russian twist', 'Chair Russian twist', 'Seated trunk twist'], bodyPart: 'Core (obliques)', secondary: ['Abdominals'], equipment: ['Chair'],
  mechanics: 'Isolation (trunk rotation)', plane: 'Transverse', side: 'bilateral', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['obliques_r', 'obliques_l'], synergist: ['core'], stabilizer: ['hip_flexors_r', 'hip_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { obliques_r: 'Turn the trunk (Konrad 2001; Oliva-Lozano 2020).', obliques_l: 'Turn the trunk (Konrad 2001; Oliva-Lozano 2020).', core: 'Holds the slight lean back (clinical opinion).', hip_flexors_r: 'Hold the lean back.', hip_flexors_l: 'Hold the lean back.', spinal_extensors_r: 'Keep the back long.', spinal_extensors_l: 'Keep the back long.', ant_deltoid_r: 'Hold the arms in front.', ant_deltoid_l: 'Hold the arms in front.' },
  breathing: { pattern: 'Breathe out as you turn to each side, breathe in through the middle.', cadence: 'About 1 s to each side' },
  rx: { sets: '2-3', reps: '10-20 total turns', tempo: 'Controlled, 1 s per turn', progression: 'Hold a light medicine ball or plate' },
  phases: [
    { id: 'setup', label: 'Lean back a little', end: 0.5, cue: 'Sit near the front of a sturdy chair, feet flat; lean back a little with a long back, hands clasped in front of the chest.', w: 0.3 },
    { id: 'right', label: 'Turn right', end: 1.4, breath: 'exhale', cue: 'Breathe out and turn the chest and hands to the right.', w: 1 },
    { id: 'centre', label: 'Back to the middle', end: 2.3, breath: 'inhale', cue: 'Breathe in and come back through the middle.', w: 0.4 },
    { id: 'left', label: 'Turn left', end: 3.2, breath: 'exhale', cue: 'Breathe out and turn to the left.', w: 1 },
    { id: 'return', label: 'Back to the middle', end: 4.1, breath: 'inhale', cue: 'Come back to the middle; keep the hips square.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 4.5, cue: 'Repeat.', w: 0.3 },
  ],
  mistakes: [['Swinging the arms only', 'Turn the chest; the hands stay in front of the breastbone.'], ['Rounding the back', 'Keep the back long while leaning.'], ['Hips sliding on the seat', 'Keep both sitting bones down.']],
  kin: [['Trunk rotation', 'Chest turns about 30-45 degrees to each side (clinical opinion); rotation work loads the obliques (Konrad 2001)', ['konrad2001']], ['Trunk lean', 'Leaned back about 10-15 degrees (clinical opinion)', []], ['Tempo', 'About 1 s to each side (clinical opinion)', ['oliva2020']]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain: sit upright and turn less.'], modify: ['Sit upright (no lean).'], regressions: ['Smaller turns.'], progressions: ['Hold a light weight.', 'Russian twist on the floor.'] },
  act: { obliques_r: [0.15, 0.55], obliques_l: [0.15, 0.55], core: [0.15, 0.4], hip_flexors_r: [0.15, 0.22], hip_flexors_l: [0.15, 0.22], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22], ant_deltoid_r: [0.12, 0.18], ant_deltoid_l: [0.12, 0.18] },
  guides: [{ id: 'twist', kind: 'path', joint: 'wrist_r', from: 0.5, to: 3.2, label: 'Hands follow the chest' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const b = C.seated(), LEAN = -12, ROT = 36;
let gR = [60, 70, 0], gL = [60, 70, 0];
function poseAt(rot) {
  const p = C.sit(b, { lean: LEAN, spine: C.spineRot(rot, { flex: 3 }), neck: { rot: r1(rot * 0.15), flex: 4 }, head: { rot: r1(rot * 0.15), flex: 4 } });
  p.ch.sc_r = { protract: 8, elevate: 2 }; p.ch.sc_l = { protract: 8, elevate: 2 };
  const W = L.fk(p, b.contacts), mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), up = V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
  const sN = V.norm(V.sub(W.shoulder_r.p, W.shoulder_l.p)), fwd = V.norm(V.cross(up, sN));
  const c = V.add(V.add(mid, V.scale(up, -16)), V.scale(fwd, 30));
  let q = C.armTo(p, 'r', V.add(c, V.scale(sN, 3.5)), { wrist: { pron: -70, flex: 10, dev: 0 }, axial: 0, axialW: 0.01, guess: gR });
  q = C.armTo(q, 'l', V.sub(c, V.scale(sN, 3.5)), { wrist: { pron: -70, flex: 10, dev: 0 }, axial: 0, axialW: 0.01, guess: gL });
  gR = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial]; gL = [q.ch.shoulder_l.plane, q.ch.shoulder_l.elev, q.ch.shoulder_l.axial];
  return q;
}
const S = C.seq().add(0, poseAt(0), 'mid').ref(0.5, 'mid').sweep((u) => poseAt(ROT * u), 0.5, 1.4, 3, { eased: true, tag: 'r' }).sweep((u) => poseAt(ROT * (1 - u)), 1.4, 2.3, 3, { eased: true, tag: 'rc' })
  .sweep((u) => poseAt(-ROT * u), 2.3, 3.2, 3, { eased: true, tag: 'l' }).sweep((u) => poseAt(-ROT * (1 - u)), 3.2, 4.1, 3, { eased: true, tag: 'lc' }).ref(4.5, 'mid');
const yaw = (W) => Math.round(Math.atan2(W.shoulder_l.p[0] - W.shoulder_r.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / L.R.DEG);
const W0 = L.fk(S.poses.mid, b.contacts), Wr = L.fk(S.poses.r3, b.contacts);
C.finish({
  meta: m, contacts: b.contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion', label: 'sitting-russian-twist-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], kin: (set) => {
    set('Trunk rotation', 'setup', 'Square (0°)'); set('Trunk rotation', 'peak', `Shoulder line turned ≈${Math.abs(yaw(Wr))}° to each side`);
    set('Trunk lean', 'setup', `≈${Math.round(L.V.angle(L.V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]))}° back from vertical`); set('Trunk lean', 'peak', 'Held');
    set('Tempo', 'setup', '0.5 s set'); set('Tempo', 'peak', '0.9 s to each side, 0.9 s back to the middle');
  },
});
const e = (p) => { const W = L.fk(p, b.contacts); return r1(V.len(V.sub(W.wrist_r.p, W.wrist_l.p))); };
console.log('  wrist gap', e(S.poses.mid), e(S.poses.r3), e(S.poses.l3));
