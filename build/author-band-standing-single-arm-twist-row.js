// Band Standing Single Arm Twist Row: staggered
// stance facing a rack, left foot forward, knees soft (planted leg contacts), left hand on the hip. The band is looped round
// the rack upright in line with the right shoulder at lower-chest height. The right arm starts long toward the upright with
// the chest turned about 15 degrees to the left (right shoulder reaching); the elbow drives back close to the side while the
// trunk turns about 25 degrees to the right (spine rotation, mostly thoracic), then reaches and turns back. The forearm stays
// in line with the band (b8-35 rowAt). authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/b7-07');
const Z = require('./families/b8-35');
const meta = require('./meta/band-standing-single-arm-twist-row.json');

const st = Z.tidy(Z.stagL(), { leftHip: true });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackFront([r1(S0[0] + 100), r1(S0[1] - 20), r1(S0[2])]), A = RK.anchor;
const TW = [-15, 25];
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  bodyAt: (f) => X.turnTrunk(st.pose, TW[0] + (TW[1] - TW[0]) * Z.ease(f)),
  spec: () => ({ at: Z.rowAt({ U0: V.norm(V.sub(A, S0)), U1: V.norm([-0.45, -0.86, 0.24]), anchor: A }) }),
  props: () => [RK.rack, ...Z.bands(A)],
  bandWhere: `looped round the rack upright ${r1(A[0] - S0[0])} cm in front of the right shoulder at ${A[1]} cm`,
});
