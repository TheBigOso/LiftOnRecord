// Bear Sit Kickout: from the bear
// hover on a mat (hands flat under the shoulders, balls of the feet planted hip width, knees hovering a few centimetres off
// the floor, back flat), sit the hips back toward the heels with the knees floating (the bear sit), come forward to the bear
// and kick the right leg straight out behind until it is in line with the trunk; return to the bear, sit back again and
// kick out the left leg. Bilateral, alternating. Read here as a bear sit-back combined with a straight-leg kickout (the
// page could not be checked). Bear base: b7-29 bearBase; sit-back keys from b8-55 rootAt; the kicking leg is released
// (contact weight 0) on a key whose channels match its planted IK (as author-bear-plank-kickback.js).
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const B8 = require('./families/b8-55');
const CB = require('./families/core-b');

const meta = F.meta({
  id: 'bear-sit-kickout', name: 'Bear Sit Kickout', url: '',
  aliases: ['Bear sit-back to leg kickout', 'Bear hover sit and kick', 'Bear squat kickback'],
  bodyPart: 'Thighs (quadriceps) and hips (glutes)', secondary: ['Core', 'Shoulders'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (quadruped hover with hip extension)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['glute_max*', 'quads*'], synergist: ['hamstrings*', 'core'], stabilizer: ['obliques*', 'spinal_extensors*', 'ant_deltoid*', 'serratus*', 'triceps*', 'glute_med*', 'hip_flexors*'] },
  notes: { 'glute_max*': 'Drives each leg back into the kickout (clinical opinion; quadruped hip extension, Kelly 2016).', 'quads*': 'Hold the knees bent and hovering through the sit-back.', 'hamstrings*': 'Help extend the hip as the leg kicks back.', core: 'Holds the back flat on three points (Kelly 2016).', 'obliques*': 'Stop the pelvis rotating as a foot leaves the floor.', 'spinal_extensors*': 'Keep the back flat; no arching at the top of the kick.', 'ant_deltoid*': 'Support the body on straight arms.', 'serratus*': 'Keep the shoulder blades flat on the ribs.', 'triceps*': 'Keep the elbows straight.', 'glute_med*': 'The standing side keeps the pelvis level.', 'hip_flexors*': 'Hold the knees up off the floor.' },
  breathing: ['Breathe in as you sit back, breathe out as the leg kicks out.', 'About 1 s per sit-back and 1 s per kick'],
  rx: ['2-3', '8-12 per side (alternating)', 'controlled, about 1 s each move', '2-3 times a week', 'Pause 1 s at the top of each kick'],
  phases: [['setup', 'Bear hover', 0, 0.6, 'natural', 0.4, 'Hands under the shoulders, balls of the feet hip width, knees hovering just off the floor, back flat.'],
    ['sitR', 'Sit back', 0.6, 1.9, 'inhale', 0.7, 'Push the hips back toward the heels, knees floating, then come forward to the bear.'],
    ['kickR', 'Right kickout', 1.9, 3.5, 'exhale', 1, 'Kick the right leg straight back until it lines up with the trunk; bring it back under the hip.'],
    ['sitL', 'Sit back', 3.5, 4.8, 'inhale', 0.7, 'Sit back again and come forward.'],
    ['kickL', 'Left kickout', 4.8, 6.4, 'exhale', 1, 'Kick the left leg straight back; return to the bear.']],
  mistakes: [['Knees touching the floor', 'Keep them hovering a few centimetres up.'], ['Arching the low back at the top of the kick', 'Stop when the leg lines up with the trunk.'], ['Hips twisting as the leg kicks', 'Keep the pelvis square to the floor.']],
  kin: [['Bear position', 'Hips over the knees, knees 3-5 cm off the floor, back flat (clinical opinion)'], ['Sit-back', 'Hips travel back toward the heels with the knees hovering (clinical opinion)'], ['Hip extension', 'Leg in line with the trunk at the top of the kickout (clinical opinion; Kelly 2016)', ['kelly2016']], ['Tempo', 'About 1 s per move (clinical opinion)']],
  sources: ['kelly2016'],
  safety: { cautions: ['Wrist discomfort: make fists or use push-up handles.', 'Low-back pain: keep the kick lower.'], modify: ['Knees down on the floor (quadruped kickback).'], regressions: ['Bear squat.', 'Bear plank kickback.'], progressions: ['Pause at the top of each kick.', 'Bear crawl.'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], props: [F.MAT(0, 200, 70)],
});

const B = B8.bear();
const base = B.pose;
const sit = (f) => B.rootAt(r1(-16 * f), r1(-1 * f));
// right leg kick: hip extends until the thigh is in line with the trunk, knee straightens, foot points
const W0 = B.W, trunkDir = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
const lineHip = (() => { const q = clone(base); q.ch.knee_r = { flex: 5 }; let a = -20, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; const W = L.fk(q); const d = V.norm(V.sub(W.knee_r.p, W.hip_r.p)); if (V.dot(d, [0, 1, 0]) < -V.dot(trunkDir, [0, 1, 0])) b = m; else a = m; } return r1((a + b) / 2); })();
const HIP_TOP = Math.max(-19, lineHip), h0 = base.ch.hip_r, k0 = base.ch.knee_r.flex, a0 = base.ch.ankle_r.dorsi;
const kick = (f) => { const q = B.refit(clone(base), f > 0 ? ['leg_r'] : []); q.ch.hip_r = { flex: r1(h0.flex + (HIP_TOP - h0.flex) * f), abd: r1(h0.abd * (1 - f)), rot: r1(h0.rot * (1 - f)) }; q.ch.knee_r = { flex: r1(k0 + 10 * Math.sin(Math.PI * Math.min(1, f * 1.6)) * (1 - f) + (5 - k0) * Math.pow(f, 1.2)) }; q.ch.ankle_r = { dorsi: r1(a0 + (-25 - a0) * f) }; return q; };
const P = { bear: base, s50: sit(0.5), sit: sit(1), peel: kick(0.06), k1: kick(0.3), k2: kick(0.65), top: kick(1) };
const poses = Object.assign({}, P);
for (const k of ['peel', 'k1', 'k2', 'top']) poses[`${k}L`] = B.refit(CB.mirror(P[k]), ['leg_l']);
// keep the mirrored kick-leg channels exactly (refit leaves the free limb alone)
const keyframes = F.keys([['bear', 0], ['bear', 0.6], ['s50', 0.9], ['sit', 1.2], ['sit', 1.35], ['s50', 1.6], ['bear', 1.9],
  ['peel', 2.0], ['k1', 2.25], ['k2', 2.5], ['top', 2.75], ['top', 2.95], ['k2', 3.15], ['k1', 3.3], ['peel', 3.42], ['bear', 3.5],
  ['s50', 3.8], ['sit', 4.1], ['sit', 4.25], ['s50', 4.5], ['bear', 4.8],
  ['peelL', 4.9], ['k1L', 5.15], ['k2L', 5.4], ['topL', 5.65], ['topL', 5.85], ['k2L', 6.05], ['k1L', 6.2], ['peelL', 6.32], ['bear', 6.4]]);
