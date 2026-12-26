// Lying Legs Extension Abduction:
// supine on a mat, palms planted beside the hips (arm contacts), knees drawn in over the hips (hips and knees bent about
// 100 degrees). Extend both legs up to about vertical, open them out to the sides into a wide V, close them, and bend the
// knees back in over the hips. Bilateral and symmetric; the pelvis stays on the mat. Lying base: b6-20 supineHands (as
// author-lying-abduction.js).
const F = require('./families/b7-29');
const { L, V, r1, H } = F;
const B = require('./families/b6-20');

const meta = F.meta({
  id: 'lying-legs-extension-abduction', name: 'Lying Legs Extension Abduction', url: '',
  aliases: ['Supine tuck, extend and open', 'Lying leg extension to V abduction', 'Supine knee tuck to straddle'],
  bodyPart: 'Hips (abductors and adductors)', secondary: ['Hip flexors', 'Core', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Compound (hip and knee)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['glute_med*', 'adductors*'], synergist: ['hip_flexors*', 'quads*'], stabilizer: ['core'], lengthened: ['adductors*'] },
  notes: { 'glute_med*': 'Start each opening of the legs (clinical opinion; with the legs vertical gravity loads them lightly).', 'adductors*': 'Control the opening as gravity pulls the legs apart and squeeze them back together (clinical opinion).', 'hip_flexors*': 'Hold the legs up over the hips (Andersson 1997: hip flexor work rises when the legs are unsupported).', 'quads*': 'Straighten the knees for the extension.', core: 'Keeps the pelvis and low back quiet on the mat while the legs move (Andersson 1997).' },
  breathing: ['Exhale as the legs extend and as they close; inhale as they open and as the knees come back in.', 'About 1 s per movement'],
  rx: ['2-3', '8-12', '1 s extend, 1.2 s open, 1.2 s close, 1 s tuck', '2-3 times a week', 'Slower tempo, a pause in the open V, then light ankle weights'],
  phases: [['setup', 'Knees in', 0, 0.7, 'natural', 0.25, 'Lie on your back, arms by your sides, knees drawn in over the hips.'],
    ['extend', 'Extend up', 0.7, 1.8, 'exhale', 0.7, 'Straighten both legs up toward the ceiling.'],
    ['open', 'Open', 1.8, 3.3, 'inhale', 0.9, 'Open the straight legs out into a wide V, slowly; pause.'],
    ['close', 'Close', 3.3, 4.6, 'exhale', 0.8, 'Squeeze the legs back together over the hips.'],
    ['tuck', 'Knees in', 4.6, 5.6, 'inhale', 0.4, 'Bend the knees back in over the hips.'],
    ['reset', 'Reset', 5.6, 6.2, 'natural', 0.25, 'Keep the low back on the mat and repeat.']],
  mistakes: [['Low back arching off the mat', 'Keep the ribs down; open the legs only as far as the pelvis stays still.'], ['Letting the legs drop apart quickly', 'Control the opening; about 1 s.'], ['Swinging the legs', 'Move smoothly through each position.']],
  kin: [['Hip flexion', 'Knees in about 100 degrees, legs about vertical when extended (clinical opinion)'], ['Hip abduction', 'A wide V, about 30-40 degrees per leg (clinical opinion)'], ['Knee flexion', 'About 100 degrees in the tuck, straight when extended (clinical opinion)'], ['Pelvis', 'Still on the mat; supine leg work loads the hip flexors and abdominals (Andersson 1997)', ['andersson1997']], ['Tempo', 'About 1 s per movement (clinical opinion)']],
  sources: ['andersson1997'],
  safety: { cautions: ['If the low back arches, keep the legs higher or the knees softer.'], modify: ['Hands under the buttocks help keep the pelvis tilted back.', 'Pregnancy, postpartum or diastasis recti: get cleared first.'], regressions: ['Extend and tuck only.', 'Smaller V.'], progressions: ['Pause 2 s in the open V.', 'Light ankle weights.'] },
  camera: 'threeQuarter', planted: ['arm_r', 'arm_l'], still: ['pelvis', 'spine_t6'], props: [F.MAT(-10, 190, 70)],
});

const { base, HC } = B.supineHands({ kneeFlex: 0 });
const UP = 84, ABD = 34;
const at = (o) => B.legs(base, Object.assign({ rot: 0 }, o));
const P = {
  tuck: at({ flex: 100, abd: 3, knee: 105, dorsi: -10 }),
  t1: at({ flex: 95, abd: 1, knee: 70, dorsi: -9 }), t2: at({ flex: 89, abd: 0, knee: 30, dorsi: -8 }),
  up: at({ flex: UP, abd: -2, knee: 3, dorsi: -8 }), o50: at({ flex: UP - 1, abd: ABD * 0.5, knee: 3, dorsi: -8 }), open: at({ flex: UP - 2, abd: ABD, knee: 3, dorsi: -8 }), openH: at({ flex: UP - 2, abd: ABD + 2, knee: 3, dorsi: -8 }),
};
const keyframes = F.keys([['tuck', 0], ['tuck', 0.7], ['t1', 1.05], ['t2', 1.4], ['up', 1.8], ['o50', 2.4], ['open', 2.9], ['openH', 3.3], ['o50', 3.95], ['up', 4.6], ['t2', 4.95], ['t1', 5.25], ['tuck', 5.6], ['tuck', 6.2]]);
const ex = H.module_(meta, HC, P, keyframes);
const rep = F.CA.scan(ex, { gap: (W) => B.legGap(W).d });
const Wt = L.fk(P.tuck, HC), Wo = L.fk(P.openH, HC);
const vee = (W) => V.angle(V.sub(W.ankle_r.p, W.hip_r.p), V.sub(W.ankle_l.p, W.hip_l.p));
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${P.tuck.ch.hip_r.flex}° (knees in)`); set('Hip flexion', 'peak', `≈${UP}° (legs about vertical)`);
set('Hip abduction', 'setup', 'Legs together'); set('Hip abduction', 'peak', `${P.openH.ch.hip_r.abd}° per leg; ≈${Math.round(vee(Wo))}° between the legs`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', '≈3° (straight)');
set('Pelvis', 'setup', 'On the mat'); set('Pelvis', 'peak', `Unchanged (moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Knees in 0.7 s'); set('Tempo', 'peak', '1.1 s extend, 1.5 s open and pause, 1.3 s close, 1 s tuck');
F.finish(ex, rep, { extra: [rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
