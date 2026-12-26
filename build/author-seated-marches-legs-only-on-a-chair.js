// Seated Marches (legs only) on a Chair:
// sitting tall on the front half of a chair, hands holding the seat beside the hips. Lift the right knee toward
// the chest so the foot rises about a hand's height off the floor, lower it, then lift the left: a seated march. The trunk
// stays tall (no leaning back). Both sides in one loop.
const L = require('./lib');
const { clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'seated-marches-legs-only-on-a-chair';
const meta = G.meta({
  id: ID, name: 'Seated Marches (legs only) on a Chair', url: '',
  aliases: ['Seated march', 'Chair march', 'Seated alternating knee lift'], bodyPart: 'Thighs (hip flexors)', secondary: ['Core'], equipment: ['Chair'],
  mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: G.both('hip_flexors'), synergist: G.both('quads'), stabilizer: ['core', ...G.both('obliques', 'forearm_flexors')], lengthened: [] },
  notes: { hip_flexors_r: 'Iliopsoas and rectus femoris lift the thigh (clinical opinion).', hip_flexors_l: 'Lift the thigh (clinical opinion).', quads_r: 'Rectus femoris helps lift the thigh (clinical opinion).', quads_l: 'Rectus femoris helps lift the thigh (clinical opinion).', core: 'Keeps the trunk tall as the leg lifts (Escamilla 2006).', obliques_r: 'Hold the pelvis level (clinical opinion).', obliques_l: 'Hold the pelvis level (clinical opinion).', forearm_flexors_r: 'Light grip on the seat (clinical opinion).', forearm_flexors_l: 'Light grip on the seat (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily; breathe out as each knee lifts.', cadence: 'About 0.8 s up, 0.3 s pause, 0.9 s down per leg' },
  rx: { reps: '10-20 per leg', tempo: '1-0-1-0', load: 'Bodyweight; ankle weights make it harder', progression: 'Higher knee lift, then ankle weights' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall on the front half of a sturdy chair, hands holding the seat, feet flat.', w: 0.05 },
    { id: 'rightUp', label: 'Right knee up', end: 1.4, breath: 'exhale', cue: 'Breathe out and lift the right knee so the foot rises off the floor.', w: 1 },
    { id: 'rightHold', label: 'Pause', end: 1.7, breath: 'hold', cue: 'Pause with the trunk tall; do not lean back.', w: 1 },
    { id: 'rightDown', label: 'Right foot down', end: 2.6, breath: 'inhale', cue: 'Lower the foot quietly to the floor.', w: 0.05 },
    { id: 'leftUp', label: 'Left knee up', end: 3.4, breath: 'exhale', cue: 'Lift the left knee the same way.', w: 1 },
    { id: 'leftHold', label: 'Pause', end: 3.7, breath: 'hold', cue: 'Pause, chest up.', w: 1 },
    { id: 'leftDown', label: 'Left foot down', end: 4.6, breath: 'inhale', cue: 'Lower it and keep marching, alternating legs.', w: 0.05 },
  ],
  mistakes: [['Leaning back to lift the knee', 'Sit tall; lift only as high as you can without leaning.'], ['Rounding the back', 'Chest up, shoulders relaxed.'], ['Stamping the foot down', 'Lower it with control.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Hip flexion', 'Thigh lifts about 20-35 degrees off the seat (clinical opinion)', []], ['Foot lift', 'About 15-25 cm off the floor (clinical opinion)', []], ['Trunk', 'Tall, no backward lean (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Steady march, about 2 s per leg (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Hip pinching at the top: lift lower.'], modify: ['Lower knee lift.'], regressions: ['Heel raises while seated.'], progressions: ['Ankle weights.', 'Hold each knee up for 2 s.'] },
  act: { hip_flexors_r: [0.05, 0.5], hip_flexors_l: [0.05, 0.5], quads_r: [0.05, 0.25], quads_l: [0.05, 0.25], core: [0.1, 0.25], obliques_r: [0.08, 0.18], obliques_l: [0.08, 0.18], forearm_flexors_r: [0.08, 0.12], forearm_flexors_l: [0.08, 0.12] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.4, label: 'Right knee lifts' }],
  checks: { stillJoints: ['pelvis', 'wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});

const S = F.seated({ lean: 0 });
const { pose: base, HAND } = F.handsOnSeat(S.pose, S);
const L0 = F.legOf(base, 'r'), LIFT = 28;
const at = (f) => { const p = clone(base); F.leg(p, 'r', L0.hip.flex + LIFT * f, L0.knee + 8 * f, { dorsi: L0.ankle.dorsi - 6 * f }); return p; };
const { poses, keyframes } = F.loop(meta, at, [['rightUp', 'rightHold', 'rightDown'], ['leftUp', 'leftHold', 'leftDown', true]], { rest: base });
const ex = H.module_(meta, F.ARMS, poses, keyframes);
for (const p of Object.values(ex.poses)) p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
const chair = F.seatChair(S); ex.props = chair;
let footUp = 0;
const W0 = L.fk(base, F.ARMS);
const rep = F.scan(ex, { planted: ['arm_r', 'arm_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis|hand|thumb|forearm)/, probe: (W) => { footUp = Math.max(footUp, W.ankle_r.p[1] - W0.ankle_r.p[1]); } });
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip.flex)}° seated`); set('Hip flexion', 'peak', `≈${Math.round(L0.hip.flex + LIFT)}° (thigh up ${LIFT}°)`);
set('Foot lift', 'setup', 'Flat on the floor'); set('Foot lift', 'peak', `Ankle ${Math.round(footUp)} cm up`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Upright');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '0.8 s up, 0.3 s pause, 0.9 s down per leg');
ex.checks.measure = { name: 'hipFlexion', min: L0.hip.flex + LIFT - 5, max: L0.hip.flex + LIFT + 5 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footUp ${footUp.toFixed(1)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`]);
