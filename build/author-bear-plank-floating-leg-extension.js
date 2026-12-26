// Bear Plank Floating Leg Extension:
// bear plank on a mat (hands flat under the shoulders, balls of the feet planted hip width, hips over the knees,
// knees hovering a few centimetres off the floor, back flat). Keeping the hips level and the knees floating, the right leg
// peels off the floor and extends straight back to about hip height, pauses, and returns to the hover. Authored on the
// right leg. Bear base: b7-29 bearBase (as the bear position in author-dumbbell-bear-crawl-push-up, hands flat). The
// lifting leg hands over to FK on a key whose channels match its planted IK.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;

const meta = F.meta({
  id: 'bear-plank-floating-leg-extension', name: 'Bear Plank Floating Leg Extension', url: '',
  aliases: ['Bear hover leg extension', 'Bear plank kickback', 'Hovering quadruped leg reach'],
  bodyPart: 'Hips (glutes)', secondary: ['Core', 'Shoulders', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip extension with an anti-rotation hold)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r', 'core'], synergist: ['hamstrings_r', 'spinal_extensors*'], stabilizer: ['obliques*', 'quads_l', 'hip_flexors_l', 'ant_deltoid*', 'serratus*', 'triceps*', 'glute_med_l'] },
  notes: { glute_max_r: 'Extends the hip to reach the leg back (Macadam 2019 on body-weight hip extension).', core: 'Holds the back flat and the hips level while one foot is off the floor (clinical opinion; quadruped work, Kelly 2016).', hamstrings_r: 'Assist hip extension.', 'spinal_extensors*': 'Stop the trunk sagging as the leg reaches back (Kelly 2016).', 'obliques*': 'Resist rotation toward the lifted leg.', quads_l: 'Hold the standing knee hovering.', hip_flexors_l: 'Hold the hip flexed over the knee.', 'ant_deltoid*': 'Support the body on straight arms.', 'serratus*': 'Keep the shoulder blades flat on the ribs.', 'triceps*': 'Keep the elbows straight.', glute_med_l: 'Keeps the pelvis level on three points.' },
  breathing: ['Breathe out as the leg extends, breathe in as it returns.', 'About 1.2 s out, short pause, 1.2 s back'],
  rx: ['2-3', '6-10 per side', '1-1-1 (out, pause, back)', '2-3 times a week', 'Longer pauses, then the opposite arm reaching at the same time'],
  phases: [['setup', 'Bear hover', 0, 0.8, 'natural', 0.5, 'Hands under the shoulders, balls of the feet hip width, knees under the hips and hovering just off the floor, back flat.'],
    ['extend', 'Extend back', 0.8, 2.1, 'exhale', 1, 'Peel the right foot off the floor and push the leg straight back to about hip height.'],
    ['hold', 'Pause', 2.1, 2.7, 'hold', 1, 'Pause; hips level, left knee still floating.'],
    ['return', 'Return', 2.7, 4.0, 'inhale', 0.7, 'Bring the knee back under the hip and set the ball of the foot down.'],
    ['reset', 'Reset', 4.0, 4.8, 'natural', 0.5, 'Hold the hover and repeat; switch sides.']],
  mistakes: [['Hips rotating open as the leg goes back', 'Keep both hip bones facing the floor.'], ['Arching the low back to lift the leg higher', 'Stop at hip height.'], ['Standing knee touching the floor', 'Keep it hovering a few centimetres up.']],
  kin: [['Bear position', 'Hips over the knees, knees 3-5 cm off the floor, back flat (clinical opinion)'], ['Hip extension', 'Leg straight back to about hip height (clinical opinion; Macadam 2019)', ['macadam2019']], ['Pelvis', 'Level and square while on three points (clinical opinion; Kelly 2016)', ['kelly2016']], ['Tempo', 'About 1 s out, a short pause, 1 s back (clinical opinion)']],
  sources: ['macadam2019', 'kelly2016'],
  safety: { cautions: ['Wrist discomfort: make fists or use push-up handles.'], modify: ['Knees down on the floor (quadruped donkey kick or leg extension).'], regressions: ['Bear plank hold.', 'Quadruped leg extension, knees down.'], progressions: ['Opposite arm reach at the same time.', 'Slower tempo with a 3 s pause.'] },
  camera: 'side', planted: ['arm_r', 'arm_l', 'leg_l'], still: ['pelvis'], props: [F.MAT(0, 190, 70)],
});

