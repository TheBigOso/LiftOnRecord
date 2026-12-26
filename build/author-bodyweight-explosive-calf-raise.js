// Bodyweight Explosive Calf Raise:
// standing tall, feet hip width, hands on the hips. Both heels drive up as fast as possible onto the balls of the feet
// (about 0.3 s), a brief pause at the top, then a controlled 1 s lowering until the heels touch down; two reps per loop.
// The feet stay on the floor (a fast rise, not a hop; the reading is flagged as uncertain). Each foot pivots about a fixed
// point under the ball of the foot exactly as in author-standing-calf-raise.js (ankle IK target on the arc about that
// point, foot orientation carrying the heel-up pitch). Bilateral.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const S7 = require('./families/b7-25');
const ID = 'bodyweight-explosive-calf-raise';
const meta = S7.spec({
  id: ID, name: 'Bodyweight Explosive Calf Raise', url: '', bodyPart: 'Calves',
  aliases: ['Explosive calf raise', 'Fast heel raise', 'Power calf raise'], secondary: ['Feet and ankles'], difficulty: 'Beginner',
  mechanics: 'Isolation (ankle plantarflexion, fast concentric)',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['quads*', 'glute_med*', 'core'] },
  notes: { calves: 'Main target: drive the heels up as fast as possible (gastrocnemius and soleus).', quads: 'Keep the knees straight but soft.', glute_med: 'Keeps the pelvis level and the feet tracking straight.', core: 'Holds the body upright as it rises.' },
  breathing: ['Breathe out on the fast rise, breathe in as the heels come down.', 'Short exhale per rep'],
  rx: ['3', '10-15', 'Explosive up, 1 s down', '2-3 times a week', 'Add a dumbbell, then single-leg or pogo hops'],
  phases: [
    ['setup', 'Stand tall', 0, 0.6, 'natural', 0.1, 'Stand tall, feet hip width, hands on the hips, weight over the balls of the feet.'],
    ['rise', 'Explode up', 0.6, 0.9, 'exhale', 1.0, 'Drive the heels up as fast and as high as you can.'],
    ['lower', 'Lower with control', 0.9, 2.3, 'inhale', 0.6, 'Pause at the top, then lower the heels under control.'],
    ['rise2', 'Explode up again', 2.3, 2.6, 'exhale', 1.0, 'Drive straight back up as soon as the heels touch.'],
    ['reset', 'Lower and reset', 2.6, 4.2, 'inhale', 0.5, 'Lower under control and reset.'],
  ],
  mistakes: [['Bending the knees to bounce', 'Keep the knees soft but still; the ankles do the work.'], ['Rolling out onto the little toes', 'Push through the big toe and the ball of the foot.'], ['Dropping the heels', 'Lower under control.'], ['Leaning forward', 'Rise straight up.']],
  kin: [['Ankle plantarflexion', 'Full rise onto the balls of the feet (Fujisawa et al. 2015)', ['fujisawa2015']], ['Heel height', 'About 10 cm at the top (clinical opinion)'], ['Knee', 'Straight but not locked (clinical opinion)'], ['Stance width', 'Hip width (clinical opinion)'], ['Tempo', 'Fast rise, controlled lowering (clinical opinion)']],
  sources: ['fujisawa2015'],
  safety: { cautions: ['Achilles tendon pain: skip the explosive version until it settles.'], modify: ['Hold a wall for balance.'], regressions: ['Slow standing calf raise.'], progressions: ['Hold dumbbells.', 'Single-leg explosive raise.', 'Pogo hops.'] },
  planted: [], still: [], measure: 'rootTravel', camera: 'side',
});
const TOE = 5, HALF = 9.5, PITCH_TOP = 34;
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const yawOf = (s) => (s === 'r' ? -TOE : TOE);
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yawOf(s)) }));
const legOnly = contacts.slice(0, 2);
// Ball pivot: the sole point 14 cm in front of the ankle (foot-local), found on the rig foot ellipsoid
const footShape = rig.shapes.find((x) => x.id === 'foot_r');
const BALL_LX = 14, solY = (lx) => footShape.c[1] - footShape.r[1] * Math.sqrt(1 - ((lx - footShape.c[0]) / footShape.r[0]) ** 2);
const B_LOCAL = [BALL_LX, solY(BALL_LX), 0]; // ankle-local (foot frame)
const ANK = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
const ballWorld = (s, pitch) => V.add(ANK[s], Q.rot(H.footQ(pitch, yawOf(s)), B_LOCAL)); // pitch 0: flat
const B = { r: ballWorld('r', 0), l: ballWorld('l', 0) };
// ankle target for a heel-up pitch: rotate the foot about the fixed ball point
const ankleFor = (s, pitch) => { const q = H.footQ(pitch, yawOf(s)); return V.sub(B[s], Q.rot(q, B_LOCAL)).map((v) => +v.toFixed(3)); };
const easeIO = (f) => f * f * (3 - 2 * f);
function poseAt(pitch) {
  const p = clone(st), f = pitch / PITCH_TOP;
  p.ik = {};
  for (const s of ['r', 'l']) p.ik[`leg_${s}`] = { target: ankleFor(s, pitch), weight: 1, handRot: H.qArr(H.footQ(pitch, yawOf(s))) };
  // body rides forward over the balls of the feet with the ankles (plus a little lean); knees soft (4 degrees)
  const dx = p.ik.leg_r.target[0] + 2.5 * f;
  p.root.pos = [r1(dx * 10) / 10, 90, 0]; p.root.rot = { pitch: r1(-1.5 * f) };
  p.ch.neck_c7 = { rot: 0, flex: r1(0.6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(0.7 * f) };
  let a = 70, b = 110;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, legOnly), 'r') > 4) a = y; else b = y; }
  p.root.pos[1] = +((a + b) / 2).toFixed(2);
  let q = p;
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target, { handRot: p.ik[`leg_${s}`].handRot, rot: -TOE });
  q.ch.sc_r = { protract: 5, elevate: 0 }; q.ch.sc_l = { protract: 5, elevate: 0 };
  q = H.handsOnHips(q);
  return q;
}
// keys every ~3.4 degrees of foot pitch so the ankle's arc about the ball is followed closely between keys
const N = 10, poses = {}, keyframes = [{ t: 0, pose: 'p0' }, { t: 0.6, pose: 'p0' }];
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(PITCH_TOP * i / N));
poses.top2 = poseAt(PITCH_TOP + 0.6);
const easeO = (f) => 1 - (1 - f) ** 2; // fast start, settling into the top
const invO = (y) => 1 - Math.sqrt(1 - y);
const inv = (y) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (easeIO(m) < y) a = m; else b = m; } return (a + b) / 2; };
const tAt = (span, f) => +(span[0] + (span[1] - span[0]) * f).toFixed(3);
function addRep(RISE, TOP, LOWER) {
  for (let i = 1; i <= N; i++) keyframes.push({ t: tAt(RISE, invO(i / N)), pose: `p${i}` });
  keyframes.push({ t: TOP, pose: 'top2' }, { t: LOWER[0], pose: `p${N}` });
  for (let i = N - 1; i >= 0; i--) keyframes.push({ t: tAt(LOWER, inv(1 - i / N)), pose: `p${i}` });
}
addRep([0.6, 0.9], 1.05, [1.2, 2.3]);
addRep([2.3, 2.6], 2.75, [2.9, 4.0]);
keyframes.push({ t: 4.2, pose: 'p0' });

