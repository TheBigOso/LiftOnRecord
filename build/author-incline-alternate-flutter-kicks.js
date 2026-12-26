// Incline Alternate Flutter Kicks:
// lying head-up on a 25-degree incline board (gear pack decline_bench), hands gripping the roller
// behind the head (planted), legs straight and together just off the board. Lift both legs a little, then make small
// alternating up-down kicks (one leg rises as the other lowers), bring the legs together and lower them. The low back
// stays on the board. Built by g3-benches declineHeadUp (body on the board, hands on the roller; both legs set by one
// thigh angle); the alternating kick is then added on the leg channels (right up, left down and vice versa). Bilateral.
const L = require('./lib');
const { R, rig, r1 } = L;
const G = require('./families/g3-benches');
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'incline-alternate-flutter-kicks';
const meta = F7.meta({
  id: ID, name: 'Incline Alternate Flutter Kicks', url: K.GV(10954, ID, 'animated-gifs'),
  aliases: ['Incline bench flutter kicks', 'Head-up incline flutter kicks', 'Incline scissor kicks (up and down)'], bodyPart: 'Hips (hip flexors) and waist (lower abdominals)', secondary: ['Thighs (quadriceps)'],
  equipment: ['Decline / incline bench (holding the roller behind the head)'], difficulty: 'Intermediate', mechanics: 'Isolation (alternating hip flexion with the trunk held)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  camPresets: { side: { yaw: 0, pitch: 4, label: 'Side' }, threeQuarter: { yaw: 42, pitch: 16, label: '3/4' } },
  muscles: { target: [...F7.both('hip_flexors'), 'core'], synergist: F7.both('quads', 'obliques'), stabilizer: F7.both('lats', 'forearm_flexors', 'adductors'), lengthened: [] },
  notes: { hip_flexors_r: 'Iliopsoas and rectus femoris hold the straight legs up and drive the kicks (Andersson 1997).', hip_flexors_l: 'Iliopsoas and rectus femoris hold the straight legs up and drive the kicks (Andersson 1997).', core: 'Rectus abdominis keeps the low back on the board against the pull of the legs (Andersson 1997).', lats_r: 'Pull on the roller to anchor the upper body (clinical opinion).', lats_l: 'Pull on the roller to anchor the upper body (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily and shallowly through the kicks; never hold the breath.', cadence: 'About 2 kicks per second' },
  rx: { sets: '2-3', reps: '20-30 kicks', tempo: 'Small fast kicks', rest: '45-60 s', load: 'Bodyweight', progression: 'Lower the legs closer to the board; more kicks' },
  phases: [
    { id: 'setup', label: 'Lie on the incline', end: 0.6, cue: 'Lie head-up on the incline, hands gripping the roller behind the head, legs long and together.', w: 0.2 },
    { id: 'lift', label: 'Legs up', end: 1.2, breath: 'exhale', cue: 'Press the low back into the board and lift both legs a little.', w: 0.7 },
    { id: 'kicks', label: 'Flutter', end: 5.4, breath: 'natural', cue: 'Kick the legs up and down in small fast alternating beats, knees long, toes pointed.', w: 1 },
    { id: 'lower', label: 'Lower', end: 6.2, breath: 'inhale', cue: 'Bring the legs together and lower them under control.', w: 0.5 },
    { id: 'rest', label: 'Rest', end: 6.8, cue: 'Rest briefly, then repeat.', w: 0.2 },
  ],
  mistakes: [['Low back arching off the board', 'Keep the back pressed down; kick higher if it arches.'], ['Big swinging kicks', 'Keep the kicks small and controlled.'], ['Bent knees', 'Keep the legs long, toes pointed.'], ['Pulling hard on the roller with the neck', 'Head rests on the board; the hands anchor you.']],
  kin: [['Hip flexion', 'Legs held about 20-30 degrees off the board (clinical opinion)', ['andersson1997']], ['Kick', 'Small alternating kicks, about 10 degrees between the legs (clinical opinion)', []], ['Knee', 'Straight, toes pointed (clinical opinion)', []], ['Tempo', 'About 2 kicks per second (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: kick higher (legs closer to vertical) or bend the knees.', 'Hold the roller firmly and get on and off the bench carefully.'], modify: ['Kick with the legs higher.'], regressions: ['Flutter kicks on the floor.'], progressions: ['Lower the legs toward the board.', 'Longer sets.'] },
  act: F7.act2({ hip_flexors: [0.1, 0.6], core: [0.1, 0.5], quads: [0.05, 0.35], obliques: [0.05, 0.3], lats: [0.1, 0.25], forearm_flexors: [0.1, 0.25], adductors: [0.05, 0.15] }),
  cite: ['andersson1997'],
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 1.2, to: 2.1, label: 'Alternating kicks' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] },
});
const HOLD = 24, AMP = 5;
const keys = [
  { name: 'low', thigh: 14, knee: 4, curl: 0, ankle: -15 },
  { name: 'hold', thigh: HOLD, knee: 3, curl: 1, ankle: -28 },
  { name: 'rUp', thigh: HOLD, knee: 3, curl: 1, ankle: -28 },
  { name: 'lUp', thigh: HOLD, knee: 3, curl: 1, ankle: -28 },
];
const kf = [['low', 0], ['low', 0.6], ['hold', 1.2]];
['rUp', 'lUp', 'rUp', 'lUp', 'rUp', 'lUp', 'rUp', 'lUp', 'rUp'].forEach((p, i) => kf.push([p, Math.round((1.5 + 0.45 * i) * 100) / 100]));
kf.push(['hold', 5.4], ['low', 6.2], ['low', 6.8]);
const rows = (set, poses) => {
  set('Hip flexion', 'setup', G.dg(poses.low.ch.hip_r.flex) + ' (legs just off the board)'); set('Hip flexion', 'peak', `${G.dg(poses.hold.ch.hip_r.flex)} in the hold`);
  set('Kick', 'setup', 'Legs together'); set('Kick', 'peak', `±${AMP}° per leg (${2 * AMP}° between the legs)`);
  set('Knee', 'setup', G.dg(poses.low.ch.knee_r.flex)); set('Knee', 'peak', G.dg(poses.hold.ch.knee_r.flex) + ', toes pointed');
  set('Tempo', 'setup', '0.6 s rest, 0.6 s lift'); set('Tempo', 'peak', '9 kick extremes in 4.2 s (about 2 kicks per second), 0.8 s lower');
};
const ex = G.declineHeadUp(meta, { keys, kf, rows, reachX: 46 });
// alternate the kick on the leg channels
const add = (p, s, d) => { p.ch[`hip_${s}`].flex = r1(p.ch[`hip_${s}`].flex + d); };
add(ex.poses.rUp, 'r', AMP); add(ex.poses.rUp, 'l', -AMP); add(ex.poses.lUp, 'r', -AMP); add(ex.poses.lUp, 'l', AMP);
const pk = Math.max(...Object.values(ex.poses).map((p) => Math.max(p.ch.hip_r.flex, p.ch.hip_l.flex)));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 4), max: Math.ceil(pk + 4) };
// legs stay clear of the board (lowest leg point vs the pad plane is checked again over the loop)
const H = require('./families/hips');
const GB = require('./families/gear-benches');
let legMin = 1e9; const db = ex.props[0];
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { legMin = Math.min(legMin, L.shapeMinY(W).y); } });
console.log(`${meta.exercise.name}: rewrote ${L.write(ex)} with the alternating kicks; slide ${rep.slide} floor ${r1(legMin)} measure ${JSON.stringify(ex.checks.measure)}`);
F7.gate(ID, [rep.slide > 0.05 && 'hands slide', legMin < 0.5 && 'near the floor', ...F7.limits(ex.poses)]);
