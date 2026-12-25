// One Leg Donkey Calf Raise:
// the donkey calf raise of author-donkey-calf-raise.js on one leg: hips hinged with the back nearly level, hands on a
// 45 cm bench in front (planted), the right foot under the right hip with the knee straight but soft, the left foot off
// the floor with the knee bent and the left foot tucked behind the right ankle. The right foot rolls up onto the ball
// (about 1 s), pauses and lowers slowly, pivoting about a fixed point under the ball of the foot; the trunk pitches so the
// arms stay long. Authored on the right leg; the left leg is FK (contact weight 0), its shin kept clear of the right calf.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const B8 = require('./families/b8-57');
const meta = B8.bm({
  id: 'one-leg-donkey-calf-raise', name: 'One Leg Donkey Calf Raise', url: '',
  aliases: ['Single-leg donkey calf raise', 'One-leg bent-over calf raise', 'Single-leg hip-hinged heel raise'], bodyPart: 'Calves', secondary: ['Core', 'Hips (glute medius)'],
  equipment: ['Body weight', 'Bench (hand support)'], difficulty: 'Intermediate', mechanics: 'Isolation (ankle plantarflexion), single leg', laterality: 'Unilateral', side: 'right', camera: 'threeQuarter',
  muscles: { target: ['calves_r'], synergist: [], stabilizer: ['glute_med_r', 'quads_r', 'core', 'hamstrings_r', 'triceps*'], lengthened: ['hamstrings_r'] },
  notes: { calves_r: 'Gastrocnemius and soleus lift the body on one leg; the straight knee and hip hinge keep the gastrocnemius long (Kinoshita 2023; Hebert-Losier 2012).', glute_med_r: 'Keeps the pelvis level on one leg (clinical opinion).', quads_r: 'Hold the knee straight but soft (clinical opinion).', core: 'Holds the flat back (clinical opinion).', hamstrings_r: 'Lengthened by the hip hinge (clinical opinion).', 'triceps*': 'The arms prop the trunk on the bench (clinical opinion).' },
  breathing: ['Exhale as you rise, inhale as you lower.', 'About 1 s up, 0.8 s pause, 1.8 s down'],
  rx: ['2-3', '10-15 per side', '1-1-2-0', '2-3 times a week', 'A step under the ball of the foot for more range, then added load'],
  phases: [['setup', 'Hinge, one foot', 0, 0.8, 'natural', 0.3, 'Hinge at the hips with the back flat, hands on a bench, right foot under the hip, left foot tucked behind the right ankle.'],
    ['rise', 'Rise', 0.8, 1.8, 'exhale', 1, 'Rise onto the ball of the right foot, knee straight but soft.'],
    ['hold', 'Pause', 1.8, 2.6, 'hold', 1, 'Pause at the top; pelvis level.'],
    ['lower', 'Lower', 2.6, 4.4, 'inhale', 0.4, 'Lower slowly to the floor.'],
    ['reset', 'Reset', 4.4, 5.0, 'natural', 0.3, 'Heel down; repeat, then switch legs.']],
  mistakes: [['Bending the working knee to push', 'Keep the knee straight but soft; the ankle does the work.'], ['Rolling to the outside of the foot', 'Push through the big and second toes.'], ['Bouncing', 'Pause at the top, lower slowly.']],
  kin: [['Ankle plantarflexion', 'Full rise onto the ball of the foot (Hebert-Losier 2012)', ['heberlosier2012']], ['Heel height', 'Several centimetres (clinical opinion)'], ['Hip hinge', 'Trunk near level, hands on the bench (clinical opinion)'], ['Knee', 'Straight but soft (Kinoshita 2023)', ['kinoshita2023']], ['Tempo', 'About 1 s up, 0.8 s pause, 1.8 s down (clinical opinion)']],
  sources: ['kinoshita2023', 'heberlosier2012'],
  safety: { cautions: ['Achilles or calf pain: reduce range and load.'], modify: ['Lightly touch the free toes down for balance.'], regressions: ['Donkey calf raise (both legs).'], progressions: ['Ball of the foot on a step.'] },
  props: [{ id: 'bench', kind: 'bench', center: [70, 0, 0], size: [40, 45, 120], rotY: 0 }], planted: ['arm_r', 'arm_l'], still: ['wrist_r', 'wrist_l'],
});

const TOE = 5, HALF = 8, PITCH_TOP = 32, BENCH_H = 45;
const PITCH0 = +(process.env.P0 ?? -80), ELBOW = +(process.env.ELB ?? 10), HAND_Y = BENCH_H + +(process.env.HY ?? 0.1);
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
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: { rot: 0, flex: 3, latFlex: 0 }, spine_t6: { rot: 0, flex: 2, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: -12 }; p.ch.head_c1 = { rot: 0, flex: -10 };   // head in line, eyes to the floor ahead of the bench
  p.ch.sc_r = { protract: 8, elevate: 4 }; p.ch.sc_l = { protract: 8, elevate: 4 };
  let a = 70, b = 110;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, legOnly), 'r') > 5) a = y; else b = y; }
  p.root.pos[1] = +((a + b) / 2).toFixed(2);
  return p;
}
// free left leg: hip a little less flexed than the right, knee bent, foot tucked behind the right ankle (FK, weight 0)
function freeLeg(q0) {
  const q = clone(q0), hr = q.ch.hip_r.flex;
  q.ch.hip_l = { flex: r1(hr - 8), abd: -6, rot: 0 }; q.ch.knee_l = { flex: 62 }; q.ch.ankle_l = { dorsi: -25 };
  q.ik.leg_l.weight = 0;
  return q;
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
  q = freeLeg(q);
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
const bench = ex.props.find((p) => p.kind === 'bench'); bench.center = [r1(HAND.r[0] + 12), 0, 0]; bench.size = [40, BENCH_H, 120];
let ballDrift = 0, heelMax = 0;
const heel0 = ball.r.heelY(L.fk(poses.p0, contacts), 'r');
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { for (const s of ['r']) ballDrift = Math.max(ballDrift, ball[s].drift(W, s)); heelMax = Math.max(heelMax, ball.r.heelY(W, 'r') - heel0); } });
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
console.log(`One Leg Donkey Calf Raise: wrote ${L.write(ex)}  hands ${JSON.stringify(HAND)}\n  ${JSON.stringify(rep)} ballDrift ${ballDrift.toFixed(3)} heelRise ${r1(heelMax)} travel ${r1(travel)} pitch ${poses.p0.root.rot.pitch}..${poses[`p${N}`].root.rot.pitch} elbow ${r1(elbowAng(W0))}/${r1(elbowAng(Wt))}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
{ const GAP = require('./families/b6-20'); let g = 1e9, fy = 1e9; const tl = R.buildTimeline(ex);
  for (let i = 0; i <= 200; i++) { const W = R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), contacts); g = Math.min(g, GAP.shapeGap(W, ['shank_l', 'calf_l', 'foot_l'], ['shank_r', 'calf_r', 'foot_r']).d); fy = Math.min(fy, H.bottomOf(W, 'foot_l')); }
  console.log('  free leg gap', r1(g), 'free foot', r1(fy)); if (g < -0.5 || fy < 1) { console.error('FAIL: free leg into the standing leg or the floor'); process.exitCode = 1; }
  if (rep.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
  const lv = require('./families/b6-14').limitViol(ex); if (lv.length) { console.error('FAIL limits', lv.slice(0, 4)); process.exitCode = 1; } }
