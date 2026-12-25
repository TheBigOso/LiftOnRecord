// Resistance Band Single Arm Low Chest Fly:
// staggered stance with the back to a rack, left foot forward, knees soft (planted leg contacts), left hand on the hip.
// The band is looped low round the upright behind the right side. The right arm, elbow softly bent about 20 degrees,
// sweeps from low and out beside the hip up and across in an arc to shoulder height in front of the chest near the
// midline, palm leading, then returns (b8-35 sweepAt). authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const BP = require('./families/b5-bandpull');
const Z = require('./families/b8-35');
const meta = require('./meta/resistance-band-single-arm-low-chest-fly.json');

const st = Z.tidy(Z.stagL(), { leftHip: true });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackBack([r1(S0[0] - 45), 30, r1(S0[2] + 58)]), A = RK.anchor;
const D0 = V.norm([-0.1, -0.82, 0.56]), D1 = V.norm([0.92, 0.02, -0.3]);
const tangent = (e) => V.norm(V.sub(BP.slerp(D0, D1, Math.min(1, e + 0.02)), BP.slerp(D0, D1, Math.max(0, e - 0.02))));
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  spec: (f) => ({ sc: { protract: r1(-4 + 12 * Z.ease(f)), elevate: 0 }, at: Z.sweepAt({ D0, D1, flex: 20, hint0: [-0.4, -0.7, 0.4], hint1: [0, -1, 0.3], palm: (d, e) => tangent(e), guess: { plane: 20, elev: 35, axial: 0, flex: 20, pron: 60 } }) }),
  props: () => [RK.rack, ...Z.bands(A)],
  bandWhere: `looped low round the rack upright behind on the right at ${A[1]} cm`,
});
