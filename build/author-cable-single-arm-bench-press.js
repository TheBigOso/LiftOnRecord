// Cable Single Arm Bench Press:
// lying on a flat bench set beside a low pulley, feet planted wide (leg
// contacts). The right hand holds a D-handle on the cable from the pulley near the floor out to the right at chest level,
// palm toward the feet; the free left hand rests on the stomach. From the arm straight over the shoulder the handle lowers
// beside the chest (upper arm about 45-60 degrees from the trunk), then presses back up. The body motion is the authored
// dumbbell lying one-arm press (author-dumbbell-lying-one-arm-press.js); the dumbbell becomes the D-handle, whose cable pulls
// down and out, so the trunk must resist rolling toward the cable. authoredSide 'right'. Family build/families/b8-32.js.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const F = require('./families/b8-32');
const ID = 'cable-single-arm-bench-press', BASE = 'dumbbell-lying-one-arm-press';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: ID, name: 'Cable Single Arm Bench Press', aliases: ['One-arm cable bench press', 'Single-arm lying cable press', 'Unilateral cable bench press'],
  ref: F.gv(18697, 'cable-single-arm-bench-press', 'Cable Single Arm Bench Press'),
  bodyPart: 'Chest', secondary: ['Upper arms (triceps)', 'Shoulders (front deltoid)'], equipment: ['Flat bench', 'Cable machine (one low pulley)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (one-arm horizontal press, lying)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['triceps_r', 'ant_deltoid_r'], stabilizer: ['serratus_r', 'core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'glute_max_r', 'glute_max_l'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Prime mover: presses the arm up and in (Welsch 2005 for presses and flys).', triceps_r: 'Straightens the elbow.', ant_deltoid_r: 'Helps press the arm up.', serratus_r: 'Reaches the shoulder blade forward at the top.', core: 'Keeps the trunk flat on the bench.', obliques_r: 'Stop the trunk rolling toward the cable.', obliques_l: 'Stop the trunk rolling toward the cable (unilateral pressing raises trunk demand: Saeterbakken 2012).', forearm_flexors_r: 'Grip the handle.', glute_max_r: 'Hold the hips on the bench.', glute_max_l: 'Hold the hips on the bench.' },
  breathing: ['Breathe in as the handle lowers, breathe out as you press.', 'About 2 s down, short pause, 1.2 s up'],
  rx: ['2-4', '8-12 each side', '2-0.3-1.2-0.7 (down-pause-up-top, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arm straight', 'natural', 0.35, 'Lie on the flat bench beside the low pulley, feet planted wide; the handle in the right hand over the shoulder, palm toward the feet; left hand on the stomach.'],
    ['lower', 'Lower', 'inhale', 0.55, 'Breathe in and lower the handle beside the chest, elbow about 45-60 degrees from the trunk.'],
    ['bottom', 'Bottom', 'hold', 0.6, 'Brief pause; both shoulder blades stay on the bench.'],
    ['press', 'Press', 'exhale', 0.95, 'Breathe out and press back up over the shoulder.'],
    ['reset', 'Top', 'natural', 0.5, 'Hold the top for a moment without rolling toward the cable.'],
  ],
  mistakes: [['Rolling toward the cable', 'Keep both shoulder blades and the hips on the bench.'], ['Elbow flared out wide', 'Lower with the elbow about 45-60 degrees from the trunk.'], ['Bouncing at the bottom', 'Pause, then press.'], ['Feet sliding', 'Plant the feet wide and drive them into the floor.']],
  kin: [['Bench angle', 'Flat bench (clinical opinion)'], ['Elbow flexion', 'Arm straight but not locked at the top; about 90-110 degrees at the bottom (clinical opinion)'], ['Elbow flare (upper arm from the trunk)', 'About 45-60 degrees from the body at the bottom (clinical opinion)'], ['Hand path', 'Up from beside the chest to over the shoulder (clinical opinion)'], ['Cable', 'Low pulley beside the bench at chest level on the working side (clinical opinion)'], ['Free arm', 'Free hand resting on the stomach (clinical opinion)'], ['Knee flexion (feet planted)', 'Feet flat, knees about 80-90 degrees (clinical opinion)'], ['Tempo', 'About 2 s down, a short pause, 1-1.5 s up (clinical opinion); unilateral presses raise trunk muscle demand (Saeterbakken 2012)', ['saeterbakken2012']]],
  sources: ['saeterbakken2012', 'welsch2005'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Front-of-shoulder pain: lower only until the upper arm is level with the bench.'], modify: ['Shorter range.'], regressions: ['Both arms (cable or dumbbell bench press).', 'Lighter stack.'], progressions: ['Heavier stack.', 'Pause 2 s at the bottom.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 3.1, to: 4.3, label: 'Press up over the shoulder' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [90, 110], label: 'Elbow about 90-110 at the bottom' }],
}, BASE);
const base0 = require(`../src/exercises/${BASE}.json`), first = base0.poses[base0.keyframes[0].pose], free = {}; for (const j of F.ARMJ) free[`${j}_l`] = first.ch[`${j}_l`];
const { ex } = F.oneArm(ID, BASE, meta, {
  free,
  props: (props, base) => {
    const W = L.fk(base.poses[base.keyframes[0].pose], base.contacts), S = W.shoulder_r.p;
    const anchor = [r1(S[0] + ENV('AX', -4)), 12, ENV('AZ', 62)];
    return [...props.filter((p) => p.kind !== 'dumbbell'), EQ.cableTower(anchor, { offset: [0, 12] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor, attach: { joint: 'wrist_r' } }];
  },
});
const rep = F.check(ID, ex);
const set = H.setKin(ex);
const A = ex.props.find((p) => p.attach).anchor;
set('Hand path', 'setup', 'Handle over the right shoulder'); set('Hand path', 'peak', 'Handle beside the chest');
set('Cable', 'setup', `Pulley ${A[1]} cm high, ${A[2]} cm out to the right at shoulder level`); set('Cable', 'peak', `Cable clear of the body by at least ${rep.line.d} cm`);
F.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
