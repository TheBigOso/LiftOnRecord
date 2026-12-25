// Diagonal In Out on Chair:
// sitting on the front half of a chair, leaning back a little, hands gripping the seat beside the hips, feet lifted off
// the floor with the knees tucked in toward the chest. Extend both legs together out on a diagonal to the right, pull the
// knees back in, then extend toward the left: a seated knee tuck with a diagonal reach that works the obliques. Both
// sides in one loop. Hands planted on the seat (arm contacts); the pelvis is still and the legs are channel-driven
// (families/b7-22-chair seated, handsOnSeat, loop).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b7-22-chair');
const B5 = require('./families/b5-cablepull');

const ID = 'diagonal-in-out-on-chair';
const meta = F.meta({
  id: ID, name: 'Diagonal In Out on Chair', url: '',
  aliases: ['Seated diagonal knee tuck', 'Chair diagonal in-and-out', 'Seated oblique tuck on a chair'], bodyPart: 'Waist (abdominals, obliques)', secondary: ['Hip flexors', 'Quadriceps'],
  equipment: ['Chair'], difficulty: 'Intermediate', mechanics: 'Compound (hip flexion and extension with the trunk held, diagonal leg reach)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  muscles: { target: ['core', ...F.both('obliques', 'hip_flexors')], synergist: F.both('quads', 'adductors'), stabilizer: F.both('triceps', 'ant_deltoid', 'spinal_extensors', 'forearm_flexors'), lengthened: [] },
  notes: F.notes2({ core: 'Holds the leaning trunk and pulls the knees in (Escamilla 2006).', obliques: 'Control the diagonal reach to each side (clinical opinion).', hip_flexors: 'Draw the knees in and hold the legs up (clinical opinion).', quads: 'Straighten the knees on the reach (clinical opinion).', adductors: 'Keep the legs together on the diagonal (clinical opinion).', triceps: 'Prop the arms on the seat (clinical opinion).', ant_deltoid: 'Hold the shoulders over the hands (clinical opinion).', spinal_extensors: 'Keep the back long while leaning (clinical opinion).', forearm_flexors: 'Grip the seat edge (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as the legs reach out, breathe in as the knees come back in.', cadence: 'About 1 s out, 1 s in' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: '1-0-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Longer reach, feet lower without touching' },
  phases: [
    { id: 'setup', label: 'Tuck', end: 0.6, cue: 'Lean back a little, hands on the seat, knees tucked in, feet off the floor.', w: 0.5 },
    { id: 'aOut', label: 'Reach right', end: 1.6, breath: 'exhale', cue: 'Extend both legs together on a diagonal to the right.', w: 1 },
    { id: 'aHold', label: 'Hold', end: 1.9, breath: 'hold', cue: 'Legs long, chest up.', w: 1 },
    { id: 'aIn', label: 'Tuck', end: 2.8, breath: 'inhale', cue: 'Pull the knees back in to the chest.', w: 0.5 },
    { id: 'bOut', label: 'Reach left', end: 3.8, breath: 'exhale', cue: 'Extend both legs on a diagonal to the left.', w: 1 },
    { id: 'bHold', label: 'Hold', end: 4.1, breath: 'hold', cue: 'Legs long.', w: 1 },
    { id: 'bIn', label: 'Tuck', end: 5.0, breath: 'inhale', cue: 'Knees back in and keep alternating.', w: 0.5 },
  ],
  mistakes: [['Feet touching the floor between reps', 'Keep the feet hovering throughout.'], ['Rounding the back hard', 'Lean back with a long spine.'], ['Legs splitting apart', 'Squeeze the legs together.'], ['Shrugging on the arms', 'Push the shoulders down.']],
  kin: [['Hip flexion', 'From about 100 degrees tucked to 50-60 degrees on the reach (clinical opinion)', []], ['Knees', 'Bent about 100 degrees tucked to nearly straight on the reach (clinical opinion)', []], ['Diagonal', 'Legs angled about 20-30 degrees to the side (clinical opinion)', []], ['Trunk lean', 'Leaning back about 15-25 degrees (clinical opinion)', ['escamilla2006']]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain: smaller reach and keep the knees bent (clinical opinion).'], modify: ['One foot stays on the floor.'], regressions: ['Seated knee tuck on a chair.'], progressions: ['Floor seated in-and-out.', 'V-sit tuck.'] },
  act: F.act2({ core: [0.35, 0.6], obliques: [0.2, 0.5], hip_flexors: [0.35, 0.55], quads: [0.1, 0.35], adductors: [0.1, 0.2], triceps: [0.2, 0.25], ant_deltoid: [0.15, 0.2], spinal_extensors: [0.15, 0.2], forearm_flexors: [0.2, 0.25] }),
  cite: ['escamilla2006'],
  guides: [{ id: 'feet', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.6, label: 'Legs reach on the diagonal' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: ['pelvis'] },
});
const LEAN = -20;
const S = C.seated({ lean: 0 });
const leanP = B5.leanTo(S.base, LEAN); delete leanP.ik;
const hs = C.handsOnSeat(leanP, S, { back: 2, z: 22 });
const HAND = hs.HAND;
const TUCK = { hip: 102, knee: 105 }, OUT = { hip: 58, knee: 12 }, DIAG = 22, ROT = -10;
const at = (f) => {
  let p = clone(leanP);
  for (const s of ['r', 'l']) {
    const hip = TUCK.hip + (OUT.hip - TUCK.hip) * f, knee = TUCK.knee + (OUT.knee - TUCK.knee) * f;
    C.leg(p, s, hip, knee, { abd: s === 'r' ? 3 + DIAG * f : 3 - DIAG * f, rot: 0, dorsi: -20 });
  }
  C.spine(p, { rot: ROT * f }, leanP);
  return C.withHands(p, HAND, { protract: 0, elevate: -2 });
};
const { poses, keyframes } = C.loop(meta, at, [['aOut', 'aHold', 'aIn'], ['bOut', 'bHold', 'bIn', true]], { rest: at(0) });
const ex = H.module_(meta, C.ARMS, poses, keyframes);
const chair = C.seatChair({ pose: S.base.pose, seatH: S.seatH }, { gap: 16, backTop: 84 }); ex.props = chair;
const rep = C.scan(ex, { planted: ['arm_r', 'arm_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis|hamstring|hand|thumb|forearm)/ });
const W0 = L.fk(poses.rest, C.ARMS), Wt = L.fk(poses.s0top, C.ARMS);
const feetMin = Math.min(rep.floor);
const diag = Math.atan2((Wt.ankle_r.p[2] + Wt.ankle_l.p[2]) / 2 - W0.pelvis.p[2], (Wt.ankle_r.p[0] + Wt.ankle_l.p[0]) / 2 - W0.pelvis.p[0]) / L.R.DEG;
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${TUCK.hip}° tucked`); set('Hip flexion', 'peak', `≈${OUT.hip}° on the reach`);
set('Knees', 'setup', `≈${TUCK.knee}°`); set('Knees', 'peak', `≈${OUT.knee}°`);
set('Diagonal', 'setup', 'Knees in front of the chest'); set('Diagonal', 'peak', `Feet ${F.deg(Math.abs(diag))} to the side of straight ahead`);
set('Trunk lean', 'setup', `${-LEAN}° back from upright`); set('Trunk lean', 'peak', 'Unchanged');
F.setMeasure(ex, 'hipFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} diag ${diag.toFixed(1)}`);
C.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, rep.floor < 2 && `feet near the floor ${rep.floor}`, ...F.limits(poses)]);
