// Dumbbell Standing One Arm Palm In Press.
// Standing tall, feet about hip width, knees soft, left hand on the hip. One dumbbell at the right shoulder
// with a neutral grip (palm facing in), elbow in front of the body under the wrist; press straight up to a nearly straight
// arm, short pause, lower in about 2 s. Authored right. Built like the single-arm dumbbell shoulder press (b4-shoulders2
// press path) with the palm turned in and the elbow further forward.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-standing-one-arm-palm-in-press', name: 'Dumbbell Standing One Arm Palm In Press', url: '',
  aliases: ['Standing single-arm neutral-grip press', 'One-arm hammer shoulder press', 'Standing one-arm palms-in dumbbell press'],
  bodyPart: 'Shoulders (front deltoid)', secondary: ['Triceps', 'Upper chest', 'Obliques (anti-side-bend)'], equipment: ['Dumbbell'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder flexion and elbow extension)', plane: 'Sagittal',
  muscles: { target: ['ant_deltoid_r', 'triceps_r'], synergist: ['lat_deltoid_r', 'upper_traps_r', 'serratus_r', 'pec_r'], stabilizer: ['forearm_flexors_r', 'core', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_l'] },
  notes: { ant_deltoid_r: 'Prime mover: the neutral grip and forward elbow make it mostly shoulder flexion.', triceps_r: 'Straightens the elbow to finish the press.', lat_deltoid_r: 'Helps raise the arm overhead.', upper_traps_r: 'Rotates the shoulder blade up as the arm rises.', serratus_r: 'Rotates the shoulder blade up round the rib cage.', pec_r: 'Upper (clavicular) fibres help push the arm up from the front.', forearm_flexors_r: 'Grip the dumbbell.', core: 'Keeps the ribs down and the low back from arching.', obliques_l: 'Stop the trunk bending away from the one-sided load.', spinal_extensors_r: 'Hold the trunk tall.', glute_med_l: 'Keeps the pelvis level.' },
  breathing: ['Breathe out as you press, breathe in as the dumbbell lowers.', 'About 1.5 s up, short pause, about 2 s down'],
  rx: ['2-3 each arm', '8-12', '2-0.8-1.5-0.4 (down-pause-up-pause, seconds)', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Dumbbell at the shoulder, palm in', 0, 0.8, 'natural', 0.3, 'Stand tall, feet hip width, knees soft, left hand on the hip. Hold the dumbbell at the right shoulder, palm facing in, elbow in front of the body under the wrist.'],
    ['press', 'Press up', 0.8, 2.3, 'exhale', 1, 'Breathe out and press straight up, palm still facing in, until the arm is nearly straight.'],
    ['top', 'Top', 2.3, 2.7, 'hold', 0.8, 'Arm nearly straight overhead, biceps by the ear, ribs down; no lean to the side.'],
    ['lower', 'Lower slowly', 2.7, 4.7, 'inhale', 0.5, 'Breathe in and lower the dumbbell back to the shoulder in about 2 s.'],
    ['reset', 'At the shoulder', 4.7, 5.5, 'natural', 0.3, 'Pause at the shoulder; finish the set, then switch arms.']],
  mistakes: [['Leaning away from the dumbbell', 'Brace the trunk; the other side of the waist holds you straight.'], ['Arching the low back', 'Squeeze the glutes and keep the ribs down.'], ['Flaring the elbow out to the side', 'Keep the elbow in front, palm facing in.']],
  kin: [['Shoulder elevation', 'From about 80-90 degrees to about 160-170 degrees overhead (clinical opinion; Saeterbakken 2013 compared standing and seated pressing)', ['saeterbakken2013']], ['Elbow flexion', 'About 90 degrees at the shoulder to nearly straight (clinical opinion)'], ['Plane of elevation', 'Elbow well in front of the frontal plane with the neutral grip (clinical opinion)'], ['Trunk', 'Upright, no side lean (clinical opinion)'], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)']],
  sources: ['saeterbakken2013'],
  safety: { cautions: ['Shoulder pain overhead: press only as high as is pain-free.', ...B.DB_ONE.cautions], modify: ['Low back discomfort: do it seated or half kneeling.'], regressions: ['Seated one-arm neutral-grip press.', 'Lighter dumbbell.'], progressions: ['Half-kneeling version.', 'Slower 3 s lowering.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.3, label: 'Press straight up, palm in' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 100], label: 'Elbow about 90 at the bottom' }],
});
const st = F.standing({ stance: 12, knee: 6 });
st.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
const base = S.leftOnHip(st.pose);
const PLANE = +(process.env.PL ?? 70);
const keys = S.pressKeys(base, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: PLANE, elev0: 82, palm: [0, 0, -1], guess: { plane: 70, elev: 85, axial: -60, flex: 92, pron: 90 } });
const poses = {};
const keepLeft = (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(base.ch[`${j}_l`]); delete q.__err; return q; };
for (const [k, p] of Object.entries(keys.poses)) poses[k] = keepLeft(p);
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = r1(poses.top.ch.elbow_r.flex + 2);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph.press.start, pose: 'bottom' }, { t: 1.2, pose: 'p25' }, { t: 1.55, pose: 'p50' }, { t: 1.9, pose: 'p75' }, { t: ph.top.start, pose: 'top' },
  { t: ph.top.end, pose: 'topHold' }, { t: 3.25, pose: 'p75' }, { t: 3.75, pose: 'p50' }, { t: 4.2, pose: 'p25' }, { t: ph.reset.start, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.props = S.handProps(['r']);
const rep = S.scan(ex, { sides: ['r'] });
F.gate(meta.exercise.id, rep);
B.M.setMeasure(ex, 'kneeFlexion', 3);
const Wb = L.fk(poses.bottom, st.contacts), Wt = L.fk(poses.top, st.contacts), set = H.setKin(ex);
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°, forearm vertical`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}° (nearly straight)`);
set('Plane of elevation', 'setup', `elbow ≈${Math.round(S.planeDeg(Wb))}° in front of the frontal plane, palm in`); set('Plane of elevation', 'peak', `≈${Math.round(S.planeDeg(Wt))}°`);
set('Trunk', 'setup', 'upright, left hand on the hip'); set('Trunk', 'peak', 'unchanged (no side lean)');
set('Tempo', 'setup', 'Pause 0.8 s at the shoulder'); set('Tempo', 'peak', '1.5 s up, 0.4 s at the top, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err: keys.err, ...rep })}`);