const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [];
// Loop scan: the ball point (sole point under the ball of the foot) must not move; heel height; ankle angle
let ballDrift = 0, heelMax = 0;
const heelY = (W, s) => { const g = R.shapeWorld(W, rig.shapes.find((x) => x.id === `foot_${s}`)); return V.add(g.c, V.scale(g.axes[0], -1))[1]; }; // rear tip of the foot shape
const heel0 = heelY(L.fk(poses.p0, contacts), 'r');
const rep = H.loopReport(ex, { planted: [], probe: (W, pz) => { for (const s of ['r', 'l']) { const bp = V.add(W[`ankle_${s}`].p, Q.rot(W[`ankle_${s}`].q, B_LOCAL)); ballDrift = Math.max(ballDrift, V.len(V.sub(bp, B[s]))); } heelMax = Math.max(heelMax, heelY(W, 'r') - heel0); } });
const W0 = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts);
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (foot flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (foot ${PITCH_TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm (heels down)'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Stance width', 'setup', `${2 * HALF} cm between ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged; balls of the feet stay planted');
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '0.3 s up, 0.3 s pause, 1.1 s down; two reps per loop');
const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`Explosive Calf Raise: ball ${B.r.map(r1)} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ballDrift ${ballDrift.toFixed(3)} heelRise ${r1(heelMax)} travel ${r1(travel)} rootY ${poses.p0.root.pos[1]}..${poses[`p${N}`].root.pos[1]}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
require('./families/b6-14').finishChecks(ex, ID, rep);
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
if (heelMax < 5) { console.error('FAIL: heels do not leave the floor'); process.exitCode = 1; }
