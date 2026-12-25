// Band Front Plank with Single Arm Pulldown: high plank on straight arms (left hand and both feet planted)
// facing a rack, the band looped low round the upright in front, a little to the right. The right hand holds the band, arm
// reaching forward toward the upright; the straight arm pulls down and back in an arc (forward, out to the side above the
// floor, back beside the hip) and reaches forward again, the body holding still on three points. Body: the authored plank
// pose of src/exercises/front-plank-with-arm-and-leg-lift-push-up-position.json (built by its author) with the right arm contact released
// (b8-35 plankBase / sweep3At). authoredSide 'right'.
const L = require('./lib');
const { V, r1, clone } = L;
const Z = require('./families/b8-35');
const meta = require('./meta/band-front-plank-with-single-arm-pulldown.json');
const src = require('../src/exercises/front-plank-with-arm-and-leg-lift-push-up-position.json');

const st = Z.plankBase(src);
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackFront([r1(S0[0] + 105), 22, r1(S0[2] + 22)]), A = RK.anchor;
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5, planted: ['arm_l', 'leg_r', 'leg_l'],
  spec: () => ({ at: Z.sweep3At({ D0: V.norm(V.sub(A, S0)), Dm: V.norm([0.1, -0.5, 0.86]), D1: V.norm([-0.9, -0.36, 0.25]), guess: { plane: 60, elev: 160, axial: -80, flex: 12, pron: 60 } }) }),
  props: () => [clone(src.props.find((p) => p.kind === 'mat')), RK.rack, ...Z.bands(A)],
  bandWhere: `looped low round the rack upright ${r1(A[0] - S0[0])} cm ahead of the right shoulder at ${A[1]} cm`,
  text: { 'Body line': ['Straight, held on three points', 'Unchanged'] },
});
