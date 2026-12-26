// Windmill on Chair: sitting
// tall on the front of a chair with the feet flat and wide, arms out to the sides at shoulder height. Hinge forward from
// the hips and turn to the left, reaching the right hand down toward the left foot while the left arm points up; sit
// back up to the T, then reach the left hand toward the right foot. The arms stay in one line. Both sides in one loop.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const B5 = require('./families/b5-cablepull');
const F = require('./families/b7-21');

const ID = 'windmill-on-chair';
const meta = G.meta({
  id: ID, name: 'Windmill on Chair', url: '',
  aliases: ['Seated windmill', 'Chair windmill toe touch', 'Seated cross toe reach'], bodyPart: 'Waist (obliques)', secondary: ['Lower back', 'Shoulders'], equipment: ['Chair'],
  mechanics: 'Compound (trunk rotation and flexion, hip hinge)', plane: 'Transverse', side: 'bilateral', cam: 'front',
  camPresets: { front: { yaw: 75, pitch: 12, label: 'Front' } },
  muscles: { target: G.both('obliques'), synergist: [...G.both('spinal_extensors'), 'core'], stabilizer: G.both('lat_deltoid', 'rhomboids_midtrap', 'glute_max'), lengthened: G.both('hamstrings') },
  notes: { obliques_r: 'Turn the trunk to each side (clinical opinion).', obliques_l: 'Turn the trunk to each side (clinical opinion).', spinal_extensors_r: 'Lower the trunk under control and lift it back to upright (clinical opinion).', spinal_extensors_l: 'Lower the trunk under control and lift it back to upright (clinical opinion).', core: 'Braces the trunk (clinical opinion).', lat_deltoid_r: 'Hold the arms out in a line (clinical opinion).', lat_deltoid_l: 'Hold the arms out in a line (clinical opinion).', rhomboids_midtrap_r: 'Keep the shoulder blades set (clinical opinion).', rhomboids_midtrap_l: 'Keep the shoulder blades set (clinical opinion).', glute_max_r: 'Helps lift the trunk back up from the hinge (clinical opinion).', glute_max_l: 'Helps lift the trunk back up from the hinge (clinical opinion).', hamstrings_r: 'Lengthen in the hinge (clinical opinion).', hamstrings_l: 'Lengthen in the hinge (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you reach down, breathe in as you sit back up.', cadence: 'About 1.2 s down, 1.2 s up per side' },
  rx: { reps: '8-12 per side', tempo: '1-0-1-0', load: 'Bodyweight', progression: 'Slower tempo, deeper reach' },
  phases: [
    { id: 'setup', label: 'Sit tall, arms out', end: 0.6, cue: 'Sit tall near the front of the chair, feet flat and wide, arms out to the sides at shoulder height.', w: 0.1 },
    { id: 'aDown', label: 'Right hand to left foot', end: 1.8, breath: 'exhale', cue: 'Hinge forward and turn left, reaching the right hand toward the left foot; the left arm points up.', w: 1 },
    { id: 'aHold', label: 'Reach', end: 2.1, breath: 'hold', cue: 'Arms in one line; look up at the top hand if comfortable.', w: 1 },
    { id: 'aUp', label: 'Sit back up', end: 3.3, breath: 'inhale', cue: 'Breathe in and sit back up to the T.', w: 0.1 },
    { id: 'bDown', label: 'Left hand to right foot', end: 4.5, breath: 'exhale', cue: 'Now hinge and turn right, left hand toward the right foot.', w: 1 },
    { id: 'bHold', label: 'Reach', end: 4.8, breath: 'hold', cue: 'Arms in one line.', w: 1 },
    { id: 'bUp', label: 'Sit back up', end: 6.0, breath: 'inhale', cue: 'Sit back up and keep alternating.', w: 0.1 },
  ],
  mistakes: [['Rounding hard and dropping into the reach', 'Hinge from the hips with a long spine and control the way down.'], ['Arms bending or drifting forward', 'Keep the arms straight and in one line.'], ['Lifting the hips', 'Keep both sitting bones on the seat.'], ['Rushing back up', 'Sit up tall under control.']],
  kin: [['Trunk lean', 'Hinging about 40-60 degrees forward at the reach (clinical opinion)', []], ['Trunk rotation', 'About 30-45 degrees toward the reaching side (clinical opinion)', []], ['Hand reach', 'Toward the opposite foot (clinical opinion)', []], ['Tempo', 'About 1.2 s down, 1.2 s up (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Low-back pain or osteoporosis: avoid loaded spinal flexion with rotation; reach only to the knee (clinical opinion).', 'Dizziness: come up slowly.'], modify: ['Reach to the opposite knee.'], regressions: ['Seated trunk twist with arms crossed.'], progressions: ['Slower tempo.', 'Standing windmill.'] },
  act: { obliques_r: [0.1, 0.45], obliques_l: [0.1, 0.45], spinal_extensors_r: [0.12, 0.4], spinal_extensors_l: [0.12, 0.4], core: [0.1, 0.3], lat_deltoid_r: [0.15, 0.25], lat_deltoid_l: [0.15, 0.25], rhomboids_midtrap_r: [0.1, 0.2], rhomboids_midtrap_l: [0.1, 0.2], glute_max_r: [0.05, 0.2], glute_max_l: [0.05, 0.2] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Right hand toward the left foot' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const S = F.seated({ stance: 24, hipAbd: 16, footAhead: 4 });
const HINGE = 34, ROT = -36, FLEX = 34;
const T = { plane: 0, elev: 88, axial: 0, elbow: 4, pron: 0 };
const at = (f) => {
  const p = B5.leanTo(S.base, HINGE * f);
  F.spine(p, { rot: ROT * f, flex: FLEX * f }, S.base.pose);
  p.ch.neck_c7 = { rot: r1(ROT * 0.4 * f), flex: r1(-6 * f) }; p.ch.head_c1 = { rot: r1(ROT * 0.4 * f), flex: r1(-6 * f) };
  F.setArm(p, 'r', T); F.setArm(p, 'l', T); p.ch.sc_r = { protract: r1(10 * f), elevate: 2 }; p.ch.sc_l = { protract: 0, elevate: r1(2 + 8 * f) };
  // right arm: from the T toward the left shin; left arm: the same line pointing up (arms in one line)
  const W = L.fk(p, S.contacts), V = L.V, S_r = W.shoulder_r.p, tT = W.wrist_r.p, tF = V.add(W.ankle_l.p, [6, 26, 4]);
  const dir = V.norm(V.sub(V.add(V.scale(tT, 1 - f), V.scale(tF, f)), S_r)), R0 = L.reach(4);
  let q = F.armTo(p, 'r', V.add(S_r, V.scale(dir, R0)), { flex: 4, guess: [r1(40 * f), 88, 0] });
  const S_l = L.fk(q, S.contacts).shoulder_l.p;
  q = F.armTo(q, 'l', V.add(S_l, V.scale(dir, -R0)), { flex: 4, guess: [0, 88, 0] });
  return q;
};
const { poses, keyframes } = F.loop(meta, at, [['aDown', 'aHold', 'aUp'], ['bDown', 'bHold', 'bUp', true]]);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const chair = F.seatChair({ pose: S.base.pose, seatH: S.seatH }); ex.props = chair;
const W0 = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.s0top, S.contacts);
const rep = F.scan(ex, { planted: ['leg_r', 'leg_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis)/ });
const dist = L.V.len(L.V.sub(Wt.wrist_r.p, Wt.ankle_l.p));
const set = H.setKin(ex);
set('Trunk lean', 'setup', 'Upright'); set('Trunk lean', 'peak', `≈${Math.round(B5.trunkDeg(Wt))}° forward (pelvis hinge ${HINGE}°)`);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `≈${-ROT}° spinal rotation toward the reaching side`);
set('Hand reach', 'setup', 'Arms out at shoulder height'); set('Hand reach', 'peak', `Right wrist ${Math.round(Wt.wrist_r.p[1])} cm above the floor, ${Math.round(dist)} cm from the left ankle`);
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.2 s down, 0.3 s hold, 1.2 s up per side');
ex.checks.measure = { name: 'trunkFlexion', min: Math.round(B5.trunkDeg(Wt) - 6), max: Math.round(B5.trunkDeg(Wt) + 8) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} trunk ${r1(B5.trunkDeg(Wt))} wrist ${Wt.wrist_r.p.map(r1)} dist ${r1(dist)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`]);
