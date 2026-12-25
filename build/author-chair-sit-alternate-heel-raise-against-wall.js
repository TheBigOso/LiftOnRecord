// Chair Sit Alternate Heel Raise against Wall:
// a wall sit ("chair sit"): back flat on the wall, thighs about horizontal, shins vertical, feet hip
// width, arms hanging by the sides. Holding the sit, the right heel rises onto the ball of the foot and lowers, then the
// left; the pelvis stays still on the wall (root fixed, stillJoints pelvis). Each foot pivots about the ball of the foot
// (b7-19-squat.js). Wall face set 0.3 cm behind the rearmost point of the back (rig shapes, rig v2). Alternating.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const Y = require('./families/b7-19');
const S = require('./families/b7-19-squat');

const ID = 'chair-sit-alternate-heel-raise-against-wall';
const meta = Y.meta({
  id: ID, name: 'Chair Sit Alternate Heel Raise against Wall', aliases: ['Wall sit alternating heel raise', 'Wall sit calf raise', 'Isometric wall squat with heel raises'],
  ref: ['', '', 'Chair Sit Alternate Heel Raise against Wall', false],
  bodyPart: 'Calves', secondary: ['Quadriceps', 'Glutes'], equipment: ['Wall'], difficulty: 'Intermediate', mechanics: 'Isolation (ankle plantarflexion) in an isometric squat', plane: 'Sagittal',
  laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['calves*', 'quads*'], synergist: ['glute_max*'], stabilizer: ['core', 'adductors*', 'hamstrings*'], lengthened: [] },
  notes: { calves: 'Soleus and gastrocnemius lift each heel in turn with the knee bent.', quads: 'Hold the wall sit (isometric).', glute_max: 'Helps hold the hips at knee height.', core: 'Keeps the back flat on the wall.', adductors: 'Keep the knees in line over the feet.', hamstrings: 'Steady the bent knees.' },
  breathing: ['Breathe steadily through the hold; breathe out as each heel rises.', 'About 0.8 s up, 0.8 s down per heel'],
  rx: ['2-3', '8-12 per leg (one continuous hold)', '1-0-1-0', '2-3 times a week', 'Lower the sit toward 90 degrees, pause each heel at the top, then hold a weight'],
  phases: [
    ['setup', 'Wall sit', 0, 0.8, 'natural', 0.5, 'Back flat on the wall, slide down until the thighs are about level and the shins vertical, feet hip width, arms by the sides.'],
    ['rightUp', 'Right heel up', 0.8, 1.6, 'exhale', 0.9, 'Hold the sit and rise onto the ball of the right foot.'],
    ['rightDown', 'Right heel down', 1.6, 2.4, 'inhale', 0.6, 'Lower the right heel to the floor.'],
    ['leftUp', 'Left heel up', 2.4, 3.2, 'exhale', 0.9, 'Rise onto the ball of the left foot; the back stays on the wall.'],
    ['leftDown', 'Left heel down', 3.2, 4.0, 'inhale', 0.6, 'Lower the left heel; keep alternating.'],
    ['reset', 'Wall sit', 4.0, 4.4, 'natural', 0.5, 'Hold the sit; repeat.'],
  ],
  mistakes: [['Sliding up the wall while lifting the heel', 'Keep the hips at the same height; only the heel moves.'], ['Knees caving in', 'Keep the knees over the second toes.'], ['Back peeling off the wall', 'Press the low back and shoulders gently into the wall.'], ['Feet too close to the wall', 'Set the feet so the shins are vertical.']],
  kin: [['Knee flexion', 'About 80-90 degrees held in the wall sit (clinical opinion)', ['goldring2014']], ['Ankle plantarflexion', 'Each heel up about 25-35 degrees of plantarflexion (clinical opinion)'], ['Hip height', 'Hips about level with the knees, held still (clinical opinion)'], ['Tempo', 'About 0.8 s up and 0.8 s down per heel, alternating (clinical opinion)']],
  sources: ['goldring2014'],
  safety: { cautions: ['Use a smooth, clear wall and shoes or a non-slip floor.', 'Knee pain: hold the sit higher (less knee bend) (clinical opinion).', 'High blood pressure: wall sits raise blood pressure; breathe steadily and keep holds short (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Higher sit', 'Fewer raises per hold'], regressions: ['Heel raises standing with the back on the wall'], progressions: ['Deeper sit', 'Both heels together', 'Hold a weight'] },
  camera: 'side', still: ['pelvis'], measure: 'kneeFlexion',
});
const HIPY = 52, FOOTX = 40, UP = 25;
const h = S.squatHold({ hipY: HIPY, footX: FOOTX, stance: 17, toe: 8 });
const poses = { flat: h.pose(0, 0), r1: h.pose(UP / 2, 0), r2: h.pose(UP, 0), l1: h.pose(0, UP / 2), l2: h.pose(0, UP) };
const kf = [[0, 'flat'], [0.8, 'flat'], [1.2, 'r1'], [1.6, 'r2'], [2.0, 'r1'], [2.4, 'flat'], [2.8, 'l1'], [3.2, 'l2'], [3.6, 'l1'], [4.0, 'flat'], [4.4, 'flat']];
const ex = H.module_(meta, h.contacts, poses, Y.keysFrom(kf));
const W0 = L.fk(poses.flat, h.contacts), Wr = L.fk(poses.r2, h.contacts);
const FACE = r1(S.rearX(W0) - 0.3);
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(FACE - 5), 0, 0], size: [10, 180, 160] }];
let knee = [999, -999], drift = 0, wallPen = 0;
const rep = Y.armScan(ex, { planted: [], sides: ['r', 'l'], gap: false, probe: (W, pz, t) => {
  for (const s of ['r', 'l']) { const k = H.kneeOf(W, s); knee = [Math.min(knee[0], k), Math.max(knee[1], k)]; }
  wallPen = Math.max(wallPen, FACE - S.rearX(W));
  const pr = Math.max(0, t < 2.4 ? 1 : 0); void pr;
} });
for (const [n, pr, pl] of [['flat', 0, 0], ['r2', UP, 0], ['l2', 0, UP]]) { const W = L.fk(poses[n], h.contacts); drift = Math.max(drift, h.piv.r.drift(W, 'r', pr), h.piv.l.drift(W, 'l', pl)); }
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(knee[1] - 3), max: Math.ceil(knee[1] + 3) };
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (wall sit)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wr, 'r'))}° on the lifting side`);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (foot flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wr, 'r'))}° (heel ${UP}° up)`);
set('Hip height', 'setup', `Hips ${r1(W0.hip_r.p[1])} cm, knees ${r1(W0.knee_r.p[1])} cm high`); set('Hip height', 'peak', 'Unchanged (pelvis still on the wall)');
set('Tempo', 'setup', '0.8 s hold'); set('Tempo', 'peak', '0.8 s up, 0.8 s down per heel, right then left');
console.log(`Chair Sit Alternate Heel Raise against Wall: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, clear: rep.clear, dorsiR: rep.dorsiR, knee: knee.map(r1), wall: FACE, wallPen: r1(wallPen), drift: r1(drift) })}`);
Y.fail(ID, [rep.floor < -0.5 && 'below the floor', rep.clear.d < -0.5 && `arm into the body ${JSON.stringify(rep.clear)}`, drift > 1 && 'ball of the foot slides', wallPen > 0.5 && 'back into the wall', ...Y.limits(poses)]);
void V;
