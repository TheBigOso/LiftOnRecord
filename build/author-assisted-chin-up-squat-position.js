// Assisted Chin-up (squat position):
// a low pull-up bar at about chest height. Squat down under it, feet flat a little in front,
// arms straight overhead with an underhand grip about shoulder width. Pull with the arms while the legs push just enough
// to help, until the chin is over the bar, then lower under control back to the squat with straight arms. Hands planted on
// the bar, feet planted flat. Built by build/families/b8-24-bar.js (author-ring-self-assisted-pull-up.js body keys with
// the bar and underhand grip of author-chin-up.js). Bilateral.
const K = require('./families/b8-24');
const { L, V, r1, both } = K;
const B = require('./families/b8-24-bar');
const ID = 'assisted-chin-up-squat-position', ENV = (k, d) => +(process.env[k] ?? d);
const meta = K.meta({
  id: ID, name: 'Assisted Chin-up (squat position)', url: '', refTitle: 'Assisted Chin-up (squat position)',
  listing: 'Animated GIF page, movement reference only (the page could not be read from the authoring environment; the movement is taken from the exercise name and standard coaching practice).',
  aliases: ['Squat-assisted chin-up', 'Low bar chin-up with leg assist', 'Feet-down chin-up'], bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Thighs (quadriceps)'], equipment: ['Pull-up bar (low)'],
  mechanics: 'Compound (vertical pull with leg assistance)', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: both('lats', 'biceps'), synergist: both('rhomboids_midtrap', 'post_deltoid', 'forearm_flexors', 'quads', 'glute_max'), stabilizer: ['core', ...both('infraspinatus', 'calves')] },
  act: { lats: [0.1, 0.6], biceps: [0.1, 0.65], rhomboids_midtrap: [0.08, 0.45], post_deltoid: [0.06, 0.3], forearm_flexors: [0.15, 0.45], quads: [0.1, 0.45], glute_max: [0.08, 0.35], core: [0.08, 0.25], infraspinatus: [0.05, 0.2], calves: [0.05, 0.15] },
  notes: { lats: 'Pull the upper arms down toward the trunk (Youdas 2010).', biceps: 'Bend the elbows; the underhand grip loads them more (Youdas 2010).', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms back.', forearm_flexors: 'Grip the bar.', quads: 'Push through the feet just enough to help.', glute_max: 'Extends the hips as you rise.', core: 'Keeps the trunk steady.', infraspinatus: 'Steadies the shoulder.', calves: 'Steady the feet.' },
  breathing: { pattern: 'Breathe out as you pull up, breathe in as you lower.', cadence: 'About 1.3 s up, 0.4 s hold, 2 s down' },
  rx: { sets: '3', reps: '6-12', tempo: '1-1-2-0', progression: 'Use the legs less each week, then a negative chin-up, then a full chin-up' },
  phases: [
    { id: 'setup', label: 'Squat under the bar', end: 0.8, cue: 'Squat under the bar, feet flat a little in front of it, arms straight overhead, palms facing you.', w: 0.2 },
    { id: 'pull', label: 'Pull up', end: 2.1, breath: 'exhale', cue: 'Pull with the arms and push lightly with the legs until the chin is over the bar.', w: 1 },
    { id: 'top', label: 'Chin over the bar', end: 2.5, breath: 'hold', cue: 'Elbows down by the ribs, chest up.', w: 0.9 },
    { id: 'lower', label: 'Lower slowly', end: 4.5, breath: 'inhale', cue: 'Lower under control back to the squat with straight arms.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Arms straight; repeat.', w: 0.2 },
  ],
  mistakes: [['Doing it all with the legs', 'Let the arms lead; the legs only help.'], ['Shrugging at the top', 'Shoulders down, away from the ears.'], ['Dropping into the bottom', 'Lower slowly to straight arms.'], ['Knees caving in', 'Knees over the toes.']],
  kin: [['Elbow flexion', 'Straight at the bottom, deeply bent at the top (Youdas 2010)', ['youdas2010']], ['Knee flexion', 'Deep squat at the bottom; the legs straighten as they help (clinical opinion)'], ['Chin height', 'Chin over the bar at the top (standard technique)'], ['Tempo', 'About 1.3 s up, 2 s down (clinical opinion)']],
  sources: ['youdas2010'],
  safety: { cautions: ['Check that the bar is secure and will not roll.', 'Knee pain in the deep squat: set the bar higher.'], modify: ['Bar a little higher for a shallower squat.'], regressions: ['Underhand inverted row.'], progressions: ['Less leg help.', 'Negative chin-up.', 'Full chin-up.'] },
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const GH = ENV('GH', 128);
const WTy = GH - 7.2;
const SH_B = r1(WTy - Math.sqrt(Math.max(0, L.reach(12) ** 2 - 25 - 9)));
const RISE = ENV('RISE', 46), TX = ENV('TX', -15);
const k = (sx, dy, lean, sc, spine, neck) => ({ sx, sy: SH_B + dy, lean, sc, spine, neck });
const keys = {
  bottom: k(-4, 0, 8, { protract: 4, elevate: 24 }, 2, 0),
  m1: k(-6, 12, 8, { protract: 0, elevate: 10 }, 0, -2),
  m2: k(-15, 25, 11, { protract: -8, elevate: 2 }, -3, -6),
  m3: k(-18, 37, 11, { protract: -12, elevate: -4 }, -3, -6),
  top: k(TX, RISE, 10, { protract: -14, elevate: -8 }, -3, -3),
};
const kf = [['bottom', 0], ['bottom', 0.8], ['m1', 1.2], ['m2', 1.55], ['m3', 1.85], ['top', 2.1], ['top', 2.5], ['m3', 2.9], ['m2', 3.4], ['m1', 3.95], ['bottom', 4.5], ['bottom', 5.0]];
const R = B.lowBarChin(meta, { GH, GZ: 17, feet: 'flat', FX: ENV('FX', 14), HALF: 13, TOE: 8, keys, keyframes: kf });
const { ex, poses, contacts } = R;
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts);
const chin = K.H.bottomOf(Wt, 'jaw') - GH;
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(B.elbowOf(Wb))} (arms straight overhead)`, `${K.deg(B.elbowOf(Wt))} at the top`);
set('Knee flexion', `${K.deg(K.H.kneeOf(Wb, 'r'))} in the squat`, `${K.deg(K.H.kneeOf(Wt, 'r'))} at the top`);
set('Chin height', `Chin ${Math.round(GH - K.H.bottomOf(Wb, 'jaw'))} cm below the bar (bar ${GH} cm up)`, `Chin ${r1(chin)} cm over the bar`);
set('Tempo', 'Squat 0.8 s', '1.3 s up, 0.4 s hold, 2 s down, 0.5 s reset');
K.done(ex, ID, { measure: 'rootTravel', bad: [R.out.gripErr > 1 && `grip off the bar ${R.out.gripErr}`, R.out.bar.d < 0.3 && `body through the bar ${JSON.stringify(R.out.bar)}`, chin < 0 && 'chin below the bar'].filter(Boolean) });
console.log('  SH_B', SH_B, 'chin', r1(chin), 'grip', R.out.gripErr.toFixed(2), 'bar', JSON.stringify(R.out.bar), 'knee', Math.round(K.H.kneeOf(Wb, 'r')), '->', Math.round(K.H.kneeOf(Wt, 'r')));
