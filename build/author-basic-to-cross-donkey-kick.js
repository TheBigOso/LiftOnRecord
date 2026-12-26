// Basic to Cross Donkey Kick: on
// all fours on a mat (hands under the shoulders, knees under the hips). The right knee stays bent about 90 degrees: first a
// basic donkey kick, sole pressing straight up until the thigh is level; back down to just over the mat; then a cross
// kick, the bent leg pressing up and across behind the body toward the left side (hip extension with adduction). Pelvis
// and trunk stay still; the hands and the left knee stay planted. authoredSide 'right'. Base and kick from
// author-donkey-kick.js (prone allFours); the right leg's contact weight is 0 while it moves.
const F = require('./families/b7-29');
const { L, V, R, r1, clone, H } = F;
const P = require('./families/prone');
const F4 = require('./families/b4-calvesglutes');
const E = (k, v) => +(process.env[k] ?? v);

const meta = F.meta({
  id: 'basic-to-cross-donkey-kick', name: 'Basic to Cross Donkey Kick', url: '',
  aliases: ['Donkey kick with cross-body kick', 'Quadruped kickback to cross kick', 'Basic and crossover donkey kicks'],
  bodyPart: 'Hips (gluteus maximus)', secondary: ['Hips (gluteus medius)', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip extension, then extension with adduction)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'adductors_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { glute_max_r: 'Drives the bent leg up in both kicks; the main mover of the donkey kick (Kelly 2016 for quadruped hip extension; clinical opinion).', hamstrings_r: 'Help extend the hip.', adductors_r: 'Carry the leg across in the cross kick (clinical opinion).', core: 'Keeps the back flat.', obliques_r: 'Stop the pelvis rotating as the leg crosses.', obliques_l: 'Stop the pelvis rotating as the leg crosses.', spinal_extensors_r: 'Hold the spine neutral (Kelly 2016).', spinal_extensors_l: 'Hold the spine neutral (Kelly 2016).', glute_med_l: 'The support side keeps the pelvis level.', ant_deltoid_r: 'Support on straight arms.', ant_deltoid_l: 'Support on straight arms.' },
  breathing: ['Breathe out as the leg kicks up, breathe in as it lowers.', 'About 1 s up, short squeeze, 1.2 s down'],
  rx: ['2-3', '10-12 pairs per side', '1-0.3-1.2', '2-3 times a week', 'Pause at the top, then an ankle weight or a mini band'],
  phases: [['setup', 'All fours', 0, 0.6, 'natural', 0.2, 'Hands under the shoulders, knees under the hips, back flat.'],
    ['basic', 'Basic kick', 0.6, 2.9, 'exhale', 1, 'Keep the knee bent and press the right sole straight up until the thigh is level; lower to just over the mat.'],
    ['cross', 'Cross kick', 2.9, 5.2, 'exhale', 1, 'Now press the bent leg up and across behind you toward the left side; lower under control.'],
    ['reset', 'All fours', 5.2, 5.8, 'natural', 0.2, 'Knee back under the hip; repeat, then switch sides.']],
  mistakes: [['Arching the low back to kick higher', 'Stop when the thigh is level; keep the ribs down.'], ['Rotating the pelvis on the cross kick', 'Keep the hips square; the leg moves, not the pelvis.'], ['Swinging the leg', 'Lift and lower with control.']],
  kin: [['Hip extension', 'Thigh to about level in both kicks (clinical opinion)'], ['Cross', 'Leg travels across behind the body toward the other side (clinical opinion)'], ['Knee flexion', 'About 90 degrees throughout (clinical opinion)'], ['Pelvis and trunk', 'Still and square (clinical opinion; quadruped work, Kelly 2016)', ['kelly2016']], ['Tempo', 'About 1 s up and 1.2 s down (clinical opinion)']],
  sources: ['kelly2016'],
  safety: { cautions: ['Wrist discomfort: make fists or use push-up handles.', 'Knee discomfort: pad under the knees.'], modify: ['Forearms on the mat.'], regressions: ['Basic donkey kick only.'], progressions: ['Ankle weight.', 'Mini band above the knees.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -140, pitch: 22, label: '3/4' } }, planted: ['arm_r', 'arm_l', 'leg_l'], props: [F.MAT(0, 190, 70)],
});

const A = P.allFours(), { fours, contacts, Wf } = A;
const THIGH_LEVEL = (() => { const q = clone(fours); q.ik.leg_r.weight = 0; let a = -40, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; if (L.fk(q).knee_r.p[1] > L.fk(q).hip_r.p[1]) a = m; else b = m; } return r1((a + b) / 2); })();
const HIP_TOP = Math.max(-19, THIGH_LEVEL - 1), CROSS_TOP = Math.max(-19, THIGH_LEVEL + E('CX', 6));
const ADD = E('ADD', -22), XROT = E('XROT', 10);
const h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi;
// f: 0 = planted, 1 = top; cross: the leg also adducts (crosses behind toward the left)
function kick(f, cross = false) {
  const q = clone(fours), top = cross ? CROSS_TOP : HIP_TOP;
  const add = cross ? ADD * Math.min(1, f * 1.15) : 0;
  q.ch.hip_r = { flex: r1(h0.flex + (top - h0.flex) * f), abd: r1(h0.abd * (1 - f) + add), rot: r1(h0.rot * (1 - f) + (cross ? XROT * f : 0)) };
  q.ch.knee_r = { flex: r1(k0 + 8 * Math.sin(Math.PI * Math.min(1, f)) + 2 * f) };
  q.ch.ankle_r = { dorsi: r1(a0 + (-5 - a0) * Math.min(1, f / 0.7)) };
  q.ik.leg_r.weight = f > 0 ? 0 : 1;
  return q;
}
const poses = { fours, peel: kick(0.06), k1: kick(0.25), k2: kick(0.5), k3: kick(0.75), top: kick(1), squeeze: kick(1.03), near: kick(0.03),
  xpeel: kick(0.06, true), x1: kick(0.25, true), x2: kick(0.5, true), x3: kick(0.75, true), xtop: kick(1, true), xsq: kick(1.03, true), xnear: kick(0.03, true) };
for (const p of Object.values(poses)) p.ch.hip_r.flex = Math.max(-20, p.ch.hip_r.flex);
F4.wrapAll(poses);
const keyframes = F.keys([['fours', 0], ['fours', 0.6], ['peel', 0.72], ['k1', 0.95], ['k2', 1.18], ['k3', 1.41], ['top', 1.65], ['squeeze', 1.85], ['top', 2.05], ['k3', 2.3], ['k2', 2.5], ['k1', 2.7], ['near', 2.85], ['fours', 2.9],
  ['xpeel', 3.02], ['x1', 3.25], ['x2', 3.48], ['x3', 3.71], ['xtop', 3.95], ['xsq', 4.15], ['xtop', 4.35], ['x3', 4.6], ['x2', 4.8], ['x1', 5.0], ['xnear', 5.15], ['fours', 5.2], ['fours', 5.8]]);
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = F.CA.scan(ex, { foot: (W, q) => (q.ik.leg_r.weight < 0.999 ? Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r')) : 99), legs: (W) => F.legGap(W, true).d });
const Wt = L.fk(poses.top, contacts), Wx = L.fk(poses.xtop, contacts);
const thighAng = (W) => Math.atan2(W.knee_r.p[1] - W.hip_r.p[1], W.hip_r.p[0] - W.knee_r.p[0]) / R.DEG;
const set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ${Math.round(h0.flex)}° (thigh vertical)`); set('Hip extension', 'peak', `Basic: hip ${Math.round(poses.top.ch.hip_r.flex)}° (thigh ${Math.round(thighAng(Wt))}° from level); cross: hip ${Math.round(poses.xtop.ch.hip_r.flex)}°`);
set('Cross', 'setup', 'Knee under the hip'); set('Cross', 'peak', `Hip adducted ${-poses.xtop.ch.hip_r.abd}°: the knee ends ${r1(Wf.knee_r.p[2] - Wx.knee_r.p[2])} cm toward the left, foot ${r1(Wf.ankle_r.p[2] - Wx.ankle_r.p[2])} cm`);
set('Knee flexion', 'setup', `≈${Math.round(P.kneeAngle(Wf, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(P.kneeAngle(Wt, 'r'))}°`);
set('Pelvis and trunk', 'setup', 'Neutral spine'); set('Pelvis and trunk', 'peak', 'Unchanged (pelvis fixed)');
set('Tempo', 'setup', 'All fours 0.6 s'); set('Tempo', 'peak', 'Each kick: about 1 s up, 0.4 s squeeze, 0.9 s down');
F.finish(ex, rep, { extra: [rep.foot[0] < -0.3 && `kicking leg through the mat ${rep.foot[0]}`, rep.legs[0] < -0.8 && `legs interpenetrate ${rep.legs[0]}`] });
console.log('  hipTop', HIP_TOP, 'crossTop', CROSS_TOP);
