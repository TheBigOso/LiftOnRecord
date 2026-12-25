// Seated Alternating Leg Circle Draw on a Chair:
// sitting tall near the front of a chair, hands holding the sides of the seat (planted), left foot flat.
// Straighten the right leg and lift it just above the seat line, then draw slow circles in the air with the foot (hip
// flexion and abduction cycling, knee held long), lower and switch legs. Authored on the right; the other leg is the
// mirror. The thigh never drops below the seated angle, so it stays clear of the seat edge. Right leg FK.
const L = require('./lib');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'seated-alternating-leg-circle-draw-on-a-chair', name: 'Seated Alternating Leg Circle Draw on a Chair', url: '',
  aliases: ['Seated leg circles', 'Chair leg circle draw'], bodyPart: 'Hips (hip flexors)', secondary: ['Thighs (quadriceps)', 'Core'], equipment: ['Chair'],
  mechanics: 'Isolation (hip flexion and abduction, isometric knee extension)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['hip_flexors_r', 'quads_r'], synergist: ['glute_med_r', 'adductors_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
  notes: { hip_flexors_r: 'Hold the straight leg up and steer the circle (clinical opinion).', quads_r: 'Hold the knee straight (clinical opinion).', glute_med_r: 'Moves the leg out on the outer half of the circle.', adductors_r: 'Bring the leg back in on the inner half.', core: 'Keeps the trunk still and tall.', obliques_r: 'Stop the trunk rocking.', obliques_l: 'Stop the trunk rocking.', forearm_flexors_r: 'Hold the seat.', forearm_flexors_l: 'Hold the seat.' },
  breathing: { pattern: 'Breathe steadily through the circles.', cadence: 'About 2 s per circle' },
  rx: { sets: '2', reps: '5-8 circles each way, per leg', tempo: 'Slow, about 2 s per circle', progression: 'Bigger circles, then a light ankle weight' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.5, cue: 'Sit tall near the front of a sturdy chair, hands holding the sides of the seat.', w: 0.1 },
    { id: 'lift', label: 'Leg long', end: 1.4, breath: 'exhale', cue: 'Straighten the right leg and lift it just above the seat line.', w: 0.7 },
    { id: 'circle1', label: 'Circle', end: 3.4, cue: 'Draw a slow circle with the foot, knee long, trunk still.', w: 0.85 },
    { id: 'circle2', label: 'Circle again', end: 5.4, cue: 'Draw another circle the same size.', w: 0.9 },
    { id: 'lower', label: 'Lower', end: 6.3, breath: 'inhale', cue: 'Bend the knee and set the foot down softly.', w: 0.2 },
    { id: 'reset', label: 'Switch legs', end: 6.8, cue: 'Repeat with the other leg; reverse the direction next set.', w: 0.1 },
  ],
  mistakes: [['Rocking the trunk', 'Make the circles smaller and keep the chest still.'], ['Bending the knee', 'Keep the leg long.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Leg height', 'Straight leg held about level with the seat (clinical opinion)', []], ['Circle size', 'Foot circle about 15-25 cm across (clinical opinion)', []], ['Tempo', 'About 2 s per circle (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back or hip pain: smaller circles.'], modify: ['Knee slightly bent.'], regressions: ['Single leg lift on a chair.'], progressions: ['Ankle weight.', 'More circles.'] },
  act: { hip_flexors_r: [0.05, 0.5], quads_r: [0.05, 0.45], glute_med_r: [0.05, 0.25], adductors_r: [0.05, 0.22], core: [0.1, 0.25], obliques_r: [0.05, 0.15], obliques_l: [0.05, 0.15], forearm_flexors_r: [0.1, 0.2], forearm_flexors_l: [0.1, 0.2] },
  guides: [{ id: 'footCircle', kind: 'path', joint: 'ankle_r', from: 1.4, to: 3.4, label: 'Foot draws a circle' }],
  checks: { plantedContacts: ['leg_l', 'arm_r', 'arm_l'] },
});

const b = C.seated();
const W0 = L.fk(b.pose, b.contacts), arms = C.handContacts();
const HAND = { r: [L.r1(W0.hip_r.p[0] + 6), 46 + C.HAND_Y, 23.5], l: [L.r1(W0.hip_r.p[0] + 6), 46 + C.HAND_Y, -23.5] };
const contacts = b.contacts.concat(arms);
const H0 = b.pose.ch.hip_r.flex, A0b = b.pose.ch.hip_r.abd, K0 = b.pose.ch.knee_r.flex, AN0 = b.pose.ch.ankle_r.dorsi;
const HC = H0 + 9, RAD = 8, KL = 8; // circle centre (hip flexion), radius (deg), knee held long
const legAt = (lift, th) => ({ flex: H0 + (HC - H0) * lift + RAD * Math.sin(th) * (lift >= 1 ? 1 : 0), abd: A0b + RAD * (lift >= 1 ? 1 - Math.cos(th) : 0), knee: K0 + (KL - K0) * lift, ankle: AN0 + (5 - AN0) * lift });
function pose(lift, th = 0) { let p = C.sit(b); p = C.legFK(p, 'r', legAt(lift, th)); return C.handsOn(p, arms, HAND); }
const S = C.seq().add(0, pose(0), 'rest').ref(0.5, 'rest').sweep((u) => pose(u), 0.5, 1.4, 4, { eased: true, tag: 'up' })
  .sweep((u) => pose(1, u * 2 * Math.PI), 1.4, 3.4, 8, { tag: 'a' }).sweep((u) => pose(1, u * 2 * Math.PI), 3.4, 5.4, 8, { tag: 'b' })
  .sweep((u) => pose(1 - u), 5.4, 6.3, 4, { eased: true, tag: 'dn' }).ref(6.8, 'rest');
const Wt = L.fk(S.poses.up4, contacts), Wa = L.fk(S.poses.a4, contacts), Wb = L.fk(S.poses.a2, contacts), Wc = L.fk(S.poses.a6, contacts);
C.finish({
  meta: m, contacts, poses: S.poses, keyframes: S.keyframes, props: b.chair, planted: ['leg_l', 'arm_r', 'arm_l'], measure: 'hipFlexion', label: 'seated-alternating-leg-circle-draw-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], kin: (set) => {
    set('Leg height', 'setup', 'Foot flat, knee bent'); set('Leg height', 'peak', `Knee ≈${KL}°, ankle ${Math.round(Wt.ankle_r.p[1])} cm above the floor at the circle start`);
    set('Circle size', 'setup', `±${RAD}° of hip flexion and abduction`); set('Circle size', 'peak', `Ankle circle ≈${Math.round(Math.abs(Wa.ankle_r.p[1] - Wt.ankle_r.p[1]) / 2 + Math.abs(Wb.ankle_r.p[2] - Wc.ankle_r.p[2]) / 2)} cm across`);
    set('Tempo', 'setup', '0.9 s to lift'); set('Tempo', 'peak', '2 s per circle, two circles');
  },
});
