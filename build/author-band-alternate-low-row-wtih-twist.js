// Band Alternate Low Row wtih Twist: standing
// facing a rack, feet a little wider than the hips, knees bent about 20 degrees and the trunk leaning about 15 degrees
// forward (planted leg contacts). A band is looped round each upright at about knee height; a band end in each hand, arms
// long toward the uprights, palms in. The right elbow rows back past the ribs while the chest turns about 25 degrees to
// the right (spine rotation), the forearm in line with the band (b8-35 rowAt); the arm reaches forward as the trunk turns
// back, then the left side mirrors it (b8-35 altTwist). Bilateral, alternating.
const L = require('./lib');
const { V, r1 } = L;
const Z = require('./families/b8-35');
const meta = require('./meta/band-alternate-low-row-wtih-twist.json');

const st = Z.tidy(Z.square({ stance: 15, knee: 20, lean: 15 }), { head: -4 });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackPair({ x: r1(S0[0] + 95), y: 48, half: r1(S0[2] + 6) }), A = RK.anchor;
Z.altTwist(meta, {
  base: st, minLine: 0.5,
  twist: (f) => 25 * Z.ease(f),
  spec: (f) => ({ sc: { protract: r1(8 - 22 * Z.ease(f)), elevate: 0 }, at: Z.rowAt({ U0: V.norm(V.sub(A, S0)), U1: V.norm([-0.5, -0.82, 0.26]), anchor: A, palm0: [0, 0, -1], guess: { plane: 80, elev: 50, axial: 0, flex: 5, pron: 90 } }) }),
  props: () => [RK.rack, ...Z.bands(A, ['r', 'l'])],
  bandWhere: `looped round each rack upright ${r1(A[0] - S0[0])} cm in front at ${A[1]} cm`,
});
