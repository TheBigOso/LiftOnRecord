// Sitting Swimming Knee Raise on a Chair:
// sitting tall on the front half of a chair. The arms swing like a front-crawl stroke while the opposite knee
// lifts: the right arm reaches forward and up overhead as the left knee rises, the left arm sweeping down and back; then
// the left arm reaches up as the right knee rises. Both sides in one loop.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'sitting-swimming-knee-raise-on-a-chair';
const meta = G.meta({
  id: ID, name: 'Sitting Swimming Knee Raise on a Chair', url: '',
  aliases: ['Seated swimmer knee lift', 'Chair crawl-stroke knee raise', 'Seated opposite arm and knee raise'], bodyPart: 'Waist (abdominals and hip flexors)', secondary: ['Shoulders'], equipment: ['Chair'],
  mechanics: 'Compound (hip flexion, shoulder flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  muscles: { target: ['core', ...G.both('hip_flexors')], synergist: G.both('ant_deltoid', 'obliques'), stabilizer: G.both('spinal_extensors', 'lat_deltoid', 'serratus'), lengthened: [] },
  notes: { core: 'Braces the trunk as the knee lifts (Escamilla 2006).', hip_flexors_r: 'Lift the knee (clinical opinion).', hip_flexors_l: 'Lift the knee (clinical opinion).', ant_deltoid_r: 'Raises the arm forward and overhead (clinical opinion).', ant_deltoid_l: 'Raises the arm forward and overhead (clinical opinion).', obliques_r: 'Hold the trunk square against the alternating limbs (clinical opinion).', obliques_l: 'Hold the trunk square (clinical opinion).', spinal_extensors_r: 'Keep the spine tall (clinical opinion).', spinal_extensors_l: 'Keep the spine tall (clinical opinion).', lat_deltoid_r: 'Helps carry the arm (clinical opinion).', lat_deltoid_l: 'Helps carry the arm (clinical opinion).', serratus_r: 'Rotates the shoulder blade upward overhead (Ekstrom 2003).', serratus_l: 'Rotates the shoulder blade upward overhead (Ekstrom 2003).' },
  sources: ['ekstrom2003'],
  breathing: { pattern: 'Breathe out as the knee lifts, breathe in as it lowers.', cadence: 'About 1 s up, 1 s down per side' },
  rx: { reps: '10-20 per side or 30-45 s', tempo: '1-0-1-0', load: 'Bodyweight', progression: 'Faster rhythm, then light wrist weights' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall on the front half of the chair, feet flat, hands resting on the thighs.', w: 0.05 },
    { id: 'aUp', label: 'Right arm up, left knee up', end: 1.5, breath: 'exhale', cue: 'Reach the right arm forward and up as the left knee lifts; the left arm sweeps back.', w: 1 },
    { id: 'aHold', label: 'Reach', end: 1.8, breath: 'hold', cue: 'Reach tall; trunk stays upright.', w: 1 },
    { id: 'aDown', label: 'Back to the middle', end: 2.6, breath: 'inhale', cue: 'Lower the arm and the foot together.', w: 0.05 },
    { id: 'bUp', label: 'Left arm up, right knee up', end: 3.5, breath: 'exhale', cue: 'Now the left arm reaches up as the right knee lifts.', w: 1 },
    { id: 'bHold', label: 'Reach', end: 3.8, breath: 'hold', cue: 'Reach tall.', w: 1 },
    { id: 'bDown', label: 'Back to the middle', end: 4.6, breath: 'inhale', cue: 'Lower and keep swimming, alternating sides.', w: 0.05 },
  ],
  mistakes: [['Leaning back as the knee lifts', 'Sit tall; lift the knee only as high as the trunk allows.'], ['Shrugging the shoulders', 'Reach long with the shoulders away from the ears.'], ['Same arm and same knee', 'Opposite arm and knee move together.'], ['Rushing', 'Smooth, even strokes.']],
  kin: [['Hip flexion', 'Thigh lifts about 20-35 degrees off the seat (clinical opinion)', []], ['Arm reach', 'Reaching arm about 150-170 degrees overhead (clinical opinion)', []], ['Trunk', 'Upright (clinical opinion)', []], ['Tempo', 'About 1 s up, 1 s down per side (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain overhead: reach forward to shoulder height instead.'], modify: ['Arms to shoulder height only.'], regressions: ['Seated march with arm swings at the sides.'], progressions: ['Light wrist weights.', 'Faster rhythm.'] },
  act: { core: [0.1, 0.4], hip_flexors_r: [0.05, 0.45], hip_flexors_l: [0.05, 0.45], ant_deltoid_r: [0.05, 0.35], ant_deltoid_l: [0.05, 0.35], obliques_r: [0.08, 0.25], obliques_l: [0.08, 0.25], spinal_extensors_r: [0.1, 0.18], spinal_extensors_l: [0.1, 0.18], lat_deltoid_r: [0.05, 0.2], lat_deltoid_l: [0.05, 0.2], serratus_r: [0.05, 0.25], serratus_l: [0.05, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.5, label: 'Right arm strokes forward and up' }],
  checks: { stillJoints: ['pelvis'] },
});

const S = F.seated({ lean: 0 });
const sit = S.pose, L0 = F.legOf(sit, 'l'), LIFT = 28;
const th = G.handsOnThighs(sit, { at: 0.55 }), DOWN = { ...th.ch.shoulder_r, elbow: th.ch.elbow_r.flex, pron: th.ch.wrist_r.pron }, UP = { plane: 88, elev: 162, axial: 0, elbow: 8, pron: 0 }, BACK = { plane: -40, elev: 32, axial: 0, elbow: 10, pron: 0 };
const at = (f) => {
  const p = clone(sit);
  F.setArm(p, 'r', F.lerpArm(DOWN, UP, f)); F.setArm(p, 'l', F.lerpArm(DOWN, BACK, f));
  p.ch.sc_r = { protract: r1(2 + 6 * f), elevate: r1(2 + 14 * f) }; p.ch.sc_l = { protract: 2, elevate: 2 };
  F.leg(p, 'l', L0.hip.flex + LIFT * f, L0.knee + 8 * f, { dorsi: L0.ankle.dorsi - 6 * f });
  return p;
};
const { poses, keyframes } = F.loop(meta, at, [['aUp', 'aHold', 'aDown'], ['bUp', 'bHold', 'bDown', true]]);
const ex = H.module_(meta, [], poses, keyframes);
const chair = F.seatChair(S); ex.props = chair;
const W0 = L.fk(poses.rest), Wt = L.fk(poses.s0top);
const rep = F.scan(ex, { boxes: chair, skip: /^(buttock|thigh|quad|pelvis)/ });
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(L0.hip.flex + LIFT)}° (foot ${Math.round(Wt.ankle_l.p[1] - W0.ankle_l.p[1])} cm up)`);
set('Arm reach', 'setup', `Hands resting on the thighs (arm elevation ${Math.round(DOWN.elev)}°)`); set('Arm reach', 'peak', `Reaching arm ${UP.elev}°, other arm ${BACK.elev}° down and back`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Upright');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '0.9 s up, 0.3 s reach, 0.8 s down per side');
ex.checks.measure = { name: 'hipFlexion', min: Math.round(L0.hip.flex + LIFT - 5), max: Math.round(L0.hip.flex + LIFT + 5) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`]);
