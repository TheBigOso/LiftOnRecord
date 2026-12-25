// Dumbbell Sumo Squat Off Benches.
// Standing with one foot on each of two flat benches (45 cm high) set side by side with a gap between them; wide stance
// (ankle centres 60 cm), toes out 30 degrees. One dumbbell hangs upright between the legs, its top plate squeezed between
// the palms. Squat down with the knees pushed out over the toes and the trunk fairly upright; because the feet are raised,
// the dumbbell sinks below the level of the benches, so the squat can go deeper than on the floor (knees about 115
// degrees). Pause, drive up. Both feet planted. The squat is the floor sumo squat pattern (author-dumbbell-sumo-squat.js,
// squat.js author) raised onto the benches. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/squat');
const K = require('./families/b4-squats2');
const B = require('./families/b3-legs');
const BK = require('./families/b3-back');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-sumo-squat-off-benches', name: 'Dumbbell Sumo Squat Off Benches', url: '',
  aliases: ['Dumbbell deficit sumo squat between benches', 'Bench-straddle sumo squat', 'Dumbbell plie squat on benches'],
  bodyPart: 'Hips (glutes, adductors)', secondary: ['Thighs (quadriceps)', 'Core'], equipment: ['Dumbbell', 'Flat bench (two)'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['glute_max*', 'adductors*', 'quads*'], synergist: ['hamstrings*', 'glute_med*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'upper_traps*'], lengthened: ['adductors*'] },
  notes: {
    'glute_max*': 'Extends the hips out of the deep bottom; deeper squats load the glutes more (clinical opinion).',
    'adductors*': 'Work hard in the wide stance and are stretched at the deep bottom; wide-stance squats raised adductor activity (McCaw 1999).',
    'quads*': 'Straighten the knees.', 'hamstrings*': 'Help extend the hips.', 'glute_med*': 'Push the knees out over the toes.', 'calves*': 'Steady the feet on the benches.',
    core: 'Holds the trunk upright.', 'spinal_extensors*': 'Keep the back flat in the deep bottom.', 'forearm_flexors*': 'Squeeze the dumbbell plate.', 'upper_traps*': 'Hold the shoulders down under the hanging dumbbell.',
  },
  breathing: ['Breathe in and brace on the way down, breathe out as you drive up.', 'About 2 s down, short pause, 1.2 s up'],
  rx: ['3', '8-12', '2-0.4-1.2 (down-pause-up, seconds)', '1-2 times a week', 'Add reps, then a heavier dumbbell'],
  phases: [['setup', 'Feet on the benches, dumbbell hanging', 0, 0.8, 'natural', 0.25, 'Stand with one foot on each bench, wide stance, toes out. Hold one dumbbell upright between the legs by its top plate, arms long.'],
    ['lower', 'Sink between the benches', 0.8, 2.8, 'inhale', 0.85, 'Breathe in and squat down, knees pushed out over the toes, chest up; the dumbbell sinks below the benches.'],
    ['bottom', 'Deep bottom', 2.8, 3.2, 'hold', 1, 'Brief pause below parallel without the back rounding.'],
    ['rise', 'Drive up', 3.2, 4.4, 'exhale', 0.95, 'Breathe out and drive through the whole foot to stand.'],
    ['reset', 'Stand, reset', 4.4, 6.0, 'natural', 0.25, 'Stand tall on the benches and repeat.']],
  mistakes: [['Knees caving in', 'Push the knees out in line with the toes.'],
    ['Rounding the back to reach deeper', 'Go only as deep as the back stays flat.'],
    ['Feet near the bench edges', 'Place the whole foot on each bench; benches stable and level.']],
  kin: [['Stance width', 'About 1.4-2x shoulder width (McCaw 1999; Larsen 2021)', ['mccaw1999', 'larsen2021']],
    ['Toe-out', 'About 30-45 degrees, matched to the knees (Lorenzetti 2018)', ['lorenzetti2018']],
    ['Knee flexion', 'Deeper than a floor sumo squat, about 110-125 degrees; Larsen 2021 reported about 119-120 degrees in wide-stance loaded squats', ['larsen2021']],
    ['Bench height', 'Two benches of the same height, about 40-45 cm (clinical opinion)'],
    ['Tempo', 'About 2 s down, about 1 s up (clinical opinion)']],
  sources: ['mccaw1999', 'larsen2021', 'lorenzetti2018'],
  safety: { cautions: ['Check both benches are stable, level and will not slide apart; step up and down carefully.', 'Do not let the dumbbell touch the floor between the benches with a rounded back.'],
    modify: ['Lower boxes or a floor sumo squat if balance or hip mobility is limited.'], regressions: ['Dumbbell sumo squat on the floor.', 'Goblet squat.'],
    progressions: ['Heavier dumbbell.', 'Slower lowering (3 s) with a 2 s pause at the bottom.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.8, label: 'Sink between the benches' }],
});
meta.checks.measure = { name: 'kneeFlexion', min: 95, max: 130 };

const STANCE = 30, TOE = 30, BENCH_H = 45;
const armsFn = (p) => { const q = K.sumoArms(p); delete q.__err; return q; };
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 4, kneeBottom: Number(process.env.KB ?? 116), pitchBottom: -34, backBottom: -18, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
// raise everything onto the benches
for (const p of Object.values(ex.poses)) { p.root.pos[1] = r1(p.root.pos[1] + BENCH_H); for (const k in p.ik || {}) p.ik[k].target[1] = r1(p.ik[k].target[1] + BENCH_H); }
const ft = ex.poses.stand.ik.leg_r.target;
const benches = ['r', 'l'].map((s) => ({ id: `bench_${s}`, kind: 'box', center: [r1(ft[0] + 5), 0, s === 'r' ? r1(ft[2] + 2) : r1(-ft[2] - 2)], size: [110, BENCH_H, 28] }));
ex.props = [...benches, B.heldProp('r', 'end', K.SUMO_OFFSET)];

const HOLDS = [{ side: 'r', grip: 'end', offset: K.SUMO_OFFSET }];
let boxClr = 1e9;
const boxes = benches.map((b) => ({ id: b.id, c: [b.center[0], b.size[1] / 2, b.center[2]], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: b.size.map((v) => v / 2) }));
const rep = K.scan(ex, { holds: HOLDS, planted: ['leg_r', 'leg_l'], skip: (s, id) => /^(hand|thumb|forearm)_l$/.test(id),
  probe: (W) => { for (const p of K.holdPoints(W, HOLDS[0]).pts) for (const b of boxes) boxClr = Math.min(boxClr, BK.boxDist(p, b)); } });
rep.benchClear = +boxClr.toFixed(2);
if (boxClr < 0) { console.error('FAIL: dumbbell into a bench', boxClr); process.exitCode = 1; }
const Wt = L.fk(ex.poses.stand, contacts), Wb = L.fk(ex.poses.bottom, contacts);
const set = (prefix, field, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (k) k[field] = v; };
const dbLow = (W) => Math.min(...K.holdPoints(W, HOLDS[0]).pts.map((p) => p[1]));
set('Stance width', 'setup', `${2 * STANCE} cm ankle centres, one foot on each bench`); set('Stance width', 'peak', 'unchanged');
set('Toe-out', 'setup', `${TOE}°`); set('Toe-out', 'peak', 'unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Bench height', 'setup', `${BENCH_H} cm, gap ${r1(2 * (ft[2] + 2) - 28)} cm between the benches`); set('Bench height', 'peak', `dumbbell bottom ${r1(BENCH_H - dbLow(Wb))} cm below the bench tops`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
delete r.Wb; delete r.Wt;
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  clear ${JSON.stringify(rep.clear)} bench ${rep.benchClear} dbFloor ${rep.dbFloor} jump ${JSON.stringify(rep.jump)} slide ${rep.slide} floor ${rep.floor}`);
K.gate(meta.exercise.id, rep);
