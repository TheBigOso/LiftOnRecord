// Staggered Leg Glute Bridge:
// supine glute bridge with the feet staggered: the right foot flat close to the hips (knee about 90 degrees at the top,
// the working leg) and the left foot flat about 15 cm further forward with the knee more open, so the right leg does
// most of the work. Press through the heels, lift until knees, hips and shoulders line up, squeeze, lower. Hands planted
// beside the hips. Authored with the right foot back; the player mirrors it. Bridge solve: b6-14 makeBridge with per-foot
// targets (the pelvis roll for a straight line found for the staggered feet).
const B = require('./families/b8-57');
const { L, H, X, r1, deg } = B;
const G = require('./families/gear-g3attach');

const meta = B.bm({
  id: 'staggered-leg-glute-bridge', name: 'Staggered Leg Glute Bridge', url: '',
  aliases: ['Staggered-stance glute bridge', 'B-stance glute bridge', 'Offset-feet hip bridge'],
  mechanics: 'Isolation (hip extension), biased to one leg', laterality: 'Bilateral, asymmetric (staggered)', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['glute_max_l', 'hamstrings*', 'glute_med_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*'] },
  notes: { glute_max_r: 'The back (right) leg carries most of the hip extension (Lehecka 2017; Neto 2020).', glute_max_l: 'The forward leg helps with less load (clinical opinion).', 'hamstrings*': 'Assist hip extension; the forward leg leans more on the hamstrings (Lehecka 2017).', glute_med_r: 'Keeps the pelvis level (Distefano 2009).', core: 'Holds the pelvis square (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).' },
  breathing: ['Exhale as the hips lift, inhale as they lower.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down'],
  rx: ['2-3', '10-15 per side', '1-0.5-2 (up, squeeze, down)', '2-3 times a week', 'Move the front foot further out, then single-leg bridges'],
  phases: [['setup', 'Lie back, feet staggered', 0, 0.8, 'natural', 0.2, 'Lie on your back, right foot flat near the hips, left foot a half step further out, hands by the hips.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 1, 'Press mostly through the right heel and lift the hips until knees, hips and shoulders line up.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'hold', 1, 'Squeeze the glutes; pelvis level and square.'],
    ['down', 'Lower', 2.5, 4.3, 'inhale', 0.25, 'Breathe in and lower slowly.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.2, 'Touch down lightly; repeat, then switch the stagger.']],
  mistakes: [['Pushing evenly through both feet', 'Load the back foot; the front foot only helps.'], ['Pelvis rotating toward the front leg', 'Keep both hip bones level and facing up.'], ['Arching the low back', 'Stop when knees, hips and shoulders line up.']],
  kin: [['Hip extension', 'Lift until knee, hip and shoulder line up (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'Back knee about 90 degrees, front knee more open (clinical opinion)'], ['Stagger', 'Front foot about half a foot length to a foot length further out (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: bring the front foot back a little.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge.'], progressions: ['Single-leg glute bridge.'] },
  planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'],
});

const Bq = X.makeBridge({ kneeTop: 90 });
const STAG = 15;
const feet = { r: Bq.footT('r', Bq.AX), l: Bq.footT('l', Bq.AX + STAG) };
const DP = Bq.topFor(feet);
const poseAt = (f) => Bq.poseAt(f, { feet, dP: DP * 0.96 * f });
const { poses, keyframes } = G.rep(poseAt);
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
B.run(meta, Bq.contacts, poses, keyframes, {
  kin: {
    'Hip extension': [`Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying`, `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`],
    'Knee flexion': [`Right ${deg(H.kneeOf(Wl, 'r'))}, left ${deg(H.kneeOf(Wl, 'l'))}`, `Right ${deg(H.kneeOf(Wt, 'r'))}, left ${deg(H.kneeOf(Wt, 'l'))}`],
    'Stagger': [`Left ankle ${STAG} cm further out than the right`, 'Unchanged (feet planted)'],
    'Tempo': ['Lying 0.8 s', '1.2 s up, 0.5 s squeeze, 1.8 s down'],
  },
});
