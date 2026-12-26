// Reverse Lunge Chair Supported:
// standing tall beside a sturdy chair, left hand resting on top of its backrest for balance, right hand on the
// hip. Step the left foot straight back and land on its ball, lower until the right (front) knee is about 90 degrees and
// the back knee is just above the floor, drive up through the front heel and step back in. The right foot stays planted
// the whole loop; the left hand stays on the chair (planted arm contact). Built on the lunge family exactly as
// author-bodyweight-rear-lunge.js, with the left arm fitted to the chair. Authored right leg working (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F7 = require('./families/b7-21');
const { makeFamily } = require('./families/lunge');

const ID = 'reverse-lunge-chair-supported';
const meta = G.meta({
  id: ID, name: 'Reverse Lunge Chair Supported', url: '',
  aliases: ['Chair-assisted reverse lunge', 'Supported rear lunge', 'Reverse lunge holding a chair'], bodyPart: 'Thighs (quadriceps and glutes)', secondary: ['Hamstrings', 'Calves'], equipment: ['Chair (support)'],
  mechanics: 'Compound (knee and hip extension)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['hamstrings_r', 'adductors_r', 'quads_l'], stabilizer: ['glute_med_r', 'calves_r', 'core'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front knee extension: main mover out of the bottom (Escamilla 1998).', glute_max_r: 'Extends the front hip to stand up (Neto 2020).', hamstrings_r: 'Help extend the front hip (clinical opinion).', adductors_r: 'Help extend the hip from the bottom (clinical opinion).', quads_l: 'Back knee: controls the descent and helps push up (clinical opinion).', glute_med_r: 'Keeps the front knee in line and the pelvis level (Boren 2011).', calves_r: 'Balance on the front foot (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', hip_flexors_l: 'Lengthen on the back leg at the bottom (clinical opinion).' },
  sources: ['neto2020', 'boren2011'],
  breathing: { pattern: 'Breathe in as you step back and lower, breathe out as you drive up.', cadence: 'About 1 s down, 0.75 s up' },
  rx: { reps: '8-12 per leg', tempo: '2-0-1-0', load: 'Bodyweight', progression: 'Lighter touch on the chair, then no support, then a dumbbell in the free hand' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.8, cue: 'Stand tall beside a sturdy chair, left hand on top of the backrest, right hand on the hip.', w: 0.05 },
    { id: 'step', label: 'Step back', end: 1.6, cue: 'Step the left foot straight back and land softly on the ball of the foot.', w: 0.3 },
    { id: 'down', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Breathe in and lower straight down until the front knee is about 90 degrees and the back knee is just above the floor.', w: 0.9 },
    { id: 'bottom', label: 'Bottom', end: 2.9, breath: 'hold', cue: 'Front knee over the middle of the foot; the chair is only for balance.', w: 1 },
    { id: 'up', label: 'Drive up', end: 3.65, breath: 'exhale', cue: 'Breathe out and drive up through the front heel.', w: 1 },
    { id: 'stepIn', label: 'Step in', end: 4.5, cue: 'Bring the left foot back beside the right.', w: 0.3 },
    { id: 'reset', label: 'Stand tall', end: 6.0, cue: 'Stand tall; repeat, then switch sides.', w: 0.05 },
  ],
  mistakes: [['Leaning on the chair', 'Rest the hand lightly; the legs do the work.'], ['Front knee caving in', 'Keep it in line with the middle toes.'], ['Dropping the back knee onto the floor', 'Stop just above the floor.'], ['Stepping back too short', 'Step far enough that both knees reach about 90 degrees.']],
  kin: [['Step length', 'About 70-90 cm between the feet (clinical opinion)', []], ['Front knee', 'About 85-100 degrees at the bottom (Escamilla 1998)', ['escamilla1998']], ['Back knee', 'About 80-100 degrees, a few cm above the floor (clinical opinion)', []], ['Trunk inclination', 'Upright to slightly forward, about 0-15 degrees (clinical opinion)', []], ['Tempo', 'About 1 s down, 0.75 s up (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot slide or tip; stand on a non-slip floor.', 'Knee pain: shorten the depth (clinical opinion).'], modify: ['Smaller depth.', 'Both hands on two chairs.'], regressions: ['Supported split squat (feet stay split).'], progressions: ['Bodyweight reverse lunge without support.', 'Dumbbell in the free hand.'] },
  act: { quads_r: [0.05, 0.75], glute_max_r: [0.05, 0.65], hamstrings_r: [0.05, 0.3], adductors_r: [0.05, 0.3], quads_l: [0.05, 0.35], glute_med_r: [0.1, 0.35], calves_r: [0.1, 0.25], core: [0.1, 0.25] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 1.6, to: 2.6, label: 'Hips lower straight down' }],
  checks: { stillJoints: ['ankle_r', 'toe_r', 'wrist_l'], plantedContacts: ['leg_r', 'ball_l', 'leg_l', 'arm_l'] },
});

