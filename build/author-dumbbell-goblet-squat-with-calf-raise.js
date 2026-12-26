// Dumbbell Goblet Squat with Calf Raise:
// stand a little wider than hip width, toes slightly out, one dumbbell held upright at the chest by the top
// plate (goblet). Squat down between the heels until the thighs are about parallel, stand up, then rise onto the balls of
// the feet, hold briefly and lower the heels. Both feet planted (heels lift in the raise). Bilateral. Squat and calf-raise
// keys from b7-32 squatKey (as author-bodyweight-calf-raise-and-front-squat.js), goblet arms from b3-legs gobletArms
// (as author-dumbbell-goblet-squat.js).
const L = require('./lib');
const { r1 } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const M = require('./families/b7-32');
const B = require('./families/b3-legs');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'dumbbell-goblet-squat-with-calf-raise', name: 'Dumbbell Goblet Squat with Calf Raise', url: '',
  aliases: ['Goblet squat to calf raise', 'Goblet squat and heel raise', 'Dumbbell squat with calf raise'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Calves', 'Hips (glutes)', 'Upper back (holding the dumbbell)'], equipment: ['Dumbbell (one)'], difficulty: 'Beginner',
  mechanics: 'Compound (squat) plus isolation (ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'calves*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*'], stabilizer: ['core', 'spinal_extensors*', 'ant_deltoid*', 'biceps*', 'upper_traps*'] },
  notes: { quads: 'Knee extensors lower and raise the body in the squat (Straub 2024).', calves: 'Plantar flexors lift the heels; straight-knee raises bias the gastrocnemius (Hébert-Losier 2012).', glute_max: 'Hip extensor driving out of the squat.', adductors: 'Adductor magnus assists hip extension.', hamstrings: 'Co-contract to steady the knees.', core: 'Braces the trunk under the front load.', spinal_extensors: 'Hold the chest up against the goblet load.', ant_deltoid: 'Hold the dumbbell at the chest.', biceps: 'Hold the elbows bent under the dumbbell.', upper_traps: 'Steady the shoulders.' },
  breathing: ['Breathe in as you squat, out as you stand; out again as you rise onto the toes.', 'About 2 s down, 1.2 s up, 1 s raise, 1 s lower'],
  rx: ['3', '10-12', 'Squat 2-0-1, raise 1-1-1', '2 times a week', 'Heavier dumbbell, or a pause on the toes.'],
  phases: [['setup', 'Stand, dumbbell at the chest', 0, 0.8, 'natural', 0.15, 'Feet a little wider than hip width, toes slightly out, a dumbbell held upright at the chest by the top plate.'],
    ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.7, 'Sit down between the heels until the thighs are about parallel, chest up, elbows inside the knees.'],
    ['bottom', 'Bottom', 2.8, 3.1, 'hold', 0.75, 'Brief pause, heels down.'],
    ['rise', 'Stand up', 3.1, 4.3, 'exhale', 0.85, 'Drive through the whole foot back to standing.'],
    ['raise', 'Calf raise', 4.3, 5.3, 'exhale', 0.9, 'Rise onto the balls of the feet as high as you can, knees straight.'],
    ['hold', 'Hold on the toes', 5.3, 5.6, 'hold', 0.9, 'Pause at the top.'],
    ['heels', 'Heels down', 5.6, 6.5, 'inhale', 0.35, 'Lower the heels slowly.'],
    ['reset', 'Reset', 6.5, 7.0, 'natural', 0.15, 'Stand tall and repeat.']],
  mistakes: [['Heels lifting in the squat', 'Keep the whole foot down until you stand; the heels lift only in the raise.'], ['Chest dropping and the dumbbell pulling forward', 'Keep the dumbbell against the chest and the elbows down.'], ['Rolling to the outside of the feet in the raise', 'Push through the big toes.'], ['Dropping the heels', 'Lower over about 1 s.']],
  kin: [['Knee flexion', 'Thighs about parallel, about 100-115 degrees for a goblet squat (Straub 2024)', ['straub2024']], ['Trunk inclination', 'Fairly upright; the front load keeps the chest up (clinical opinion)', []], ['Calf raise', 'Heels as high as possible with straight knees (Hébert-Losier 2012)', ['heberlosier2012']], ['Tempo', 'Controlled squat, 1 s raise and lower (clinical opinion)', []]],
  sources: ['straub2024', 'heberlosier2012'],
  safety: { cautions: ['Knee pain: squat only as deep as is pain free.'], modify: ['Balance concerns: do the calf raise next to a support.'], regressions: ['Bodyweight squat to calf raise.', 'Squat to a box.'], progressions: ['Heavier dumbbell.', 'Pause 2 s on the toes.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [95, 120], label: 'Thighs about parallel' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'kneeFlexion',
});
const HALF = 17, F = makeSingle({ toe: 15, half: HALF });
const OFF = B.GOBLET_OFFSET;
const armsAt = (f) => (p) => { const q = B.gobletArms(p, { at: [25, 6 - 2 * f, 5.4], elbow: [14, -16, 17 + 2 * f], tilt: 0.45 }); delete q.__armCost; return q; };
const KB = +(process.env.KB || 106);
const key = (knee, heel, pitch, comX, spine, f) => M.squatKey(F, { knee, heel, pitch, comX, spine, arms: armsAt(f), half: HALF });
const sp = (f) => ({ l5: r1(-4 * f), t12: r1(-3 * f), t6: r1(0 * f) });
const poses = {
  stand: key(4, 0, 0, 4, sp(0), 0), s33: key(38, 0, -10, 5, sp(0.33), 0.33), s66: key(76, 0, -22, 3.5, sp(0.66), 0.66), bottom: key(KB, 0, -32, 2, sp(1), 1), settle: key(KB - 1.5, 0, -32, 2, sp(1), 1),
  h12: key(4, 12, 0, 8, sp(0), 0), h24: key(4, 24, 0, 10, sp(0), 0), h36: key(4, 36, 0, 12, sp(0), 0),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.45, pose: 's33' }, { t: 2.1, pose: 's66' }, { t: 2.8, pose: 'bottom' }, { t: 2.95, pose: 'settle' }, { t: 3.1, pose: 'bottom' },
  { t: 3.6, pose: 's66' }, { t: 4.0, pose: 's33' }, { t: 4.3, pose: 'stand' }, { t: 4.6, pose: 'h12' }, { t: 4.95, pose: 'h24' }, { t: 5.3, pose: 'h36' }, { t: 5.6, pose: 'h36' },
  { t: 5.9, pose: 'h24' }, { t: 6.2, pose: 'h12' }, { t: 6.5, pose: 'stand' }, { t: 7.0, pose: 'stand' }];
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r', 'goblet', OFF)] });
const db = B.dbLoop(ex, [{ side: 'r', grip: 'goblet', offset: OFF }], ['chest', 'pecs', 'abdomen', 'ribcage', 'thigh', 'quad', 'head', 'jaw']);
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wh = F.fk(poses.h36);
X.H.kin(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(Ws, 'r'))}°`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°, ankle dorsiflexion ≈${Math.round(dorsiOf(Wb, 'r'))}°`],
  'Trunk inclination': [`≈${Math.round(F.trunkLean(Ws))}°`, `≈${Math.round(F.trunkLean(Wb))}° at the bottom`],
  'Calf raise': ['Heels down', `Feet rolled 36° onto the balls, ankles ${r1(Wh.ankle_r.p[1] - Ws.ankle_r.p[1])} cm higher`],
  Tempo: ['Stand 0.8 s', '2 s down, 0.3 s pause, 1.2 s up, 1 s raise, 0.3 s hold, 0.9 s down'],
});
X.H.finish(ex, m, { pad: 6, extra: { db, dorsiB: r1(dorsiOf(Wb, 'r')) }, fails: db.dbFloor < 0 || db.dbClear < -0.5 ? ['dumbbell clearance'] : [] });
