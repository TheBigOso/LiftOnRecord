// Sitting In Out Leg Raise on a Padded Stool:
// sitting on the front half of a padded stool (no backrest), leaning back a little, hands gripping the
// stool top beside the hips, feet lifted with the knees tucked in toward the chest. Push both legs out together straight
// ahead until nearly straight, then pull the knees back in: a seated in-and-out. Hands planted on the stool (arm
// contacts); the pelvis is still and the legs are channel-driven (b7-22-chair seated, handsOnSeat, loop). The stool is
// the chair seat box without a backrest (families/b8-52 stool).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b7-22-chair');
const B5 = require('./families/b5-cablepull');
const K = require('./families/b8-52');
const { clone } = L;

const ID = 'sitting-in-out-leg-raise-on-a-padded-stool';
const meta = F.meta({
  id: ID, name: 'Sitting In Out Leg Raise on a Padded Stool', url: K.GV(13056, 'sitting-in-out-leg-raise-on-a-padded-stool'), refTitle: 'Sitting In Out Leg Raise on a padded stool',
  aliases: ['Seated in-and-out on a stool', 'Stool seated knee tuck', 'Seated leg tuck and extend on a stool'], bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Quadriceps'],
  equipment: ['Padded stool'], difficulty: 'Intermediate', mechanics: 'Compound (hip flexion and extension with the trunk held)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  muscles: { target: ['core', ...F.both('hip_flexors')], synergist: F.both('quads', 'obliques', 'adductors'), stabilizer: F.both('triceps', 'ant_deltoid', 'spinal_extensors', 'forearm_flexors'), lengthened: [] },
  notes: F.notes2({ core: 'Rectus abdominis holds the leaning trunk and pulls the pelvis toward the knees on the tuck (Escamilla 2006).', hip_flexors: 'Draw the knees in and hold the legs off the floor (clinical opinion).', quads: 'Straighten the knees on the push out (clinical opinion).', obliques: 'Help hold the lean (clinical opinion).', adductors: 'Keep the legs together (clinical opinion).', triceps: 'Prop the arms on the stool (clinical opinion).', ant_deltoid: 'Hold the shoulders over the hands (clinical opinion).', spinal_extensors: 'Keep the back long while leaning (clinical opinion).', forearm_flexors: 'Grip the stool edge (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as the legs push out, breathe in as the knees come back in.', cadence: 'About 1 s out, 1 s in' },
  rx: { sets: '2-3', reps: '10-15', tempo: '1-0-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Lean back further; hold 1 s with the legs long' },
  phases: [
    { id: 'setup', label: 'Tuck', end: 0.6, cue: 'Sit near the front of the stool, lean back a little, hands gripping the stool, knees tucked in and feet off the floor.', w: 0.5 },
    { id: 'aOut', label: 'Legs out', end: 1.6, breath: 'exhale', cue: 'Push both legs out together until they are nearly straight.', w: 1 },
    { id: 'aHold', label: 'Hold', end: 1.9, breath: 'hold', cue: 'Legs long and together, chest up.', w: 1 },
    { id: 'aIn', label: 'Knees in', end: 2.8, breath: 'inhale', cue: 'Pull the knees back in toward the chest.', w: 0.5 },
    { id: 'bOut', label: 'Legs out', end: 3.8, breath: 'exhale', cue: 'Push both legs out together until they are nearly straight.', w: 1 },
    { id: 'bHold', label: 'Hold', end: 4.1, breath: 'hold', cue: 'Legs long and together, chest up.', w: 1 },
    { id: 'bIn', label: 'Knees in', end: 5.0, breath: 'inhale', cue: 'Knees back in; keep the feet off the floor and repeat.', w: 0.5 },
  ],
  mistakes: [['Feet touching the floor between reps', 'Keep the feet hovering throughout.'], ['Rounding the back hard', 'Lean back with a long spine.'], ['Rocking the trunk to swing the legs', 'Keep the trunk still; the hips do the work.'], ['Shrugging on the arms', 'Push the shoulders down.']],
  kin: [['Hip flexion', 'From about 100 degrees tucked to 50-60 degrees with the legs out (clinical opinion)', []], ['Knees', 'Bent about 100 degrees tucked to nearly straight (clinical opinion)', []], ['Trunk lean', 'Leaning back about 15-25 degrees (clinical opinion)', ['escamilla2006']], ['Tempo', 'About 1 s out and 1 s in (clinical opinion)', []]],
  safety: { cautions: ['Use a stable stool that does not roll or tip.', 'Low-back pain: smaller range and keep the knees bent (clinical opinion).'], modify: ['One foot stays on the floor.'], regressions: ['Seated knee raise on a chair.'], progressions: ['Floor seated in-and-out.', 'V-sit tuck.'] },
  act: F.act2({ core: [0.35, 0.6], hip_flexors: [0.35, 0.55], quads: [0.1, 0.35], obliques: [0.15, 0.3], adductors: [0.1, 0.2], triceps: [0.2, 0.25], ant_deltoid: [0.15, 0.2], spinal_extensors: [0.15, 0.2], forearm_flexors: [0.2, 0.25] }),
  cite: ['escamilla2006'],
  guides: [{ id: 'feet', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.6, label: 'Legs push straight out' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: ['pelvis'] },
});
const LEAN = -20;
const S = C.seated({ lean: 0 });
const leanP = B5.leanTo(S.base, LEAN); delete leanP.ik;
const hs = C.handsOnSeat(leanP, S, { back: 6, z: 18.5 });
const HAND = hs.HAND;
const TUCK = { hip: 102, knee: 105 }, OUT = { hip: 56, knee: 10 };
const at = (f) => {
  const p = clone(leanP);
  for (const s of ['r', 'l']) C.leg(p, s, TUCK.hip + (OUT.hip - TUCK.hip) * f, TUCK.knee + (OUT.knee - TUCK.knee) * f, { abd: 2, rot: 0, dorsi: -20 });
  return C.withHands(p, HAND, { protract: 0, elevate: -2 });
};
const { poses, keyframes } = C.loop(meta, at, [['aOut', 'aHold', 'aIn'], ['bOut', 'bHold', 'bIn']], { rest: at(0) });
const ex = H.module_(meta, C.ARMS, poses, keyframes);
const props = K.stool({ pose: S.base.pose, seatH: S.seatH }, { width: 39 }); ex.props = props;
const rep = C.scan(ex, { planted: ['arm_r', 'arm_l'], boxes: props, skip: /^(buttock|thigh|quad|pelvis|hamstring|hand|thumb|forearm)/ });
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${TUCK.hip}° tucked`); set('Hip flexion', 'peak', `≈${OUT.hip}° with the legs out`);
set('Knees', 'setup', `≈${TUCK.knee}°`); set('Knees', 'peak', `≈${OUT.knee}°`);
set('Trunk lean', 'setup', `${-LEAN}° back from upright`); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1 s out, 0.3 s hold, 0.9 s in');
F.setMeasure(ex, 'hipFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
C.report(ID, rep, [rep.box.d < -1 && `body into the stool ${JSON.stringify(rep.box)}`, rep.floor < 2 && `feet near the floor ${rep.floor}`, ...F.limits(poses)]);
