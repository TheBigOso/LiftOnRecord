// Squat and Tip Toes: feet
// about hip width, toes out 10 degrees, arms reaching forward at shoulder height. Squat to thighs about parallel, stand
// up, and keep going up onto the balls of the feet (heels about 30 degrees up), pause, lower the heels. The balls of the
// feet never move (each foot pivots about a fixed point under the ball, as author-standing-calf-raise.js). Bilateral.
// Built on build/families/b7-33.js tipFeet.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/b7-33');

const m = H.meta({
  id: 'squat-and-tip-toes', name: 'Squat and Tip Toes', url: '',
  aliases: ['Squat to calf raise', 'Squat with heel raise', 'Squat to tiptoe'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Calves', 'Hips (glutes)', 'Core'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*', 'calves*'], synergist: ['adductors*', 'hamstrings*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*', 'ant_deltoid*'] },
  notes: { quads: 'Main knee extensors in the squat (Straub 2024).', glute_max: 'Extends the hips out of the squat.', calves: 'Lift the heels at the top: the double-leg heel raise works the plantar flexors through their range (Fujisawa 2015).',
    ant_deltoid: 'Hold the arms out in front as a counterbalance.' },
  breathing: ['Inhale on the way down, exhale as you stand and rise onto the toes.', 'About 1.8 s down, 1.2 s up, 0.8 s onto the toes, 0.4 s hold, 0.8 s down'],
  rx: ['2-3', '10-15', 'Controlled squat, smooth rise onto the toes', '2-3 times a week', 'Hold dumbbells, or pause on the toes'],
  phases: [['setup', 'Stand, arms forward', 0, 0.6, 'natural', 0.12, 'Feet about hip width, toes slightly out, arms forward at shoulder height.'],
    ['lower', 'Squat down', 0.6, 2.4, 'inhale', 0.6, 'Sit the hips back and down until the thighs are about parallel.'],
    ['rise', 'Stand up', 2.4, 3.6, 'exhale', 0.7, 'Drive through the whole foot and stand tall.'],
    ['toes', 'Up onto the toes', 3.6, 4.8, 'exhale', 0.7, 'Keep rising onto the balls of the feet; pause at the top.'],
    ['lowerHeels', 'Lower the heels', 4.8, 5.6, 'inhale', 0.3, 'Lower the heels to the floor under control.'],
    ['reset', 'Reset', 5.6, 6.2, 'natural', 0.12, 'Stand tall and reset.']],
  mistakes: [['Rolling onto the outer edges of the feet', 'Rise straight up over the big and second toes.'], ['Heels lifting in the squat', 'Keep the heels down until you are standing.'],
    ['Dropping the heels fast', 'Lower them under control.'], ['Knees caving inward', 'Keep the knees over the toes.']],
  kin: [['Knee flexion', 'Thighs about parallel (Straub 2024)', ['straub2024']], ['Heel raise', 'Up onto the balls of the feet, full range (Fujisawa 2015)', ['fujisawa2015']],
    ['Trunk inclination', 'Forward lean similar to the shin angle in the squat (Straub 2024)', ['straub2024']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['straub2024', 'fujisawa2015'],
  safety: { modify: ['Balance concerns: rest the fingertips on a wall for the heel raise.', 'Knee pain: squat to a shallower depth.'], regressions: ['Bodyweight squat and standing calf raise separately.'], progressions: ['Hold dumbbells.', 'Pause on the toes.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 110], label: 'Thighs about parallel' }],
  planted: [], still: [], measure: 'kneeFlexion',
});
const T = H.tipFeet({ toe: 10, half: 13 });
const sq = (f) => T.rootY({ root: [r1(-17 * f), 80, 0], pitch: r1(-34 * f), spine: { l5: r1(-3 * f), t12: r1(-2 * f), t6: r1(f) }, heel: 0 }, 4 + 98 * f);
const toes = (h) => { const s = T.rootY({ root: [r1(2.5 * h / 30), 90, 0], pitch: r1(-1.5 * h / 30), spine: { l5: 0, t12: 0, t6: 0 }, heel: h }, 4); return s; };
const P = (s) => T.pose(Object.assign(clone(s), { arms: H.armsForward }));
const poses = { stand: P(sq(0)), d33: P(sq(0.33)), d66: P(sq(0.66)), bottom: P(sq(1)), settle: P(sq(0.985)), r50: P(sq(0.5)) };
for (const h of [8, 16, 24, 30]) poses[`h${h}`] = P(toes(h));
poses.top = P(toes(31));
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.2, pose: 'd33' }, { t: 1.8, pose: 'd66' }, { t: 2.4, pose: 'bottom' }, { t: 2.55, pose: 'settle' }, { t: 2.7, pose: 'bottom' },
  { t: 3.15, pose: 'r50' }, { t: 3.6, pose: 'stand' }, { t: 3.85, pose: 'h8' }, { t: 4.05, pose: 'h16' }, { t: 4.25, pose: 'h24' }, { t: 4.4, pose: 'h30' }, { t: 4.8, pose: 'top' },
  { t: 5.0, pose: 'h24' }, { t: 5.2, pose: 'h16' }, { t: 5.4, pose: 'h8' }, { t: 5.6, pose: 'stand' }, { t: 6.2, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: T.contacts, poses, keyframes, props: [] });
const Ws = L.fk(poses.stand, T.contacts), Wb = L.fk(poses.bottom, T.contacts), Wt = L.fk(poses.top, T.contacts);
let drift = 0; const probe = (W) => { drift = Math.max(drift, T.ballDrift(W)); };
const HP = require('./families/hips');
H.kin(ex, {
  'Knee flexion': [H.deg(HP.kneeOf(Ws, 'r')), `${H.deg(HP.kneeOf(Wb, 'r'))} at the bottom`],
  'Heel raise': ['Feet flat', `Feet 31° heel-up, ankle plantar flexion ${H.deg(-HP.dorsiOf(Wt, 'r'))}`],
  'Trunk inclination': [H.deg(H.measureOf('trunkFlexion', Ws)), `${H.deg(H.measureOf('trunkFlexion', Wb))} at the bottom`],
  Tempo: ['Stand 0.6 s', '1.8 s down, 0.3 s pause, 0.9 s up, 0.8 s onto the toes, 0.4 s hold, 0.8 s down'],
});
H.finish(ex, m, { pad: 5, probe, fails: [] });
console.log('  ball drift', r1(drift)); if (drift > 1.0) { console.error('FAIL ball drift'); process.exitCode = 1; }
