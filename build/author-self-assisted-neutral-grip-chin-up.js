// Self Assisted Neutral Grip Chin-up:
// parallel (neutral-grip) handles hooked over a pull-up bar set at about head height. Hold
// the handles, palms facing, and bend the knees until the arms are straight overhead, feet flat on the floor a little in
// front. Pull up with the arms, pushing through the legs only as much as needed, until the chin is over the handles; lower
// under control to straight arms. Hands planted on the handles, feet planted flat. Built by build/families/b8-24-bar.js (author-ring-self-assisted-pull-up.js body keys with
// the bar and underhand grip of author-chin-up.js). Bilateral.
const K = require('./families/b8-24');
const { L, V, r1, both } = K;
const B = require('./families/b8-24-bar');
const ID = 'self-assisted-neutral-grip-chin-up', ENV = (k, d) => +(process.env[k] ?? d);
const meta = K.meta({
  id: ID, name: 'Self Assisted Neutral Grip Chin-up', url: '',
  aliases: ['Leg-assisted neutral-grip chin-up', 'Feet-down hammer-grip chin-up', 'Self-assisted parallel-grip pull-up'], bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Thighs (quadriceps)'], equipment: ['Pull-up bar', 'Parallel grip handles'],
  mechanics: 'Compound (vertical pull with leg assistance)', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: both('lats', 'biceps'), synergist: both('rhomboids_midtrap', 'post_deltoid', 'forearm_flexors', 'quads', 'glute_max'), stabilizer: ['core', ...both('infraspinatus', 'calves')] },
  act: { lats: [0.1, 0.6], biceps: [0.1, 0.65], rhomboids_midtrap: [0.08, 0.45], post_deltoid: [0.06, 0.3], forearm_flexors: [0.15, 0.45], quads: [0.1, 0.45], glute_max: [0.08, 0.35], core: [0.08, 0.25], infraspinatus: [0.05, 0.2], calves: [0.05, 0.15] },
  notes: { lats: 'Pull the upper arms down toward the trunk (Youdas 2010).', biceps: 'Bend the elbows together with the brachialis and brachioradialis (neutral grip).', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms back.', forearm_flexors: 'Grip the handles.', quads: 'Push through the feet just enough to help.', glute_max: 'Extends the hips as you rise.', core: 'Keeps the trunk steady.', infraspinatus: 'Steadies the shoulder.', calves: 'Steady the feet.' },
  breathing: { pattern: 'Breathe out as you pull up, breathe in as you lower.', cadence: 'About 1.3 s up, 0.4 s hold, 2 s down' },
  rx: { sets: '3', reps: '6-12', tempo: '1-1-2-0', progression: 'Use the legs less each week, then a negative chin-up, then a full chin-up' },
  phases: [
    { id: 'setup', label: 'Hang with bent knees', end: 0.8, cue: 'Hold the handles, palms facing; bend the knees until the arms are straight, feet flat a little in front.', w: 0.2 },
    { id: 'pull', label: 'Pull up', end: 2.1, breath: 'exhale', cue: 'Pull with the arms, pushing through the legs only as much as needed, until the chin is over the handles.', w: 1 },
    { id: 'top', label: 'Chin over the handles', end: 2.5, breath: 'hold', cue: 'Elbows down in front of the ribs, chest up.', w: 0.9 },
    { id: 'lower', label: 'Lower slowly', end: 4.5, breath: 'inhale', cue: 'Lower under control to straight arms, bending the knees.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Arms straight; repeat.', w: 0.2 },
  ],
  mistakes: [['Doing it all with the legs', 'Let the arms lead; the legs only help.'], ['Shrugging at the top', 'Shoulders down, away from the ears.'], ['Dropping into the bottom', 'Lower slowly to straight arms.'], ['Elbows flaring out', 'Keep the elbows in front, in line with the handles.']],
  kin: [['Elbow flexion', 'Straight at the bottom, deeply bent at the top (Youdas 2010)', ['youdas2010']], ['Knee flexion', 'Knees bent at the bottom, nearly straight at the top (clinical opinion)'], ['Chin height', 'Chin over the handles at the top (standard technique)'], ['Tempo', 'About 1.3 s up, 2 s down (clinical opinion)']],
  sources: ['youdas2010'],
  safety: { cautions: ['Check that the handles sit securely over the bar.', 'Knee pain: set the bar higher so the knees bend less.'], modify: ['Bar higher.'], regressions: ['Neutral-grip inverted row.'], progressions: ['Less leg help.', 'Neutral-grip negative chin-up.', 'Neutral grip chin-up.'] },
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const GH = ENV('GH', 140);
const WTy = GH - 7.2;
const SH_B = r1(WTy - Math.sqrt(Math.max(0, L.reach(12) ** 2 - 25 - 9)));
const RISE = ENV('RISE', 44), TX = ENV('TX', -15);
const k = (sx, dy, lean, sc, spine, neck, legKnee) => ({ sx, sy: SH_B + dy, lean, sc, spine, neck, legKnee });
const keys = {
  bottom: k(-4, 0, 8, { protract: 4, elevate: 24 }, 2, 0),
  m1: k(-6, 12, 8, { protract: 0, elevate: 10 }, 0, -2),
  m2: k(-15, 25, 11, { protract: -8, elevate: 2 }, -3, -6),
  m3: k(-18, 37, 11, { protract: -12, elevate: -4 }, -3, -6),
  top: k(TX, RISE, 10, { protract: -14, elevate: -8 }, -3, -3, ENV('TK', 6)),
};
const kf = [['bottom', 0], ['bottom', 0.8], ['m1', 1.2], ['m2', 1.55], ['m3', 1.85], ['top', 2.1], ['top', 2.5], ['m3', 2.9], ['m2', 3.4], ['m1', 3.95], ['bottom', 4.5], ['bottom', 5.0]];
const R = B.lowBarChin(meta, { GH, GZ: 16, feet: 'flat', FX: ENV('FX', 16), HALF: 12, TOE: 8, keys, keyframes: kf, neutral: true, BAR_DX: 20 });
const { ex, poses, contacts } = R;
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts);
const chin = K.H.bottomOf(Wt, 'jaw') - GH;
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(B.elbowOf(Wb))} (arms straight overhead)`, `${K.deg(B.elbowOf(Wt))} at the top`);
set('Knee flexion', `${K.deg(K.H.kneeOf(Wb, 'r'))} at the bottom`, `${K.deg(K.H.kneeOf(Wt, 'r'))} at the top`);
set('Chin height', `Chin ${Math.round(GH - K.H.bottomOf(Wb, 'jaw'))} cm below the handles (handles ${GH} cm up, 32 cm apart)`, `Chin ${r1(chin)} cm over the handles`);
set('Tempo', 'Hang 0.8 s', '1.3 s up, 0.4 s hold, 2 s down, 0.5 s reset');
K.done(ex, ID, { measure: 'rootTravel', bad: [R.out.gripErr > 1 && `grip off the bar ${R.out.gripErr}`, R.out.bar.d < 0.3 && `body through the bar ${JSON.stringify(R.out.bar)}`, chin < 0 && 'chin below the bar'].filter(Boolean) });
console.log('  SH_B', SH_B, 'chin', r1(chin), 'grip', R.out.gripErr.toFixed(2), 'bar', JSON.stringify(R.out.bar), 'knee', Math.round(K.H.kneeOf(Wb, 'r')), '->', Math.round(K.H.kneeOf(Wt, 'r')));
