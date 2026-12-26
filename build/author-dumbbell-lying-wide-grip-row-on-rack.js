// Dumbbell Lying Wide Grip Row on Rack:
// lying face down on a high flat bench (88 cm pad) set inside a power rack, chest and thighs on the pad, chin
// past the end, legs straight along the pad (b6-02 proneOnPad, as in the barbell lying row on rack). A dumbbell in each
// hand with a pronated grip (palms toward the feet, handles across the body) hangs under the shoulders; the elbows pull up
// and out wide (about 60-70 degrees from the trunk) until the upper arms are about level with the back, shoulder blades
// squeezing; pause; lower slowly. Only the arms and the shoulder blades move. Arms solved with b3-back rowArm (as in the
// dumbbell lying rear delt row); bench, rack and dumbbells checked with b3-back sweep. Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const B = require('./families/b3-back');
const W6 = require('./families/b6-02');
const DBH = require('./families/dumbbell');
const EQ = require('./families/equip');
const G = require('./families/b6-03');
const X = require('./families/b8-47');
const meta = X.derive({
  base: 'barbell-lying-row-on-rack', id: 'dumbbell-lying-wide-grip-row-on-rack', name: 'Dumbbell Lying Wide Grip Row on Rack', url: '',
  aliases: ['Dumbbell wide-grip bench row on a rack', 'Prone wide dumbbell row on a high bench', 'Dumbbell seal row, wide grip', 'Chest-supported wide-grip dumbbell row (high bench)'],
  equipment: ['Dumbbell (pair)', 'Flat bench', 'Power rack'],
  muscles: { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'post_deltoid_r', 'post_deltoid_l'], synergist: ['lats_r', 'lats_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'infraspinatus_r', 'infraspinatus_l'] },
  notes: { post_deltoid_r: 'Back of the shoulder: pulls the elbows up and out wide.', post_deltoid_l: 'Back of the shoulder: pulls the elbows up and out wide.', rhomboids_midtrap_r: 'Squeeze the shoulder blades together at the top (wide rows load the mid-back most; clinical opinion).', rhomboids_midtrap_l: 'Squeeze the shoulder blades together at the top (wide rows load the mid-back most; clinical opinion).', lats_r: 'Help pull the elbows back; less than in a close row.', lats_l: 'Help pull the elbows back; less than in a close row.' },
  phases: [['setup', 'Dumbbells hanging', 0.8, 'natural', 'Lie face down on the high bench inside the rack, chest and thighs on the pad, chin past the end. Dumbbells hang under the shoulders, palms toward your feet.', 0.15],
    ['pull', 'Row wide', 1.2, 'exhale', 'Breathe out and pull the elbows up and out wide until the upper arms are level with your back.', 0.9],
    ['squeeze', 'Squeeze', 0.4, 'hold', 'Squeeze the shoulder blades together; keep the chest on the pad.', 1],
    ['lower', 'Lower', 2.0, 'inhale', 'Breathe in and lower the dumbbells slowly to straight arms.', 0.35],
    ['reset', 'Reset', 0.8, 'natural', 'Let the shoulder blades spread at the bottom; repeat.', 0.15]],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest down; only the arms and shoulder blades move.'], ['Elbows drifting in toward the ribs', 'Keep the elbows out wide, about 60-70 degrees from the body.'], ['Shrugging up toward the ears', 'Pull the shoulder blades back and down.'], ['Dropping the dumbbells', 'Lower over about 2 s.']],
  kin: { 'Elbow flare': { norm: 'Upper arm about 60-75 degrees from the trunk at the top (wide row; clinical opinion).', sources: [] } },
  safety: { cautions: ['Set the bench securely on the rack (or use a dedicated high bench) before lying on it.', 'Stop if sharp pain in the shoulder or back occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Lighter dumbbells.', 'Chest-supported incline dumbbell row.'], progressions: ['Heavier dumbbells.', 'Pause 1-2 s at the top.'] },
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Elbows up and out wide' }],
  camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: 12, pitch: 18, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } },
  replace: [[/[Tt]he bar /g, 'The dumbbells '], [/ the bar/g, ' the dumbbells']],
});
const PAD = 88, SIZE = [32, 12, 12], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const body0 = W6.proneOnPad({ padY: PAD, shX: 10 });
const body = B.wrapPose(clone(body0.pose));
const ROW = { top: { du: +(process.env.TDU ?? -9), dz: +(process.env.TDZ ?? 23), wz: 0, flex: +(process.env.TFL ?? 100), tilt: 0 }, sc: [{ protract: 8, elevate: 0 }, { protract: -16, elevate: 0 }], hang: [0, 6],
  palm: [-1, 0, 0], thumb: () => [0, 0, -1], bend: 4 };
