// Assisted Chin-up (low bar position):
// a pull-up bar set low, about 1 m up. Sit under it with the legs straight out in front,
// heels on the floor, arms straight overhead with an underhand grip about shoulder width. Pull the chin over the bar while
// the heels stay down; the hips leave the floor and the body ends in a straight incline from the heels to the shoulders;
// lower back to sitting with straight arms. Hands planted on the bar, heels planted (toes up). Built by build/families/b8-24-bar.js (author-ring-self-assisted-pull-up.js body keys with
// the bar and underhand grip of author-chin-up.js). Bilateral.
const K = require('./families/b8-24');
const { L, V, r1, both } = K;
const B = require('./families/b8-24-bar');
const ID = 'assisted-chin-up-low-bar-position', ENV = (k, d) => +(process.env[k] ?? d);
const meta = K.meta({
  id: ID, name: 'Assisted Chin-up (low bar position)', url: '', refTitle: 'Assisted Chin-up (low bar position)',
  aliases: ['Low bar chin-up, heels down', 'Seated low-bar chin-up', 'Heel-supported chin-up'], bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Thighs (quadriceps)'], equipment: ['Pull-up bar (low)'],
  mechanics: 'Compound (vertical pull with leg assistance)', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: both('lats', 'biceps'), synergist: both('rhomboids_midtrap', 'post_deltoid', 'forearm_flexors', 'glute_max', 'hamstrings'), stabilizer: ['core', ...both('infraspinatus')] },
  act: { lats: [0.1, 0.6], biceps: [0.1, 0.65], rhomboids_midtrap: [0.08, 0.45], post_deltoid: [0.06, 0.3], forearm_flexors: [0.15, 0.45], glute_max: [0.08, 0.4], hamstrings: [0.08, 0.35], core: [0.1, 0.35], infraspinatus: [0.05, 0.2] },
  notes: { lats: 'Pull the upper arms down toward the trunk (Youdas 2010).', biceps: 'Bend the elbows; the underhand grip loads them more (Youdas 2010).', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms back.', forearm_flexors: 'Grip the bar.', glute_max: 'Lifts the hips into a straight line as you rise.', hamstrings: 'Press the heels into the floor to help lift the hips.', core: 'Holds the body straight from the heels to the shoulders.', infraspinatus: 'Steadies the shoulder.' },
  breathing: { pattern: 'Breathe out as you pull up, breathe in as you lower.', cadence: 'About 1.3 s up, 0.4 s hold, 2 s down' },
  rx: { sets: '3', reps: '6-12', tempo: '1-1-2-0', progression: 'Bar higher, then the squat-position chin-up, then a negative chin-up' },
  phases: [
    { id: 'setup', label: 'Sit under the bar', end: 0.8, cue: 'Sit under the bar, legs straight in front, heels on the floor, arms straight overhead, palms facing you.', w: 0.2 },
    { id: 'pull', label: 'Pull up', end: 2.1, breath: 'exhale', cue: 'Pull the chin over the bar; the hips lift until the body is straight from the heels to the shoulders.', w: 1 },
    { id: 'top', label: 'Chin over the bar', end: 2.5, breath: 'hold', cue: 'Elbows down by the ribs, chest up.', w: 0.9 },
    { id: 'lower', label: 'Lower slowly', end: 4.5, breath: 'inhale', cue: 'Lower under control back to sitting with straight arms.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Arms straight; repeat.', w: 0.2 },
  ],
  mistakes: [['Hips sagging at the top', 'Squeeze the glutes; straight line from heels to shoulders.'], ['Shrugging at the top', 'Shoulders down, away from the ears.'], ['Dropping back to the floor', 'Lower slowly to straight arms.'], ['Bending the knees to push', 'Keep the legs straight; the heels only anchor.']],
  kin: [['Elbow flexion', 'Straight at the bottom, deeply bent at the top (Youdas 2010)', ['youdas2010']], ['Body line', 'Sitting at the bottom; straight incline from the heels to the shoulders at the top (clinical opinion)'], ['Chin height', 'Chin over the bar at the top (standard technique)'], ['Tempo', 'About 1.3 s up, 2 s down (clinical opinion)']],
  sources: ['youdas2010'],
  safety: { cautions: ['Check that the bar is secure and will not roll.', 'Use a mat under the hips.'], modify: ['Bend the knees a little (feet flat).'], regressions: ['Underhand inverted row with bent knees.'], progressions: ['Squat-position assisted chin-up.', 'Negative chin-up.', 'Full chin-up.'] },
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const GH = ENV('GH', 115);
const WTy = GH - 7.2;
const SH_B = r1(WTy - Math.sqrt(Math.max(0, L.reach(12) ** 2 - 25 - 9)));
const RISE = ENV('RISE', 46), TX = ENV('TX', -15);
const k = (sx, dy, lean, sc, spine, neck, legKnee) => ({ sx, sy: SH_B + dy, lean, sc, spine, neck, legKnee });
const LB = ENV('LB', 12), LT = ENV('LT', 40);
const keys = {
  bottom: k(-4, 1.5, LB, { protract: 4, elevate: 24 }, 2, 0),
  m1: k(-7, 12, LB + (LT - LB) * 0.3, { protract: 0, elevate: 10 }, 0, -2),
  m2: k(-15, 25, LB + (LT - LB) * 0.6, { protract: -8, elevate: 2 }, -2, -6),
  m3: k(-18, 37, LB + (LT - LB) * 0.85, { protract: -12, elevate: -4 }, -2, -6, 18),
  top: k(TX, RISE, LT, { protract: -14, elevate: -8 }, -2, -3, 9),
};
const kf = [['bottom', 0], ['bottom', 0.8], ['m1', 1.2], ['m2', 1.55], ['m3', 1.85], ['top', 2.1], ['top', 2.5], ['m3', 2.9], ['m2', 3.4], ['m1', 3.95], ['bottom', 4.5], ['bottom', 5.0]];
const R = B.lowBarChin(meta, { GH, GZ: 17, feet: 'heels', FX: ENV('FX', 62), HALF: 10, TOE: 6, heelPitch: ENV('HP', -60), keys, keyframes: kf, legPole: [0, 1, 0.1] });
const { ex, poses, contacts } = R;
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts);
const chin = K.H.bottomOf(Wt, 'jaw') - GH;
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(B.elbowOf(Wb))} (arms straight overhead)`, `${K.deg(B.elbowOf(Wt))} at the top`);
set('Body line', `Sitting, trunk ${K.deg(R.lean(Wb))} back from vertical; hips ${r1(Math.min(K.H.bottomOf(Wb, 'buttock_r'), K.H.bottomOf(Wb, 'pelvis')))} cm off the floor`, `Heels-to-shoulders incline ${K.deg(90 - Math.atan2(Wt.shoulder_r.p[1] - Wt.ankle_r.p[1], Wt.ankle_r.p[0] - Wt.shoulder_r.p[0]) * 180 / Math.PI)} from vertical; knees ${K.deg(K.H.kneeOf(Wt, 'r'))}`);
set('Chin height', `Chin ${Math.round(GH - K.H.bottomOf(Wb, 'jaw'))} cm below the bar (bar ${GH} cm up)`, `Chin ${r1(chin)} cm over the bar`);
set('Tempo', 'Sit 0.8 s', '1.3 s up, 0.4 s hold, 2 s down, 0.5 s reset');
K.done(ex, ID, { measure: 'rootTravel', bad: [R.out.gripErr > 1 && `grip off the bar ${R.out.gripErr}`, R.out.bar.d < 0.3 && `body through the bar ${JSON.stringify(R.out.bar)}`, chin < 0 && 'chin below the bar'].filter(Boolean) });
console.log('  SH_B', SH_B, 'chin', r1(chin), 'grip', R.out.gripErr.toFixed(2), 'bar', JSON.stringify(R.out.bar), 'knee', Math.round(K.H.kneeOf(Wb, 'r')), '->', Math.round(K.H.kneeOf(Wt, 'r')), 'hips', r1(Math.min(K.H.bottomOf(Wb, 'buttock_r'), K.H.bottomOf(Wb, 'pelvis'))), 'FT', JSON.stringify(R.FT.r));
