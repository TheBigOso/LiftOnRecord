// Forward Step Front Plank:
// from a high plank on the floor (hands under the shoulders, body in one line), step the right foot forward a small step,
// then the left, so the feet come in toward the hands and the hips rise a little into a short plank; hold, then step the
// right foot back and the left foot back to the start. Hands do not move. Bilateral. The partner of
// author-back-steps-plank.js (b7-22 plankWalk, generalised in b8-61 plankWalk2 / walkSeq2): palms planted (arm contacts),
// feet on their balls (leg contacts), each step releasing one leg between two solved stances.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const Q8 = require('./families/b8-61');
const F = require('./families/b7-22');

const ID = 'forward-step-front-plank';
const meta = F.meta({
  id: ID, name: 'Forward Step Front Plank', url: '',
  aliases: ['Plank step-in', 'Plank feet walk-in', 'High plank forward steps'], bodyPart: 'Hips (hip flexors) and core', secondary: ['Waist (core)', 'Shoulders', 'Glutes'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Compound (anti-extension core with stepping, hips flexing)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['core', ...F.both('obliques')], synergist: F.both('ant_deltoid', 'serratus', 'hip_flexors', 'glute_max'), stabilizer: F.both('triceps', 'pec', 'quads', 'glute_med', 'calves'), lengthened: [] },
  notes: F.notes2({ core: 'Holds the trunk straight while the feet walk in (Schoenfeld 2014).', obliques: 'Keep the hips level as each foot lifts (Escamilla 2016).', ant_deltoid: 'Hold the shoulders over the hands as the hips rise (clinical opinion).', serratus: 'Keeps the shoulder blades on the ribs (clinical opinion).', hip_flexors: 'Lift each leg and draw it forward (clinical opinion).', glute_max: 'Holds the hips in line (clinical opinion).', triceps: 'Keep the elbows straight (clinical opinion).', pec: 'Steadies the shoulders (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', glute_med: 'Keeps the pelvis level on one foot (clinical opinion).', calves: 'Hold the balls of the feet (clinical opinion).' }),
  breathing: { pattern: 'Breathe steadily; do not hold the breath through the steps.', cadence: 'About one step per 0.6 s' },
  rx: { sets: '2-3', reps: '6-10 back-and-forward cycles', tempo: 'Steady steps, 1 s hold', rest: '45-60 s', load: 'Bodyweight', progression: 'Bigger steps in, then plank walk-outs' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.6, cue: 'High plank, hands under the shoulders, body in one line.', w: 0.5 },
    { id: 'fwd', label: 'Step forward', end: 1.8, cue: 'Step the right foot forward, then the left: the hips rise a little.', w: 0.9 },
    { id: 'hold', label: 'Short plank', end: 2.8, breath: 'exhale', cue: 'Hold with the feet closer to the hands: shoulders over the wrists, back flat.', w: 1 },
    { id: 'back', label: 'Step back', end: 4.0, cue: 'Step the right foot back, then the left.', w: 0.8 },
    { id: 'reset', label: 'High plank', end: 4.6, cue: 'Back in the start plank; repeat.', w: 0.5 },
  ],
  mistakes: [['Rounding the back as the feet come in', 'Lift the hips only a little and keep the back flat.'], ['Hips rocking side to side on each step', 'Small steps, pelvis level.'], ['Hands drifting', 'Hands stay planted; only the feet move.'], ['Piking the hips', 'Keep one straight line from head to heels.']],
  kin: [['Step length', 'Small steps of about 10-20 cm (clinical opinion)', []], ['Shoulders over the hands', 'Over the hands or a little behind as the feet come in (clinical opinion)', ['schoenfeld2014']], ['Body line', 'Straight, then a small hip bend with the feet in (clinical opinion)', []], ['Arms', 'Straight, hands fixed (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: plank on the fists or forearms (clinical opinion).', 'Low-back pain: keep the steps small and the hips from sagging (clinical opinion).'], modify: ['Smaller steps.'], regressions: ['High plank hold.', 'Back steps plank.'], progressions: ['Plank walkout.', 'Bear crawl.'] },
  act: F.act2({ core: [0.3, 0.55], obliques: [0.2, 0.45], ant_deltoid: [0.25, 0.4], serratus: [0.2, 0.3], hip_flexors: [0.1, 0.25], glute_max: [0.15, 0.3], triceps: [0.15, 0.25], pec: [0.1, 0.2], quads: [0.15, 0.25], glute_med: [0.1, 0.25], calves: [0.15, 0.2] }),
  cite: ['schoenfeld2014', 'escamilla2016'],
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.6, to: 1.8, label: 'Hips rise as the feet step in' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const P = Q8.plankWalk2({ handY: 0, handX: 0, handZ: 22, footZ: 8, footTilt: -14 });
// start: the plank with the shoulders over the hands (ankle x from push.js makePush, relative to the hands at x = 0)
const Wb = L.fk(P.M.base), X0 = r1(P.M.AR[0] - Wb.wrist_r.p[0]), STEP = 12, X1 = r1(X0 - STEP);
const HIP1 = +(process.env.HIP1 || 14), X2 = r1(X0 + STEP);
const out = [[X0, X0, 0], [X2, X0, HIP1 / 2], [X2, X2, HIP1]], back = [[X2, X2, HIP1], [X0, X2, HIP1 / 2], [X0, X0, 0]];
const SO = {};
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
set('Step length', 'setup', 'Feet together in the plank'); set('Step length', 'peak', `${STEP} cm forward per foot`);
set('Shoulders over the hands', 'setup', `Shoulders ${r1(shAhead(W0))} cm in front of the wrists`); set('Shoulders over the hands', 'peak', `${r1(shAhead(W2))} cm with the feet in`);
set('Body line', 'setup', `Hips ${Math.round(poses.bs0.ch.hip_r.flex)}°`); set('Body line', 'peak', `Hips ${Math.round(poses.bs2.ch.hip_r.flex)}° (a small pike)`);
set('Arms', 'setup', 'Straight, palms under the shoulders'); set('Arms', 'peak', 'Unchanged (hands planted)');
F.setRootTravel(ex, 2);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  X0 ${X0} ${JSON.stringify(rep)}`);
F.gate(ID, [rep.slide > 0.05 && `planted slide ${rep.slide}`, rep.floor < -0.5 && `below floor ${JSON.stringify(rep.floorAt)}`, ...F.limits(poses).map((v) => `limit ${v}`)]);
