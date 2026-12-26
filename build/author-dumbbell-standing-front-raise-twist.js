// Dumbbell Standing Front Raise Twist:
// standing tall, feet hip width (planted), one dumbbell held by its ends
// in both hands in front of the thighs. Raise it with long arms to shoulder height (front raise), then, keeping the arms
// level and the hips facing forward, turn the trunk to the right, back to the centre, to the left and back to the centre;
// lower the dumbbell to the thighs. Bilateral (one rep turns both ways).
// Gear: one dumbbell between both hands (attach wrist_r with wrist_l, held by the ends); each arm solved onto its end.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const B5 = require('./families/b5-misc');
const ID = 'dumbbell-standing-front-raise-twist';
const meta = G.meta({
  id: ID, name: 'Dumbbell Standing Front Raise Twist', url: '', refTitle: 'Dumbbell Standing Front Raise Twist',
  aliases: ['Front raise with trunk rotation', 'Dumbbell front raise to twist', 'Standing dumbbell raise and rotate'], bodyPart: 'Waist', secondary: ['Shoulders'], equipment: ['Dumbbell'],
  mechanics: 'Compound', plane: 'Transverse', side: 'bilateral', cam: 'front', difficulty: 'Beginner',
  muscles: { target: [...G.both('obliques'), ...G.both('ant_deltoid')], synergist: ['core', ...G.both('serratus'), ...G.both('upper_traps')], stabilizer: [...G.both('spinal_extensors'), ...G.both('glute_med'), ...G.both('quads')], lengthened: [] },
  notes: { obliques_r: 'Turn and control the trunk with a long lever in front (clinical opinion).', obliques_l: 'Turn and control the trunk with a long lever in front (clinical opinion).', ant_deltoid_r: 'Raises and holds the dumbbell at shoulder height (front raise prime mover).', ant_deltoid_l: 'Raises and holds the dumbbell at shoulder height (front raise prime mover).', core: 'Resist the pull of the weight in front (clinical opinion).', serratus_r: 'Steady the shoulder blades under the load (clinical opinion).', serratus_l: 'Steady the shoulder blades under the load (clinical opinion).', upper_traps_r: 'Support the raised arms (clinical opinion).', upper_traps_l: 'Support the raised arms (clinical opinion).', spinal_extensors_r: 'Keep the trunk tall (clinical opinion).', spinal_extensors_l: 'Keep the trunk tall (clinical opinion).', glute_med_r: 'Keep the hips square (clinical opinion).', glute_med_l: 'Keep the hips square (clinical opinion).', quads_r: 'Stand tall (clinical opinion).', quads_l: 'Stand tall (clinical opinion).' },
  breathing: { pattern: 'Exhale as you raise, breathe steadily through the turns, inhale as you lower.', cadence: 'About 1 s up, 1 s each turn, 1.2 s down' },
  rx: { sets: '2-3', reps: '8-12', tempo: 'Controlled', rest: '45-60 s', progression: 'Heavier dumbbell or a pause at each side' },
  phases: [
    { id: 'setup', label: 'Dumbbell at the thighs', end: 0.6, cue: 'Stand tall, feet hip width, one dumbbell held by its ends in front of the thighs.', w: 0.1 },
    { id: 'raise', label: 'Front raise', end: 1.6, breath: 'exhale', cue: 'Breathe out and raise the dumbbell with long arms to shoulder height.', w: 0.6 },
    { id: 'right', label: 'Turn right', end: 2.8, cue: 'Keep the hips forward and turn the chest and arms to the right, then back.', w: 1 },
    { id: 'left', label: 'Turn left', end: 4.0, cue: 'Turn to the left and back to the centre, arms level.', w: 1 },
    { id: 'lower', label: 'Lower', end: 5.2, breath: 'inhale', cue: 'Breathe in and lower the dumbbell to the thighs.', w: 0.1 },
  ],
  mistakes: [['Swinging the weight up', 'Raise it with control; no hip drive.'], ['Hips turning with the trunk', 'Keep the hips and knees facing forward.'], ['Arms dropping in the turn', 'Keep the dumbbell at shoulder height.'], ['Leaning back', 'Brace the trunk and stand tall.']],
  kin: [['Front raise', 'Arms to about shoulder height (standard technique)', []], ['Trunk rotation', 'Chest turns about 40-50 degrees each way, hips square (clinical opinion)', []], ['Arms', 'Long arms, elbows slightly soft (standard technique)', []], ['Dumbbell', 'One dumbbell held by its ends', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a light dumbbell: the long lever loads the shoulders and low back.', 'Back pain with rotation: shorten the turn.'], modify: ['Smaller turn, lighter dumbbell.'], regressions: ['Front raise without the twist.', 'Twist with the dumbbell at the chest.'], progressions: ['Heavier dumbbell.', 'Pause at each side.'] },
  act: { obliques_r: [0.1, 0.55], obliques_l: [0.1, 0.55], ant_deltoid_r: [0.1, 0.6], ant_deltoid_l: [0.1, 0.6], core: [0.15, 0.45], serratus_r: [0.1, 0.35], serratus_l: [0.1, 0.35], upper_traps_r: [0.1, 0.35], upper_traps_l: [0.1, 0.35], spinal_extensors_r: [0.15, 0.35], spinal_extensors_l: [0.15, 0.35], glute_med_r: [0.1, 0.2], glute_med_l: [0.1, 0.2], quads_r: [0.1, 0.15], quads_l: [0.1, 0.15] },
  props: [],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 1.6, to: 4.0, label: 'Turn path' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});
const GAP = 22, LEN = 32;
const S = B7.standBody({ half: 11, toe: 7 });
const st = { x: 0, y: 90.2, hinge: 0, spine: 0, neck: 0, elev: 2, prot: 4 };
const K = {
  down: Object.assign({}, st, { ang: 24, reach: 54 }),
  up: Object.assign({}, st, { elev: 8, prot: 8, ang: 88, reach: 55 }),
  right: Object.assign({}, st, { elev: 8, prot: 8, ang: 88, reach: 55, twist: -40, yaw: -6, neckRot: 20 }),
  left: Object.assign({}, st, { elev: 8, prot: 8, ang: 88, reach: 55, twist: 40, yaw: 6, neckRot: -20 }),
};
const plan = [['down', 'up', 0.6, 1.6, 8], ['up', 'right', 1.6, 2.1, 5], ['right', 'right', 2.1, 2.3, 0], ['right', 'up', 2.3, 2.8, 5], ['up', 'left', 2.8, 3.3, 5], ['left', 'left', 3.3, 3.5, 0], ['left', 'up', 3.5, 4.0, 5], ['up', 'down', 4.0, 5.0, 8]];
const { poses, keyframes, err } = B7.ballRun(S, B7.samples(K, 'down', 0.6, plan, 5.2), { width: GAP, along: true, gR: { plane: 80, elev: 15, axial: 0, elbow: 8, pron: 0, flex: 0, dev: 0 } });
const ex = H.module_(meta, S.contacts, poses, keyframes);
ex.props = [{ id: 'db', kind: 'dumbbell', size: [LEN, 12, 12], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
let gap = [1e9, -1e9], clr = 1e9, minY = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { const d = B5.twoHandDb(W); gap = [Math.min(gap[0], d.gripGap), Math.max(gap[1], d.gripGap)]; const c = B5.twoHandDbClear(W, { len: LEN }); clr = Math.min(clr, c.d); minY = Math.min(minY, c.minY); } });
const shLine = (W) => Math.atan2(-(W.shoulder_r.p[0] - W.shoulder_l.p[0]), W.shoulder_r.p[2] - W.shoulder_l.p[2]) * 180 / Math.PI;
const Wu = L.fk(poses.up, S.contacts), Wr = L.fk(poses.right, S.contacts), Wl = L.fk(poses.left, S.contacts), set = H.setKin(ex);
set('Front raise', 'setup', 'Dumbbell in front of the thighs'); set('Front raise', 'peak', `Shoulders ≈${Math.round(poses.up.ch.shoulder_r.elev)}° elevation, dumbbell ${Math.round(B5.twoHandDb(Wu).c[1])} cm high`);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `Shoulders turn ≈${Math.round(shLine(Wr))}° right and ≈${Math.round(-shLine(Wl))}° left`);
set('Arms', 'setup', `Elbows ≈${Math.round(poses.down.ch.elbow_r.flex)}°`); set('Arms', 'peak', `Elbows ≈${Math.round(poses.up.ch.elbow_r.flex)}° at the top`);
set('Dumbbell', 'setup', `Held by the ends, hands ${Math.round(gap[0])} cm apart`); set('Dumbbell', 'peak', `Clear of the body (${clr.toFixed(1)} cm)`);
set('Tempo', 'setup', '1 s up'); set('Tempo', 'peak', '0.5 s each way per turn, 0.2 s pauses, 1 s down');
ex.checks.measure = B7.meas('trunkFlexion', Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, S.contacts)))));
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length} sh ${shLine(Wr).toFixed(0)}/${shLine(Wl).toFixed(0)}\n  ${JSON.stringify(rep)} gap ${gap.map((v) => v.toFixed(2))} clr ${clr.toFixed(1)} minY ${minY.toFixed(1)}`);
if (rep.slide > 0.05 || gap[1] - gap[0] > 1.2 || clr < -0.5 || err > 1.2) { console.error('FAIL'); process.exitCode = 1; }
