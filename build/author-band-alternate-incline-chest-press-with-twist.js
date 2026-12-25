// Band Alternate Incline Chest Press with Twist:
// standing with the back to a rack, feet a little wider than the hips, knees soft (planted leg contacts). A band is looped
// round each upright at about hip height; a band end in each hand beside the chest. The right hand presses forward and up
// (about 30 degrees above horizontal, a little across) to nearly straight while the chest turns about 25 degrees to the
// left (spine rotation), then returns as the trunk turns back; the left side mirrors it (b8-35 altTwist). Press path as in
// author-band-standing-alternate-chest-press.js with an incline line. Bilateral, alternating.
const L = require('./lib');
const { V, R, r1 } = L;
const F = require('./families/b3-shoulders');
const G = require('./families/b6-10');
const Z = require('./families/b8-35');
const meta = require('./meta/band-alternate-incline-chest-press-with-twist.json');

const st = Z.tidy(Z.square({ stance: 15, knee: 10 }), { head: 0 });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackPair({ x: r1(S0[0] - 55), y: 100, half: 85, behind: true }), A = RK.anchor;
const INC = 30 * R.DEG, dir = V.norm([Math.cos(INC), Math.sin(INC), -0.22]);
Z.altTwist(meta, {
  base: st, minLine: 0.5, FS: [0, 0.25, 0.5, 0.75, 1],
  twist: (f) => -22 * Z.ease(f),
  spec: (f) => ({
    sc: { protract: r1(-8 + 18 * f), elevate: r1(4 * f) },
    at: (S) => {
      const w0 = V.add(S, [15, -14, 9]), w1 = V.add(S, V.scale(dir, L.reach(10)));
      const wrist = G.lerp(w0, w1, Z.ease(f)), hint = V.norm(G.lerp([-0.75, -0.6, 0.45], [-0.1, -0.85, 0.5], f));
      return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1, palm: V.norm([0.6, -0.6, -0.2]), wPalm: 2, guess: { plane: -10, elev: 50, axial: 30, flex: 110, pron: 90 } };
    },
  }),
  props: () => [RK.rack, ...Z.bands(A, ['r', 'l'])],
  bandWhere: `looped round each rack upright ${r1(S0[0] - A[0])} cm behind at ${A[1]} cm`,
});
