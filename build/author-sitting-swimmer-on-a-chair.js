// Sitting Swimmer on a Chair:
// sitting tall near the front of a chair, feet flat (planted). Raise both straight arms in front, then flutter them up and
// down in opposition, like a swimmer's kick done with the arms: one arm reaches toward overhead while the other drops
// toward shoulder height and below, in a steady rhythm; lower the arms at the end. Bilateral, alternating.
const L = require('./lib');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'sitting-swimmer-on-a-chair', name: 'Sitting Swimmer on a Chair', url: '',
  aliases: ['Seated swimmer', 'Seated arm flutters', 'Chair swimmers'], bodyPart: 'Shoulders (front deltoids)', secondary: ['Upper back', 'Core'], equipment: ['Chair'],
  mechanics: 'Isolation (shoulder flexion), alternating', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l'], synergist: ['lat_deltoid_r', 'lat_deltoid_l', 'serratus_r', 'serratus_l', 'upper_traps_r', 'upper_traps_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'triceps_r', 'triceps_l'] },
  notes: { ant_deltoid_r: 'Raises the straight arm forward (clinical opinion).', ant_deltoid_l: 'Raises the straight arm forward (clinical opinion).', lat_deltoid_r: 'Assists the raise above shoulder height.', lat_deltoid_l: 'Assists the raise above shoulder height.', serratus_r: 'Rotates the shoulder blade upward for the overhead reach (Ekstrom 2003).', serratus_l: 'Rotates the shoulder blade upward for the overhead reach (Ekstrom 2003).', upper_traps_r: 'Upward rotation of the shoulder blade (Ekstrom 2003).', upper_traps_l: 'Upward rotation of the shoulder blade (Ekstrom 2003).', core: 'Keeps the ribs down and the trunk still.', spinal_extensors_r: 'Hold the trunk tall.', spinal_extensors_l: 'Hold the trunk tall.', triceps_r: 'Keep the elbow straight.', triceps_l: 'Keep the elbow straight.' },
  breathing: { pattern: 'Breathe steadily through the flutters.', cadence: 'About 1 s per full flutter cycle' },
  rx: { sets: '2-3', reps: '20-30 s', tempo: 'Steady flutter', progression: 'Longer sets, then light wrist weights' },
  phases: [
    { id: 'setup', label: 'Arms up in front', end: 0.8, cue: 'Sit tall near the front of a sturdy chair; raise both straight arms in front.', w: 0.5 },
    { id: 'flutter1', label: 'Flutter', end: 2.0, cue: 'Flutter the arms up and down in opposition, elbows long.', w: 0.9 },
    { id: 'flutter2', label: 'Keep fluttering', end: 3.2, cue: 'Keep the rhythm; ribs down, trunk still.', w: 0.95 },
    { id: 'lower', label: 'Lower', end: 4.0, cue: 'Lower the arms to the sides.', w: 0.2 },
    { id: 'reset', label: 'Rest', end: 4.4, cue: 'Rest briefly and repeat.', w: 0.1 },
  ],
  mistakes: [['Arching the low back as the arms go up', 'Keep the ribs down; reach only as high as you can without arching.'], ['Bending the elbows', 'Keep the arms long.'], ['Shrugging hard', 'Keep the neck long.']],
  kin: [['Arm range', 'Each arm moves between about shoulder height and near overhead (clinical opinion)', ['ekstrom2003']], ['Trunk', 'Tall and still (clinical opinion)', []], ['Tempo', 'About 1 s per cycle (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain overhead: keep the arms below shoulder height.'], modify: ['Smaller range below shoulder height.'], regressions: ['One arm at a time.'], progressions: ['Light wrist weights.', 'Prone swimmers on the floor.'] },
  act: { ant_deltoid_r: [0.05, 0.45], ant_deltoid_l: [0.05, 0.45], lat_deltoid_r: [0.05, 0.3], lat_deltoid_l: [0.05, 0.3], serratus_r: [0.05, 0.3], serratus_l: [0.05, 0.3], upper_traps_r: [0.05, 0.28], upper_traps_l: [0.05, 0.28], core: [0.1, 0.2], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22], triceps_r: [0.05, 0.15], triceps_l: [0.05, 0.15] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Arms flutter in opposition' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const b = C.seated(), MID = 112, AMP = 48;
const arm = (elev) => ({ plane: 88, elev, axial: 4, el: 6, wr: { pron: 0, flex: 0, dev: 0 } });
const sc = (e) => ({ protract: 6, elevate: Math.round(Math.max(0, (e - 90) * 0.18)) });
function pose(eR, eL) { const p = C.sit(b); C.setArm(p, 'r', arm(eR)); C.setArm(p, 'l', arm(eL)); p.ch.sc_r = sc(eR); p.ch.sc_l = sc(eL); return p; }
const rest = () => { const p = C.sit(b); for (const s of ['r', 'l']) C.setArm(p, s, { plane: 20, elev: 8, axial: 0, el: 12 }); p.ch.sc_r = { protract: 2, elevate: 0 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
const lerpArm = (a, bb, u) => { const p = C.sit(b); for (const j of ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l', 'sc_r', 'sc_l']) { p.ch[j] = {}; for (const k in bb.ch[j]) p.ch[j][k] = L.r1((a.ch[j][k] ?? 0) + ((bb.ch[j][k] ?? 0) - (a.ch[j][k] ?? 0)) * u); } return p; };
const R0 = rest(), P0 = pose(MID, MID);
const fl = (u) => { const s = Math.sin(u * 2 * Math.PI); return pose(MID + AMP * s, MID - AMP * s); };
const S = C.seq().add(0, R0, 'rest').sweep((u) => lerpArm(R0, P0, u), 0, 0.8, 3, { eased: true, tag: 'up' })
  .sweep(fl, 0.8, 2.0, 8, { tag: 'a' }).sweep(fl, 2.0, 3.2, 8, { tag: 'b' }).sweep((u) => lerpArm(P0, R0, u), 3.2, 4.0, 3, { eased: true, tag: 'dn' }).ref(4.4, 'rest');
C.finish({
  meta: m, contacts: b.contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion', label: 'sitting-swimmer-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], kin: (set) => {
    set('Arm range', 'setup', `Both arms forward at ≈${MID}° of elevation`); set('Arm range', 'peak', `Each arm between ≈${MID - AMP}° and ≈${MID + AMP}°, in opposition`);
    set('Trunk', 'setup', 'Tall, feet flat'); set('Trunk', 'peak', 'Unchanged');
    set('Tempo', 'setup', '0.8 s to raise the arms'); set('Tempo', 'peak', '1.2 s per flutter cycle, two cycles');
  },
});
