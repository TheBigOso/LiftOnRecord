// Seated Alternate In Out Leg Raise over Bench:
// sitting across the end of a flat bench, leaning back about 20 degrees, hands gripping the edges of
// the pad behind the hips, both legs held out long with the heels off the floor. Pull the right knee in toward the chest
// while the left leg stays out, push it back out; then the left knee. The feet never touch down. Hands planted on the
// bench (arm contacts); the pelvis is still and the legs are channel-driven (b7-22-chair seated, handsOnSeat, loop with
// the mirrored side); the bench pad runs back from under the thighs.
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b7-22-chair');
const B5 = require('./families/b5-cablepull');
const K = require('./families/b8-52');
const { clone, r1 } = L;

const ID = 'seated-alternate-in-out-leg-raise-over-bench';
const meta = F.meta({
  id: ID, name: 'Seated Alternate In Out Leg Raise over Bench', url: K.GV(18505, ID),
  aliases: ['Bench seated alternating knee tucks', 'Alternating seated in-and-out on a bench', 'Bench lean-back alternate knee-ins'], bodyPart: 'Waist (lower abdominals)', secondary: ['Hip flexors', 'Quadriceps'],
  equipment: ['Flat bench'], difficulty: 'Intermediate', mechanics: 'Compound (alternating hip flexion and extension with the trunk held)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  muscles: { target: ['core', ...F.both('hip_flexors')], synergist: F.both('quads', 'obliques'), stabilizer: F.both('triceps', 'ant_deltoid', 'spinal_extensors', 'forearm_flexors'), lengthened: [] },
  notes: F.notes2({ core: 'Rectus abdominis holds the lean against the weight of the hovering legs (Escamilla 2006).', hip_flexors: 'Pull each knee in and hold both legs off the floor (clinical opinion).', quads: 'Straighten the leg on the push out (clinical opinion).', obliques: 'Steady the trunk as the legs alternate (clinical opinion).', triceps: 'Prop the arms on the bench (clinical opinion).', ant_deltoid: 'Hold the shoulders over the hands (clinical opinion).', spinal_extensors: 'Keep the back long while leaning (clinical opinion).', forearm_flexors: 'Grip the bench edges (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as each knee comes in, breathe in as it pushes out.', cadence: 'About 1 s in, 1 s out per leg' },
  rx: { sets: '2-3', reps: '10-16 (alternating)', tempo: '1-0-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Both legs together (seated in-and-out on the bench)' },
  phases: [
    { id: 'setup', label: 'Legs out', end: 0.6, cue: 'Sit across the end of the bench, lean back a little, hands gripping the pad behind you, both legs out long and off the floor.', w: 0.6 },
    { id: 'aOut', label: 'Right knee in', end: 1.6, breath: 'exhale', cue: 'Pull the right knee in toward the chest; the left leg stays long.', w: 1 },
    { id: 'aHold', label: 'Hold', end: 1.9, breath: 'hold', cue: 'Chest up, feet off the floor.', w: 1 },
    { id: 'aIn', label: 'Push out', end: 2.8, breath: 'inhale', cue: 'Push the right leg back out long.', w: 0.6 },
    { id: 'bOut', label: 'Left knee in', end: 3.8, breath: 'exhale', cue: 'Pull the left knee in toward the chest; the right leg stays long.', w: 1 },
    { id: 'bHold', label: 'Hold', end: 4.1, breath: 'hold', cue: 'Chest up, feet off the floor.', w: 1 },
    { id: 'bIn', label: 'Push out', end: 5.0, breath: 'inhale', cue: 'Push the left leg back out and keep alternating.', w: 0.6 },
  ],
  mistakes: [['Feet touching the floor between reps', 'Keep both feet hovering.'], ['Rounding the back hard', 'Lean back with a long spine.'], ['Rocking the trunk', 'Keep the trunk still; the hips do the work.'], ['Shrugging on the arms', 'Push the shoulders down.']],
  kin: [['Hip flexion', 'From about 50-60 degrees with the leg out to about 100 degrees or more tucked (clinical opinion)', []], ['Knees', 'Nearly straight out, bent about 100 degrees tucked (clinical opinion)', []], ['Trunk lean', 'Leaning back about 15-25 degrees (clinical opinion)', ['escamilla2006']], ['Tempo', 'About 1 s in and 1 s out per leg (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench; sit across its end with both hands on the pad.', 'Low-back pain: smaller range and keep the knees bent (clinical opinion).'], modify: ['One foot rests on the floor while the other works.'], regressions: ['Seated knee raise on a bench.'], progressions: ['Both legs in and out together.', 'Lean back further.'] },
  act: F.act2({ core: [0.4, 0.6], hip_flexors: [0.4, 0.55], quads: [0.2, 0.35], obliques: [0.15, 0.3], triceps: [0.2, 0.25], ant_deltoid: [0.15, 0.2], spinal_extensors: [0.15, 0.2], forearm_flexors: [0.2, 0.25] }),
  cite: ['escamilla2006'],
  guides: [{ id: 'knee', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.6, label: 'Right knee pulls in' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: ['pelvis'] },
});
const LEAN = -20;
const S = C.seated({ lean: 0 });
const leanP = B5.leanTo(S.base, LEAN); delete leanP.ik;
const hs = C.handsOnSeat(leanP, S, { back: 8, z: 18 });
const HAND = hs.HAND;
const TUCK = { hip: 102, knee: 105 }, OUT = { hip: 56, knee: 10 };
// f = 0: both legs out (hovering); f = 1: right knee tucked, left leg still out
const at = (f) => {
  const p = clone(leanP);
  C.leg(p, 'r', OUT.hip + (TUCK.hip - OUT.hip) * f, OUT.knee + (TUCK.knee - OUT.knee) * f, { abd: 3, rot: 0, dorsi: -20 });
  C.leg(p, 'l', OUT.hip, OUT.knee, { abd: 3, rot: 0, dorsi: -20 });
  return C.withHands(p, HAND, { protract: 0, elevate: -2 });
};
const { poses, keyframes } = C.loop(meta, at, [['aOut', 'aHold', 'aIn'], ['bOut', 'bHold', 'bIn', true]], { rest: at(0) });
const ex = H.module_(meta, C.ARMS, poses, keyframes);
// flat bench: pad front edge under the mid-thigh, running back 110 cm, 38 cm wide
const seatBox = C.seatChair({ pose: S.base.pose, seatH: S.seatH }, {})[0], front = r1(seatBox.center[0] + seatBox.size[0] / 2);
const props = [{ id: 'bench', kind: 'box', center: [r1(front - 55), 0, 0], size: [110, S.seatH, 38], color: '#2f3640' }]; ex.props = props;
const rep = C.scan(ex, { planted: ['arm_r', 'arm_l'], boxes: props, skip: /^(buttock|thigh|quad|pelvis|hamstring|hand|thumb|forearm)/ });
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${OUT.hip}° with both legs out`); set('Hip flexion', 'peak', `≈${TUCK.hip}° on the tucked side`);
set('Knees', 'setup', `≈${OUT.knee}°`); set('Knees', 'peak', `≈${TUCK.knee}° tucked`);
set('Trunk lean', 'setup', `${-LEAN}° back from upright`); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1 s in, 0.3 s hold, 0.9 s out per leg');
F.setMeasure(ex, 'hipFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
C.report(ID, rep, [rep.box.d < -1 && `body into the bench ${JSON.stringify(rep.box)}`, rep.floor < 2 && `feet near the floor ${rep.floor}`, ...F.limits(poses)]);
