// Lying Split Abductor: supine on
// a mat, palms planted beside the hips (arm contacts), both straight legs raised to about vertical with the toes turned out
// (hips externally rotated about 25 degrees). The legs slide apart into a wide split (about 42 degrees per leg), pause
// briefly, and squeeze back together; two reps per loop. Differs from Lying Abduction by the turned-out legs and the wider
// split. Bilateral and symmetric; the pelvis stays on the mat. Lying base: b6-20 supineHands.
const F = require('./families/b7-29');
const { L, V, r1, H } = F;
const B = require('./families/b6-20');

const meta = F.meta({
  id: 'lying-split-abductor', name: 'Lying Split Abductor', url: '',
  aliases: ['Supine turned-out leg split', 'Lying straddle split, toes out', 'Legs-up wide split'],
  bodyPart: 'Hips (abductors and adductors)', secondary: ['Hip flexors', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction and adduction)', plane: 'Frontal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['adductors*', 'glute_med*'], synergist: ['glute_max*', 'hip_flexors*'], stabilizer: ['core', 'quads*'], lengthened: ['adductors*'] },
  notes: { 'adductors*': 'Lengthen to control the wide split and squeeze the legs back together (clinical opinion).', 'glute_med*': 'Start each opening (clinical opinion; with the legs vertical gravity loads the abductors lightly).', 'glute_max*': 'Hold the turn-out (hip external rotation) (clinical opinion; Macadam 2015 on external-rotation work).', 'hip_flexors*': 'Hold the legs up over the hips (Andersson 1997).', core: 'Keeps the pelvis still on the mat (Andersson 1997).', 'quads*': 'Keep the knees straight.' },
  breathing: ['Inhale as the legs open, exhale as you squeeze them together.', 'About 1.5 s each way'],
  rx: ['2-3', '10-15', '1.5 s open, short pause, 1.5 s close', '2-3 times a week', 'A longer pause in the split, then light ankle weights'],
  phases: [['setup', 'Legs up, toes out', 0, 0.6, 'natural', 0.3, 'Lie on your back, arms by your sides; raise both straight legs to vertical and turn the toes out.'],
    ['open', 'Split', 0.6, 2.4, 'inhale', 0.85, 'Slide the legs apart into a wide split, keeping the toes turned out; pause.'],
    ['close', 'Squeeze', 2.4, 4.0, 'exhale', 0.9, 'Squeeze the legs back together over the hips.'],
    ['open2', 'Split again', 4.0, 5.8, 'inhale', 0.85, 'Open again, slowly.'],
    ['close2', 'Squeeze', 5.8, 7.6, 'exhale', 0.9, 'Close and keep the pelvis quiet on the mat.']],
  mistakes: [['Low back arching as the legs open', 'Open only as far as the pelvis stays still.'], ['Losing the turn-out', 'Keep the toes and knees turned out the whole rep.'], ['Dropping into the split', 'Control the opening; about 1.5 s.']],
  kin: [['Hip abduction', 'A wide split, about 40-45 degrees per leg (clinical opinion)'], ['Hip rotation', 'Toes turned out, about 20-30 degrees of external rotation (clinical opinion)'], ['Hip flexion', 'Legs about vertical (clinical opinion)'], ['Pelvis', 'Still on the mat (Andersson 1997)', ['andersson1997']], ['Tempo', 'About 1.5 s each way (clinical opinion)']],
  sources: ['andersson1997', 'macadam2015'],
  safety: { cautions: ['Open only to a comfortable stretch in the inner thighs.'], modify: ['Hands under the buttocks help keep the pelvis tilted back.', 'Bend the knees a little if the hamstrings are tight.'], regressions: ['Smaller split.', 'Legs against a wall (wall slides).'], progressions: ['Pause 3 s in the split.', 'Light ankle weights.'] },
  camera: 'threeQuarter', planted: ['arm_r', 'arm_l'], still: ['pelvis', 'spine_t6'], props: [F.MAT(-10, 190, 70)],
});

const { base, HC } = B.supineHands({ kneeFlex: 0 });
const UP = 84, ABD = 42, ROT = -25;
const at = (abd, flex = UP) => B.legs(base, { flex, abd, rot: ROT, knee: 3, dorsi: -10 });
const P = { up: at(-1), o50: at(ABD * 0.5, UP - 1), open: at(ABD, UP - 2), openH: at(ABD + 2, UP - 2) };
const keyframes = F.keys([['up', 0], ['up', 0.6], ['o50', 1.4], ['open', 2.0], ['openH', 2.4], ['o50', 3.2], ['up', 4.0], ['o50', 4.8], ['open', 5.4], ['openH', 5.8], ['o50', 6.7], ['up', 7.6]]);
const ex = H.module_(meta, HC, P, keyframes);
const rep = F.CA.scan(ex, { gap: (W) => B.legGap(W).d });
const Wo = L.fk(P.openH, HC);
const vee = (W) => V.angle(V.sub(W.ankle_r.p, W.hip_r.p), V.sub(W.ankle_l.p, W.hip_l.p));
const set = H.setKin(ex);
set('Hip abduction', 'setup', 'Legs together'); set('Hip abduction', 'peak', `${P.openH.ch.hip_r.abd}° per leg; ≈${Math.round(vee(Wo))}° between the legs`);
set('Hip rotation', 'setup', `${-ROT}° external (toes out)`); set('Hip rotation', 'peak', 'Unchanged');
set('Hip flexion', 'setup', `≈${UP}°`); set('Hip flexion', 'peak', `≈${UP - 2}°`);
set('Pelvis', 'setup', 'On the mat'); set('Pelvis', 'peak', `Unchanged (moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Legs up 0.6 s'); set('Tempo', 'peak', '1.8 s open and pause, 1.6 s close; two reps in 7.6 s');
F.finish(ex, rep, { extra: [rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
