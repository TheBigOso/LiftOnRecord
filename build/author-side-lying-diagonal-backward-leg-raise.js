// Side Lying Diagonal Backward Leg Raise:
// lying on the left side on a mat, legs long and stacked, head on the outstretched left arm, right hand planted
// in front of the chest. The straight top leg lifts on a diagonal up and back (hip abduction with extension, toes pointing
// forward and a little down), pauses, and lowers slowly onto the bottom leg. The pelvis stays stacked and still.
// Authored on the right (top) leg. Base solve: b7-29 sideBase / stackedStraight.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const G = require('./families/gear-g3attach');

const meta = F.meta({
  id: 'side-lying-diagonal-backward-leg-raise', name: 'Side Lying Diagonal Backward Leg Raise', url: '',
  aliases: ['Side-lying posterior diagonal leg lift', 'Side-lying hip abduction with extension', 'Side-lying diagonal kickback'],
  bodyPart: 'Hips (gluteus medius and maximus)', secondary: ['Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction with extension)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_med_r', 'glute_max_r'], synergist: ['hamstrings_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r'] },
  notes: { glute_med_r: 'Lifts the leg out to the side; slight extension with the toes forward biases the posterior fibres (Distefano 2009).', glute_max_r: 'Upper fibres abduct and extend the hip on the backward diagonal (Selkowitz 2013).', hamstrings_r: 'Help extend the hip (clinical opinion).', core: 'Keeps the pelvis stacked.', obliques_r: 'Stop the pelvis rolling back as the leg lifts.', obliques_l: 'Hold the side of the trunk long on the mat.', spinal_extensors_r: 'Hold the low back neutral; no arching (clinical opinion).' },
  breathing: ['Breathe out as the leg lifts, breathe in as it lowers.', 'About 1.2 s up, short pause, 1.8 s down'],
  rx: ['2-3', '12-15 per side', '1-0.5-2 (up, pause, down)', '2-3 times a week', 'Pause 2 s at the top, then a light ankle weight'],
  phases: [['setup', 'Legs stacked', 0, 0.8, 'natural', 0.15, 'Lie on your left side, legs long and stacked, hips square; right hand on the floor in front of the chest.'],
    ['raise', 'Lift up and back', 0.8, 2.0, 'exhale', 1, 'Lift the straight top leg up and slightly behind you on a diagonal, toes pointing forward.'],
    ['hold', 'Pause', 2.0, 2.5, 'hold', 1, 'Pause at the top; squeeze the side of the buttock and keep the pelvis stacked.'],
    ['lower', 'Lower', 2.5, 4.3, 'inhale', 0.4, 'Lower slowly on the same diagonal back onto the bottom leg.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.15, 'Touch lightly and repeat; switch sides after the set.']],
  mistakes: [['Rolling the pelvis back to lift higher', 'Keep the hips stacked; lift only as far as you can without rolling.'], ['Arching the low back to take the leg back', 'Keep the ribs down; the leg goes only slightly behind.'], ['Turning the toes up to the ceiling', 'Keep the toes forward or slightly down.'], ['Dropping the leg', 'Lower slowly, under control.']],
  kin: [['Hip abduction', 'About 30-40 degrees above the bottom leg (clinical opinion; side-lying abduction, Distefano 2009)', ['distefano2009']], ['Hip extension', 'About 10-15 degrees behind the trunk line (clinical opinion)'], ['Knee', 'Straight (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2 s down (clinical opinion)']],
  sources: ['distefano2009', 'selkowitz2013'],
  safety: { modify: ['A folded towel under the head.'], regressions: ['Side-lying straight leg raise (no extension).', 'Smaller lift.'], progressions: ['Light ankle weight.', 'Mini band around the ankles.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 30, pitch: 22, label: '3/4' } }, planted: ['arm_r'], still: ['pelvis'], props: [F.MAT(0, 190, 90)],
});

const S = F.sideBase({ hf: 4, kf: 5 });
const rest = S.stackedStraight(S.base);
const ABD = 34, EXT = -15;
function at(f) {
  const p = clone(rest);
  p.ch.hip_r = { flex: r1(rest.ch.hip_r.flex + (EXT - rest.ch.hip_r.flex) * f), abd: r1(rest.ch.hip_r.abd + (ABD - rest.ch.hip_r.abd) * f), rot: r1(-6 * f) };
  p.ch.knee_r = { flex: r1(rest.ch.knee_r.flex + (2 - rest.ch.knee_r.flex) * f) };
  p.ch.ankle_r = { dorsi: r1(rest.ch.ankle_r.dorsi + (-20 - rest.ch.ankle_r.dorsi) * f) };
  return S.hand(p);
}
const { poses, keyframes } = G.rep(at);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { gap: (W) => F.legGap(W).d });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
const legAng = (W) => Math.round(V.angle(V.sub(W.ankle_r.p, W.hip_r.p), V.sub(W.ankle_l.p, W.hip_l.p)));
const set = H.setKin(ex);
set('Hip abduction', 'setup', `Legs stacked (top hip ${rest.ch.hip_r.abd}°)`); set('Hip abduction', 'peak', `${poses.top.ch.hip_r.abd}° (legs ${legAng(Wt)}° apart, ankle ${r1(Wt.ankle_r.p[1] - Wr.ankle_r.p[1])} cm higher)`);
set('Hip extension', 'setup', `Hip ${rest.ch.hip_r.flex}°`); set('Hip extension', 'peak', `Hip ${poses.top.ch.hip_r.flex}° (foot ${r1(Wr.ankle_r.p[0] - Wt.ankle_r.p[0])} cm further back)`);
set('Knee', 'setup', 'Straight'); set('Knee', 'peak', 'Straight');
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s pause, 1.8 s down');
F.finish(ex, rep, { extra: [rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