const state = {};
const at = (f) => { const q = B.rowArm(body, f, ROW, state); B.mirrorArm(q); return B.wrapPose(q); };
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], N = FS.length - 1, poses = {};
FS.forEach((f, i) => { poses[`r${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const keyframes = [{ t: 0, pose: 'r0' }];
FS.forEach((f, i) => keyframes.push({ t: +(ph.pull.start + (ph.pull.end - ph.pull.start) * inv(f)).toFixed(3), pose: `r${i}` }));
keyframes.push({ t: ph.lower.start, pose: `r${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph.lower.start + (ph.lower.end - ph.lower.start) * inv(1 - FS[i])).toFixed(3), pose: `r${i}` });
keyframes.push({ t: D, pose: 'r0' });
const W0 = L.fk(poses.r0), W1 = L.fk(poses[`r${N}`]);
// bench under the body (pad top at PAD); rack around it with the safety pins low
const bench = DBH.bench({ x: r1(W0.shoulder_r.p[0] - 98), seat: 40, height: PAD, width: 26, angle: 0, back: 80, side: 1 });   // seat (and its base) under the legs, flat pad toward the head: nothing under the shoulders
const boxes = B.benchBoxes(bench);
const rk = EQ.rack({ x: r1(W0.shoulder_r.p[0] - 30), depth: 120, height: 210, width: 120, hookY: PAD + 30, safetyY: 20 });
const props = [bench.prop, rk.prop, B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props, contacts: [],
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

const held = ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ }));
const rep = B.sweep(ex, { held, fixed: ['pelvis', 'knee_r', 'knee_l'], boxes, bodySkip: ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen', 'quad_r', 'quad_l', 'thigh_r', 'thigh_l', 'pelvis', 'buttock_r', 'buttock_l', 'shank_r', 'shank_l', 'calf_r', 'calf_l', 'foot_r', 'foot_l'] });
const set = H_set(ex);
function H_set(e) { return require('./families/hips').setKin(e); }
const flare = V.angle(V.sub(W1.elbow_r.p, W1.shoulder_r.p), V.sub(W1.pelvis.p, W1.neck_c7.p));
set('Body on the bench', 'setup', `Face down on an ${PAD} cm flat bench inside a power rack: chest and thighs on the pad (front ${body0.info.front} cm, thighs ${body0.info.thigh} cm), chin past the end, legs straight`);
set('Body on the bench', 'peak', 'Unchanged (only the arms and shoulder blades move)');
set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(W0, 'r'))}°, dumbbells ${r1(rep.dbFloor)} cm above the floor at the lowest`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(W1, 'r'))}°, shoulder blades retracted`);
set('Elbow flare', 'setup', 'Arms hanging under the shoulders, palms toward the feet'); set('Elbow flare', 'peak', `Upper arm ≈${Math.round(flare)}° from the trunk line (toward the feet), elbow ${r1(W1.elbow_r.p[1] - W1.shoulder_r.p[1])} cm from shoulder height`);
set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s squeeze, 2.0 s down, 0.8 s reset');
console.log(`Dumbbell Lying Wide Grip Row on Rack: wrote ${L.write(ex)}\n  body ${JSON.stringify(body0.info)} elbow ${Math.round(B.elbowOf(W0, 'r'))}->${Math.round(B.elbowOf(W1, 'r'))} flare ${r1(flare)} cost ${state.cost && state.cost.toFixed(2)}\n  ${JSON.stringify(rep)}`);
if (rep.drift > 0.05) { console.error('FAIL: body drifts'); process.exitCode = 1; }
if (rep.dbFloor < 0 || rep.dbBody < -0.5 || rep.dbBox < 0) { console.error('FAIL: dumbbell through the floor, the bench or the body'); process.exitCode = 1; }
if (rep.bodyBox != null && rep.bodyBox < -0.5) { console.error('FAIL: body through the bench'); process.exitCode = 1; }
const lim = G.limits(ex); if (Object.keys(lim).length) { console.error('FAIL: joint limits ' + JSON.stringify(lim)); process.exitCode = 1; }