const ex = H.module_(meta, B.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { knees: (W, q) => Math.min(q.ik.leg_l.weight > 0.5 ? H.bottomOf(W, 'shank_l') : 99, q.ik.leg_r.weight > 0.5 ? H.bottomOf(W, 'shank_r') : 99), foot: (W, q) => Math.min(q.ik.leg_r.weight < 0.5 ? Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r')) : 99, q.ik.leg_l.weight < 0.5 ? Math.min(H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'shank_l')) : 99) });
const Wt = L.fk(poses.top, B.contacts), Ws = L.fk(poses.sit, B.contacts);
const set = H.setKin(ex);
set('Bear position', 'setup', `Trunk ${B.A}° above level, hips ${Math.round(h0.flex)}°, knees ${r1(H.bottomOf(W0, 'shank_r'))} cm off the floor`); set('Bear position', 'peak', `Knees stay ${r1(rep.knees[0])} cm or more off the floor`);
set('Sit-back', 'setup', 'Hips over the knees'); set('Sit-back', 'peak', `Hips 16 cm back, hip ${Math.round(poses.sit.ch.hip_r.flex)}°, knee ${Math.round(H.kneeOf(Ws, 'r'))}°`);
set('Hip extension', 'setup', `Hip ${Math.round(h0.flex)}°`); set('Hip extension', 'peak', `Hip ${Math.round(poses.top.ch.hip_r.flex)}° (thigh in line with the trunk at ${lineHip}°), knee ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Hover 0.6 s'); set('Tempo', 'peak', '1.3 s sit-back, 1.6 s kick, per side');
F.finish(ex, rep, { extra: [rep.knees[0] < 1 && `knee touches ${rep.knees[0]}`, rep.foot[0] < -0.3 && `kicking foot through the mat ${rep.foot[0]}`] });
