// Resistance Band Weighted Standing Pronation Twist Curl (Arm Wrestler):
// standing side-on to a rack,
// feet hip width, knees soft (planted leg contacts), left hand on the hip. The band is looped round the upright on the right
// at about hand height. The right elbow is bent about 90 degrees just in front of the hip, forearm forward, palm up, the
// hand drawn out toward the band; the hand turns palm down (pronation) and curls in (wrist flexion) as the forearm sweeps
// in across toward the belly (shoulder internal rotation) and the elbow bends a little more; then the band turns it back.
// authoredSide 'right'.
const L = require('./lib');
const { V, r1 } = L;
const G = require('./families/b6-10');
const Z = require('./families/b8-35');
const meta = require('./meta/resistance-band-weighted-standing-pronation-twist-curl-arm-wrestler.json');

const st = Z.tidy(Z.square({ stance: 13, knee: 8 }), { leftHip: true });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const RK = Z.rackSide([r1(S0[0] + 30), r1(S0[1] - 38), r1(S0[2] + 85)]), A = RK.anchor;
const u = V.norm([0.3, -0.94, 0.08]);
Z.build(meta, {
  base: st, mode: 'right', minLine: 0.5,
  spec: (f) => ({
    at: (S) => {
      const e = Z.ease(f), E = V.add(S, V.scale(u, L.UA - 0.05));
      const fd = V.norm(G.lerp([0.8, 0.12, 0.58], [0.72, 0.4, -0.56], e));
      return { wrist: V.add(E, V.scale(fd, L.FA - 0.3)), elbow: E, wElbow: 4, palm: V.norm(G.lerp([0, 1, 0.15], [0.1, -0.75, -0.65], e)), wPalm: 3, wristFlex: r1(35 * e), guess: { plane: 60, elev: 20, axial: 40, flex: 80, pron: 0 } };
    },
  }),
  props: () => [RK.rack, ...Z.bands(A)],
  bandWhere: `looped round the rack upright on the right at ${A[1]} cm (hand height), ${r1(A[2] - S0[2])} cm out from the shoulder`,
  text: { Forearm: ['Palm up, hand drawn out toward the band', 'Palm down, wrist curled in, hand across toward the belly'] },
});