const B = F.bearBase();
const base = B.pose, W0 = B.W;
// straight leg at hip height behind: hip flex so the ankle is level with the hip
const LEG_HIP = (() => { const q = clone(base); q.ch.knee_r = { flex: 3 }; q.ik.leg_r.weight = 0; return L.solvePose(q, ['ch.hip_r.flex'], [(W) => V.sub(V.norm(V.sub(W.ankle_r.p, W.hip_r.p)), [-1, 0, 0]).map((v) => v * 10)]).pose.ch.hip_r.flex; })();
function legOut(f) {
  const q = clone(base), h0 = base.ch.hip_r.flex, k0 = base.ch.knee_r.flex, a0 = base.ch.ankle_r.dorsi;
  q.ik.leg_r.weight = 0;
  const kf = f < 0.3 ? k0 + 10 * (f / 0.3) : k0 + 10 + (3 - k0 - 10) * ((f - 0.3) / 0.7);   // knee lifts first, then straightens
  q.ch.hip_r = { flex: r1(h0 + (LEG_HIP - h0) * f), abd: r1(base.ch.hip_r.abd * (1 - f)), rot: r1(base.ch.hip_r.rot * (1 - f)) };
  q.ch.knee_r = { flex: r1(Math.max(3, kf)) }; q.ch.ankle_r = { dorsi: r1(a0 + (-20 - a0) * f) };
  return q;
}
const rel = clone(base); rel.ik.leg_r.weight = 0;
const poses = { hover: base, rel, e10: legOut(0.1), e30: legOut(0.3), e55: legOut(0.55), e80: legOut(0.8), out: legOut(1), outH: legOut(1.03) };
const keyframes = F.keys([['hover', 0], ['hover', 0.8], ['rel', 0.9], ['e10', 1.05], ['e30', 1.3], ['e55', 1.55], ['e80', 1.8], ['out', 2.1], ['outH', 2.7], ['e80', 3.0], ['e55', 3.25], ['e30', 3.5], ['e10', 3.75], ['rel', 3.9], ['hover', 4.0], ['hover', 4.8]]);
const ex = H.module_(meta, B.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { knees: (W) => Math.min(H.bottomOf(W, 'shank_l'), H.bottomOf(W, 'thigh_l')), foot: (W, q) => (q.ik.leg_r.weight < 0.5 ? H.bottomOf(W, 'foot_r') : 9) });
const Wo = L.fk(poses.out, B.contacts);
const set = H.setKin(ex);
set('Bear position', 'setup', `Trunk ${B.A}° above level, hips ${Math.round(base.ch.hip_r.flex)}°, knees ${Math.round(H.kneeOf(W0, 'r'))}°, knees ${r1(rep.knees[0])} cm off the floor`); set('Bear position', 'peak', 'Unchanged on the three planted points');
set('Hip extension', 'setup', `Hip ≈${Math.round(base.ch.hip_r.flex)}° flexed`); set('Hip extension', 'peak', `Hip ${poses.out.ch.hip_r.flex}° (leg level with the hip, ankle ${r1(Wo.ankle_r.p[1] - Wo.hip_r.p[1])} cm from hip height)`);
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', `Still (moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Hover 0.8 s'); set('Tempo', 'peak', '1.3 s out, 0.6 s pause, 1.3 s back');
F.finish(ex, rep, { extra: [rep.knees[0] < 1 && `knee touches ${rep.knees[0]}`, rep.foot[0] < -0.3 && `foot drags ${rep.foot[0]}`] });
