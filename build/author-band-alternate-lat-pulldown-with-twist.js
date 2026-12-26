// Band Alternate Lat Pulldown with Twist: standing
// facing a rack, feet a little wider than the hips, knees soft (planted leg contacts). A band is looped high round each
// upright (in line with each shoulder); a band end in each hand, both arms reaching up and forward toward the uprights.
// The right elbow pulls down to the side of the ribs while the chest turns about 20 degrees to the right (spine rotation,
// mostly thoracic), the forearm in line with the band (b8-35 rowAt); the arm reaches back up as the trunk turns back,
// then the left side mirrors it (b8-35 altTwist). Bilateral, alternating.
const L = require('./lib');
const { V, r1 } = L;
const Z = require('./families/b8-35');
const meta = require('./meta/band-alternate-lat-pulldown-with-twist.json');

const st = Z.tidy(Z.square({ stance: 15, knee: 10 }));
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackPair({ x: r1(S0[0] + 85), y: 200, half: r1(S0[2] + 8) }), A = RK.anchor;
Z.altTwist(meta, {
  base: st, minLine: 0.5,
  twist: (f) => 20 * Z.ease(f),
  spec: (f) => ({ sc: { protract: 4, elevate: r1(10 - 14 * Z.ease(f)) }, at: Z.rowAt({ U0: V.norm(V.sub(A, S0)), U1: V.norm([-0.15, -0.88, 0.45]), anchor: A, palm0: [0.8, 0.2, -0.3], guess: { plane: 60, elev: 150, axial: 0, flex: 5, pron: 20 } }) }),
  props: () => [RK.rack, ...Z.bands(A, ['r', 'l'])],
  bandWhere: `looped round each rack upright ${r1(A[0] - S0[0])} cm in front at ${A[1]} cm`,
});
