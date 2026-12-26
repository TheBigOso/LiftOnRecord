// Diagonal Reach on Chair:
// sitting tall on the front half of a chair, left hand holding the seat, right hand on the right thigh. Reach the right
// arm diagonally up and across the body toward the upper left, the ribcage turning to the left and the eyes following
// the hand; return the hand to the thigh. Authored on the right (the player mirrors for the left).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'diagonal-reach-on-chair';
const meta = G.meta({
  id: ID, name: 'Diagonal Reach on Chair', url: '',
  aliases: ['Seated diagonal reach', 'Chair cross-body reach up', 'Seated reach across and up'], bodyPart: 'Waist (obliques)', secondary: ['Shoulders', 'Upper back'], equipment: ['Chair'],
  mechanics: 'Compound (trunk rotation, shoulder flexion and horizontal adduction)', plane: 'Transverse', side: 'right', cam: 'front',
  camPresets: { front: { yaw: 70, pitch: 12, label: 'Front' } },
  muscles: { target: G.both('obliques'), synergist: ['ant_deltoid_r', 'serratus_r', 'pec_r', 'core'], stabilizer: [...G.both('spinal_extensors'), 'forearm_flexors_l', 'upper_traps_r'], lengthened: ['lats_r'] },
  notes: { obliques_r: 'Turn the ribcage toward the reaching side (clinical opinion).', obliques_l: 'Turn the ribcage toward the reaching side (clinical opinion).', ant_deltoid_r: 'Raises the arm forward and up (clinical opinion).', serratus_r: 'Rotates the shoulder blade up for the overhead reach (Ekstrom 2003).', pec_r: 'Upper fibres carry the arm across the body (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', spinal_extensors_r: 'Hold the spine long (clinical opinion).', spinal_extensors_l: 'Hold the spine long (clinical opinion).', forearm_flexors_l: 'Light grip on the seat (clinical opinion).', upper_traps_r: 'Help lift the shoulder blade overhead (Ekstrom 2003).', lats_r: 'Lengthens on the reach (clinical opinion).' },
  sources: ['ekstrom2003'],
  breathing: { pattern: 'Breathe out as you reach, breathe in as the hand returns.', cadence: 'About 1.2 s reach, 1.4 s back' },
  rx: { reps: '8-12 per side', tempo: '1-1-1-0', load: 'Bodyweight; a light dumbbell or water bottle makes it harder', progression: 'Hold the reach longer, then a light weight' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall on the front half of the chair, left hand on the seat, right hand on the right thigh.', w: 0.05 },
    { id: 'reach', label: 'Reach up and across', end: 1.8, breath: 'exhale', cue: 'Breathe out and reach the right arm diagonally up and across toward the upper left; let the ribs turn and the eyes follow the hand.', w: 1 },
    { id: 'hold', label: 'Reach long', end: 2.4, breath: 'hold', cue: 'Reach long; hips stay square on the seat.', w: 1 },
    { id: 'back', label: 'Return', end: 3.8, breath: 'inhale', cue: 'Breathe in and bring the hand back down to the thigh.', w: 0.05 },
    { id: 'reset', label: 'Sit tall', end: 4.3, cue: 'Sit tall; repeat, then switch sides.', w: 0.05 },
  ],
  mistakes: [['Lifting the hips off the seat', 'Keep both sitting bones down; the turn comes from the ribs.'], ['Shrugging the shoulder to the ear', 'Reach long, shoulder away from the ear.'], ['Slumping on the return', 'Sit back up tall.'], ['Holding the breath', 'Breathe out on the reach.']],
  kin: [['Trunk rotation', 'About 20-35 degrees toward the reaching side (clinical opinion)', []], ['Arm reach', 'Arm about 140-160 degrees up, carried across the midline (clinical opinion)', []], ['Hips', 'Square on the seat (clinical opinion)', []], ['Tempo', 'About 1.2 s reach, 0.6 s hold, 1.4 s back (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain overhead: reach across at chest height instead (clinical opinion).'], modify: ['Reach across at shoulder height.'], regressions: ['Smaller reach, no trunk turn.'], progressions: ['Light dumbbell in the hand.', 'Standing diagonal reach.'] },
  act: { obliques_r: [0.08, 0.4], obliques_l: [0.08, 0.4], ant_deltoid_r: [0.05, 0.4], serratus_r: [0.05, 0.35], pec_r: [0.05, 0.25], core: [0.1, 0.25], spinal_extensors_r: [0.1, 0.2], spinal_extensors_l: [0.1, 0.2], forearm_flexors_l: [0.08, 0.12], upper_traps_r: [0.05, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Hand reaches up and across' }],
  checks: { stillJoints: ['pelvis', 'wrist_l'], plantedContacts: ['arm_l'] },
});

const S = F.seated({ lean: 0 });
const th = G.handsOnThighs(S.pose, { at: 0.55 });
const { pose: sit, HAND } = F.handsOnSeat(th, S, { back: 2 });
// keep the right hand on the thigh in the rest pose
for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) sit.ch[j] = clone(th.ch[j]);
sit.ch.sc_r = clone(th.ch.sc_r);
const ROT = -28, DOWN = { ...th.ch.shoulder_r, elbow: th.ch.elbow_r.flex, pron: th.ch.wrist_r.pron }, UP = { plane: 128, elev: 148, axial: 0, elbow: 8, pron: 0 };
const CONTACTS = [F.ARMS[1]];
const at = (f) => {
  const p = clone(sit);
  F.spine(p, { rot: ROT * f, flex: -4 * f }, sit);
  p.ch.neck_c7 = { rot: r1(ROT * 0.4 * f), flex: r1(-10 * f) }; p.ch.head_c1 = { rot: r1(ROT * 0.4 * f), flex: r1(-10 * f) };
  F.setArm(p, 'r', F.lerpArm(DOWN, UP, f));
  p.ch.sc_r = { protract: r1(6 + 6 * f), elevate: r1(14 * f) };
  return p;
};
const ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const { poses, keyframes } = F.loop(meta, at, [['reach', 'hold', 'back']], { rest: clone(sit) });
const ex = H.module_(meta, CONTACTS, poses, keyframes);
for (const p of Object.values(ex.poses)) p.ik = { arm_l: { target: HAND.l.slice(), weight: 1 } };
const chair = F.seatChair(S, { gap: 5 }); ex.props = chair;
const rep = F.scan(ex, { planted: ['arm_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis|hand_l|thumb_l|forearm_l)/ });
const W0 = L.fk(poses.rest, CONTACTS), Wt = L.fk(poses.s0top, CONTACTS);
const yaw = (W) => Math.round(Math.atan2(W.shoulder_l.p[0] - W.shoulder_r.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / L.R.DEG);
const set = H.setKin(ex);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `Shoulder line ≈${Math.abs(yaw(Wt) - yaw(W0))}° to the left`);
set('Arm reach', 'setup', 'Hand on the right thigh'); set('Arm reach', 'peak', `Arm ${UP.elev}° up, ${UP.plane - 90}° across; hand ${Math.round(Wt.wrist_r.p[1])} cm high, ${Math.round(-Wt.wrist_r.p[2])} cm left of the midline`);
set('Hips', 'setup', 'Square'); set('Hips', 'peak', 'Square (pelvis still)');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.2 s reach, 0.6 s hold, 1.4 s back');
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: 15 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} yaw ${yaw(W0)} ${yaw(Wt)} hand ${Wt.wrist_r.p.map(r1)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, Wt.wrist_r.p[2] > 0 && 'hand does not cross the midline']);
