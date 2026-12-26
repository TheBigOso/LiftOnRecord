// Sitting Opposite Touch on a Chair:
// sitting tall on the front half of a chair, hands resting on the thighs. Lift the left knee while the trunk
// curls and turns to the left, and touch the right hand to the top of the left knee; return, then lift the right knee and
// touch it with the left hand. The other arm opens out to the side. Both sides in one loop.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'sitting-opposite-touch-on-a-chair';
const meta = G.meta({
  id: ID, name: 'Sitting Opposite Touch on a Chair', url: '',
  aliases: ['Seated cross-body knee touch', 'Chair opposite hand to knee', 'Seated cross crunch'], bodyPart: 'Waist (obliques)', secondary: ['Hip flexors', 'Abdominals'], equipment: ['Chair'],
  mechanics: 'Compound (trunk rotation and flexion, hip flexion)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  muscles: { target: [...G.both('obliques'), 'core'], synergist: G.both('hip_flexors'), stabilizer: G.both('spinal_extensors', 'ant_deltoid', 'lat_deltoid'), lengthened: [] },
  notes: { obliques_r: 'Turn and curl the trunk toward the rising knee (Escamilla 2006).', obliques_l: 'Turn and curl the trunk toward the rising knee (Escamilla 2006).', core: 'Curls the trunk (Escamilla 2006).', hip_flexors_r: 'Lift the knee (clinical opinion).', hip_flexors_l: 'Lift the knee (clinical opinion).', spinal_extensors_r: 'Control the curl and sit back up tall (clinical opinion).', spinal_extensors_l: 'Control the curl and sit back up tall (clinical opinion).', ant_deltoid_r: 'Reaches the arm across (clinical opinion).', ant_deltoid_l: 'Reaches the arm across (clinical opinion).', lat_deltoid_r: 'Opens the other arm out (clinical opinion).', lat_deltoid_l: 'Opens the other arm out (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the hand meets the knee, breathe in as you sit back up.', cadence: 'About 1 s in, 1 s out per side' },
  rx: { reps: '10-16 per side', tempo: '1-0-1-0', load: 'Bodyweight', progression: 'Higher knee, slower tempo' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall on the front half of the chair, feet flat, hands on the thighs.', w: 0.05 },
    { id: 'aIn', label: 'Right hand to left knee', end: 1.6, breath: 'exhale', cue: 'Lift the left knee, turn and curl to the left and touch it with the right hand.', w: 1 },
    { id: 'aHold', label: 'Touch', end: 1.9, breath: 'hold', cue: 'Touch, left arm out to the side.', w: 1 },
    { id: 'aOut', label: 'Sit back up', end: 2.8, breath: 'inhale', cue: 'Lower the foot and sit back up tall.', w: 0.05 },
    { id: 'bIn', label: 'Left hand to right knee', end: 3.8, breath: 'exhale', cue: 'Lift the right knee and touch it with the left hand.', w: 1 },
    { id: 'bHold', label: 'Touch', end: 4.1, breath: 'hold', cue: 'Touch, right arm out to the side.', w: 1 },
    { id: 'bOut', label: 'Sit back up', end: 5.0, breath: 'inhale', cue: 'Sit back up and keep alternating.', w: 0.05 },
  ],
  mistakes: [['Reaching only with the arm', 'Turn the ribcage toward the knee.'], ['Slumping between reps', 'Sit all the way back up tall.'], ['Leaning back as the knee lifts', 'Meet the knee halfway: curl forward a little.'], ['Rushing', 'Pause at the touch.']],
  kin: [['Trunk rotation', 'About 20-35 degrees toward the rising knee (clinical opinion)', []], ['Trunk flexion', 'Curling about 15-30 degrees forward (clinical opinion)', []], ['Hip flexion', 'Thigh lifts about 25-40 degrees off the seat (clinical opinion)', []], ['Tempo', 'About 1 s in, 1 s out (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain: smaller turn and curl (clinical opinion).'], modify: ['Touch the thigh instead of the knee.'], regressions: ['Seated march.'], progressions: ['Sitting air bike.', 'Slower tempo.'] },
  act: { obliques_r: [0.08, 0.5], obliques_l: [0.08, 0.5], core: [0.1, 0.45], hip_flexors_r: [0.05, 0.4], hip_flexors_l: [0.05, 0.4], spinal_extensors_r: [0.1, 0.2], spinal_extensors_l: [0.1, 0.2], ant_deltoid_r: [0.05, 0.2], ant_deltoid_l: [0.05, 0.2], lat_deltoid_r: [0.05, 0.2], lat_deltoid_l: [0.05, 0.2] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Right hand to the left knee' }],
  checks: { stillJoints: ['pelvis'] },
});

const S = F.seated({ lean: 0 });
const th = G.handsOnThighs(S.pose, { at: 0.55 }), sit = th, L0 = F.legOf(sit, 'l');
const ROT = -32, FLEX = 30, LIFT = 34;
const W0 = L.fk(sit), WR0 = W0.wrist_r.p;
const DOWN = { ...sit.ch.shoulder_l, elbow: sit.ch.elbow_l.flex, pron: sit.ch.wrist_l.pron }, OUT = { plane: -10, elev: 55, axial: 0, elbow: 12, pron: 0 };
let guess = [sit.ch.shoulder_r.plane, sit.ch.shoulder_r.elev, sit.ch.shoulder_r.axial];
const at = (f) => {
  let p = clone(sit);
  F.spine(p, { rot: ROT * f, flex: FLEX * f }, sit);
  p.ch.neck_c7 = { rot: r1(ROT * 0.15 * f), flex: r1(8 * f) }; p.ch.head_c1 = { rot: r1(ROT * 0.1 * f), flex: r1(8 * f) };
  F.leg(p, 'l', L0.hip.flex + LIFT * f, L0.knee + 6 * f, { dorsi: L0.ankle.dorsi - 6 * f });
  F.setArm(p, 'l', F.lerpArm(DOWN, OUT, f));
  const W = L.fk(p), touch = V.add(W.knee_l.p, [-2, 9, 0]), tgt = V.add(V.scale(WR0, 1 - f), V.scale(touch, f));
  p = F.armTo(p, 'r', tgt, { wrist: { pron: 0, flex: 10, dev: 0 }, guess, axial: sit.ch.shoulder_r.axial });
  guess = [p.ch.shoulder_r.plane, p.ch.shoulder_r.elev, p.ch.shoulder_r.axial];
  p.ch.sc_r = { protract: r1(6 + 8 * f), elevate: 0 };
  return p;
};
const { poses, keyframes } = F.loop(meta, at, [['aIn', 'aHold', 'aOut'], ['bIn', 'bHold', 'bOut', true]], { rest: clone(sit) });
const ex = H.module_(meta, [], poses, keyframes);
const chair = F.seatChair(S); ex.props = chair;
const Wt = L.fk(poses.s0top);
const rep = F.scan(ex, { boxes: chair, skip: /^(buttock|thigh|quad|pelvis)/ });
const touchErr = V.len(V.sub(Wt.wrist_r.p, V.add(Wt.knee_l.p, [-2, 9, 0])));
const set = H.setKin(ex);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `≈${-ROT}° toward the rising knee`);
set('Trunk flexion', 'setup', 'Upright'); set('Trunk flexion', 'peak', `≈${FLEX}° spinal curl added`);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(L0.hip.flex + LIFT)}°`);
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.0 s in, 0.3 s touch, 0.9 s out per side');
ex.checks.measure = { name: 'hipFlexion', min: Math.round(L0.hip.flex + LIFT - 5), max: Math.round(L0.hip.flex + LIFT + 5) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} touchErr ${r1(touchErr)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, touchErr > 5 && `hand misses the knee ${r1(touchErr)}`]);
