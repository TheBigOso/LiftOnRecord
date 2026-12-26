// Kneeling Single Slow Kickback: on all
// fours on a mat (prone.js allFours: hands under the shoulders, knees under the hips). Keeping the right knee bent about 90
// degrees, press the sole of the foot slowly up toward the ceiling until the thigh is level with the trunk (hip extension,
// the bent-knee "donkey" kickback), squeeze, then lower slowly until the knee hovers just above the mat. The pelvis stays
// level and still (root fixed). Hands and the left shin planted; the right leg's contact weight is 0 while it moves.
// Authored on the right leg (the player mirrors).
const L = require('./lib');
const { R, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const K = require('./families/b7-28');
const F8 = require('./families/b8-63');

const ID = 'kneeling-single-slow-kickback';
const meta = F8.spec({
  id: ID, name: 'Kneeling Single Slow Kickback', url: '', camera: 'side',
  aliases: ['Slow donkey kick', 'Bent-knee quadruped kickback', 'Slow glute kickback on all fours'], bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Waist (core)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Isolation (hip extension with the knee bent)', laterality: 'Unilateral (authored on the right leg)', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'spinal_extensors_r', 'spinal_extensors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_med_l', 'serratus_r', 'serratus_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  level: { glute_max: 0.75, hamstrings: 0.35 },
  notes: { glute_max_r: 'Main mover: extends the hip and lifts the bent leg; the bent knee keeps the hamstrings short so the glute does most of the work (clinical opinion).', hamstrings_r: 'Assist the hip extension (less with the knee bent).', spinal_extensors_r: 'Keep the low back neutral.', spinal_extensors_l: 'Keep the low back neutral.', core: 'Stops the low back arching as the leg rises.', obliques_r: 'Keep the pelvis square.', obliques_l: 'Keep the pelvis square.', glute_med_l: 'Holds the pelvis level over the support knee.', serratus_r: 'Holds the shoulder blades on the ribs.', serratus_l: 'Holds the shoulder blades on the ribs.', ant_deltoid_r: 'Support the upper body.', ant_deltoid_l: 'Support the upper body.' },
  breathing: ['Breathe out slowly as the foot rises, breathe in as it lowers.', 'About 2 s up, 1 s squeeze, 2.5 s down'],
  rx: ['2-3', '10-15 each side', '2-1-2.5-0', '2-4 times a week', 'Ankle weight or a band around the feet'],
  phases: [
    ['setup', 'All fours', 0, 0.8, 'natural', 0.2, 'Hands under the shoulders, knees under the hips, back flat.'],
    ['lift', 'Press the foot up', 0.8, 2.8, 'exhale', 0.85, 'Keep the knee bent and slowly press the sole of the right foot toward the ceiling until the thigh is level.'],
    ['hold', 'Squeeze', 2.8, 3.8, 'hold', 1.0, 'Squeeze the glute; the low back stays flat and the hips level.'],
    ['lower', 'Lower slowly', 3.8, 6.3, 'inhale', 0.35, 'Lower slowly until the knee hovers just above the mat.'],
    ['reset', 'Hover', 6.3, 6.8, 'natural', 0.25, 'Pause, then press up again.'],
  ],
  kin: [['Hands and knees', 'Hands under the shoulders, knees under the hips (clinical opinion)'], ['Hip extension', 'Thigh up to about level with the trunk (clinical opinion)'], ['Knee flexion', 'About 90 degrees throughout (from the exercise name, bent-knee kickback)'], ['Pelvis and trunk', 'Level and still (clinical opinion)'], ['Tempo', 'Slow, about 2 s up and 2-3 s down (from the exercise name)']],
  mistakes: [['Arching the low back to lift higher', 'Stop when the thigh is level; brace the abs.'], ['Hips rotating open', 'Keep both hip bones facing the mat.'], ['Straightening the knee', 'Keep the knee bent about 90 degrees; press the sole up.'], ['Rushing', 'Count two up and three down.']],
  sources: [], planted: ['arm_r', 'arm_l', 'leg_l'], still: ['pelvis'], measure: 'hipFlexion',
  safety: { cautions: ['Knee discomfort on the mat: add padding under the support knee.', 'Low back pain: lift lower.'], regressions: ['Smaller range.'], progressions: ['Ankle weight.', 'Band around the feet.'] },
});
const A = P.allFours(), { fours, contacts, Wf } = A;
const THIGH_LEVEL = (() => { const q = clone(fours); q.ik.leg_r.weight = 0; let a = -40, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; if (L.fk(q).knee_r.p[1] > L.fk(q).hip_r.p[1]) a = m; else b = m; } return r1((a + b) / 2); })();
const HIP_TOP = Math.max(-19, THIGH_LEVEL - 3), h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi;
const leg = (hip, knee, ankle, abd = 0, rot = h0.rot) => { const q = clone(fours); q.ch.hip_r = { flex: r1(hip), abd: r1(abd), rot: r1(rot) }; q.ch.knee_r = { flex: r1(knee) }; q.ch.ankle_r = { dorsi: r1(ankle) }; q.ik.leg_r.weight = 0; return q; };
const KNEE = 92;
const kb = (f) => leg(h0.flex - 10 + (HIP_TOP - h0.flex + 10) * f, k0 + (KNEE - k0) * Math.min(1, f * 3 + 0.3), a0 + (5 - a0) * Math.min(1, f * 2 + 0.3), h0.abd * (1 - f), h0.rot * (1 - f));
const poses = { fours, hover: kb(0), k1: kb(0.25), k2: kb(0.5), k3: kb(0.75), top: kb(1), topH: kb(0.985) };
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'hover'], ['setup', 1, 'hover'], ['lift', 0.25, 'k1'], ['lift', 0.5, 'k2'], ['lift', 0.75, 'k3'], ['lift', 1, 'top'], ['hold', 0.5, 'topH'], ['hold', 1, 'top'], ['lower', 0.25, 'k3'], ['lower', 0.5, 'k2'], ['lower', 0.75, 'k1'], ['lower', 1, 'hover'], ['reset', 1, 'hover']]);
const ex = H.module_(meta, contacts, poses, keyframes);
delete ex.poses.fours;
const sw = P.sweep(ex, [{ joint: 'knee_l', p: Wf.knee_l.p }]);
let footMin = 1e9; const rep = H.loopReport(ex, { probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r')); } });
const Wk = L.fk(poses.top, contacts), Wh = L.fk(poses.hover, contacts);
const thighAng = (W) => r1(Math.atan2(W.knee_r.p[1] - W.hip_r.p[1], W.hip_r.p[0] - W.knee_r.p[0]) / R.DEG);
K.kinFill(ex, {
  'Hands and knees': [`Hands under the shoulders, knees under the hips (hip ${Math.round(h0.flex)}°)`, 'Hands and the left shin stay planted'],
  'Hip extension': [`Knee hovering ${r1(H.bottomOf(Wh, 'shank_r'))} cm above the mat (hip ${Math.round(poses.hover.ch.hip_r.flex)}°)`, `Hip ${Math.round(poses.top.ch.hip_r.flex)}°, thigh ${thighAng(Wk)}° from level`],
  'Knee flexion': [`≈${Math.round(P.kneeAngle(Wh, 'r'))}°`, `≈${Math.round(P.kneeAngle(Wk, 'r'))}° at the top`],
  'Pelvis and trunk': [`Trunk ${Math.round(-fours.root.rot.pitch)}° from vertical`, 'Unchanged (pelvis fixed)'], Tempo: ['0.8 s hover', '2 s up, 1 s squeeze, 2.5 s down'],
});
K.measureFit(ex, 'hipFlexion', 6);
const fails = []; if (sw.slide > 0.05 || sw.drift > 0.05) fails.push(`planted hand or knee slides ${JSON.stringify(sw)}`); if (footMin < 0.3) fails.push(`moving leg touches the mat ${r1(footMin)}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
console.log(`Kneeling Single Slow Kickback: wrote ${L.write(ex)}\n  ${JSON.stringify({ sw, footMin: r1(footMin), thighLevel: THIGH_LEVEL, top: poses.top.ch.hip_r, measure: ex.checks.measure })}`);
K.report(ID, fails);
