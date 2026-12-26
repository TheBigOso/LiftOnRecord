// Seated Single Leg Calf Raise on a Chair:
// sitting tall near the front of a chair, feet flat a little wider than the hips, shins about vertical. The
// right hand presses down on the lower right thigh just behind the knee for resistance; the left hand rests on the left
// thigh. The right foot rolls up onto the ball of the foot (about 1 s), pauses and lowers slowly; the right knee and the
// pressing hand rise and fall with the heel while the pelvis stays on the seat and the left foot stays flat (planted).
// The right foot pivots about a fixed point under the ball of the foot. Same set-up as
// author-dumbbell-seated-one-leg-calf-raise.js (b4-calvesglutes.js ballPivot / raiseKeys) on a chair with no dumbbell.
// Authored right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const Y = require('./families/b7-19');

const ID = 'seated-single-leg-calf-raise-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Single Leg Calf Raise on a Chair', aliases: ['Chair one-leg seated heel raise', 'Seated single-leg heel raise', 'Seated calf raise with hand pressure'],
  ref: ['', '', 'Seated Single Leg Calf Raise on a Chair', false],
  bodyPart: 'Calves', secondary: [], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (ankle plantarflexion, knee bent)', plane: 'Sagittal',
  laterality: 'Unilateral', side: 'right',
  muscles: { target: ['calves_r'], synergist: [], stabilizer: ['quads_r', 'core', 'triceps_r'], lengthened: ['calves_r'] },
  notes: { calves_r: 'Soleus does most of the work with the knee bent; the gastrocnemius helps (seated calf raise).', quads_r: 'Steadies the knee as it rises.', core: 'Keeps the trunk tall.', triceps_r: 'Presses the hand down on the thigh for resistance.' },
  breathing: ['Breathe out as the heel rises, breathe in as it lowers.', 'About 1 s up, 2 s down'],
  rx: ['2-3', '15-25 per leg', '1-1-2-0', '3 times a week', 'Press harder with the hand, add a pause at the top, then a dumbbell on the knee'],
  phases: [
    ['setup', 'Heel down', 0, 0.8, 'inhale', 0.2, 'Sit tall near the front of the chair, feet flat, shins vertical. Press the right hand down on the right thigh just behind the knee.'],
    ['rise', 'Heel up', 0.8, 1.8, 'exhale', 0.85, 'Breathe out and roll up onto the ball of the right foot against the hand pressure.'],
    ['top', 'Top', 1.8, 2.6, 'hold', 1, 'Pause high on the ball of the foot; keep the ankle straight, not rolling out.'],
    ['lower', 'Lower', 2.6, 4.4, 'inhale', 0.5, 'Breathe in and lower the heel slowly to the floor.'],
    ['reset', 'Heel down', 4.4, 5.0, 'natural', 0.2, 'Heel down; repeat, then switch legs.'],
  ],
  mistakes: [['Bouncing', 'Lower slowly and pause at the top.'], ['Rolling onto the outside of the foot', 'Press through the big-toe side.'], ['Too little hand pressure', 'Push down firmly enough that the raise is hard by the last reps.'], ['Leaning back', 'Sit tall over the working leg.']],
  kin: [['Ankle plantarflexion', 'Heel up as high as possible, about 30-40 degrees of plantarflexion (clinical opinion)', ['zellers2019']], ['Heel height', 'About 5-8 cm (clinical opinion)'], ['Knee', 'Bent about 90 degrees, so the soleus does most of the work', ['kinoshita2023']], ['Hand pressure', 'Right hand pressing down on the lower thigh (clinical opinion)'], ['Tempo', 'About 1 s up, 0.8 s pause, 1.8 s down (clinical opinion)']],
  sources: ['zellers2019', 'kinoshita2023'],
  safety: { cautions: ['Use a stable chair without wheels.', 'Achilles tendon pain: smaller range and slower lowering (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Less hand pressure', 'Both legs together'], regressions: ['Both heels together without pressure'], progressions: ['Dumbbell on the knee', 'Standing single-leg calf raise'] },
  camera: 'threeQuarter', planted: ['leg_l'], still: ['pelvis'],
});

const TOE = 8, HALF = 19, PITCH_TOP = 30, SEAT_H = 46, SEAT_OFF = -1.5, FRONT = 0;
const yawOf = (s) => (s === 'r' ? -TOE : TOE);
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yawOf(s)), pole: [1, 0.2, s === 'r' ? 0.35 : -0.35] }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const seatY = (W) => Math.min(...['buttock_r', 'buttock_l', 'pelvis'].map((id) => H.bottomOf(W, id)));
let p = clone(st); delete p.ik;
Object.assign(p.ch, { spine_l5: { rot: 0, flex: 3, latFlex: 0 }, spine_t12: { rot: 0, flex: 3, latFlex: 0 }, spine_t6: { rot: 0, flex: 3, latFlex: 0 },
  hip_r: { flex: 90, abd: 12, rot: -10 }, hip_l: { flex: 90, abd: 12, rot: -10 }, knee_r: { flex: 90 }, knee_l: { flex: 90 }, neck_c7: { rot: 0, flex: 6 }, head_c1: { rot: 0, flex: 8 } });
