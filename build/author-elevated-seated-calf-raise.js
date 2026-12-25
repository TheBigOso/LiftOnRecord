// Elevated Seated Calf Raise:
// body-weight seated calf raise with the balls of the feet on a low step (8 cm) so the heels can drop below
// it. Seated on the end of a 45 cm bench, trunk tall, feet hip width with the shins about vertical, hands resting on the
// lower thighs. From the heels lowered below the step, roll up onto the balls of the feet as high as possible, pause,
// lower slowly into the stretch. Each foot pivots about a fixed point under the ball of the foot (b4-calvesglutes
// ballPivot); the pelvis stays on the bench (seated set-up of author-seated-dumbbell-calf-raise.js). Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const G3 = require('./families/gear-g3attach');
const B8 = require('./families/b8-57');

const meta = B8.bm({
  id: 'elevated-seated-calf-raise', name: 'Elevated Seated Calf Raise', url: '',
  aliases: ['Seated calf raise on a step', 'Bodyweight seated calf raise (feet elevated)', 'Seated deficit heel raise'], bodyPart: 'Calves', secondary: [],
  equipment: ['Body weight', 'Flat bench', 'Step or low box (8 cm)'], difficulty: 'Beginner', mechanics: 'Isolation (ankle plantarflexion with the knees bent)', camera: 'threeQuarter',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['core', 'quads*'], lengthened: ['calves*'] },
  notes: { 'calves*': 'With the knees bent the soleus does most of the lifting; the step lets the heels drop for a longer range (Hebert-Losier 2012; Kinoshita 2023).', core: 'Holds the trunk tall (clinical opinion).', 'quads*': 'Steady the thighs (clinical opinion).' },
  breathing: ['Exhale as you rise, inhale as you lower.', 'About 1 s up, 0.8 s pause, 1.8 s down'],
  rx: ['2-3', '15-25', '1-1-2-0', '3-5 times a week', 'Press down on the knees with the hands, then hold a dumbbell on the thighs'],
  phases: [['setup', 'Heels down', 0, 0.8, 'natural', 0.2, 'Sit tall on the end of a bench, balls of the feet on a low step, heels lowered below it, hands on the thighs.'],
    ['rise', 'Rise', 0.8, 1.8, 'exhale', 1, 'Roll up onto the balls of the feet as high as you can.'],
    ['hold', 'Pause', 1.8, 2.6, 'hold', 1, 'Pause and squeeze the calves.'],
    ['lower', 'Lower', 2.6, 4.4, 'inhale', 0.4, 'Lower slowly until the heels sink below the step.'],
    ['reset', 'Stretch', 4.4, 5.0, 'natural', 0.2, 'Feel the stretch, then repeat.']],
  mistakes: [['Bouncing out of the stretch', 'Pause at the bottom, then rise.'], ['Rolling to the outside of the feet', 'Push through the big and second toes.'], ['Leaning back', 'Sit tall with the shins about vertical.']],
  kin: [['Ankle plantarflexion', 'From heels below the step to a full rise (Hebert-Losier 2012)', ['heberlosier2012']], ['Heel height', 'Heels travel through the full range (clinical opinion)'], ['Knee', 'About 90 degrees, shins vertical (Kinoshita 2023)', ['kinoshita2023']], ['Tempo', 'About 1 s up, 0.8 s pause, 1.8 s down (clinical opinion)']],
  sources: ['kinoshita2023', 'heberlosier2012'],
  safety: { cautions: ['Achilles pain: do not drop the heels as far.'], modify: ['Smaller range, feet flat on the floor.'], regressions: ['Seated calf raise, feet on the floor.'], progressions: ['Dumbbells on the thighs.', 'One leg at a time.'] },
  props: [], still: ['pelvis'],
});

const TOE = 6, HALF = 12, P_LOW = -20, P_TOP = 28, SEAT_H = 45, SEAT_OFF = -2.8, STEP = 8;
const BENCH = { id: 'bench', kind: 'bench', center: [-40, 0, 0], size: [110, 45, 30] }, SEAT_END = BENCH.center[0] + BENCH.size[0] / 2;
const yawOf = (s) => (s === 'r' ? -TOE : TOE);
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yawOf(s)), pole: [1, 0.2, s === 'r' ? 0.35 : -0.35] }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const seatY = (W) => Math.min(...['buttock_r', 'buttock_l', 'pelvis'].map((id) => H.bottomOf(W, id)));
let p = clone(st); delete p.ik;
Object.assign(p.ch, { spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: { rot: 0, flex: 1, latFlex: 0 }, spine_t6: { rot: 0, flex: 1, latFlex: 0 },
  hip_r: { flex: 88, abd: 8, rot: -6 }, hip_l: { flex: 88, abd: 8, rot: -6 }, knee_r: { flex: 90 }, knee_l: { flex: 90 }, neck_c7: { rot: 0, flex: 6 }, head_c1: { rot: 0, flex: 6 } });
