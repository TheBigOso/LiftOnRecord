// Resistance Band Standing Single Arm Shoulder Flexion:
// staggered stance with the back to a rack, left foot forward, knees soft (planted leg contacts), left hand on the
// hip. The band is looped low round the upright behind the right side. The straight right arm (soft elbow, palm in) raises
// forward from beside the body to shoulder height and lowers under control (b8-35 sweepAt). authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const Z = require('./families/b8-35');
const meta = require('./meta/resistance-band-standing-single-arm-shoulder-flexion.json');

const st = Z.tidy(Z.stagL(), { leftHip: true });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackBack([r1(S0[0] - 62), 28, r1(S0[2] + 14)]), A = RK.anchor;
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  spec: (f) => ({ sc: { protract: r1(2 + 6 * Z.ease(f)), elevate: r1(6 * Z.ease(f)) }, at: Z.sweepAt({ D0: V.norm([0.12, -1, 0.14]), D1: V.norm([1, 0.02, 0.06]), flex: 8, hint0: [-1, 0, 0.2], hint1: [0, -1, 0.2], palm: [0, 0, -1], guess: { plane: 80, elev: 10, axial: 0, flex: 8, pron: 90 } }) }),
  props: () => [RK.rack, ...Z.bands(A)],
  bandWhere: `looped low round the rack upright ${r1(S0[0] - A[0])} cm behind the right shoulder at ${A[1]} cm`,
});
