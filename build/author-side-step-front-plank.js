// Side Step Front Plank: from a
// high plank on the floor (hands under the shoulders, body in one line), step the right foot out to the side, then the
// left, into a wide-foot plank; hold, then step the right foot back in and the left. Hands do not move; hips stay level.
// Bilateral. Same stepping engine as author-back-steps-plank.js (b7-22 plankWalk, generalised in b8-61 plankWalk2 /
// walkSeq2 with a z per foot): palms planted (arm contacts), feet on their balls (leg contacts).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const Q8 = require('./families/b8-61');
const F = require('./families/b7-22');

const ID = 'side-step-front-plank';
const meta = F.meta({
  id: ID, name: 'Side Step Front Plank', url: '',
  aliases: ['Plank side steps', 'Plank walking jacks', 'High plank lateral foot steps'], bodyPart: 'Hips (abductors) and core', secondary: ['Waist (core, obliques)', 'Shoulders', 'Glutes'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Compound (anti-extension and anti-rotation core with lateral stepping)', plane: 'Frontal', side: 'bilateral', cam: 'back',
  muscles: { target: ['core', ...F.both('obliques', 'glute_med')], synergist: F.both('ant_deltoid', 'serratus', 'hip_flexors', 'glute_max'), stabilizer: F.both('triceps', 'pec', 'quads', 'adductors', 'calves'), lengthened: [] },
  notes: F.notes2({ core: 'Holds the trunk straight on three points during each step (Schoenfeld 2014).', obliques: 'Stop the hips rotating and dropping toward the lifted foot (Escamilla 2016).', ant_deltoid: 'Hold the shoulders as they move in front of the hands (clinical opinion).', serratus: 'Keeps the shoulder blades on the ribs (clinical opinion).', hip_flexors: 'Lift each leg off the floor to step (clinical opinion).', glute_max: 'Holds the hips in line (clinical opinion).', triceps: 'Keep the elbows straight (clinical opinion).', pec: 'Steadies the shoulders (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', glute_med: 'Carries each leg out to the side and keeps the pelvis level on one foot (clinical opinion).', adductors: 'Bring the feet back together (clinical opinion).', calves: 'Hold the balls of the feet (clinical opinion).' }),
  breathing: { pattern: 'Breathe steadily; do not hold the breath through the steps.', cadence: 'About one step per 0.6 s' },
  rx: { sets: '2-3', reps: '6-10 back-and-forward cycles', tempo: 'Steady steps, 1 s hold', rest: '45-60 s', load: 'Bodyweight', progression: 'Wider steps, then plank jacks' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.6, cue: 'High plank, hands under the shoulders, body in one line.', w: 0.5 },
    { id: 'out', label: 'Step out', end: 1.8, cue: 'Step the right foot out to the side, then the left: a wide-foot plank.', w: 0.9 },
    { id: 'hold', label: 'Wide plank', end: 2.8, breath: 'exhale', cue: 'Hold the wide plank: ribs down, hips level.', w: 1 },
    { id: 'in', label: 'Step in', end: 4.0, cue: 'Step the right foot back in, then the left.', w: 0.8 },
    { id: 'reset', label: 'High plank', end: 4.6, cue: 'Back in the start plank; repeat.', w: 0.5 },
  ],
  mistakes: [['Hips sagging', 'Brace and squeeze the glutes.'], ['Hips rocking side to side on each step', 'Small steps, pelvis level.'], ['Hands drifting', 'Hands stay planted; only the feet move.'], ['Piking the hips', 'Keep one straight line from head to heels.']],
  kin: [['Step length', 'Each foot steps about 15-25 cm out to the side (clinical opinion)', []], ['Shoulders over the hands', 'Over the hands throughout (clinical opinion)', ['schoenfeld2014']], ['Body line', 'Straight from head to heels (clinical opinion)', []], ['Arms', 'Straight, hands fixed (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: plank on the fists or forearms (clinical opinion).', 'Low-back pain: keep the steps small and the hips from sagging (clinical opinion).'], modify: ['Smaller steps.'], regressions: ['High plank hold.', 'Incline plank on a bench.'], progressions: ['Plank jacks.', 'Plank with leg lift.'] },
  act: F.act2({ core: [0.3, 0.55], obliques: [0.2, 0.45], ant_deltoid: [0.25, 0.4], serratus: [0.2, 0.3], hip_flexors: [0.1, 0.25], glute_max: [0.15, 0.3], triceps: [0.15, 0.25], pec: [0.1, 0.2], quads: [0.15, 0.25], glute_med: [0.1, 0.25], calves: [0.15, 0.2] }),
  cite: ['schoenfeld2014', 'escamilla2016'],
  guides: [{ id: 'footR', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.2, label: 'Right foot steps out' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const P = Q8.plankWalk2({ handY: 0, handX: 0, handZ: 22, footZ: 8, footTilt: -14 });
// start: the plank with the shoulders over the hands (ankle x from push.js makePush, relative to the hands at x = 0)
const Wb = L.fk(P.M.base), X0 = r1(P.M.AR[0] - Wb.wrist_r.p[0]), STEP = 12, X1 = r1(X0 - STEP);
const Z0 = 8, Z1 = r1(Z0 + STEP);
const out = [[X0, X0, 0, Z0, Z0], [X0, X0, 0, Z1, Z0], [X0, X0, 0, Z1, Z1]], back = [[X0, X0, 0, Z1, Z1], [X0, X0, 0, Z0, Z1], [X0, X0, 0, Z0, Z0]];
const SO = { knee: 13 };
const A = Q8.walkSeq2(P, out, 0.6, 0.6, 'b', SO);
const B2 = Q8.walkSeq2(P, back, 2.8, 0.6, 'f', SO);
const poses = Object.assign({}, A.poses, B2.poses);
const keyframes = [{ t: 0, pose: 'bs0' }, ...A.keyframes, { t: 2.8, pose: 'bs2' }, ...B2.keyframes.slice(1), { t: 4.6, pose: 'fs2' }];
const ex = H.module_(meta, P.contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
const W0 = L.fk(poses.bs0, P.contacts), W2 = L.fk(poses.bs2, P.contacts);
const shAhead = (W) => (W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2 - P.WR[0];
const set = H.setKin(ex);
set('Step length', 'setup', `Feet ${2 * Z0} cm apart in the plank`); set('Step length', 'peak', `${STEP} cm out to the side per foot (${2 * Z1} cm apart)`);
set('Shoulders over the hands', 'setup', `Shoulders ${r1(shAhead(W0))} cm in front of the wrists`); set('Shoulders over the hands', 'peak', `${r1(shAhead(W2))} cm in the wide plank`);
set('Body line', 'setup', `Hips ${Math.round(poses.bs0.ch.hip_r.flex)}°`); set('Body line', 'peak', `Hips ${Math.round(poses.bs2.ch.hip_r.flex)}° flexion, ${Math.round(poses.bs2.ch.hip_r.abd)}° abduction (in line)`);
set('Arms', 'setup', 'Straight, palms under the shoulders'); set('Arms', 'peak', 'Unchanged (hands planted)');
F.setMeasure ? null : null; ex.checks.measure = { name: 'rootTravel', min: 0, max: 0 }; F.setRootTravel(ex, 2);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  X0 ${X0} ${JSON.stringify(rep)}`);
F.gate(ID, [rep.slide > 0.05 && `planted slide ${rep.slide}`, rep.floor < -0.5 && `below floor ${JSON.stringify(rep.floorAt)}`, ...F.limits(poses).map((v) => `limit ${v}`)]);
