// Bodyweight Single Leg Wall Squat:
// back flat against a wall, the right foot planted about 34 cm out from it, the left leg held straight
// out in front (hip flexed about 70 degrees, knee nearly straight), hands on the hips. Slide down the wall on the right leg
// to a half squat (knee about 65 degrees), pause, slide back up. The wall squat builder (b7-33-wall wallHalfSquat, the
// pelvis moving straight down the wall) with the left leg released from its contact and held by its channels.
// Unilateral (right leg works; the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/squat');
const H = require('./families/b7-33');
const Wl = require('./families/b7-33-wall');
const P = require('./families/b8-56');
const HF = +(process.env.HF ?? 70), KF = +(process.env.KF ?? 6);
const m = P.meta({
  id: 'bodyweight-single-leg-wall-squat', name: 'Bodyweight Single Leg Wall Squat', url: '',
  aliases: ['Single-leg wall slide', 'One-leg wall squat', 'Wall-supported single-leg squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Body weight', 'Wall'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip and knee), single leg', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['quads_r'], synergist: ['glute_max_r', 'adductors_r'], stabilizer: ['glute_med_r', 'core', 'calves_r', 'hamstrings_r', 'hip_flexors_l', 'quads_l'] },
  notes: { quads_r: 'Lower and raise the body on one leg against the wall (Lee 2022 compared wall squat variations).', glute_max_r: 'Extends the hip as you slide up.', adductors_r: 'Help extend the hip and steady the knee.', glute_med_r: 'Keeps the pelvis level and the knee over the foot.', core: 'Keeps the back flat against the wall.', calves_r: 'Steady the ankle.', hamstrings_r: 'Co-contract to steady the knee.', hip_flexors_l: 'Hold the left leg up in front.', quads_l: 'Keep the left knee straight.' },
  breathing: ['Inhale as you slide down, exhale as you slide up.', 'About 1.6 s down, 0.4 s pause, 1.3 s up'],
  rx: ['2-3', '6-10 per leg', 'Controlled, short pause at the bottom', '2-3 times a week', 'Go deeper, then hold at the bottom'],
  phases: [['setup', 'Back on the wall, one leg up', 0, 0.8, 'natural', 0.2, 'Back and head against the wall, right foot planted a forearm and hand length out, left leg straight out in front, hands on the hips.'],
    ['lower', 'Slide down', 0.8, 2.4, 'inhale', 0.75, 'Slide down the wall on the right leg until the knee is bent about 60-70 degrees.'],
    ['pause', 'Pause', 2.4, 2.8, 'natural', 0.8, 'Right knee over the ankle, back flat on the wall, left leg still.'],
    ['rise', 'Slide up', 2.8, 4.1, 'exhale', 0.7, 'Press through the right heel and slide back up.'],
    ['reset', 'Reset', 4.1, 4.7, 'natural', 0.2, 'Stand tall against the wall; repeat, then switch legs.']],
  mistakes: [['Right knee caving inward', 'Keep the knee in line with the middle of the foot.'], ['Back peeling off the wall', 'Keep the pelvis, back and head on the wall.'], ['Left leg dropping', 'Hold it straight and still; lower it a little if needed.'], ['Pushing up onto the toes', 'Keep the heel down and press through it.']],
  kin: [['Knee flexion', 'About 60-70 degrees at the bottom (Goldring 2014 set wall squat intensity by knee angle)', ['goldring2014']], ['Hip flexion', 'About 60 degrees against the wall (clinical opinion)'], ['Free leg', 'Straight, held out in front (clinical opinion)'], ['Feet from the wall', 'Knee stays over the ankle (common coaching)'], ['Tempo', 'Controlled slide (clinical opinion)']],
  sources: ['goldring2014', 'lee2022'],
  safety: { cautions: ['Knee pain: slide down less.'], modify: ['Left foot resting lightly on the floor.'], regressions: ['Wall slide half squat on two legs.', 'Smaller range.'], progressions: ['Deeper range.', 'Single-leg wall sit hold at the bottom.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});
const { ex, r, FOOT_X, back, STANCE } = Wl.wallHalfSquat(m, {
  kneeBottom: 65,
  depths: { stand: 0, s33: 0.33, s66: 0.66, bottom: 1, up50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.35, pose: 's33' }, { t: 1.9, pose: 's66' }, { t: 2.4, pose: 'bottom' }, { t: 2.6, pose: 'bottomSettle' }, { t: 2.8, pose: 'bottom' },
    { t: 3.45, pose: 'up50' }, { t: 4.1, pose: 'stand' }, { t: 4.7, pose: 'stand' }],
});
for (const p of Object.values(ex.poses)) {
  p.ik.leg_l = Object.assign({}, p.ik.leg_l, { weight: 0 });
  p.ch.hip_l = { flex: HF, abd: 2, rot: 0 }; p.ch.knee_l = { flex: KF }; p.ch.ankle_l = { dorsi: -15 };
}
ex.checks.plantedContacts = ['leg_r']; ex.checks.stillJoints = ['ankle_r', 'toe_r'];
let footMin = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), ex.contacts); footMin = Math.min(footMin, require('./families/hips').bottomOf(W, 'foot_l')); } }
const Wb = L.fk(ex.poses.bottom, ex.contacts);
H.kin(ex, {
  'Knee flexion': [`${H.deg(F.kneeOf(r.Wt, 'r'))} leaning on the wall`, `${H.deg(F.kneeOf(Wb, 'r'))} at the bottom`],
  'Hip flexion': [H.deg(r.hipTop), `${H.deg(r.hipBottom)} (joint channel)`],
  'Free leg': [`Left hip ${HF}°, knee ${KF}°`, `Unchanged; left foot at least ${r1(footMin)} cm off the floor`],
  'Feet from the wall': [`Right ankle ${r1(FOOT_X - back)} cm in front of the wall face`, 'Unchanged'],
  Tempo: ['On the wall 0.8 s', '1.6 s down, 0.4 s pause, 1.3 s up, 0.6 s reset'],
});
H.finish(ex, m, { pad: 5, fails: [footMin < 5 && `left foot too low ${r1(footMin)}`].filter(Boolean) });