const F = makeFamily({ toe: 6, half: 9 });
const BACK = -80;
const S = F.split('r', 0, BACK);
const HAND = [-6, 94.7, -42], BACK_TOP = 92;
const GUESS = [{ shoulder_l: { plane: -26, elev: 37, axial: 47 }, elbow_l: { flex: 34 }, wrist_l: { pron: 0, flex: -60, dev: 0 } }, { shoulder_l: { plane: 10, elev: 60, axial: 40 }, elbow_l: { flex: 90 }, wrist_l: { pron: 80, flex: -60, dev: 0 } }, { shoulder_l: { plane: -40, elev: 50, axial: 60 }, elbow_l: { flex: 60 }, wrist_l: { pron: 0, flex: -60, dev: 0 } }];
let lastArm = null;
const arms = (p) => {
  let q = F.handsOnHips(p);
  q.ch.sc_l = { protract: 2, elevate: 0 };
  q = H.fitArm(q, 'l', F7.ARM_L, HAND, lastArm ? [lastArm, ...GUESS] : GUESS);
  lastArm = { shoulder_l: clone(q.ch.shoulder_l), elbow_l: clone(q.ch.elbow_l), wrist_l: clone(q.ch.wrist_l) };
  delete q.__cost; return q;
};
const armsP = (s) => Object.assign(s, { arms });
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const P = (s) => F.pose(armsP(clone(s)));
const poses = {
  stand: P(stand),
  lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -8)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)),
  land: P(stand),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.25, pose: 'reach' }, { t: 1.45, pose: 'touch' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.65, pose: 'top' },
  { t: 3.85, pose: 'unload' }, { t: 4.1, pose: 'swingIn' }, { t: 4.35, pose: 'preLand' }, { t: 4.5, pose: 'land' }, { t: 6.0, pose: 'stand' }];
const contacts = [...F.contacts, F7.ARM_L];
for (const p of Object.values(poses)) p.ik.arm_l = { target: HAND.slice(), weight: 1 };
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = F7.chair({ axis: 'z', x: HAND[0], backZ: HAND[2], backTop: BACK_TOP, depth: 42, width: 44 });
const rep = F7.scan(ex, { planted: ['leg_r', 'ball_l', 'leg_l', 'arm_l'], boxes: ex.props, skip: /^(hand_l|thumb_l)/ });
const fk = (p) => L.fk(p, contacts), Wt = fk(poses.top), Wb = fk(poses.bottom);
const set = H.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(fk(poses.stand), 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(fk(poses.stand)))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, step in 0.85 s');
ex.checks.measure = { name: 'kneeFlexion', min: 85, max: 105 };
const err = Math.max(...Object.values(poses).map((p) => L.V.len(L.V.sub(fk(Object.assign(clone(p), { ik: {} })).wrist_l.p, HAND))));
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} armFitErr ${r1(err)}`);
F7.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, err > 1 && `left hand cannot reach the chair (${r1(err)} cm)`]);
if (process.env.DBG) for (const [k, p] of Object.entries(poses)) { const W = fk(Object.assign(clone(p), { ik: {} })); console.log(k, r1(L.V.len(L.V.sub(W.wrist_l.p, HAND))), W.shoulder_l.p.map(r1), JSON.stringify(p.ch.elbow_l)); }
