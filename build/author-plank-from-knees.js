// Plank from Knees. Forearms on
// a mat with the elbows under the shoulders (planted), toes tucked: start in a kneeling forearm plank (knees on the mat,
// body straight from the knees to the head), then brace and lift the knees until the body is one line from the heels to
// the head (full forearm plank on the balls of the feet), hold 3 s, set the knees back down softly. The forearms stay
// put and the toes stay on their mat points; while the knees are down the feet pivot about the balls of the feet, so
// the leg contacts are released there (weight 0, FK legs solved with the toe joints fixed and the ankle inside its
// limit). Forearm plank frame from b6-18; kneeling keys solved on the root as in author-plank-knee-tap.js.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/plank-from-knees.json');

const F = B.forearmPlank();
const { plank0, contacts, E, sphere } = F;
const W0 = L.fk(plank0, contacts);
const kneeLow = (W) => Math.min(P.bottomOf(W, 'shank_r'), P.bottomOf(W, 'quad_r'), P.bottomOf(W, 'thigh_r'));
const TOE = { r: W0.toe_r.p.slice(), l: W0.toe_l.p.slice() }, ANK = L.rig.byId.ankle_r.limits.dorsi[1] - 3;
function kneel(gap, bend) {
  const seed = K.bodySolve(clone(plank0), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [sphere, (W) => [(kneeLow(W) - gap) * 3], (W) => [(B.kneeLine(W) - bend) * 0.15]], contacts).pose;
  const p = clone(seed); p.ik.leg_r.weight = 0; p.ik.leg_l.weight = 0;
  const tie = (W, q) => [q.ch.hip_l.flex - q.ch.hip_r.flex, q.ch.knee_l.flex - q.ch.knee_r.flex, q.ch.ankle_l.dorsi - q.ch.ankle_r.dorsi].map((v) => v * 2);
  const s = B.solve(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.knee_r.flex', 'ch.knee_l.flex', 'ch.ankle_r.dorsi', 'ch.ankle_l.dorsi'],
    [sphere, (W) => [(kneeLow(W) - gap) * 3], (W) => [(B.kneeLine(W) - bend) * 0.15], (W) => ['r', 'l'].flatMap((sd) => V.sub(W[`toe_${sd}`].p, TOE[sd]).map((v) => v * 4)),
      (W, q) => [Math.min(0, P.bottomOf(W, 'foot_r') - 0.4) * 10, Math.min(0, P.bottomOf(W, 'foot_l') - 0.4) * 10, Math.max(0, q.ch.ankle_r.dorsi - ANK) * 4],
      C.limitPen(['ch.knee_r.flex', 'ch.knee_l.flex', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.ankle_r.dorsi', 'ch.ankle_l.dorsi'], 6), tie], contacts, 800);
  return P.fitAll(s.pose, contacts);
}
const limArms = (q) => { const o = K.fitArmLim(K.fitArmLim(q, 'r', contacts), 'l', contacts); delete o.__fitCost; return o; };
const peel = clone(plank0); peel.ik.leg_r.weight = 0; peel.ik.leg_l.weight = 0;
const k0 = kneel(0.3, 4), kIn = kneel(0.6, 3), kOut = kneel(0.2, 5);
const poses = { knees: k0, kIn, kOut, k50: kneel(kneeLow(W0) * 0.5, 2), peel, plank: plank0 };
for (const n of ['knees', 'kIn', 'kOut', 'k50']) poses[n] = limArms(poses[n]);
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const mid = (ph) => (ph.start + ph.end) / 2;
const keyframes = K.keysFrom([['knees', 0], ['kIn', T.setup.end * 0.5], ['knees', T.lift.start], ['k50', mid(T.lift)], ['peel', T.lift.end - 0.12], ['plank', T.lift.end], ['plank', T.hold.end], ['peel', T.hold.end + 0.12], ['k50', mid(T.lower)], ['kOut', T.lower.end], ['knees', T.rest.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
const Wk = L.fk(poses.knees, contacts);
K.finish('plank-from-knees', ex, { lo: 4, hi: 4, fns: { knee: kneeLow, line: (W) => B.kneeLine(W) } });
const sw = P.sweep(ex, ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s] })));
console.log('  sweep', JSON.stringify(sw), 'knee flex', r1(P.kneeAngle(Wk, 'r')), 'line', r1(B.kneeLine(Wk)));
if (sw.drift > 0.3) { console.error('FAIL plank-from-knees: elbows drift'); process.exitCode = 1; }
