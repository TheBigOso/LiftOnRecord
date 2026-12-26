// Frog Reverse Hyperextension Tap on Floor:
// face down on a flat bench with the hips at its end, hands holding the sides, legs in a frog position (knees bent
// and out, heels together). Lower the legs until the toes tap the floor, then squeeze the glutes and lift the thighs to about
// level with the bench; repeat. The same setup as frog-reverse-hyperextension-on-a-bench (g3-benches.frogReverseHyper) with
// a deeper bottom so the feet reach the floor; that builder's "feet near the floor" check is replaced by a tap check here.
const L = require('./lib');
const { R, rig, r1 } = L;
const G = require('./families/g3-benches');
const H = require('./families/hips');
const B = require('./families/b7-30');
const ID = 'frog-reverse-hyperextension-tap-on-floor';

const meta = B.meta({
  id: ID, name: 'Frog Reverse Hyperextension Tap on Floor', aliases: ['Frog reverse hyper with floor tap', 'Bench frog kick with toe tap', 'Frog reverse hyper toe tap'],
  bodyPart: 'Hips (glutes)', secondary: ['Lower back', 'Hamstrings'], equipment: ['Flat bench', 'Body weight'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension from a flexed, abducted, turned-out hip)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'spinal_extensors*', 'glute_med*'], stabilizer: ['core', 'lats*', 'forearm_flexors*'] },
  notes: { 'glute_max*': 'Gluteus maximus extends the hips from the hanging tap position up to level; the turned-out frog position biases the glutes over the hamstrings (Contreras 2015 for hip-extension glute loading; clinical opinion for the frog bias).', 'spinal_extensors*': 'Back extensors hold the trunk still on the bench (clinical opinion).' },
  breathing: ['Breathe out as the legs lift, breathe in as they lower to the tap.', 'About 1.2 s up, short squeeze, about 1.6 s down'],
  rx: ['2-3', '12-20', '1.2 s up, 0.5 s squeeze, 1.6 s down to a light tap', '2-3 times a week', 'Pause at the top, then ankle weights'],
  phases: [
    ['setup', 'Toes on the floor', 0, 0.6, 'natural', 0.15, 'Lie face down on the bench, hips at the end, hold its sides; knees out, heels together, toes lightly on the floor.'],
    ['raise', 'Lift', 0.6, 1.8, 'exhale', 1, 'Squeeze the glutes and lift the thighs to about level with the bench, heels together.'],
    ['top', 'Squeeze', 1.8, 2.3, 'hold', 1, 'Hold briefly without arching the low back.'],
    ['lower', 'Lower to a tap', 2.3, 3.9, 'inhale', 0.5, 'Lower slowly until the toes tap the floor; do not rest.'],
    ['reset', 'Tap', 3.9, 4.4, 'natural', 0.2, 'Tap lightly and lift again.'],
  ],
  mistakes: [['Arching the low back to lift higher', 'Stop with the thighs about level with the bench.'], ['Resting or bouncing at the floor', 'Light tap only, then lift.'], ['Heels drifting apart', 'Keep the heels pressed together.'], ['Hips sliding off the bench', 'Hold the bench firmly; hip crease at the edge.']],
  kin: [['Hip extension', 'From the toe tap to about level with the bench (clinical opinion)', []], ['Frog position', 'Hips abducted and turned out, knees bent, heels together (clinical opinion)', []], ['Trunk on the bench', 'Hip extension variations load the glutes (Contreras 2015)', ['contreras2015']]],
  sources: ['contreras2015'],
  safety: { cautions: ['Low-back pain: keep the lift small and avoid arching.', 'Hip pain in the frog position: narrow the knees.'], modify: ['Smaller lift.'], regressions: ['Frog reverse hyperextension without the tap (smaller range).', 'Prone frog pumps on the floor.'], progressions: ['Ankle weights.', 'Longer squeeze.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } }, measure: 'hipFlexion',
});

// find the hang angle at which the lowest foot point just touches the floor (bisection on the builder's hang option)
const errLog = console.error, logs = [];
const build = (hang) => { const prev = process.exitCode; console.error = (...a) => logs.push(a.join(' ')); const log = console.log; console.log = () => {}; try { return G.frogReverseHyper(meta, { hang }); } finally { console.error = errLog; console.log = log; process.exitCode = prev; } };
const lowAt = (ex) => { const W = R.evalPose(rig, ex.poses.k0, ex.contacts); return L.shapeMinY(W).y; };
let a = 62, b = 110;
for (let i = 0; i < 14; i++) { const m = (a + b) / 2; logs.length = 0; if (lowAt(build(m)) > 0.25) a = m; else b = m; }
const HANG = r1(a);
logs.length = 0;
const ex = build(HANG);
const other = logs.filter((m) => !/feet near the floor/.test(m) && !/FAIL [^:]+: *$/.test(m)).map((m) => m.replace(/feet near the floor;? ?/, '')).filter((m) => !/: *$/.test(m));

const low = lowAt(ex);
const set = H.setKin(ex);
set('Hip extension', 'setup', `${B.deg(ex.poses.k0.ch.hip_r.flex)} of hip flexion with the toes on the floor (${r1(low)} cm)`);
B.setMeasure(ex, 'hipFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ HANG, low: r1(low), other, lim: B.limits(ex.poses), measure: ex.checks.measure })}`);
B.fail(ID, [other.length && other.join('; '), low < -0.3 && 'feet through the floor', low > 1.5 && 'toes do not reach the floor', B.limits(ex.poses).length && 'limits']);
