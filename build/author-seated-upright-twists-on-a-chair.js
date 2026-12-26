// Seated Upright Twists on a Chair:
// sitting tall on the front half of a chair, feet flat, arms crossed on the chest. Keeping the spine tall and
// the hips square on the seat, turn the trunk to the right as far as is comfortable, pause, return through the centre and
// turn to the left. Both sides in one loop. The legs and pelvis stay still (stored channels); the arms are folded on the
// chest (g3-benches crossArms) and turn with the ribcage (families/b7-22-chair seated, loop).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b7-22-chair');
const GB = require('./families/g3-benches');

const ID = 'seated-upright-twists-on-a-chair';
const meta = F.meta({
  id: ID, name: 'Seated Upright Twists on a Chair', url: '',
  aliases: ['Seated trunk rotation', 'Chair seated twist', 'Seated torso twist'], bodyPart: 'Waist (obliques)', secondary: ['Spinal rotators and erectors', 'Abdominals'],
  equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (trunk rotation)', plane: 'Transverse', side: 'bilateral', cam: 'front',
  camPresets: { front: { yaw: 70, pitch: 16, label: 'Front' } },
  muscles: { target: F.both('obliques'), synergist: [...F.both('spinal_extensors'), 'core'], stabilizer: F.both('rhomboids_midtrap', 'hip_flexors'), lengthened: [] },
  notes: F.notes2({ obliques: 'External oblique on one side and internal oblique on the other turn the trunk (Konrad 2001).', spinal_extensors: 'Keep the spine tall while turning (clinical opinion).', core: 'Holds the ribcage over the pelvis (clinical opinion).', rhomboids_midtrap: 'Keep the chest open (clinical opinion).', hip_flexors: 'Keep the hips square on the seat (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as you turn, breathe in as you come back to the centre.', cadence: 'About 1.2 s each way' },
  rx: { sets: '2-3', reps: '10-15 per side', tempo: '1-1-1-0', rest: '30-45 s', load: 'Bodyweight', progression: 'Hold a light medicine ball at the chest' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall on the front half of the chair, feet flat, arms crossed on the chest.', w: 0.1 },
    { id: 'aOut', label: 'Turn right', end: 1.8, breath: 'exhale', cue: 'Turn the ribcage to the right; hips and knees stay facing forward.', w: 1 },
    { id: 'aHold', label: 'Pause', end: 2.1, breath: 'hold', cue: 'Pause, spine tall.', w: 1 },
    { id: 'aBack', label: 'Centre', end: 3.2, breath: 'inhale', cue: 'Turn back to the centre.', w: 0.1 },
    { id: 'bOut', label: 'Turn left', end: 4.4, breath: 'exhale', cue: 'Turn to the left.', w: 1 },
    { id: 'bHold', label: 'Pause', end: 4.7, breath: 'hold', cue: 'Pause.', w: 1 },
    { id: 'bBack', label: 'Centre', end: 5.8, breath: 'inhale', cue: 'Back to the centre and keep alternating.', w: 0.1 },
  ],
  mistakes: [['Slumping as you turn', 'Grow tall through the crown before each turn.'], ['Knees swinging with the trunk', 'Keep the knees and hips facing forward.'], ['Jerking into the end range', 'Turn smoothly and pause.'], ['Leading with the head only', 'Turn the ribcage; the head follows.']],
  kin: [['Trunk rotation', 'About 30-45 degrees each way (clinical opinion)', []], ['Trunk lean', 'Upright throughout (clinical opinion)', []], ['Pelvis', 'Square and still on the seat (clinical opinion)', []], ['Tempo', 'About 1.2 s each way (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain or osteoporosis: small, pain-free range (clinical opinion).'], modify: ['Smaller turn.'], regressions: ['Seated twist with hands on the thighs.'], progressions: ['Sitting Russian twist on a chair.', 'Band seated twist.'] },
  act: F.act2({ obliques: [0.08, 0.4], spinal_extensors: [0.12, 0.25], core: [0.08, 0.2], rhomboids_midtrap: [0.08, 0.12], hip_flexors: [0.05, 0.08] }),
  cite: ['konrad2001'],
  guides: [{ id: 'turn', kind: 'path', joint: 'shoulder_l', from: 0.6, to: 1.8, label: 'Ribcage turns' }],
  checks: { stillJoints: ['pelvis'] },
});
const S = C.seated({ lean: 0 });
const crossed = GB.crossArms(S.pose); delete crossed.__err; delete crossed.__cost;
const ROT = 40;
const at = (f) => {
  const p = clone(crossed);
  C.spine(p, { rot: -ROT * f }, crossed);
  p.ch.neck_c7 = { rot: r1(-ROT * 0.15 * f), flex: 0 }; p.ch.head_c1 = { rot: r1(-ROT * 0.15 * f), flex: 0 };
  return p;
};
const { poses, keyframes } = C.loop(meta, at, [['aOut', 'aHold', 'aBack'], ['bOut', 'bHold', 'bBack', true]], { rest: clone(crossed) });
const ex = H.module_(meta, [], poses, keyframes);
const chair = C.seatChair(S, { gap: 6, backTop: 86 }); ex.props = chair;
const rep = C.scan(ex, { boxes: chair, skip: /^(buttock|thigh|quad|pelvis|hamstring)/ });
const Wt = L.fk(poses.s0top), W0 = L.fk(poses.rest);
const shoulderTurn = (W) => Math.atan2(W.shoulder_r.p[0] - W.shoulder_l.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / L.R.DEG;
const set = H.setKin(ex);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `Shoulder line turned ${F.deg(Math.abs(shoulderTurn(Wt) - shoulderTurn(W0)))} (spinal rotation ${ROT}°)`);
set('Trunk lean', 'setup', `${F.deg(L.V.angle(L.V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]))} from vertical`); set('Trunk lean', 'peak', 'Unchanged');
set('Pelvis', 'setup', 'On the front half of the seat'); set('Pelvis', 'peak', 'Unchanged (still)');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.2 s out, 0.3 s pause, 1.1 s back per side');
F.setMeasure(ex, 'trunkFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} turn ${(shoulderTurn(Wt) - shoulderTurn(W0)).toFixed(1)}`);
C.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, ...F.limits(poses)]);
