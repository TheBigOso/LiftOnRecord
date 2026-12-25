// Seated Underhand Arm Circle on a Chair:
// sitting tall near the front of a chair, feet flat (planted). Raise both straight arms out to the sides at
// shoulder height with the palms turned up (underhand), then draw small, controlled circles with the hands, keeping the
// arms at shoulder height; lower the arms at the end. Shoulder endurance with the arms held out (as in the library's arm
// circles). Bilateral, symmetric.
const L = require('./lib');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'seated-underhand-arm-circle-on-a-chair', name: 'Seated Underhand Arm Circle on a Chair', url: '',
  aliases: ['Seated palms-up arm circles', 'Chair arm circles'], bodyPart: 'Shoulders (side deltoids)', secondary: ['Upper back', 'Rotator cuff'], equipment: ['Chair'],
  mechanics: 'Isolation (shoulder abduction hold with circumduction)', plane: 'Frontal', side: 'bilateral', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['lat_deltoid_r', 'lat_deltoid_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'post_deltoid_r', 'post_deltoid_l', 'upper_traps_r', 'upper_traps_l', 'infraspinatus_r', 'infraspinatus_l'], stabilizer: ['serratus_r', 'serratus_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { lat_deltoid_r: 'Holds the arm out at shoulder height (clinical opinion).', lat_deltoid_l: 'Holds the arm out at shoulder height (clinical opinion).', ant_deltoid_r: 'Front of each circle.', ant_deltoid_l: 'Front of each circle.', post_deltoid_r: 'Back of each circle.', post_deltoid_l: 'Back of each circle.', upper_traps_r: 'Supports the shoulder blade (Ekstrom 2003).', upper_traps_l: 'Supports the shoulder blade (Ekstrom 2003).', infraspinatus_r: 'Holds the palm-up outward rotation.', infraspinatus_l: 'Holds the palm-up outward rotation.', serratus_r: 'Steadies the shoulder blade.', serratus_l: 'Steadies the shoulder blade.', core: 'Keeps the trunk still.', spinal_extensors_r: 'Hold the trunk tall.', spinal_extensors_l: 'Hold the trunk tall.' },
  breathing: { pattern: 'Breathe steadily.', cadence: 'About 1 s per circle' },
  rx: { sets: '2-3', reps: '10-15 circles each direction', tempo: 'About 1 s per circle', progression: 'Bigger circles, then light wrist weights' },
  phases: [
    { id: 'setup', label: 'Arms out, palms up', end: 0.8, cue: 'Sit tall; raise both arms out to the sides at shoulder height, palms up.', w: 0.6 },
    { id: 'circles1', label: 'Small circles', end: 2.0, cue: 'Draw small circles with the hands, arms long at shoulder height.', w: 0.85 },
    { id: 'circles2', label: 'Keep circling', end: 3.2, cue: 'Keep the circles small and smooth; shoulders down.', w: 0.95 },
    { id: 'lower', label: 'Lower', end: 4.0, cue: 'Lower the arms to the sides.', w: 0.2 },
    { id: 'reset', label: 'Rest', end: 4.4, cue: 'Rest briefly; reverse the direction next set.', w: 0.1 },
  ],
  mistakes: [['Shrugging', 'Keep the shoulders down and the neck long.'], ['Arms drifting down', 'Keep the hands at shoulder height.'], ['Circles too big and fast', 'Small and controlled.']],
  kin: [['Arm height', 'Arms held out at about shoulder height (90 degrees) (clinical opinion)', ['ekstrom2003']], ['Circle size', 'Small hand circles, about 15-20 cm across (clinical opinion)', []], ['Tempo', 'About 1 s per circle (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain: lower the arms a little and make the circles smaller.'], modify: ['Arms a little below shoulder height.'], regressions: ['One arm at a time.'], progressions: ['Light wrist weights.', 'Longer sets.'] },
  act: { lat_deltoid_r: [0.05, 0.45], lat_deltoid_l: [0.05, 0.45], ant_deltoid_r: [0.05, 0.25], ant_deltoid_l: [0.05, 0.25], post_deltoid_r: [0.05, 0.25], post_deltoid_l: [0.05, 0.25], upper_traps_r: [0.05, 0.28], upper_traps_l: [0.05, 0.28], infraspinatus_r: [0.05, 0.2], infraspinatus_l: [0.05, 0.2], serratus_r: [0.05, 0.2], serratus_l: [0.05, 0.2], core: [0.1, 0.18], spinal_extensors_r: [0.15, 0.2], spinal_extensors_l: [0.15, 0.2] },
  guides: [{ id: 'handCircle', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Hand draws small circles' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const b = C.seated(), RAD = 9;
const arm = (plane, elev) => ({ plane, elev, axial: -85, el: 5, wr: { pron: 0, flex: 0, dev: 0 } });
function pose(plane, elev, sc = 4) { const p = C.sit(b); C.setArm(p, 'r', arm(plane, elev)); C.setArm(p, 'l', arm(plane, elev)); p.ch.sc_r = { protract: 2, elevate: sc }; p.ch.sc_l = { protract: 2, elevate: sc }; return p; }
const rest = () => { const p = C.sit(b); for (const s of ['r', 'l']) C.setArm(p, s, { plane: 10, elev: 8, axial: -40, el: 12 }); p.ch.sc_r = { protract: 2, elevate: 0 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
const R0 = rest(), P0 = pose(0, 88);
const lerpArm = (a, bb, u) => { const p = C.sit(b); for (const j of ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l', 'sc_r', 'sc_l']) { p.ch[j] = {}; for (const k in bb.ch[j]) p.ch[j][k] = L.r1((a.ch[j][k] ?? 0) + ((bb.ch[j][k] ?? 0) - (a.ch[j][k] ?? 0)) * u); } return p; };
// forward circle: up, forward, down, back (plane + = forward, elev + = up); starts at the circle's top
const cir = (u) => { const th = u * 2 * Math.PI; return pose(RAD * Math.sin(th), 88 + RAD * (Math.cos(th) - 1)); };
const S = C.seq().add(0, R0, 'rest').sweep((u) => lerpArm(R0, P0, u), 0, 0.8, 3, { eased: true, tag: 'up' })
  .sweep(cir, 0.8, 2.0, 8, { tag: 'a' }).sweep(cir, 2.0, 3.2, 8, { tag: 'b' }).sweep((u) => lerpArm(P0, R0, u), 3.2, 4.0, 3, { eased: true, tag: 'dn' }).ref(4.4, 'rest');
const Wa = L.fk(S.poses.a2, b.contacts), Wb = L.fk(S.poses.a6, b.contacts);
C.finish({
  meta: m, contacts: b.contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion', label: 'seated-underhand-arm-circle-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], kin: (set) => {
    set('Arm height', 'setup', 'Arms by the sides'); set('Arm height', 'peak', 'Arms out at ≈88° of elevation, palms up');
    set('Circle size', 'setup', `±${RAD}° circle at the shoulder`); set('Circle size', 'peak', `Hand circle ≈${Math.round(Math.abs(Wa.wrist_r.p[0] - Wb.wrist_r.p[0]))} cm across`);
    set('Tempo', 'setup', '0.8 s to raise the arms'); set('Tempo', 'peak', '1.2 s per circle, two circles');
  },
});
