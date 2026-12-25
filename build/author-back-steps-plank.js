// Back Steps Plank: from a
// high plank on the floor (hands under the shoulders, body in one line), step the right foot back a small step, then the
// left, so the shoulders travel forward of the hands into a longer plank; hold, then step the right foot forward and the
// left foot forward back to the start. Hips stay level and in line; the hands do not move. Bilateral. Palms planted
// (arm contacts); feet on their balls (leg contacts), each step releasing one leg between two solved stances (families/
// b7-22 plankWalk / walkSeq).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');

const ID = 'back-steps-plank';
const meta = F.meta({
  id: ID, name: 'Back Steps Plank', url: '',
  aliases: ['Plank step-back', 'Plank walk back', 'High plank back steps'], bodyPart: 'Waist (core)', secondary: ['Shoulders', 'Hip flexors', 'Glutes'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Compound (anti-extension core with stepping)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['core', ...F.both('obliques')], synergist: F.both('ant_deltoid', 'serratus', 'hip_flexors', 'glute_max'), stabilizer: F.both('triceps', 'pec', 'quads', 'glute_med', 'calves'), lengthened: [] },
  notes: F.notes2({ core: 'Holds the trunk straight, harder as the plank lengthens (Schoenfeld 2014).', obliques: 'Keep the hips level as each foot lifts (Escamilla 2016).', ant_deltoid: 'Hold the shoulders as they move in front of the hands (clinical opinion).', serratus: 'Keeps the shoulder blades on the ribs (clinical opinion).', hip_flexors: 'Lift each leg to step (clinical opinion).', glute_max: 'Holds the hips in line (clinical opinion).', triceps: 'Keep the elbows straight (clinical opinion).', pec: 'Steadies the shoulders (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', glute_med: 'Keeps the pelvis level on one foot (clinical opinion).', calves: 'Hold the balls of the feet (clinical opinion).' }),
  breathing: { pattern: 'Breathe steadily; do not hold the breath through the steps.', cadence: 'About one step per 0.6 s' },
  rx: { sets: '2-3', reps: '6-10 back-and-forward cycles', tempo: 'Steady steps, 1 s hold', rest: '45-60 s', load: 'Bodyweight', progression: 'Bigger steps back (longer lever)' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.6, cue: 'High plank, hands under the shoulders, body in one line.', w: 0.5 },
    { id: 'back', label: 'Step back', end: 1.8, cue: 'Step the right foot back, then the left: shoulders move in front of the hands.', w: 0.9 },
    { id: 'hold', label: 'Long plank', end: 2.8, breath: 'exhale', cue: 'Hold the longer plank: ribs down, hips level.', w: 1 },
    { id: 'fwd', label: 'Step forward', end: 4.0, cue: 'Step the right foot forward, then the left.', w: 0.8 },
    { id: 'reset', label: 'High plank', end: 4.6, cue: 'Back in the start plank; repeat.', w: 0.5 },
  ],
  mistakes: [['Hips sagging as the plank lengthens', 'Brace harder and squeeze the glutes.'], ['Hips rocking side to side on each step', 'Small steps, pelvis level.'], ['Hands drifting', 'Hands stay planted; only the feet move.'], ['Piking the hips', 'Keep one straight line from head to heels.']],
  kin: [['Step length', 'Small steps of about 10-20 cm (clinical opinion)', []], ['Shoulders over the hands', 'From over the hands to a few cm in front (clinical opinion)', ['schoenfeld2014']], ['Body line', 'Straight from head to heels (clinical opinion)', []], ['Arms', 'Straight, hands fixed (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: plank on the fists or forearms (clinical opinion).', 'Low-back pain: keep the steps small and the hips from sagging (clinical opinion).'], modify: ['Smaller steps.'], regressions: ['High plank hold.', 'Incline plank on a bench.'], progressions: ['Plank walkout.', 'Long-lever plank.'] },
  act: F.act2({ core: [0.3, 0.55], obliques: [0.2, 0.45], ant_deltoid: [0.25, 0.4], serratus: [0.2, 0.3], hip_flexors: [0.1, 0.25], glute_max: [0.15, 0.3], triceps: [0.15, 0.25], pec: [0.1, 0.2], quads: [0.15, 0.25], glute_med: [0.1, 0.25], calves: [0.15, 0.2] }),
  cite: ['schoenfeld2014', 'escamilla2016'],
  guides: [{ id: 'shoulders', kind: 'path', joint: 'neck_c7', from: 0.6, to: 1.8, label: 'Shoulders travel forward' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const P = F.plankWalk({ handY: 0, handX: 0, handZ: 22, footZ: 8, footTilt: -14 });
// start: the plank with the shoulders over the hands (ankle x from push.js makePush, relative to the hands at x = 0)
const Wb = L.fk(P.M.base), X0 = r1(P.M.AR[0] - Wb.wrist_r.p[0]), STEP = 12, X1 = r1(X0 - STEP);
const out = [[X0, X0, 0], [X1, X0, 0], [X1, X1, 0]], back = [[X1, X1, 0], [X0, X1, 0], [X0, X0, 0]];
const SO = {};
const A = F.walkSeq(P, out, 0.6, 0.6, 'b', SO);
const B2 = F.walkSeq(P, back, 2.8, 0.6, 'f', SO);
const poses = Object.assign({}, A.poses, B2.poses);
const keyframes = [{ t: 0, pose: 'bs0' }, ...A.keyframes, { t: 2.8, pose: 'bs2' }, ...B2.keyframes.slice(1), { t: 4.6, pose: 'fs2' }];
const ex = H.module_(meta, P.contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
const W0 = L.fk(poses.bs0, P.contacts), W2 = L.fk(poses.bs2, P.contacts);
const shAhead = (W) => (W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2 - P.WR[0];
const set = H.setKin(ex);
set('Step length', 'setup', 'Feet together in the plank'); set('Step length', 'peak', `${STEP} cm per foot`);
set('Shoulders over the hands', 'setup', `Shoulders ${r1(shAhead(W0))} cm in front of the wrists`); set('Shoulders over the hands', 'peak', `${r1(shAhead(W2))} cm in front in the long plank`);
set('Body line', 'setup', `Hips ${Math.round(poses.bs0.ch.hip_r.flex)}°`); set('Body line', 'peak', `Hips ${Math.round(poses.bs2.ch.hip_r.flex)}° (in line)`);
set('Arms', 'setup', 'Straight, palms under the shoulders'); set('Arms', 'peak', 'Unchanged (hands planted)');
F.setRootTravel(ex, 2);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  X0 ${X0} ${JSON.stringify(rep)}`);
F.gate(ID, [rep.slide > 0.05 && `planted slide ${rep.slide}`, rep.floor < -0.5 && `below floor ${JSON.stringify(rep.floorAt)}`, ...F.limits(poses).map((v) => `limit ${v}`)]);
