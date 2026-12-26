// Narrow Lunge with Wall Supported: facing a wall in a split stance with the
// feet close together side to side (narrow, almost in line), right foot forward, left foot back on its ball; both palms
// rest on the wall at chest height for balance. Lower straight down until the front knee is about 90 degrees and the back
// knee is just above the floor, then rise. Feet and hands stay planted. Authored right leg in front (the player mirrors).
const M = require('./families/b7-32');
const { L, H } = M;
const { r1, clone } = L;
const { makeSingle } = require('./families/single');

const meta = M.meta({
  id: 'narrow-lunge-with-wall-supported', name: 'Narrow Lunge with Wall Supported', url: '',
  aliases: ['Wall-supported narrow split squat', 'Inline split squat with wall support'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)'], equipment: ['Body weight', 'Wall'], cam: 'side',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'calves_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensors lower and raise the body.', glute_max_r: 'Front-leg hip extensor.', adductors_r: 'The narrow stance asks more of the adductors to keep the knee in line (clinical opinion).', hamstrings_r: 'Steady the front knee.', calves_r: 'Steady the front shin.', glute_med_r: 'Keeps the pelvis level on the narrow base; the wall takes some of the balance demand.', core: 'Keeps the trunk tall.', calves_l: 'The back calf holds the heel up.', hip_flexors_l: 'Rear-leg hip flexors lengthen at the bottom.' },
  breathing: { pattern: 'Inhale as you lower, exhale as you rise.', cadence: 'About 2 s down, 1.5 s up' },
  rx: { reps: '10-12 per leg', progression: 'Lighter touch on the wall, then no wall' },
  phases: [
    { id: 'setup', label: 'Split stance at the wall', end: 0.8, cue: 'Face the wall, feet almost in line, right foot forward, palms on the wall at chest height.', w: 0.12 },
    { id: 'lower', label: 'Lower', end: 2.8, breath: 'inhale', cue: 'Lower straight down, front knee over the foot, back knee toward the floor.', w: 0.7 },
    { id: 'hold', label: 'Bottom', end: 3.1, cue: 'Back knee just above the floor; the hands only steady you.', w: 0.8 },
    { id: 'rise', label: 'Rise', end: 4.6, breath: 'exhale', cue: 'Drive through the front foot back to the top.', w: 1 },
    { id: 'reset', label: 'Reset', end: 5.4, cue: 'Stay in the stance; repeat, then switch legs.', w: 0.12 },
  ],
  mistakes: [['Pulling on the wall', 'Keep the hands light; the legs do the work.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Leaning into the wall', 'Stay tall; the body moves straight down.'], ['Front heel lifting', 'Keep the weight through the front heel.']],
  kin: [['Stance length', 'About one leg length front to back (Song 2023); feet a few cm apart side to side', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Hands', 'Palms on the wall for balance only (clinical opinion)', []], ['Tempo', 'Controlled, about 2 s down (clinical opinion)', []]],
  safety: { modify: ['Knee pain: shorten the depth.'], regressions: ['Wider stance split squat at the wall.'], progressions: ['One hand on the wall.', 'No wall.', 'Hold dumbbells.'] },
  act: { quads_r: [0.1, 0.85], glute_max_r: [0.08, 0.7], adductors_r: [0.08, 0.45], hamstrings_r: [0.06, 0.35], calves_r: [0.12, 0.3], glute_med_r: [0.1, 0.4], core: [0.12, 0.3], calves_l: [0.15, 0.3] },
  props: [{ id: 'wall', kind: 'wall', center: [100, 0, 0], size: [10, 200, 160] }],
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: ['toe_l'], plantedContacts: ['leg_r', 'ball_l', 'arm_r', 'arm_l'], measure: { name: 'kneeFlexion', min: 85, max: 105 } },
});

const HALF = 4.5; // narrow: ankle centres 9 cm apart side to side
const F = makeSingle({ toe: 4, half: HALF });
const FRONT = 40, BACK = -40;
const S = F.split('r', FRONT, BACK, { kneeTop: 18, pitchTop: -6, pitchBottom: -8 });
const arms = [H.wallHand('r'), H.wallHand('l')];
const contacts = [...F.contacts, ...arms];
// hands: set from the half-depth pose so the elbows stay bent at the top and the bottom
const Wm = F.fk(F.pose(S.at(0.5)));
const HAND = H.wallHandTargets(Wm.shoulder_r.p, { flex: 55, drop: 8 });
function P(s) {
  let q = F.pose(clone(s));
  q.ch.sc_r = { protract: 6, elevate: 2 }; q.ch.sc_l = { protract: 6, elevate: 2 };
  for (const c of arms) { const sd = c.id.slice(-1); q = H.fitArm(q, sd, c, HAND[sd], H.WALL_ARM_GUESS(sd)); delete q.__cost; q.ik[c.id] = { target: HAND[sd].slice(), weight: 1 }; }
  return q;
}
const poses = { top: P(S.top), d25: P(S.at(0.25)), d50: P(S.at(0.5)), d75: P(S.at(0.75)), bottom: P(S.bottom), settle: P(S.at(0.98)), r50: P(S.at(0.5)) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.3, pose: 'd25' }, { t: 1.8, pose: 'd50' }, { t: 2.3, pose: 'd75' }, { t: 2.8, pose: 'bottom' },
  { t: 2.95, pose: 'settle' }, { t: 3.1, pose: 'bottom' }, { t: 3.85, pose: 'r50' }, { t: 4.6, pose: 'top' }, { t: 5.4, pose: 'top' }];
const ex = M.module_(meta, contacts, poses, keyframes);
const face = Math.max(...Object.values(poses).map((p) => H.wallFaceX(p, contacts)));
ex.props[0].center = [r1(face + 5), 0, 0];
const rep = H.loopReport(ex, { planted: ['leg_r', 'ball_l', 'arm_r', 'arm_l'] });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const set = M.setKin(ex);
set('Stance length', 'setup', `${FRONT - BACK} cm front to back, ankle centres ${2 * HALF} cm apart side to side`); set('Stance length', 'peak', 'Unchanged');
set('Front knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Front knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`); set('Back knee', 'peak', `${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Hands', 'setup', `Palms on the wall ${r1(HAND.r[1])} cm up, wall face ${r1(face - FRONT)} cm in front of the front ankle`); set('Hands', 'peak', `Elbows ≈${Math.round(poses.top.ch.elbow_r.flex)}° at the top, ≈${Math.round(poses.bottom.ch.elbow_r.flex)}° at the bottom`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.5 s up');
console.log(`Narrow Lunge with Wall Supported: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands or feet slide'); process.exitCode = 1; }