p.root.pos = [FRONT - 20, 55, 0]; p.root.rot = { pitch: -8 };
p = L.solvePose(p, ['root.pos.1'], [(W) => [(seatY(W) - SEAT_H - SEAT_OFF) * 3]]).pose;
const W0 = L.fk(p);
let FX;
{ let a = W0.hip_r.p[0] + 20, b = W0.hip_r.p[0] + 70; for (let i = 0; i < 40; i++) { const x = (a + b) / 2, q = clone(p); q.ik = { leg_r: { target: [x, L.ANKLE_H, HALF], weight: 1 } }; const W = L.fk(q, contacts); if (W.knee_r.p[0] > x) a = x; else b = x; } FX = r1((a + b) / 2); }
const ball = F.ballPivot([FX, L.ANKLE_H, HALF], yawOf('r'));
const LEFT = [FX, L.ANKLE_H, -HALF];
let GR = null, leftArm = null, errMax = 0;
function poseAt(pitch) {
  let q = clone(p);
  q.ik = { leg_r: { target: ball.ankleFor(pitch), weight: 1, handRot: ball.rotFor(pitch) }, leg_l: { target: LEFT, weight: 1 } };
  q = H.fitLeg(q, 'r', contacts[0], q.ik.leg_r.target, { handRot: q.ik.leg_r.handRot, rot: -10, abd: 12 });
  q = H.fitLeg(q, 'l', contacts[1], LEFT, { rot: -10, abd: 12 });
  q.ch.sc_r = { protract: 6, elevate: -2 }; q.ch.sc_l = { protract: 4, elevate: 0 };
  if (!leftArm) { const r = Y.handOnThigh(q, { t: 0.7, side: 'l', contacts }); leftArm = { shoulder_l: r.pose.ch.shoulder_r, elbow_l: r.pose.ch.elbow_r, wrist_l: r.pose.ch.wrist_r, err: r.err }; }
  const r = Y.handOnThigh(q, { t: 0.82, side: 'r', contacts, guess: GR, gap: 0 });
  GR = r.guess; errMax = Math.max(errMax, r.err);
  const out = r.pose; Object.assign(out.ch, clone({ shoulder_l: leftArm.shoulder_l, elbow_l: leftArm.elbow_l, wrist_l: leftArm.wrist_l }));
  delete out.__err; delete out.__cost;
  return out;
}
const N = 10, poses = {};
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(PITCH_TOP * i / N));
poses.top2 = poseAt(PITCH_TOP + 0.6);
const keyframes = F.raiseKeys(N, { hold: 2.2 });
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const base = { seat: { id: 'seat', kind: 'box', center: [r1(FRONT + 5 - 21), 0, 0], size: [42, SEAT_H, 42] } };
ex.props = Y.chairProps(base, { extra: 0 });
let ballDrift = 0, heelMax = 0, pelvisDrift = 0;
const Wp0 = L.fk(poses.p0, contacts), heel0 = ball.heelY(Wp0, 'r');
const rep = Y.armScan(ex, { planted: ['leg_l'], sides: ['r', 'l'], legs: false, gap: false, probe: (W) => { ballDrift = Math.max(ballDrift, ball.drift(W, 'r')); heelMax = Math.max(heelMax, ball.heelY(W, 'r') - heel0); pelvisDrift = Math.max(pelvisDrift, V.len(V.sub(W.pelvis.p, Wp0.pelvis.p))); } });
let thigh = 1e9; for (const q of Object.values(poses)) thigh = Math.min(thigh, require('./families/b5-cablepull').thighOnSeat(L.fk(q, contacts), ex.props[0]));
const Wt = L.fk(poses[`p${N}`], contacts);
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(Wp0, 'r'))}° (foot flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (right foot ${PITCH_TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm (heel down)'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(Wp0, 'r'))}°, shins vertical`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° (right knee ${r1(Wt.knee_r.p[1] - Wp0.knee_r.p[1])} cm higher)`);
set('Hand pressure', 'setup', 'Right hand flat on the lower right thigh, left hand on the left thigh'); set('Hand pressure', 'peak', 'The right hand rides up with the knee, pressing down');
set('Tempo', 'setup', 'Heel down 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s pause, 1.8 s down, 0.6 s reset');
ex.checks.measure = { name: 'rootTravel', min: 0, max: 1 };
console.log(`Seated Single Leg Calf Raise on a Chair: wrote ${L.write(ex)}  FX ${FX}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, clear: rep.clear, jump: rep.jump, dorsiR: rep.dorsiR })} ballDrift ${ballDrift.toFixed(3)} heel ${r1(heelMax)} pelvis ${pelvisDrift.toFixed(3)} handErr ${errMax} leftErr ${leftArm.err} thigh ${r1(thigh)}`);
Y.fail(ID, [ballDrift > 0.05 && 'ball of the foot slides', pelvisDrift > 0.05 && 'pelvis moves', rep.slide > 0.05 && 'left foot slides', rep.floor < -0.5 && 'below the floor', errMax > 1 && 'right hand off the thigh', leftArm.err > 1 && 'left hand off the thigh', rep.clear.d < -1.5 && `arm into the body ${JSON.stringify(rep.clear)}`, thigh < -2.5 && `thighs into the seat ${r1(thigh)}`, ...Y.limits(poses)]);
