// Resistance Band Standing Shoulder Internal Rotation at 90 degrees:
// staggered stance with the back to a rack, left foot forward, knees soft (planted leg contacts), left
// hand on the hip. The band is looped round the upright behind, above head height, in line with the right arm. The right
// upper arm is held out to the side at shoulder height (about 10 degrees forward of the frontal plane), elbow bent 90
// degrees; the forearm turns from pointing up (palm forward) forward and down to horizontal about the upper arm (internal
// rotation), then back. b7-07 er90Spec run in reverse. authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/b7-07');
const Z = require('./families/b8-35');
const meta = require('./meta/resistance-band-standing-shoulder-internal-rotation-at-90-degrees.json');

const st = Z.tidy(Z.stagL(), { leftHip: true });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackBack([r1(S0[0] - 95), r1(S0[1] + 40), r1(S0[2] + L.UA)]), A = RK.anchor;
const ER = X.er90Spec({ plane: 10, elev: 88, phi: [0, 90] });
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  spec: (f) => ER(1 - f),
  props: () => [RK.rack, ...Z.bands(A)],
  bandWhere: `looped round the rack upright ${r1(S0[0] - A[0])} cm behind at ${A[1]} cm`,
  text: { Forearm: ['Pointing up, palm forward', 'Pointing forward, about horizontal (about 90 degrees of internal rotation)'] },
});
