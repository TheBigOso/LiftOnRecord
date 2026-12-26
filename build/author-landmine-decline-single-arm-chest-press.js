// Landmine Decline Single Arm Chest Press:
// lying on a 25-degree decline bench (gear pack decline_bench, head low, feet hooked under the rollers), the right
// hand holds the end of a landmine bar's sleeve beside the lower chest (the sleeve runs from the thumb side to the pivot,
// one plate on it); the left hand rests on the stomach. Press the bar end up along its arc to a straight arm over the
// chest, then lower it back with the elbow about 45 degrees from the trunk. The pivot sits on the floor beyond the head and
// out to the right, so the bar runs past the right shoulder and head (it rises toward the head end, which on a decline is
// the direction the chest faces). The hand stays on the bar's sphere (216 cm from the pivot) and the sleeve keeps pointing
// at the pivot (gear-bars.js landmineObjective). Built on g3-benches declineSetup and author-landmine-press.js. Authored
// right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-bars');
const G3 = require('./families/g3-benches');
const P4 = require('./families/b4-benchpress');
const K4 = require('./families/b4-shoulders3');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/landmine-decline-single-arm-chest-press.json');

const E = (k, v) => +(process.env[k] ?? v);
const SU = G3.declineSetup({ angle: 25, ankX: -26, headRest: 'floor' });
const lie = clone(SU.lie); for (const sd of ['r', 'l']) lie.ch[`sc_${sd}`] = { protract: 0, elevate: 0 };
let P0 = SU.onBoard(lie);
{ const rh = P4.restHand(P0, { lift: 3 }); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l']) P0.ch[j] = clone(rh.pose.ch[j]); }
const W0 = L.fk(P0, SU.contacts), S0 = W0.shoulder_r.p, ex_ = SU.frame.ex, n = [-ex_[1], ex_[0], 0];
const along = (o) => V.add(S0, V.add(V.scale(ex_, o[0]), V.add(V.scale(n, o[1]), [0, 0, o[2]])));
const PLATE_D = 30;
const H0 = along([E('BX', 12), E('BN', 17), E('BZ', 7)]);                              // grip beside the lower chest
const PZ = E('PZ', 62), dy = H0[1] - G.LM.pivotY, dz = H0[2] - PZ, anchor = [r1(H0[0] - Math.sqrt(G.LM.R ** 2 - dy * dy - dz * dz)), G.LM.pivotY, PZ];
const HT = G.onSphere(anchor, G.LM.R, S0, L.reach(8), V.add(n, [0, 0, -0.25]));
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {}, err = {};
let guess = [[40, 70, -40, 110, 90], [20, 60, 0, 100, 0], [60, 80, -60, 120, 150], [10, 85, 30, 90, 60]];
let worst = { grip: 0, kink: 0, dist: 0 };
const solveKey = (f, i) => {
  const p = clone(P0); p.ch.sc_r = { protract: r1(8 * f), elevate: 0 };
  const g = G.sphereArc(anchor, G.LM.R, H0, HT, f), Sx = L.fk(p, SU.contacts).shoulder_r.p;
  const Eb = V.add(Sx, V.add(V.scale(ex_, 15), V.add(V.scale(n, -3), [0, 0, 15])));            // elbow about 45 degrees out, a little below the shoulder plane
  const q = G.armTo(p, g, { grip: 'handle', elbow: f < 0.8 ? Eb : null, wElbow: 0.5 * (1 - f), palm: V.norm(V.add(V.scale(n, 0.2), [0, 0, -1])), wDir: 0.3, guesses: guess, extra: [G.landmineObjective(anchor, { w: 5 })], contacts: SU.contacts });
  err[`p${i}`] = q.__err; delete q.__err; delete q.__cost;
  const W = L.fk(q, SU.contacts), st = G.landmineState(W, anchor);
  worst = { grip: Math.max(worst.grip, err[`p${i}`]), kink: Math.max(worst.kink, st.kink), dist: Math.max(worst.dist, Math.abs(st.err)) };
  guess = [G.guessOf(q)]; q.ik = clone(P0.ik); poses[`p${i}`] = q;
};
FS.forEach(solveKey);
guess = [G.guessOf(poses.p1)]; solveKey(0, 0);
const ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const a = ph('press').start, b = ph('press').end, c = ph('top').end, d = ph('lower').end, D = meta.timeline.duration;
const kf = [{ t: 0, pose: 'p0' }, { t: a, pose: 'p0' }, ...K4.easeTimes([0.25, 0.5, 0.75, 1], a, b).map((t, i) => ({ t, pose: `p${i + 1}` })), { t: c, pose: 'p4' },
  ...K4.easeTimes([0.25, 0.5, 0.75, 1], c, d).map((t, i) => ({ t, pose: `p${3 - i}` })), { t: D, pose: 'p0' }];
const ex = H.module_(meta, SU.contacts, poses, kf);
ex.props = [SU.db.prop, ...G.landmineProps({ anchor, plateD: PLATE_D })];
let lm = { kink: 0, dist: 0, clear: { d: 1e9 }, floor: 1e9 };
const chk = G3.boardChecks(ex, SU.db, { skipSink: /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/, skipParts: /^(foot_|toe|hand_|thumb_)/, extra: (W, pz, t) => {
  const s = G.landmineState(W, anchor); lm.kink = Math.max(lm.kink, s.kink); lm.dist = Math.max(lm.dist, Math.abs(s.err));
  const cc = G.landmineClear(W, anchor, { plateD: PLATE_D }); if (cc.d < lm.clear.d) lm.clear = { ...cc, d: r1(cc.d), t: +t.toFixed(2) };
} });
const Wb = L.fk(poses.p0, SU.contacts), Wt = L.fk(poses.p4, SU.contacts), sb = G.landmineState(Wb, anchor), st = G.landmineState(Wt, anchor);
const barAng = (s) => Math.round(Math.asin(-s.shaft[1]) * 180 / Math.PI);
const set = H.setKin(ex);
set('Decline', 'setup', '25° decline, head low, feet hooked under the rollers'); set('Decline', 'peak', 'Body still on the board; left hand on the stomach');
set('Elbow flexion', 'setup', `${K.d(K4.elbowAng(Wb))} with the hand beside the chest`); set('Elbow flexion', 'peak', `${K.d(K4.elbowAng(Wt))} at the top`);
set('Bar angle', 'setup', `${-barAng(sb)}° above the floor at the chest; pivot ${r1(S0[0] - anchor[0])} cm beyond the shoulder toward the head end, ${r1(anchor[2])} cm to the right`); set('Bar angle', 'peak', `${-barAng(st)}° at the top; the hand travels ${r1(V.len(V.sub(st.grip, sb.grip)))} cm along the arc`);
set('Tempo', 'setup', `${a} s at the chest`); set('Tempo', 'peak', `${r1(b - a)} s up, ${r1(c - b)} s at the top, ${r1(d - c)} s down, ${r1(D - d)} s reset`);
const pk = M.fitMeasure(ex, 'trunkFlexion');
console.log(`Landmine Decline Single Arm Chest Press: wrote ${L.write(ex)}\n  anchor ${anchor.map(r1)} H0 ${H0.map(r1)} HT ${HT.map(r1)} err ${JSON.stringify(err)} worst ${JSON.stringify({ grip: worst.grip, kink: r1(worst.kink), dist: r1(worst.dist) })}\n  loop ${JSON.stringify({ kink: r1(lm.kink), dist: r1(lm.dist), clear: lm.clear, slide: chk.rep.slide, sink: chk.pr.sink, parts: chk.pr.parts, floor: r1(chk.pr.floor) })} trunk ${r1(pk)}`);
K.fail(meta.exercise.id, chk.fails.concat([[worst.grip <= 0.8, `hand off its target (${worst.grip} cm)`], [lm.dist <= 1.5, `hand off the bar's arc (${lm.dist.toFixed(1)} cm)`], [lm.kink <= 10, `sleeve not aligned (${lm.kink.toFixed(1)} deg)`], [lm.clear.d >= 0, `bar into the body ${JSON.stringify(lm.clear)}`]]));
