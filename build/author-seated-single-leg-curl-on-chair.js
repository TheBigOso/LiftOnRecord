// Seated Single Leg Curl on Chair:
// sitting tall near the front of a chair, hands holding the sides of the seat (planted), left foot flat. The
// right leg starts long in front with the heel just off the floor; bend the knee and draw the heel back under the
// chair edge (hamstrings), then reach it forward again. The heel skims just above the floor; the right leg is FK.
// Authored on the right (the player mirrors).
const L = require('./lib');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'seated-single-leg-curl-on-chair', name: 'Seated Single Leg Curl on Chair', url: '',
  aliases: ['Seated heel drag', 'Chair hamstring curl', 'Seated knee flexion'], bodyPart: 'Thighs (hamstrings)', secondary: ['Calves'], equipment: ['Chair'],
  mechanics: 'Isolation (knee flexion)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['hamstrings_r'], synergist: ['calves_r'], stabilizer: ['core', 'hip_flexors_r', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['quads_r'] },
  notes: { hamstrings_r: 'Bend the knee and draw the heel back (clinical opinion).', calves_r: 'The gastrocnemius assists knee flexion (clinical opinion).', core: 'Keeps the trunk tall.', hip_flexors_r: 'Hold the foot just off the floor.', forearm_flexors_r: 'Hold the seat.', forearm_flexors_l: 'Hold the seat.', quads_r: 'Lengthen as the knee bends.' },
  breathing: { pattern: 'Breathe out as the heel pulls back, breathe in as the leg reaches forward.', cadence: 'About 1.5 s back, 0.5 s pause, 1.5 s forward' },
  rx: { sets: '2-3', reps: '10-15 per leg', tempo: '1.5-0.5-1.5-0', progression: 'A light ankle weight or a band looped around the chair leg' },
  phases: [
    { id: 'setup', label: 'Leg long', end: 0.6, cue: 'Sit tall, hold the seat, right leg long in front with the heel just off the floor.', w: 0.2 },
    { id: 'curl', label: 'Curl the heel back', end: 2.1, breath: 'exhale', cue: 'Breathe out, bend the knee and draw the heel back toward the chair.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.6, cue: 'Pause with the heel under the knee; stay tall.', w: 1 },
    { id: 'reach', label: 'Reach forward', end: 4.1, breath: 'inhale', cue: 'Breathe in and reach the heel forward again slowly.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 4.6, cue: 'Repeat, then switch legs.', w: 0.2 },
  ],
  mistakes: [['Sliding forward on the seat', 'Keep the hips back and hold the seat.'], ['Dragging the heel hard on the floor', 'Let it skim just above the floor.'], ['Rushing', 'Move slowly both ways.']],
  kin: [['Knee flexion', 'Knee from about 50 degrees (leg long) to about 105 degrees (heel back) (clinical opinion)', []], ['Heel path', 'Heel skims just above the floor (clinical opinion)', []], ['Tempo', 'Slow both ways (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Cramping in the back of the thigh: stop and stretch gently.'], modify: ['Smaller range.'], regressions: ['Fewer reps.'], progressions: ['Band or ankle weight.', 'Standing leg curl.'] },
  act: { hamstrings_r: [0.1, 0.45], calves_r: [0.05, 0.2], core: [0.1, 0.2], hip_flexors_r: [0.15, 0.2], forearm_flexors_r: [0.1, 0.2], forearm_flexors_l: [0.1, 0.2] },
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 2.1, label: 'Heel draws back' }],
  checks: { plantedContacts: ['leg_l', 'arm_r', 'arm_l'] },
});

const b = C.seated();
const W0 = L.fk(b.pose, b.contacts), arms = C.handContacts();
const HAND = { r: [L.r1(W0.hip_r.p[0] + 6), 46 + C.HAND_Y, 23.5], l: [L.r1(W0.hip_r.p[0] + 6), 46 + C.HAND_Y, -23.5] };
const contacts = b.contacts.concat(arms);
const H0 = b.pose.ch.hip_r.flex, K_LONG = 50, K_BACK = 106;
function poseAt(f) { // f 0 = leg long, 1 = heel back
  const k = K_LONG + (K_BACK - K_LONG) * f;
  let p = C.sit(b);
  p = C.legFK(p, 'r', { flex: H0, knee: k, ankle: k - H0 + 10 }, { minFoot: 1.0 });
  return C.handsOn(p, arms, HAND);
}
const S = C.seq().add(0, poseAt(0), 'long').ref(0.6, 'long').sweep(poseAt, 0.6, 2.1, 6, { eased: true, tag: 'u' }).ref(2.6, 'u6')
  .sweep((u) => poseAt(1 - u), 2.6, 4.1, 6, { eased: true, tag: 'd' }).ref(4.6, 'long');
const P0 = S.poses.long, Pt = S.poses.u6;
C.finish({
  meta: m, contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, planted: ['leg_l', 'arm_r', 'arm_l'], measure: 'kneeFlexion', label: 'seated-single-leg-curl-on-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[0], skip: C.SEAT_SKIP }, { box: b.chair[1] }], freeFeet: ['r'], minFootFree: 0.3, kin: (set) => {
    set('Knee flexion', 'setup', `≈${Math.round(P0.ch.knee_r.flex)}° (leg long)`); set('Knee flexion', 'peak', `≈${Math.round(Pt.ch.knee_r.flex)}° (heel back)`);
    set('Heel path', 'setup', 'Heel about 1 cm off the floor'); set('Heel path', 'peak', 'Heel under the front of the seat, still clear of the floor');
    set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.5 s back, 0.5 s pause, 1.5 s forward');
  },
});
