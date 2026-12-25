// Plank Knee Tap. High plank on
// a mat: hands under the shoulders (planted), arms straight, on the balls of the feet (planted), body in one line. Bend
// both knees and touch them lightly to the mat, then straighten back to the plank; four taps. The hips stay in line with
// the shoulders and knees (they drop with the knees instead of piking), the arms stay straight. Each tap pose is solved
// on the root with the hands and feet fixed (shoulders one straight-arm length from the hand points, knee caps on the
// mat), and the channels are fitted to the contacts (b7-37 highPlank / bodySolve).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/plank-knee-tap.json');

const HPk = K.highPlank();
const { plank0, contacts, HT } = HPk;
const W0 = L.fk(plank0, contacts), ARM = ['r', 'l'].map((s) => V.len(V.sub(W0[`shoulder_${s}`].p, HT[s])));
const arms = (W) => ['r', 'l'].map((s, i) => (V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - ARM[i]) * 6);
const kneeLow = (W) => Math.min(P.bottomOf(W, 'shank_r'), P.bottomOf(W, 'quad_r'), P.bottomOf(W, 'thigh_r'));
// tap: knee shapes at `gap` cm above the mat, hips in line (shoulder-hip-knee angle `bend` degrees)
// The feet pivot about the balls of the feet (toe joints stay put) while the knees drop, so during a tap the leg contacts
// are released (weight 0) and the legs are FK: hip, knee and ankle solved with the root, ankle kept inside its limit.
const TOE = { r: W0.toe_r.p.slice(), l: W0.toe_l.p.slice() };
const ANK = L.rig.byId.ankle_r.limits.dorsi[1] - 3;
function tap(gap, bend = 6) {
  // seed: the same tap with the feet held by IK (ankles fixed), channels fitted; then release the feet
  const seed = K.bodySolve(clone(plank0), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [arms, (W) => [(kneeLow(W) - gap) * 3], (W) => [(B.kneeLine(W) - bend) * 0.15], (W) => [(W.shoulder_r.p[0] - HT.r[0]) * 0.3]], contacts).pose;
  const p = clone(seed); p.ik.leg_r.weight = 0; p.ik.leg_l.weight = 0;
  const tie = (W, q) => [q.ch.hip_l.flex - q.ch.hip_r.flex, q.ch.knee_l.flex - q.ch.knee_r.flex, q.ch.ankle_l.dorsi - q.ch.ankle_r.dorsi].map((v) => v * 2);
  const s = B.solve(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.knee_r.flex', 'ch.knee_l.flex', 'ch.ankle_r.dorsi', 'ch.ankle_l.dorsi'],
    [arms, (W) => [(kneeLow(W) - gap) * 3], (W) => [(B.kneeLine(W) - bend) * 0.15], (W) => ['r', 'l'].flatMap((sd) => V.sub(W[`toe_${sd}`].p, TOE[sd]).map((v) => v * 4)),
      (W, q) => [Math.min(0, P.bottomOf(W, 'foot_r') - 0.4) * 10, Math.min(0, P.bottomOf(W, 'foot_l') - 0.4) * 10, Math.max(0, q.ch.ankle_r.dorsi - ANK) * 4, (W.shoulder_r.p[0] - HT.r[0]) * 0.3], C.limitPen(['ch.knee_r.flex', 'ch.knee_l.flex', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.ankle_r.dorsi', 'ch.ankle_l.dorsi'], 6), tie], contacts, 800);
  return P.fitAll(s.pose, contacts);
}
const peel = clone(plank0); peel.ik.leg_r.weight = 0; peel.ik.leg_l.weight = 0;
const limArms = (q) => { let o = K.fitArmLim(K.fitArmLim(q, 'r', contacts), 'l', contacts); delete o.__fitCost; return o; };
const poses = { plank: plank0, peel, half: tap(kneeLow(W0) * 0.45, 4), tap: tap(0.3, 6) };
for (const n of ['half', 'tap']) poses[n] = limArms(poses[n]);
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const tp = T.taps, n = 4, d = (tp.end - tp.start) / n;
const kl = [['plank', 0], ['plank', tp.start]];
for (let i = 0; i < n; i++) { const a = tp.start + i * d; kl.push(['peel', a + d * 0.06], ['half', a + d * 0.25], ['tap', a + d * 0.45], ['half', a + d * 0.7], ['peel', a + d * 0.94], ['plank', a + d]); }
kl.push(['plank', T.hold.end]);
const ex = C.buildModule(meta, poses, K.keysFrom(kl), contacts);
const Wt = L.fk(poses.tap, contacts);
K.finish('plank-knee-tap', ex, { lo: 4, hi: 4, fns: { knee: kneeLow, line: (W) => B.kneeLine(W), elbow: (W) => P.elbowAngle(W, 'r') } });
console.log('  plank knee', r1(kneeLow(W0)), 'tap knee', r1(kneeLow(Wt)), 'knee flex', r1(P.kneeAngle(Wt, 'r')), 'line', r1(B.kneeLine(Wt)), 'pitch', poses.tap.root.rot.pitch, plank0.root.rot.pitch);
if (process.env.DBG) for (const n in poses) console.log(n, JSON.stringify(poses[n].ch.wrist_r), JSON.stringify(poses[n].ch.shoulder_r), poses[n].ch.elbow_r.flex);
