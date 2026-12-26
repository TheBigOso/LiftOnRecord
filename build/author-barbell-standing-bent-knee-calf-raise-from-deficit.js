// Barbell Standing Bent Knee Calf Raise from Deficit:
// standing with the balls of both feet on the edge of a 10 cm step (feet hip width, ankle centres 22
// cm apart, toes nearly straight), heels hanging off its back edge, a barbell on the upper back (high-bar position, 80 cm
// overhand grip, elbows down). The knees are held bent about 25 degrees throughout (the bent-knee raise shifts the work
// toward the soleus). From the heels dropped 14 degrees below the step the heels rise onto the balls of the feet (feet 28
// degrees heel-up), pause, and lower slowly back into the stretch. Each foot pivots about a fixed point under its ball on
// the step edge (b4-calvesglutes ballPivot, raised by the step height); per key the root height keeps the knee angle and
// the root x puts the centre of mass of body + bar over mid-foot at the bottom and over the balls of the feet at the top.
// Squat rack behind. Bilateral. Built on author-barbell-standing-leg-calf-raise.js (b5-bbsquat backBar).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const CG = require('./families/b4-calvesglutes');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const B3 = require('./families/b3-back');
const S5 = require('./families/b5-bbsquat');
const P5 = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/barbell-standing-bent-knee-calf-raise-from-deficit.json');

const E = (k, v) => +(process.env[k] ?? v);
const TOE = 5, HALF = 11, STEP = 10, P_BOT = -E('PB', 14), P_TOP = E('PT', 28), KNEE = E('KNEE', 25), BAR_KG = 40;
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const contacts = [H.legC('r', { rot: H.footQ(0, -TOE) }), H.legC('l', { rot: H.footQ(0, TOE) })];
const ball = { r: CG.ballPivot([0, L.ANKLE_H + STEP, HALF], -TOE), l: CG.ballPivot([0, L.ANKLE_H + STEP, -HALF], TOE) };
const EDGE = r1(ball.r.B[0] - 4);                       // the step's back edge, 4 cm behind the ball of the foot
const step = { id: 'step', kind: 'box', center: [r1(EDGE + 20), 0, 0], size: [40, STEP, 70] };
const bar = S5.backBar(S5.HIGH_BAR);
const com = (W) => B3.comX(W, [{ c: EQ.barAt(W, BB.GRIP).c, kg: BAR_KG }], 80);
function poseAt(pitch) {
  const f = (pitch - P_BOT) / (P_TOP - P_BOT), tr = ball.r.ankleFor(pitch), tl = ball.l.ankleFor(pitch), footMid = V.add(ball.r.ankleFor(0), [5, 0, 0]);
  const wantX = footMid[0] + (ball.r.B[0] - 1.5 - footMid[0]) * Math.max(0, f);
  const p = clone(st); delete p.ik;
  p.root.pos = [tr[0] - 6, 90, 0]; p.root.rot = { pitch: -6 };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 4, latFlex: 0 }, spine_t12: { rot: 0, flex: 1, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 2 } });
  let q = p;
  for (let it = 0; it < 5; it++) {
    q = clone(p); q.ik = { leg_r: { target: tr, weight: 1, handRot: ball.r.rotFor(pitch) }, leg_l: { target: tl, weight: 1, handRot: ball.l.rotFor(pitch) } };
    let a = 60, b = 110;
    for (let i = 0; i < 40; i++) { const y = (a + b) / 2; q.root.pos[1] = y; if (H.kneeOf(L.fk(q, contacts), 'r') > KNEE) a = y; else b = y; }
    q.root.pos[1] = +((a + b) / 2).toFixed(2);
    q = H.fitLeg(q, 'r', contacts[0], tr, { handRot: q.ik.leg_r.handRot, rot: -TOE });
    q = H.fitLeg(q, 'l', contacts[1], tl, { handRot: q.ik.leg_l.handRot, rot: -TOE });
    q = bar.armsFn(q);
    const c = com(L.fk(q, contacts));
    p.root.pos[0] = +(p.root.pos[0] + (wantX - c[0])).toFixed(2);
  }
  return q;
}
const N = 10, poses = {};
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(P_BOT + (P_TOP - P_BOT) * i / N));
poses.top2 = poseAt(P_TOP + 0.6);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]]));
const keyframes = CG.raiseKeys(N, { start: ph.rise[0], rise: ph.rise, lower: ph.lower, end: meta.timeline.duration });
CG.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wb0 = L.fk(poses.p0, contacts), bt = EQ.barAt(Wb0, BB.GRIP);
ex.props = [step, BB.barbellProp(), EQ.rack({ x: Math.round(bt.c[0] - 45), hookY: Math.round(bt.c[1] - 6), height: 200, width: 120 }).prop];
// loop checks: balls of the feet fixed, soles on or above the step top (front of the foot) and above the floor, bar clear
let ballDrift = 0, sole = { d: 1e9 }, heelLow = 1e9;
const SKIP = /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/;
const sw = BB.sweep(ex, { planted: [], skip: SKIP, probe: (W, pz, t) => {
  ballDrift = Math.max(ballDrift, ball.r.drift(W, 'r'), ball.l.drift(W, 'l'));
  for (const s of ['r', 'l']) for (const p of P5.shapePts(W, `foot_${s}`)) { if (p[0] > EDGE + 0.5 && p[1] - STEP < sole.d) sole = { d: r1(p[1] - STEP), t: r1(t) }; heelLow = Math.min(heelLow, p[1]); }
} });
const Wt = L.fk(poses[`p${N}`], contacts);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `${K.d(H.kneeOf(Wb0, 'r'))} held`); set('Knee flexion', 'peak', `${K.d(H.kneeOf(Wt, 'r'))} at the top (unchanged)`);
set('Ankle range', 'setup', `Heels ${-P_BOT}° below level (ankle dorsiflexion ${K.d(H.dorsiOf(Wb0, 'r'))}), on a ${STEP} cm step`); set('Ankle range', 'peak', `Feet ${P_TOP}° heel-up (plantarflexion ${K.d(-H.dorsiOf(Wt, 'r'))}); ${r1(P_TOP - P_BOT)}° of travel about the balls of the feet`);
set('Tempo', 'setup', `Stretch ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.rise[1] - ph.rise[0])} s up, ${r1(ph.hold[1] - ph.hold[0])} s squeeze, ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(ph.reset[1] - ph.reset[0])} s stretch`);
const pk = M.fitMeasure(ex, 'kneeFlexion', 2);
console.log(`Barbell Standing Bent Knee Calf Raise from Deficit: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)}\n  ballDrift ${ballDrift.toFixed(3)} sole ${JSON.stringify(sole)} heelLow ${r1(heelLow)} dorsi bottom ${r1(H.dorsiOf(Wb0, 'r'))} knee ${r1(pk)} grip ${bar.st.worst.toFixed(2)}`);
const lim = S5.limits(ex);
K.fail(meta.exercise.id, [[ballDrift <= 0.05, 'ball of the foot slides'], [sw.widthRange <= 1.0 && bar.st.worst <= 0.5, 'hands off the bar'], [sw.barFloor >= 0 && sw.barBody >= 0 && sw.floor > -0.5, 'collision'],
  [sole.d > -0.6, `foot through the step ${JSON.stringify(sole)}`], [heelLow > 0, 'heel below the floor'], [!Object.keys(lim).length, `joint limits ${JSON.stringify(lim)}`]]);
