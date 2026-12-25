// Side Lying T Thigh Raise:
// lying on the left side on a mat, head on the outstretched left arm, right hand planted in front of the chest, both hips
// flexed to about 90 degrees so the thighs point straight forward from the trunk (the "T"), knees bent about 90 degrees and
// stacked. The whole top leg (thigh and shin together, staying level) lifts toward the ceiling about 35 degrees by hip
// abduction in flexion, pauses, and lowers slowly. Authored on the right (top) leg. Base solve: b7-29 sideBase.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;

const meta = F.meta({
  id: 'side-lying-t-thigh-raise', name: 'Side Lying T Thigh Raise', url: '',
  aliases: ['Side-lying hip abduction at 90 degrees of flexion', 'Side-lying bent-knee thigh lift', 'T-position side-lying leg raise'],
  bodyPart: 'Hips (gluteus medius and minimus)', secondary: ['Glutes (upper gluteus maximus)', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction in flexion)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_med_r'], synergist: ['glute_max_r', 'hip_flexors_r'], stabilizer: ['core', 'obliques_r', 'obliques_l'] },
  notes: { glute_med_r: 'Lifts the flexed thigh; with the hip bent the anterior fibres of gluteus medius and gluteus minimus do most of the work (clinical opinion; side-lying abduction, Distefano 2009).', glute_max_r: 'Upper fibres assist abduction with the hip flexed (Selkowitz 2013).', hip_flexors_r: 'Hold the thigh at 90 degrees (clinical opinion).', core: 'Keeps the pelvis stacked.', obliques_r: 'Stop the pelvis rolling back as the leg lifts.', obliques_l: 'Hold the side of the trunk long on the mat.' },
  breathing: ['Breathe out as the leg lifts, breathe in as it lowers.', 'About 1.2 s up, short pause, 1.7 s down'],
  rx: ['2-3', '10-15 per side', '1-0.5-2 (up, pause, down)', '2-3 times a week', 'Pause 2 s at the top, then a light ankle weight or a mini band above the knees'],
  phases: [['setup', 'T position', 0, 0.8, 'natural', 0.15, 'Lie on your left side, both thighs straight out in front at 90 degrees to the trunk, knees bent and stacked; right hand on the floor in front of the chest.'],
    ['raise', 'Lift the thigh', 0.8, 2.0, 'exhale', 1, 'Lift the whole top leg toward the ceiling, knee and foot at the same height.'],
    ['hold', 'Pause', 2.0, 2.5, 'hold', 1, 'Pause at the top; keep the pelvis stacked.'],
    ['lower', 'Lower', 2.5, 4.3, 'inhale', 0.4, 'Lower slowly back onto the bottom leg.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.15, 'Touch lightly and repeat; switch sides after the set.']],
  mistakes: [['Rolling the pelvis back to lift higher', 'Lift only as far as the hips stay stacked.'], ['Lifting the foot but not the knee (or the reverse)', 'Keep the shin level: knee and foot rise together.'], ['Letting the leg drop', 'Lower slowly, under control.']],
  kin: [['Thigh lift', 'About 30-40 degrees above the bottom thigh, shin kept level (clinical opinion)'], ['Hip flexion', 'Both hips about 90 degrees: the T (clinical opinion)'], ['Knee flexion', 'About 90 degrees, unchanged (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2 s down (clinical opinion; side-lying abduction, Distefano 2009)', ['distefano2009']]],
  sources: ['distefano2009', 'selkowitz2013'],
  safety: { modify: ['A folded towel under the head.'], regressions: ['Smaller lift.'], progressions: ['Mini band above the knees.', 'Light ankle weight.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 30, pitch: 22, label: '3/4' } }, planted: ['arm_r'], still: ['pelvis'], props: [F.MAT(0, 190, 100)],
});

const S = F.sideBase({ hf: 90, kf: 90 });
const closed = S.stacked(S.base);
const Wc = L.fk(closed);
const AX = V.norm(V.sub(Wc.neck_c7.p, Wc.pelvis.p)), LIFT = 35;
function lift(f) {
  if (f < 0.001) return clone(closed);
  let s = 1; const k1 = F.rotAbout(Wc.knee_r.p, Wc.hip_r.p, AX, LIFT); if (k1[1] < Wc.knee_r.p[1]) s = -1;
  const q = F.F4.legTo(closed, 'r', { knee: F.rotAbout(Wc.knee_r.p, Wc.hip_r.p, AX, s * LIFT * f), ankle: F.rotAbout(Wc.ankle_r.p, Wc.hip_r.p, AX, s * LIFT * f) }); delete q.__cost; return q;
}
const G = require('./families/gear-g3attach');
const { poses: P, keyframes } = G.rep(lift);
const poses = {}; for (const [k, p] of Object.entries(P)) poses[k] = S.hand(p);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { gap: (W) => F.legGap(W).d });
const Wt = L.fk(poses.top, S.contacts);
const thighAng = Math.round(V.angle(V.sub(Wt.knee_r.p, Wt.hip_r.p), V.sub(Wc.knee_r.p, Wc.hip_r.p)));
const set = H.setKin(ex);
set('Thigh lift', 'setup', 'Thighs stacked'); set('Thigh lift', 'peak', `≈${thighAng}° (knee ${r1(Wt.knee_r.p[1] - Wc.knee_r.p[1])} cm and foot ${r1(Wt.ankle_r.p[1] - Wc.ankle_r.p[1])} cm higher); hip abd ${poses.top.ch.hip_r.abd}°, rot ${poses.top.ch.hip_r.rot}°`);
set('Hip flexion', 'setup', `≈${Math.round(closed.ch.hip_r.flex)}° (T)`); set('Hip flexion', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}°`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wc, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s pause, 1.8 s down');
F.finish(ex, rep, { extra: [rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
