// Bar Band Standing Single Arm Upright Row:
// standing on the band with the right foot, feet hip width, knees soft (planted leg contacts), left hand on the hip. The
// right hand holds the band handle in front of the thigh, palm toward the body, and pulls it straight up close to the body
// to lower-chest height, the elbow leading out and up to about shoulder height; then lowers. The band runs from under the
// ball of the right foot (anchorJoint toe_r) to the hand. authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const G = require('./families/b6-10');
const Z = require('./families/b8-35');
const B5 = require('./families/b5-bandpush');
const meta = require('./meta/bar-band-standing-single-arm-upright-row.json');

const st = Z.tidy(Z.square({ stance: 13, knee: 8 }), { leftHip: true });
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5, skip: /^(hand|thumb|forearm)_r$|^(foot|toe)_r$/,
  spec: (f) => ({
    sc: { protract: 2, elevate: r1(14 * Z.ease(f)) },
    at: (S) => {
      const w0 = V.add(S, [15, -47, -2]), w1 = V.add(S, [15, -13, 0]), wrist = G.lerp(w0, w1, Z.ease(f));
      const hint = V.norm(G.lerp([-0.3, 0, 1], [0, 0.35, 1], f));
      return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1.5, palm: [-1, 0, 0], wPalm: 2, guess: { plane: 30, elev: 15, axial: 0, flex: 15, pron: 80 } };
    },
  }),
  props: () => B5.bandProps({ anchorJoint: 'toe_r', sides: ['r'], color: B5.COLOR.medium }),
  bandWhere: 'from under the ball of the right foot',
});
