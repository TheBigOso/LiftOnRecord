// Incline Calf Raise: hips hinged about
// 45-50 degrees with the trunk inclined forward and the back long, hands on a 75 cm box in front (planted, palms down, arms
// long), feet hip width, knees straight but soft. Both heels rise onto the balls of the feet (1 s), hold (0.8 s), lower
// slowly (1.8 s). Read as the incline (hands-supported) version of the donkey calf raise; the reading is flagged as uncertain.
// Built as author-donkey-calf-raise.js: each foot pivots about a fixed point under the ball of the foot, the trunk pitch
// follows so the shoulders keep their distance to the planted hands. Bilateral.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const meta = require('./families/b8-25').spec({
  id: 'incline-calf-raise', name: 'Incline Calf Raise', url: '', bodyPart: 'Calves',
  aliases: ['Hands-supported incline calf raise', 'Leaning calf raise', 'Incline heel raise'], secondary: ['Feet and ankles'], equipment: ['Body weight', 'Box (hand support)'],
  mechanics: 'Isolation (ankle plantarflexion)',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['quads*', 'core', 'triceps*', 'serratus*'] },
  notes: { calves: 'Main target: a partial donkey position with the trunk supported on the hands.', quads: 'Keep the knees straight but soft.', core: 'Holds the long back and the hip angle still.', triceps: 'Arms stay long on the box.', serratus: 'Shoulder blades set around the ribs.' },
  breathing: ['Breathe out as you rise, breathe in as you lower.', 'About 1 s up, 0.8 s hold, 1.8 s down'],
  rx: ['2-3', '15-20', '1-1-2-0', '2-4 times a week', 'Single-leg incline calf raise, then the donkey calf raise'],
  phases: [
    ['setup', 'Lean in', 0, 0.8, 'natural', 0.1, 'Hands on the box, arms long, feet under the hips; hinge until the trunk leans about 45 degrees, back long.'],
    ['rise', 'Rise', 0.8, 1.8, 'exhale', 0.9, 'Push through the balls of the feet and lift the heels high; the hips and back stay still.'],
    ['hold', 'Hold', 1.8, 2.6, 'hold', 1.0, 'Hold the top, ankles straight.'],
    ['lower', 'Lower', 2.6, 4.4, 'inhale', 0.6, 'Lower the heels slowly to the floor.'],
    ['reset', 'Reset', 4.4, 5.0, 'natural', 0.1, 'Heels down, keep the hinge.'],
  ],
  mistakes: [['Rounding the back', 'Keep the back long and the hip angle fixed.'], ['Bending the knees', 'Knees straight but soft; the ankles do the work.'], ['Rolling out onto the little toes', 'Push through the big toe.'], ['Dropping the heels', 'Lower under control.']],
  kin: [['Ankle plantarflexion', 'Full rise onto the balls of the feet (Fujisawa et al. 2015)', ['fujisawa2015']], ['Heel height', 'About 8-10 cm at the top (clinical opinion)'], ['Hip hinge', 'Hips flexed about 45 degrees, trunk inclined (clinical opinion)'], ['Knee', 'Straight but not locked (Hébert-Losier et al. 2012)', ['heberlosier2012']], ['Tempo', 'Controlled rise, slow lowering (clinical opinion)']],
  sources: ['fujisawa2015', 'heberlosier2012'],
  safety: { cautions: ['Achilles tendon pain: reduce the range or the volume.'], modify: ['Use a higher support for a smaller lean.'], regressions: ['Standing calf raise holding a wall.'], progressions: ['Single-leg incline calf raise.', 'Donkey calf raise.', 'Wear a weight vest.'] },
  planted: ['arm_r', 'arm_l'], measure: 'rootTravel', camera: 'threeQuarter',
  props: [{ id: 'box', kind: 'box', center: [70, 0, 0], size: [40, 75, 70], rotY: 0 }],
});


