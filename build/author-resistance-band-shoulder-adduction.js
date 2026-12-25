// Resistance Band Shoulder Adduction: standing
// side-on to a rack, feet hip width, knees soft (planted leg contacts), left hand on the hip. The band is looped round the
// upright on the right well above head height. The straight right arm (soft elbow, palm forward) sweeps from raised out to
// the side about 45 degrees above shoulder height down and in to the side of the thigh (frontal plane), then rises back
// under control (b8-35 sweepAt). authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const Z = require('./families/b8-35');
const meta = require('./meta/resistance-band-shoulder-adduction.json');

const st = Z.tidy(Z.square({ stance: 13, knee: 8 }), { leftHip: true });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackSide([r1(S0[0] + 4), 205, r1(S0[2] + 80)]), A = RK.anchor;
const D0 = V.norm(V.add(V.norm(V.sub(A, S0)), [0, -0.12, 0]));
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  spec: (f) => ({ sc: { protract: 2, elevate: r1(14 - 14 * Z.ease(f)) }, at: Z.sweepAt({ D0, D1: V.norm([0.06, -1, 0.16]), flex: 8, hint0: [-1, 0, 0], hint1: [-1, 0, 0], palm: [1, 0, 0], guess: { plane: 5, elev: 130, axial: 0, flex: 8, pron: 60 } }) }),
  props: () => [RK.rack, ...Z.bands(A)],
  bandWhere: `looped round the rack upright on the right, ${r1(A[2] - S0[2])} cm out from the shoulder at ${A[1]} cm`,
});
