// Band One Arm Twisting Seated Delt Row: sitting
// tall on a box facing a rack, feet flat (planted leg contacts), left hand on the hip. The band is looped round the upright
// in line with the right shoulder at shoulder height. The arm starts straight forward (palm down) with the chest turned
// about 15 degrees to the left; the elbow pulls out and back at shoulder height while the chest turns about 25 degrees to
// the right (spine rotation, mostly thoracic), the forearm in line with the band (b8-35 rowAt). authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/b7-07');
const Z = require('./families/b8-35');
const meta = require('./meta/band-one-arm-twisting-seated-delt-row.json');

const st = Z.boxSeat();
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackFront([r1(S0[0] + 105), r1(S0[1] - 2), r1(S0[2])]), A = RK.anchor;
const TW = [-15, 25];
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  bodyAt: (f) => X.turnTrunk(st.pose, TW[0] + (TW[1] - TW[0]) * Z.ease(f)),
  spec: (f) => ({ sc: { protract: r1(10 - 24 * Z.ease(f)), elevate: 0 }, at: Z.rowAt({ U0: V.norm(V.sub(A, S0)), U1: V.norm([-0.3, -0.1, 0.95]), anchor: A, palm0: [0, -1, 0], guess: { plane: 80, elev: 88, axial: -10, flex: 5, pron: 0 } }) }),
  props: () => [st.seat, RK.rack, ...Z.bands(A)],
  bandWhere: `looped round the rack upright ${r1(A[0] - S0[0])} cm in front of the right shoulder at ${A[1]} cm`,
});