const TOE = 5, HALF = 10, PITCH_TOP = 32, BENCH_H = 75;
const PITCH0 = +(process.env.P0 ?? -42), ELBOW = +(process.env.ELB ?? 10), HAND_Y = BENCH_H + +(process.env.HY ?? 0.1);
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const yawOf = (s) => (s === 'r' ? -TOE : TOE);
// hands flat on the bench, rolled TILT degrees thumb side up (as the bird dog, keeps the athlete's thumb out of the pad)
const TILT = +(process.env.TILT ?? 15), handQ = (s) => { const q = Q.mul(Q.axis([1, 0, 0], TILT), L.handRotR); return H.qArr(s === 'r' ? q : Q.mirrorZ(q)); };
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yawOf(s)) })).concat(['r', 'l'].map((s) => Object.assign(H.handC(s, [-1, 0.1, s === 'r' ? 0.35 : -0.35]), { handRot: handQ(s) })));
const legOnly = contacts.slice(0, 2);
const ball = { r: F.ballPivot([0, L.ANKLE_H, HALF], yawOf('r')), l: F.ballPivot([0, L.ANKLE_H, -HALF], yawOf('l')) };
let HAND = null, ARM_D = null;
function trunkAt(pitch, footPitch) {
  const p = clone(st), f = footPitch / PITCH_TOP;
  p.ik = {};
  for (const s of ['r', 'l']) p.ik[`leg_${s}`] = { target: ball[s].ankleFor(footPitch), weight: 1, handRot: ball[s].rotFor(footPitch) };
  p.root.pos = [r1((p.ik.leg_r.target[0] - 3) * 10) / 10, 90, 0]; p.root.rot = { pitch: r1(pitch) };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 1, latFlex: 0 }, spine_t6: { rot: 0, flex: 1, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: -8 }; p.ch.head_c1 = { rot: 0, flex: -6 };   // head in line, eyes to the floor ahead of the bench
  p.ch.sc_r = { protract: 8, elevate: 4 }; p.ch.sc_l = { protract: 8, elevate: 4 };
  let a = 70, b = 110;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, legOnly), 'r') > 5) a = y; else b = y; }
  p.root.pos[1] = +((a + b) / 2).toFixed(2);
  return p;
}
function poseAt(footPitch) {
  let p;
  if (!HAND) p = trunkAt(PITCH0, footPitch);
  else { // pitch so the shoulder stays ARM_D from the hand
    let a = PITCH0 - 25, b = PITCH0 + 10;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2, d = V.len(V.sub(L.fk(trunkAt(m, footPitch), legOnly).shoulder_r.p, HAND.r)); if (d > ARM_D) b = m; else a = m; }
    p = trunkAt((a + b) / 2, footPitch);
  }
  let q = p;
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target, { handRot: p.ik[`leg_${s}`].handRot, rot: -TOE });
  if (HAND) for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], [{ [`shoulder_${s}`]: { plane: 90, elev: 100, axial: 0 }, [`elbow_${s}`]: { flex: ELBOW }, [`wrist_${s}`]: { pron: 0, flex: -60, dev: 0 } }]); delete q.__cost; q.ik[`arm_${s}`] = { target: HAND[s].slice(), weight: 1 }; }
  return q;
}
// hands on the bench ahead of the shoulders at the bottom: arm length for ELBOW degrees of elbow bend
{ const W = L.fk(poseAt(0), legOnly), S = W.shoulder_r.p; ARM_D = L.reach(ELBOW); const dy = S[1] - HAND_Y, dx = Math.sqrt(Math.max(0, ARM_D * ARM_D - dy * dy - 4));
  HAND = { r: [r1(S[0] + dx), HAND_Y, r1(S[2] - 2)], l: [r1(S[0] + dx), HAND_Y, r1(-(S[2] - 2))] }; }
const N = 10, poses = {};
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(PITCH_TOP * i / N));
poses.top2 = poseAt(PITCH_TOP + 0.6);
const keyframes = F.raiseKeys(N, { hold: 2.2 });
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const bench = ex.props.find((p) => p.kind === 'box'); bench.center = [r1(HAND.r[0] + 12), 0, 0]; bench.size = [40, BENCH_H, 70];
let ballDrift = 0, heelMax = 0;
const heel0 = ball.r.heelY(L.fk(poses.p0, contacts), 'r');
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { for (const s of ['r', 'l']) ballDrift = Math.max(ballDrift, ball[s].drift(W, s)); heelMax = Math.max(heelMax, ball.r.heelY(W, 'r') - heel0); } });
const W0 = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts);
const trunkFromLevel = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) / R.DEG;
const elbowAng = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (feet flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (feet ${PITCH_TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm (heels down)'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Hip hinge', 'setup', `Hip ≈${Math.round(poses.p0.ch.hip_r.flex)}° flexion, trunk ≈${Math.round(trunkFromLevel(W0))}° above level`); set('Hip hinge', 'peak', `Hip ≈${Math.round(poses[`p${N}`].ch.hip_r.flex)}°, trunk ≈${Math.round(trunkFromLevel(Wt))}° above level (shoulders keep their distance to the hands)`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Heels down 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s pause, 1.8 s down, 0.6 s reset');
const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`Incline Calf Raise: wrote ${L.write(ex)}  hands ${JSON.stringify(HAND)}\n  ${JSON.stringify(rep)} ballDrift ${ballDrift.toFixed(3)} heelRise ${r1(heelMax)} travel ${r1(travel)} pitch ${poses.p0.root.rot.pitch}..${poses[`p${N}`].root.rot.pitch} elbow ${r1(elbowAng(W0))}/${r1(elbowAng(Wt))}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
