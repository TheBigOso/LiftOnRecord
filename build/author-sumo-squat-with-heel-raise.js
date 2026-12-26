// Sumo Squat with Heel Raise:
// a wide stance (ankle centres about 54 cm apart) with the toes turned out 35 degrees, hands clasped in front of the
// chest. Sink into the sumo squat with the trunk upright, then, staying low, raise both heels about 24 degrees onto the
// balls of the feet, pause, lower the heels and stand up. The balls of the feet never move (each foot pivots about a
// fixed point under the ball, as author-standing-calf-raise.js). Bilateral. Built on build/families/b7-33.js tipFeet.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/b7-33');
const HP = require('./families/hips');

const m = H.meta({
  id: 'sumo-squat-with-heel-raise', name: 'Sumo Squat with Heel Raise', url: '',
  aliases: ['Plié squat with calf raise', 'Sumo squat calf raise', 'Wide squat heel lift'],
  bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Calves', 'Hips (glutes)', 'Core'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'adductors*', 'calves*'], synergist: ['glute_max*', 'hamstrings*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*'] },
  notes: { quads: 'Hold the knees bent through the heel raise and drive the stand.', adductors: 'A wide, toes-out stance raises adductor activity in the squat (Paoli 2009, McCaw 1999).',
    calves: 'Lift the heels with the knees deeply bent, where the soleus does much of the work (Hébert-Losier 2012).', glute_max: 'Extends the hips out of the squat.' },
  breathing: ['Inhale as you sink, keep breathing through the heel raise, exhale as you stand.', 'About 1.8 s down, 0.8 s heels up, 0.4 s hold, 0.8 s heels down, 1.2 s up'],
  rx: ['2-3', '10-15', 'Controlled; pause with the heels up', '2-3 times a week', 'Hold a dumbbell between the legs, or add heel raises at the bottom'],
  phases: [['setup', 'Wide stance, hands at the chest', 0, 0.6, 'natural', 0.12, 'Feet wide, toes turned out, hands clasped at the chest.'],
    ['lower', 'Sink into the squat', 0.6, 2.4, 'inhale', 0.6, 'Sink straight down, knees out over the toes, trunk upright.'],
    ['heels', 'Raise the heels', 2.4, 3.6, 'natural', 0.85, 'Stay low and rise onto the balls of the feet; pause.'],
    ['heelsDown', 'Lower the heels', 3.6, 4.4, 'natural', 0.6, 'Lower the heels to the floor, still in the squat.'],
    ['rise', 'Stand up', 4.4, 5.6, 'exhale', 0.7, 'Press through the whole foot and stand tall.'],
    ['reset', 'Reset', 5.6, 6.2, 'natural', 0.12, 'Stand tall and reset.']],
  mistakes: [['Knees caving inward', 'Push the knees out over the toes, especially with the heels up.'], ['Rising out of the squat as the heels lift', 'Keep the hips low; only the heels move.'],
    ['Leaning forward', 'Keep the trunk upright between the legs.'], ['Rolling onto the little toes', 'Rise over the big and second toes.']],
  kin: [['Stance width', 'About 1.5-2 times shoulder width, toes out 30-45 degrees (Paoli 2009, McCaw 1999)', ['paoli2009', 'mccaw1999']], ['Knee flexion', 'About 90 degrees in the squat (common coaching)', []],
    ['Heel raise', 'Balls of the feet with the knees bent (Hébert-Losier 2012)', ['heberlosier2012']], ['Trunk inclination', 'Upright (common coaching)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['paoli2009', 'mccaw1999', 'heberlosier2012'],
  safety: { modify: ['Balance concerns: rest the fingertips on a wall or chair.', 'Hip or knee pain: narrow the stance and squat higher.'], regressions: ['Sumo squat without the heel raise.'], progressions: ['Hold a dumbbell between the legs.', 'Several heel raises at the bottom.'] },
  camera: 'front', cameraOver: { front: { yaw: 70, pitch: 10, label: 'Front' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Knees about 90' }],
  planted: [], still: [], measure: 'kneeFlexion',
});
const T = H.tipFeet({ toe: 35, half: 27, pole: 50 });
const KB = 92;
const sq = (f, heel = 0, knee = null) => T.rootY({ root: [r1(-4 * f), 80, 0], pitch: r1(-8 * f), spine: { l5: r1(-2 * f), t12: 0, t6: 0 }, heel }, knee ?? (4 + (KB - 4) * f));
const P = (s) => T.pose(Object.assign(clone(s), { arms: (p) => H.claspArms(p) }));
const poses = { stand: P(sq(0)), d33: P(sq(0.33)), d66: P(sq(0.66)), bottom: P(sq(1)), r50: P(sq(0.5)) };
for (const h of [8, 16, 24]) poses[`h${h}`] = P(sq(1, h, KB));
poses.top = P(sq(1, 25, KB));
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.2, pose: 'd33' }, { t: 1.8, pose: 'd66' }, { t: 2.4, pose: 'bottom' },
  { t: 2.7, pose: 'h8' }, { t: 2.95, pose: 'h16' }, { t: 3.2, pose: 'h24' }, { t: 3.6, pose: 'top' }, { t: 3.85, pose: 'h16' }, { t: 4.1, pose: 'h8' }, { t: 4.4, pose: 'bottom' },
  { t: 5.0, pose: 'r50' }, { t: 5.6, pose: 'stand' }, { t: 6.2, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: T.contacts, poses, keyframes, props: [] });
const Ws = L.fk(poses.stand, T.contacts), Wb = L.fk(poses.bottom, T.contacts), Wt = L.fk(poses.top, T.contacts);
let drift = 0; const probe = (W) => { drift = Math.max(drift, T.ballDrift(W)); };
H.kin(ex, {
  'Stance width': ['54 cm between ankle centres, toes out 35°', 'Unchanged'],
  'Knee flexion': [H.deg(HP.kneeOf(Ws, 'r')), `${H.deg(HP.kneeOf(Wb, 'r'))} in the squat, held through the heel raise`],
  'Heel raise': ['Feet flat', `Feet 25° heel-up at the bottom of the squat, ankle plantar flexion ${H.deg(-HP.dorsiOf(Wt, 'r'))}`],
  'Trunk inclination': [H.deg(H.measureOf('trunkFlexion', Ws)), `${H.deg(H.measureOf('trunkFlexion', Wb))} forward`],
  Tempo: ['Stand 0.6 s', '1.8 s down, 0.8 s heels up, 0.4 s hold, 0.8 s heels down, 1.2 s up, 0.6 s reset'],
});
H.finish(ex, m, { pad: 5, probe });
console.log('  ball drift', r1(drift)); if (drift > 1.0) { console.error('FAIL ball drift'); process.exitCode = 1; }
