// Seated Torso Shift on a Chair:
// sitting tall on the front half of a chair, feet flat, arms crossed on the chest. Keeping the hips still and
// the shoulders level, slide the ribcage sideways to the right (a lateral shift over the pelvis, the head staying upright),
// pause, return through the centre and shift to the left. Both sides in one loop. The legs and pelvis stay still (stored
// channels); the shift is an S-shaped side bend (lower spine bends toward the shift, upper spine back the other way) so
// the shoulders stay level (families/b7-22-chair seated, loop).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b7-22-chair');
const GB = require('./families/g3-benches');

const ID = 'seated-torso-shift-on-a-chair';
const meta = F.meta({
  id: ID, name: 'Seated Torso Shift on a Chair', url: '',
  aliases: ['Seated ribcage shift', 'Seated lateral trunk shift', 'Chair rib slide'], bodyPart: 'Waist (obliques)', secondary: ['Quadratus lumborum and erectors', 'Abdominals'],
  equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (lateral trunk translation)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  camPresets: { front: { yaw: 70, pitch: 16, label: 'Front' } },
  muscles: { target: F.both('obliques'), synergist: [...F.both('spinal_extensors'), 'core'], stabilizer: F.both('glute_med', 'hip_flexors'), lengthened: [] },
  notes: F.notes2({ obliques: 'Slide the ribcage over the pelvis (clinical opinion).', spinal_extensors: 'Quadratus lumborum and the erectors control the side shift (clinical opinion).', core: 'Keeps the ribs stacked and the trunk upright (clinical opinion).', glute_med: 'Keeps the pelvis level on the seat (clinical opinion).', hip_flexors: 'Steady the pelvis (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as you shift, breathe in back to the centre.', cadence: 'About 1.2 s each way' },
  rx: { sets: '2-3', reps: '10-15 per side', tempo: '1-1-1-0', rest: '30-45 s', load: 'Bodyweight', progression: 'Bigger shift, slower tempo' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall on the front half of the chair, feet flat, arms crossed on the chest.', w: 0.1 },
    { id: 'aOut', label: 'Shift right', end: 1.8, breath: 'exhale', cue: 'Slide the ribcage to the right; shoulders level, head upright, hips still.', w: 1 },
    { id: 'aHold', label: 'Pause', end: 2.1, breath: 'hold', cue: 'Pause.', w: 1 },
    { id: 'aBack', label: 'Centre', end: 3.2, breath: 'inhale', cue: 'Slide back to the centre.', w: 0.1 },
    { id: 'bOut', label: 'Shift left', end: 4.4, breath: 'exhale', cue: 'Slide the ribcage to the left.', w: 1 },
    { id: 'bHold', label: 'Pause', end: 4.7, breath: 'hold', cue: 'Pause.', w: 1 },
    { id: 'bBack', label: 'Centre', end: 5.8, breath: 'inhale', cue: 'Back to the centre and keep alternating.', w: 0.1 },
  ],
  mistakes: [['Tilting the shoulders (side bending)', 'Keep the shoulders level: slide, do not lean.'], ['Lifting a hip off the seat', 'Both sitting bones stay down.'], ['Head tilting', 'Keep the eyes level.'], ['Rushing', 'Small, smooth shifts.']],
  kin: [['Ribcage shift', 'A few cm each way (clinical opinion)', []], ['Shoulder line', 'Level (clinical opinion)', []], ['Pelvis', 'Square and still on the seat (clinical opinion)', []], ['Tempo', 'About 1.2 s each way (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain: small, pain-free range (clinical opinion).'], modify: ['Smaller shift.'], regressions: ['Seated side bend with hands on the thighs.'], progressions: ['Standing side bend.', 'Seated upright twists on a chair.'] },
  act: F.act2({ obliques: [0.08, 0.35], spinal_extensors: [0.1, 0.3], core: [0.08, 0.2], glute_med: [0.05, 0.1], hip_flexors: [0.05, 0.08] }),
  guides: [{ id: 'shift', kind: 'path', joint: 'neck_c7', from: 0.6, to: 1.8, label: 'Ribcage slides' }],
  checks: { stillJoints: ['pelvis'] },
});
const S = C.seated({ lean: 0 });
const crossed = GB.crossArms(S.pose); delete crossed.__err; delete crossed.__cost;
const LAT = 11;
// + = shift to the right: the lower spine bends toward the shift, the upper spine back, so the shoulders stay level
const at = (f) => {
  const p = clone(crossed);
  p.ch.spine_l5 = Object.assign({}, crossed.ch.spine_l5, { latFlex: r1(LAT * 1.2 * f) });
  p.ch.spine_t12 = Object.assign({}, crossed.ch.spine_t12, { latFlex: r1(LAT * 0.3 * f) });
  p.ch.spine_t6 = Object.assign({}, crossed.ch.spine_t6, { latFlex: r1(-LAT * 1.08 * f) });
  return p;
};
const { poses, keyframes } = C.loop(meta, at, [['aOut', 'aHold', 'aBack'], ['bOut', 'bHold', 'bBack', true]], { rest: clone(crossed) });
const ex = H.module_(meta, [], poses, keyframes);
const chair = C.seatChair(S, { gap: 6, backTop: 86 }); ex.props = chair;
const rep = C.scan(ex, { boxes: chair, skip: /^(buttock|thigh|quad|pelvis|hamstring)/ });
const Wt = L.fk(poses.s0top), W0 = L.fk(poses.rest);
const shift = Wt.neck_c7.p[2] - W0.neck_c7.p[2], tilt = Wt.shoulder_r.p[1] - Wt.shoulder_l.p[1];
const set = H.setKin(ex);
set('Ribcage shift', 'setup', 'Centred over the pelvis'); set('Ribcage shift', 'peak', `C7 ${Math.abs(shift).toFixed(1)} cm sideways`);
set('Shoulder line', 'setup', 'Level'); set('Shoulder line', 'peak', `Within ${Math.abs(tilt).toFixed(1)} cm of level`);
set('Pelvis', 'setup', 'On the front half of the seat'); set('Pelvis', 'peak', 'Unchanged (still)');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.2 s out, 0.3 s pause, 1.1 s back per side');
F.setMeasure(ex, 'trunkFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} shift ${shift.toFixed(1)} tilt ${tilt.toFixed(1)}`);
C.report(ID, rep, [Math.abs(shift) < 3 && 'shift too small', rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, ...F.limits(poses)]);
