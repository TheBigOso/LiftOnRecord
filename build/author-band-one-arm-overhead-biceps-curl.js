// Band One Arm Overhead Biceps Curl: standing
// side-on to a rack, feet hip width, knees soft (planted leg contacts), left hand on the hip. The band is looped round the
// upright on the right above shoulder height. The right upper arm is held out to the side at shoulder height; the elbow
// bends from nearly straight (palm up) to about 125 degrees, the hand curling toward the side of the head (G.curlPath with
// the curl plane vertical). authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const G = require('./families/b6-10');
const Z = require('./families/b8-35');
const meta = require('./meta/band-one-arm-overhead-biceps-curl.json');

const st = Z.tidy(Z.square({ stance: 13, knee: 8 }), { leftHip: true });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const E = V.add(S0, V.scale(V.norm([0.04, 0.06, 1]), L.UA - 0.05));
const RK = Z.rackSide([r1(S0[0] + 2), r1(S0[1] + 28), r1(S0[2] + 105)]), A = RK.anchor;
const curl = G.curlPath({ elbow0: E, a0: 8, a1: 125, fwd: [0.1, 1, 0], palm: 'sup', wElbow: 4 });
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  spec: () => ({ sc: { protract: 0, elevate: 6 }, at: (S, f) => Object.assign(curl(S, f), { guess: { plane: 5, elev: 88, axial: -60, flex: 10, pron: 0 } }) }),
  props: () => [RK.rack, ...Z.bands(A)],
  bandWhere: `looped round the rack upright on the right, ${r1(A[2] - S0[2])} cm out from the shoulder at ${A[1]} cm`,
});
