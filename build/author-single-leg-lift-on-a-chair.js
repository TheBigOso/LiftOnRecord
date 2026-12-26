// Single Leg Lift on a Chair:
// sitting tall near the front of a chair, hands holding the sides of the seat (planted hand contacts), feet flat. Straighten
// the right knee until the leg is long, then lift the straight leg a few centimetres off the seat (hip flexion), toes up;
// pause, lower the thigh and bend the knee to set the foot down. The right leg is FK; the left foot stays planted.
// Authored on the right (the player mirrors).
const L = require('./lib');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'single-leg-lift-on-a-chair', name: 'Single Leg Lift on a Chair', url: '',
  aliases: ['Seated straight leg raise', 'Seated leg extension and lift', 'Chair leg lift'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (hip flexors)', 'Core'], equipment: ['Chair'],
  mechanics: 'Isolation (knee extension, then hip flexion)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['quads_r'], synergist: ['hip_flexors_r'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['hamstrings_r'] },
  notes: { quads_r: 'Straighten the knee and hold it straight (Escamilla 1998, open-chain knee extension).', hip_flexors_r: 'Lift the straight leg off the seat (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', spinal_extensors_r: 'Hold the trunk tall.', spinal_extensors_l: 'Hold the trunk tall.', forearm_flexors_r: 'Hold the seat.', forearm_flexors_l: 'Hold the seat.', hamstrings_r: 'Lengthen as the straight leg rises.' },
  breathing: { pattern: 'Breathe out as the leg straightens and lifts, breathe in as it lowers.', cadence: 'About 1.5 s up, 1 s hold, 2 s down' },
  rx: { sets: '2-3', reps: '8-12 per leg', tempo: '1.5-1-2-0', progression: 'Longer hold, then a light ankle weight' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall near the front of a sturdy chair, hands holding the sides of the seat.', w: 0.1 },
    { id: 'lift', label: 'Straighten and lift', end: 2.1, breath: 'exhale', cue: 'Breathe out, straighten the right knee, then lift the straight leg a little off the seat, toes up.', w: 1 },
    { id: 'hold', label: 'Hold', end: 3.1, cue: 'Hold the leg long and level; stay tall.', w: 1 },
    { id: 'lower', label: 'Lower', end: 5.1, breath: 'inhale', cue: 'Breathe in, lower the thigh and bend the knee to set the foot down softly.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.6, cue: 'Repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Leaning back to lift the leg', 'Stay tall; the lift is small.'], ['Knee bent at the top', 'Straighten fully before lifting.'], ['Dropping the leg', 'Lower slowly.'], ['Holding the breath', 'Breathe out on the way up.']],
  kin: [['Knee extension', 'Knee from about 75-90 degrees seated to fully straight (clinical opinion; Escamilla 1998)', ['escamilla1998']], ['Hip flexion', 'Straight leg lifts about 10 degrees above the seat (clinical opinion)', []], ['Tempo', 'Slow up, hold, slow down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Knee pain: smaller range or no lift.'], modify: ['Only straighten the knee (no lift).'], regressions: ['Seated heel slide.'], progressions: ['Ankle weight.', 'Longer holds.'] },
  act: { quads_r: [0.05, 0.62], hip_flexors_r: [0.05, 0.45], core: [0.1, 0.25], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22], forearm_flexors_r: [0.1, 0.2], forearm_flexors_l: [0.1, 0.2] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 2.1, label: 'Leg straightens and lifts' }],
  checks: { plantedContacts: ['leg_l', 'arm_r', 'arm_l'] },
});

const b = C.seated();
const W0 = L.fk(b.pose, b.contacts), arms = C.handContacts();
const HAND = { r: [L.r1(W0.hip_r.p[0] + 6), 46 + C.HAND_Y, 23.5], l: [L.r1(W0.hip_r.p[0] + 6), 46 + C.HAND_Y, -23.5] };
const contacts = b.contacts.concat(arms);
const H0 = b.pose.ch.hip_r.flex, K0 = b.pose.ch.knee_r.flex, A0 = b.pose.ch.ankle_r.dorsi, KT = 6, LIFT = 12;
function poseAt(f) {
  const k = Math.min(1, f / 0.7), h = Math.max(0, (f - 0.55) / 0.45);
  let p = C.sit(b);
  p = C.legFK(p, 'r', { flex: H0 + LIFT * C.ease(h), knee: K0 + (KT - K0) * C.ease(k), ankle: A0 + (12 - A0) * C.ease(k) });
  return C.handsOn(p, arms, HAND);
}
const S = C.seq().add(0, poseAt(0), 'rest').ref(0.6, 'rest').sweep(poseAt, 0.6, 2.1, 6, { tag: 'u' }).add(2.6, poseAt(1.01), 'hold').ref(3.1, 'u6')
  .sweep((u) => poseAt(1 - u), 3.1, 5.1, 6, { tag: 'd' }).ref(5.6, 'rest');
const Pt = S.poses.u6, Wt = L.fk(Pt, contacts);
C.finish({
  meta: m, contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, planted: ['leg_l', 'arm_r', 'arm_l'], measure: 'hipFlexion', label: 'single-leg-lift-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], kin: (set) => {
    set('Knee extension', 'setup', `Knee ≈${Math.round(K0)}° seated`); set('Knee extension', 'peak', `≈${Math.round(Pt.ch.knee_r.flex)}° (straight)`);
    set('Hip flexion', 'setup', `≈${Math.round(H0)}°`); set('Hip flexion', 'peak', `≈${Math.round(Pt.ch.hip_r.flex)}°; heel ${Math.round(Wt.ankle_r.p[1])} cm above the floor`);
    set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.5 s up, 1 s hold, 2 s down');
  },
});
