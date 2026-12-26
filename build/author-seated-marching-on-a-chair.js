// Seated Marching on a Chair:
// sitting tall near the front of a chair, feet flat. Lift the right knee about 25-30 cm (hip flexion), set the foot
// down softly, then the left; the opposite arm swings forward with the elbow bent, as in marching. Both legs are FK
// (the feet leave the floor in turn). Bilateral, alternating. Chair: seat and backrest boxes (b7-20.js chair()).
const L = require('./lib');
const { r1 } = L;
const C = require('./families/b7-20');

const m = C.meta({
  id: 'seated-marching-on-a-chair', name: 'Seated Marching on a Chair', url: '',
  aliases: ['Seated march', 'Chair marching', 'Seated knee lifts'], bodyPart: 'Hips (hip flexors)', secondary: ['Core', 'Thighs'], equipment: ['Chair'],
  mechanics: 'Isolation (hip flexion), alternating', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['hip_flexors_r', 'hip_flexors_l'], synergist: ['quads_r', 'quads_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { hip_flexors_r: 'Lift the thigh off the seat (clinical opinion).', hip_flexors_l: 'Lift the thigh off the seat (clinical opinion).', quads_r: 'Rectus femoris assists hip flexion (clinical opinion).', quads_l: 'Rectus femoris assists hip flexion (clinical opinion).', core: 'Keeps the trunk tall while one leg lifts (clinical opinion).', obliques_r: 'Stop the trunk tipping toward the lifted leg.', obliques_l: 'Stop the trunk tipping toward the lifted leg.', spinal_extensors_r: 'Hold the trunk tall.', spinal_extensors_l: 'Hold the trunk tall.', ant_deltoid_r: 'Swings the arm forward.', ant_deltoid_l: 'Swings the arm forward.' },
  breathing: { pattern: 'Breathe steadily; do not hold the breath.', cadence: 'About 0.6 s up, 0.6 s down per leg' },
  rx: { sets: '2-3', reps: '20-30 total (10-15 per leg) or 30-60 s', tempo: 'Steady march', progression: 'Higher knees, longer sets, then standing marching' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.4, cue: 'Sit tall near the front of a sturdy chair, feet flat and hip width, arms bent at the sides.', w: 0.1 },
    { id: 'rightUp', label: 'Right knee up', end: 1.0, cue: 'Lift the right knee toward the ceiling; swing the left arm forward.', w: 0.9 },
    { id: 'rightDown', label: 'Right foot down', end: 1.6, cue: 'Set the right foot down softly.', w: 0.3 },
    { id: 'leftUp', label: 'Left knee up', end: 2.2, cue: 'Lift the left knee; swing the right arm forward.', w: 0.9 },
    { id: 'leftDown', label: 'Left foot down', end: 2.8, cue: 'Set the left foot down softly.', w: 0.3 },
    { id: 'reset', label: 'Keep marching', end: 3.2, cue: 'Stay tall and keep a steady rhythm.', w: 0.1 },
  ],
  mistakes: [['Leaning back to lift the knee', 'Stay tall; lift only as high as you can with the trunk upright.'], ['Dropping the foot', 'Set it down softly.'], ['Slumping', 'Sit near the front of the chair, chest up.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Hip flexion', 'Thigh lifts about 20-35 degrees above the seated position (clinical opinion)', []], ['Arm swing', 'Opposite arm forward, elbow bent about 90 degrees (clinical opinion)', []], ['Tempo', 'Steady, about one step per second (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.'], modify: ['Hold the chair seat with both hands.'], regressions: ['Smaller lifts.', 'Heel raises while seated.'], progressions: ['Hold each knee up for 2 s.', 'Standing march.'] },
  act: { hip_flexors_r: [0.05, 0.5], hip_flexors_l: [0.05, 0.5], quads_r: [0.05, 0.3], quads_l: [0.05, 0.3], core: [0.1, 0.25], obliques_r: [0.05, 0.18], obliques_l: [0.05, 0.18], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22], ant_deltoid_r: [0.05, 0.18], ant_deltoid_l: [0.05, 0.18] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.4, to: 1.0, label: 'Right knee lifts' }],
  checks: { plantedContacts: [] },
});

const b = C.seated();
const H0 = b.pose.ch.hip_r, K0 = b.pose.ch.knee_r.flex, A0 = b.pose.ch.ankle_r.dorsi, LIFT = 32;
const ARM = (u) => ({ plane: 88, elev: 12 + 34 * u, axial: 10, el: 80 + 10 * u, wr: { pron: 10, flex: 0, dev: 0 } });
function poseAt(ur, ul) {
  let p = C.sit(b);
  p = C.legFK(p, 'r', { flex: H0.flex + LIFT * ur, knee: K0 + 6 * ur, ankle: A0 - 8 * ur });
  p = C.legFK(p, 'l', { flex: b.pose.ch.hip_l.flex + LIFT * ul, knee: b.pose.ch.knee_l.flex + 6 * ul, ankle: b.pose.ch.ankle_l.dorsi - 8 * ul });
  C.setArm(p, 'r', ARM(ul)); C.setArm(p, 'l', ARM(ur));
  p.ch.sc_r = { protract: 3, elevate: 0 }; p.ch.sc_l = { protract: 3, elevate: 0 };
  return p;
}
const S = C.seq().add(0, poseAt(0, 0), 'rest').ref(0.4, 'rest')
  .sweep((u) => poseAt(u, 0), 0.4, 1.0, 3, { eased: true, tag: 'ru' }).sweep((u) => poseAt(1 - u, 0), 1.0, 1.6, 3, { eased: true, tag: 'rd' })
  .sweep((u) => poseAt(0, u), 1.6, 2.2, 3, { eased: true, tag: 'lu' }).sweep((u) => poseAt(0, 1 - u), 2.2, 2.8, 3, { eased: true, tag: 'ld' }).ref(3.2, 'rest');
const R0 = S.poses.rest, Rt = S.poses.ru3;
C.finish({
  meta: m, contacts: b.contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, measure: 'hipFlexion', label: 'seated-marching-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], kin: (set) => {
    set('Hip flexion', 'setup', `≈${Math.round(R0.ch.hip_r.flex)}° seated`); set('Hip flexion', 'peak', `≈${Math.round(Rt.ch.hip_r.flex)}° with the knee up (+${LIFT}°)`);
    set('Arm swing', 'setup', 'Elbows bent at the sides'); set('Arm swing', 'peak', `Opposite arm forward to ≈${Math.round(Rt.ch.shoulder_l.elev)}°, elbow ≈${Math.round(Rt.ch.elbow_l.flex)}°`);
    set('Tempo', 'setup', '0.4 s set'); set('Tempo', 'peak', '0.6 s up, 0.6 s down, each leg');
  },
});