p.root.pos = [SEAT_END - 20, 55, 0]; p.root.rot = { pitch: -4 };
p = L.solvePose(p, ['root.pos.1'], [(W) => [(seatY(W) - SEAT_H - SEAT_OFF) * 3]]).pose;
const W0 = L.fk(p);
let FX = r1(W0.knee_r.p[0]);
{ let a = W0.hip_r.p[0] + 20, b = W0.hip_r.p[0] + 70; for (let i = 0; i < 40; i++) { const x = (a + b) / 2, q = clone(p); q.ik = { leg_r: { target: [x, L.ANKLE_H + STEP, HALF], weight: 1 } }; const W = L.fk(q, contacts); if (W.knee_r.p[0] > x) a = x; else b = x; } FX = r1((a + b) / 2); }
const ball = { r: F.ballPivot([FX, L.ANKLE_H + STEP, HALF], yawOf('r')), l: F.ballPivot([FX, L.ANKLE_H + STEP, -HALF], yawOf('l')) };
// step: its back edge just behind the ball of the foot, the forefoot resting on it, the heels free to drop
const STEP_PROP = { id: 'step', kind: 'box', center: [r1(ball.r.B[0] + 7), 0, 0], size: [16, STEP, 60] };
function poseAt(pitch) {
  let q = clone(p); q.ik = {};
  for (const s of ['r', 'l']) q.ik[`leg_${s}`] = { target: ball[s].ankleFor(pitch), weight: 1, handRot: ball[s].rotFor(pitch) };
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), q.ik[`leg_${s}`].target, { handRot: q.ik[`leg_${s}`].handRot, rot: -6, abd: 8 });
  const fk = clone(q); fk.ik = {}; for (const s of ['r', 'l']) fk.ik[`leg_${s}`] = q.ik[`leg_${s}`];
  const hq = G3.handsOnThighs(L.groundPose ? q : q, { at: 0.72, up: 8.5 });
  for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) q.ch[`${j}_${s}`] = clone(hq.ch[`${j}_${s}`]);
  return q;
}
const N = 10, poses = {};
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(P_LOW + (P_TOP - P_LOW) * i / N));
poses.top2 = poseAt(P_TOP + 0.6);
const keyframes = F.raiseKeys(N, { hold: 2.2 });
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [BENCH, STEP_PROP];
let ballDrift = 0, heel = [1e9, -1e9], pelvisDrift = 0, stepGap = 1e9;
const Wp0 = L.fk(poses.p0, contacts);
const rep = H.loopReport(ex, { probe: (W) => {
  for (const s of ['r', 'l']) ballDrift = Math.max(ballDrift, ball[s].drift(W, s));
  const hy = ball.r.heelY(W, 'r'); heel = [Math.min(heel[0], hy), Math.max(heel[1], hy)];
  pelvisDrift = Math.max(pelvisDrift, V.len(V.sub(W.pelvis.p, Wp0.pelvis.p)));
  // the heel part of the foot must not sink into the step top
  const g = R.shapeWorld(W, L.rig.shapes.find((x) => x.id === 'foot_r')); const back = V.add(g.c, V.scale(g.axes[0], -1)); if (back[0] > STEP_PROP.center[0] - 8) stepGap = Math.min(stepGap, back[1] - STEP);
} });
const Wt = L.fk(poses[`p${N}`], contacts), Wb = L.fk(poses.p0, contacts);
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `Heels ${-P_LOW}° below level (ankle ≈${Math.round(H.dorsiOf(Wb, 'r'))}° dorsiflexed)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° plantarflexed (feet ${P_TOP}° heel-up)`);
set('Heel height', 'setup', `Heel ${r1(STEP - heel[0])} cm below the step top`); set('Heel height', 'peak', `Heel rises ${r1(heel[1] - heel[0])} cm`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° (knees ${r1(Wt.knee_r.p[1] - Wb.knee_r.p[1])} cm higher)`);
set('Tempo', 'setup', 'Heels down 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s pause, 1.8 s down, 0.6 s stretch');
ex.checks.measure = { name: 'rootTravel', min: 0, max: 1 };
console.log(`Elevated Seated Calf Raise: wrote ${L.write(ex)}  FX ${FX}\n  ${JSON.stringify(rep)} ballDrift ${ballDrift.toFixed(3)} heel ${heel.map(r1)} pelvisDrift ${pelvisDrift.toFixed(3)} stepGap ${r1(stepGap)}`);
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
if (pelvisDrift > 0.05) { console.error('FAIL: pelvis moves on the bench'); process.exitCode = 1; }
if (rep.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
const lv = require('./families/b6-14').limitViol(ex); if (lv.length) { console.error('FAIL limits', lv.slice(0, 4)); process.exitCode = 1; }
const ll = require('./families/b6-14').legLimitScan(ex); if (ll.length) { console.error('FAIL leg limits', ll.slice(0, 3)); process.exitCode = 1; }
