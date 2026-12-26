// Sitting Floor Side to Side Leg Raise In Out Crunch:
// seated on a mat leaning back on the hands (planted behind the hips), legs together and hovering.
// Extend the legs out long toward the left diagonal while leaning back, draw the knees in to the chest in the middle as
// the trunk curls up to meet them (the in-out crunch), then extend out toward the right diagonal, and back in; the feet
// never touch down. Bilateral, alternating sides. Seated base and planted hands as author-weighted-leg-extension-crunch.js
// (b8-59 seatKit), without the dumbbell, with the legs swung to the side on the way out.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/b8-59');

const m = H.meta({
  id: 'sitting-floor-side-to-side-leg-raise-in-out-crunch', name: 'Sitting Floor Side to Side Leg Raise In Out Crunch', url: '',
  aliases: ['Seated diagonal in-and-out', 'Side-to-side seated knee tuck', 'Seated in-out crunch, alternating sides'],
  bodyPart: 'Waist (abdominals, obliques)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip and trunk flexion) with the legs extending to alternate diagonals', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*', 'obliques*'], synergist: ['quads*', 'adductors*'], stabilizer: ['triceps*', 'post_deltoid*', 'glute_med*'], lengthened: ['spinal_extensors*'] },
  notes: { core: 'Curls the pelvis and trunk together as the knees come in (Escamilla 2006 for seated knee-ups).', hip_flexors: 'Hold the legs off the floor and draw the knees in.', obliques: 'Control the legs as they swing out to each diagonal.', triceps: 'Prop the trunk on the hands.' },
  breathing: ['Breathe out as the knees come in, breathe in as the legs extend.', 'About 1 s in, 1.2 s out to each side'],
  rx: ['2-3', '8-12 per side', 'Controlled', '2-3 times a week', 'Lift the hands off the floor, then hold a light dumbbell between the feet'],
  phases: [['setup', 'Legs out to the left', 0, 0.6, 'natural', 0.35, 'Sit leaning back on your hands, legs together and extended toward the left diagonal, feet off the floor.'],
    ['in1', 'Knees in, crunch', 0.6, 1.6, 'exhale', 1, 'Breathe out and pull the knees to the chest in the middle, trunk curling up to meet them.'],
    ['outR', 'Legs out to the right', 1.6, 2.8, 'inhale', 0.45, 'Breathe in and push the legs out long toward the right diagonal, leaning back.'],
    ['in2', 'Knees in, crunch', 2.8, 3.8, 'exhale', 1, 'Pull the knees back in to the chest in the middle.'],
    ['outL', 'Legs out to the left', 3.8, 5.0, 'inhale', 0.45, 'Push the legs out long toward the left diagonal; keep the feet off the floor.']],
  mistakes: [['Feet touching down', 'Keep the legs hovering; make the side swing smaller.'], ['Arching the low back as the legs go out', 'Keep the ribs down; stop the legs higher.'], ['Twisting the shoulders instead of moving the legs', 'Keep the chest facing forward; the legs travel side to side.']],
  kin: [['Hip flexion', 'From about 45 degrees (legs out) to 110-120 degrees (knees in) (clinical opinion)', []], ['Side swing', 'Legs reach about 15-20 degrees to each side (clinical opinion)', []], ['Trunk', 'Leaned back about 45-55 degrees, curls up as the knees come in (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Low-back pain: keep the legs higher and the side swing small.', 'Wrist pain: lean back on the forearms instead.'], modify: ['Lean back on the forearms.'], regressions: ['Seated knee tuck without the side swing.'], progressions: ['Hands off the floor.', 'Light dumbbell between the feet.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 55, pitch: 18, label: '3/4' } },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 2.8, label: 'In, then out to the side' }],
  planted: ['arm_r', 'arm_l'], still: ['wrist_r', 'wrist_l'], measure: 'hipFlexion',
});
const S = H.seatKit();
const SIDE = 18;
const out = (side) => ({ lean: 52, curl: 0, side, legs: { flex: 48, knee: 8 } });
const mid = (u, side) => ({ lean: 52 - 14 * u, curl: 22 * u, side: side * (1 - u), legs: { flex: 48 + 66 * u, knee: 8 + 92 * u } });
const inn = { lean: 38, curl: 22, side: 0, legs: { flex: 114, knee: 100 } };
const poses = { outL: S.pose(out(SIDE)), mL: S.pose(mid(0.5, SIDE)), in: S.pose(inn), inH: S.pose(Object.assign({}, inn, { legs: { flex: 116, knee: 101 } })), mR: S.pose(mid(0.5, -SIDE)), outR: S.pose(out(-SIDE)) };
const keyframes = H.kfs([['outL', 0], ['outL', 0.6], ['mL', 1.1], ['in', 1.45], ['inH', 1.6], ['mR', 2.2], ['outR', 2.8], ['mR', 3.3], ['in', 3.65], ['inH', 3.8], ['mL', 4.4], ['outL', 5.0]]);
const ex = H.assemble(m, { contacts: S.contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }] });
const pr = S.probe(ex), Wo = L.fk(poses.outL, S.contacts), Wi = L.fk(poses.in, S.contacts);
const lean = (W) => Math.round(L.V.angle(L.V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.outL.ch.hip_r.flex)}° (legs out)`, `≈${Math.round(poses.inH.ch.hip_r.flex)}° (knees in)`],
  'Side swing': ['–', `Legs ${SIDE}° to each side on the way out (hip adduction / abduction)`],
  Trunk: [`Leaned back ≈${lean(Wo)}° from vertical`, `≈${lean(Wi)}°, spine curled`],
  Tempo: ['Hold 0.6 s', 'About 1 s in, 1.2 s out to each side'],
});
H.finish(ex, m, { pad: 4, extra: pr, fails: pr.foot < 0.8 ? ['feet touch the floor'] : [] });
