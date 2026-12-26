// Seated Side to Side Leg Raise Crunch on Floor:
// seated on a mat leaning back on the hands (planted behind the hips), legs straight and together,
// hovering low in the middle. Raise the straight legs up toward the left while the trunk curls up a little to meet them,
// lower them back to the middle just off the floor, then raise them toward the right. The knees stay straight and the feet
// never touch down. Differs from the in-out version by the straight-leg raise (no knee tuck). Bilateral, alternating.
// Seated base and planted hands: b8-59 seatKit (as author-weighted-leg-extension-crunch.js).
const L = require('./lib');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'seated-side-to-side-leg-raise-crunch-on-floor', name: 'Seated Side to Side Leg Raise Crunch on Floor', url: '',
  aliases: ['Seated straight-leg diagonal raise', 'Seated side leg raise crunch', 'V-sit side-to-side leg lift'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: ['Hip flexors', 'Quadriceps'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Straight-leg hip flexion to alternate diagonals with a small trunk curl', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides', side: 'bilateral',
  muscles: { target: ['hip_flexors*', 'core', 'obliques*'], synergist: ['quads*', 'adductors*'], stabilizer: ['triceps*', 'post_deltoid*', 'glute_med*'], lengthened: ['hamstrings*'] },
  notes: { hip_flexors: 'Lift the long straight legs: a long lever (Andersson 1997 for straight-leg raises).', core: 'Curls the trunk a little to meet the legs and keeps the low back from arching.', obliques: 'Steer the legs to each diagonal and back.', quads: 'Keep the knees straight.' },
  breathing: ['Breathe out as the legs rise, breathe in as they lower.', 'About 1 s up, 1 s down to each side'],
  rx: ['2-3', '8-12 per side', 'Controlled', '2-3 times a week', 'Slower lowering, then hands off the floor'],
  phases: [['setup', 'Legs low in the middle', 0, 0.6, 'natural', 0.35, 'Sit leaning back on your hands, legs straight and together just off the floor.'],
    ['upL', 'Legs up to the left', 0.6, 1.6, 'exhale', 1, 'Breathe out and raise the straight legs up toward the left, curling up a little.'],
    ['downL', 'Lower to the middle', 1.6, 2.6, 'inhale', 0.4, 'Lower the legs back to the middle, just off the floor.'],
    ['upR', 'Legs up to the right', 2.6, 3.6, 'exhale', 1, 'Raise the straight legs up toward the right.'],
    ['downR', 'Lower to the middle', 3.6, 4.6, 'inhale', 0.4, 'Lower to the middle; keep alternating.']],
  mistakes: [['Bending the knees', 'Keep the legs straight; raise them less high if needed.'], ['Feet touching down', 'Stop the legs just off the floor.'], ['Leaning back further to lift the legs', 'Keep the trunk angle; curl slightly toward the legs.']],
  kin: [['Hip flexion', 'From about 50 degrees (legs low) to about 75-85 degrees at the top (clinical opinion)', []], ['Side swing', 'Legs travel about 15-25 degrees to each side (clinical opinion)', []], ['Trunk', 'Leaned back, curls slightly as the legs rise (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', ['andersson1997']]],
  sources: ['andersson1997'],
  safety: { cautions: ['Low-back pain: bend the knees a little and reduce the height.', 'Wrist pain: lean back on the forearms.'], modify: ['Soft knees.'], regressions: ['Seated in-out crunch.'], progressions: ['Hands off the floor.', 'Ankle weights.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 55, pitch: 18, label: '3/4' } },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.6, label: 'Legs up to the side' }],
  planted: ['arm_r', 'arm_l'], still: ['wrist_r', 'wrist_l'], measure: 'hipFlexion',
});
const S = H.seatKit({ ref: { lean: 50, curl: 0, legs: { flex: 40, knee: 6 } } });
const SIDE = 20;
const at = (u, side) => ({ lean: 50 - 8 * u, curl: 14 * u, side: side * u, legs: { flex: 50 + 34 * u, knee: 6, dorsi: 5 } });
const poses = { low: S.pose(at(0, 0)), mL: S.pose(at(0.5, SIDE)), upL: S.pose(at(1, SIDE)), holdL: S.pose(at(1.03, SIDE)), mR: S.pose(at(0.5, -SIDE)), upR: S.pose(at(1, -SIDE)), holdR: S.pose(at(1.03, -SIDE)) };
const keyframes = H.kfs([['low', 0], ['low', 0.6], ['mL', 1.05], ['upL', 1.45], ['holdL', 1.6], ['mL', 2.15], ['low', 2.6], ['mR', 3.05], ['upR', 3.45], ['holdR', 3.6], ['mR', 4.15], ['low', 4.6]]);
const ex = H.assemble(m, { contacts: S.contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }] });
const pr = S.probe(ex), Wl = L.fk(poses.low, S.contacts), Wu = L.fk(poses.upL, S.contacts);
const lean = (W) => Math.round(L.V.angle(L.V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.low.ch.hip_r.flex)}° (legs low)`, `≈${Math.round(poses.holdL.ch.hip_r.flex)}° at the top`],
  'Side swing': ['Middle', `${SIDE}° to each side at the top`],
  Trunk: [`Leaned back ≈${lean(Wl)}° from vertical`, `≈${lean(Wu)}° with a small curl`],
  Tempo: ['Hold 0.6 s', 'About 1 s up, 1 s down to each side'],
});
H.finish(ex, m, { pad: 4, extra: pr, fails: pr.foot < 0.8 ? ['feet touch the floor'] : [] });
