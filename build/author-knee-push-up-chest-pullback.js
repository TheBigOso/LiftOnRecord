// Knee Push-up Chest Pullback: a knee
// push-up (knees on the mat, shins flat, body straight from the knees to the head, hands a little wider than the shoulders);
// from the top, the hips sit back toward the heels with the arms long and the hands planted, so the chest pulls back
// between the arms (a rock back toward child's pose), then the body glides forward into the knee plank for the next rep.
// The reading of "chest pullback" as this rock back is flagged as uncertain. Bilateral. Push-up keys from b6-14
// makeKneePush (palms planted, knees on their mat points); the pullback keys solve root x / y / pitch and the lumbar and
// thoracic flexion so the knees stay on their mat points, the arms stay long (shoulder to planted wrist = reach at 9
// degrees of elbow bend) and the hips move back over the shins.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B4 = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'knee-push-up-chest-pullback';
const meta = S.pushSpec({
  id: ID, name: 'Knee Push-up Chest Pullback', url: '', knees: true,
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], aliases: ['Knee push-up to rock back', 'Kneeling push-up with pullback', 'Knee push-up to child pose'],
  mechanics: 'Compound (closed-chain horizontal press, then a hip-hinge rock back with the arms long)',
  breathing: ['Breathe in as you lower, out as you press; breathe in as you sit back, out as you glide forward.', 'About 5.6 s per rep'],
  rx: ['2-3', '8-12', '2-0-1, then 1.5 s back and forward', '2-3 times a week', 'Full push-up to downward dog'],
  phases: [
    ['setup', 'Knee plank', 0, 0.6, 'natural', 0.35, 'Knees on the mat behind the hips, hands a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', 0.6, 2.2, 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['press', 'Press up', 2.2, 3.2, 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['pullback', 'Pull the chest back', 3.2, 4.6, 'inhale', 0.35, 'Keep the hands planted and the arms long; sit the hips back toward the heels and let the chest sink back between the arms.'],
    ['forward', 'Glide forward', 4.6, 5.9, 'exhale', 0.45, 'Glide forward into the knee plank, shoulders over the hands.'],
    ['reset', 'Top', 5.9, 6.3, 'natural', 0.35, 'Body straight; go again.'],
  ],
  mistakes: [['Hips piking in the push-up', 'Keep a straight line from the knees to the head.'], ['Hands sliding on the pullback', 'Press the palms into the mat; only the hips move back.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Rushing the glide forward', 'Move smoothly back into the plank.']],
  safety: { cautions: ['Knee discomfort when sitting back: pad the knees or shorten the pullback.'], regressions: ['Incline push-up.', 'Smaller pullback.'], progressions: ['Full push-up.', 'Push-up to downward dog.'] },
});
const HAND_Z = 24, BOT_CHEST = 10;
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(0);
const T = { hold: 0.6, down: 1.5, pause: 0.1, up: 1.0, D: 3.2 };
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const legC = F.contacts.filter((c) => c.id.startsWith('leg_'));
const top = rep.poses.top, Wt = L.fk(top, F.contacts), HX0 = Wt.hip_r.p[0];
const WR = F.WR0(HAND_X);
// pullback key: hips back by f of the way to HXB, arms long
const HXB = F.K.r[0] - 8;
function back(f, start) {
  const p = clone(start || top); p.ik = { leg_r: clone(top.ik.leg_r), leg_l: clone(top.ik.leg_l) };
  p.ch.sc_r = { protract: r1(1 - 4 * f), elevate: r1(6 * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-1 + 8 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(-1 + 10 * f) };
  const hx = HX0 + (HXB - HX0) * f;
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.spine_l5.flex', 'ch.spine_t12.flex', 'ch.spine_t6.flex'], [
    (W) => [...V.sub(W.knee_r.p, F.K.r).slice(0, 2), ...V.sub(W.knee_l.p, F.K.l).slice(0, 2)].map((v) => v * 4),   // knee z follows the leg IK pole
    (W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(9)) * 4, (W.hip_r.p[0] - hx) * 2],
    (W, q) => [(q.ch.spine_l5.flex - 6 * f) * 0.15, (q.ch.spine_t12.flex - q.ch.spine_l5.flex) * 0.2, (q.ch.spine_t6.flex - q.ch.spine_l5.flex) * 0.2],
  ], { iters: 600, contacts: legC });
  let q = s.pose; q.ik = F.ikOf(HAND_X);
  for (const sd of ['r', 'l']) { q = B4.matchLeg(q, sd, F.contacts); q = B4.matchArm(q, sd, F.contacts); }
  q.__c = s.cost;
  return q;
}
const poses = Object.assign({}, rep.poses), kfs = rep.keyframes.filter((k) => k.t <= 3.2 + 1e-6).map((k) => ({ ...k }));
const ease = (f) => f * f * (3 - 2 * f), costs = {};
const NB = 5;
let prevB = null;
for (let i = 1; i <= NB; i++) { let p = null; for (let k = 1; k <= 4; k++) { p = back((i - 1 + k / 4) / NB, prevB); prevB = p; } costs[`b${i}`] = +p.__c.toFixed(3); delete p.__c; poses[`b${i}`] = p; }
const tb0 = 3.2, tb1 = 4.6, tf1 = 5.9;
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
for (let i = 1; i <= NB; i++) kfs.push({ t: +(tb0 + (tb1 - tb0) * inv(i / NB)).toFixed(3), pose: `b${i}` });
for (let i = NB - 1; i >= 1; i--) kfs.push({ t: +(tb1 + (tf1 - tb1) * inv(1 - i / NB)).toFixed(3), pose: `b${i}` });
kfs.push({ t: tf1, pose: 'top' }, { t: meta.timeline.duration, pose: 'top' });
const ex = H.module_(meta, F.contacts, poses, kfs);
const sw = F.sweep(ex), st = F.stats(poses.top), bot = F.stats(poses.bottom);
const set = H.setKin(ex);
X.pushKin(set, st, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm); knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists` });
const Wb = L.fk(poses[`b${NB}`], F.contacts);
set('Body line', 'peak', `Push-up: trunk ≈${Math.round(bot.bodyAng)}°; pullback: hips ${r1(HX0 - Wb.hip_r.p[0])} cm back, hip flexion ≈${Math.round(poses[`b${NB}`].ch.hip_r.flex)}°`);
set('Tempo', 'peak', `${T.down} s down, ${T.up} s up, ${r1(tb1 - tb0)} s pullback, ${r1(tf1 - tb1)} s forward`);
X.wrapPoses(ex.poses);
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Knee Push-up Chest Pullback: wrote ${L.write(ex)} handX ${HAND_X}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} costs ${JSON.stringify(costs)} back: hip ${JSON.stringify(poses[`b${NB}`].ch.hip_r)} knee ${r1(H.kneeOf(Wb, 'r'))} sh ${JSON.stringify(poses[`b${NB}`].ch.shoulder_r)} spine ${poses[`b${NB}`].ch.spine_l5.flex}/${poses[`b${NB}`].ch.spine_t12.flex}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 2.5) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
if (Math.max(...Object.values(costs)) > 0.5) { console.error('FAIL: pullback key not solved'); process.exitCode = 1; }
if (process.env.DBG) { const p = poses[`b${NB}`], W = L.fk(p, F.contacts); console.log('kneeR', W.knee_r.p.map(r1), 'K', F.K.r, 'hipx', r1(W.hip_r.p[0]), 'HXB', HXB, 'arm', r1(V.len(V.sub(W.shoulder_r.p, WR))), r1(L.reach(6)), 'root', JSON.stringify(p.root), 'ankle', W.ankle_r.p.map(r1), F.AT.r); }
