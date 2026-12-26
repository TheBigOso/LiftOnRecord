// Band Straight Back Seated Row.
// Long sit on a mat: legs straight in front (knees soft), heels down, trunk
// tall and straight (planted leg contacts). A band is looped round the ball of each foot, one band end per hand. From the
// arms reaching forward toward the feet (palms facing in) the elbows drive back close to the sides until the hands reach
// the waist and the shoulder blades squeeze together; then the arms reach forward again under control. The back stays
// straight and still throughout. Bilateral (right arm solved, left mirrored). Long-sit base from b4-shoulders2.longSit.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const S2 = require('./families/b4-shoulders2');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const meta = require('./meta/band-straight-back-seated-row.json');
const ls = S2.longSit({ hipFlex: 88, knee: 6, dorsi: -4 });
const P0 = clone(ls.pose); P0.ch.head_c1 = { rot: 0, flex: 4 };
const spec = (f) => ({
  sc: { protract: r1(12 - 27 * G.ease(f)), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, V.scale(V.norm([1, -0.5, -0.06]), L.reach(8)));
    const E1 = V.add(S, V.scale(V.norm([-0.5, -0.86, 0.1]), L.UA)), w1 = V.add(E1, V.scale(V.norm([1, 0.2, -0.08]), L.FA - 0.3));
    const wrist = G.lerp(w0, w1, G.ease(f));
    return { wrist, elbow: F.elbowFor(S, wrist, [-0.4, -1, 0.15]), wElbow: 1, palm: [0, 0, -1], wPalm: 2, guess: { plane: 70, elev: 60, axial: 0, flex: 10, pron: 90 } };
  },
});
X.build(meta, {
  base: { pose: P0, contacts: ls.contacts }, FS: [0, 0.2, 0.4, 0.6, 0.8, 1], spec, mode: 'mirror', minLine: 0.5, skip: /^(hand|thumb|forearm|foot|toe)_/,
  props: ({ W0 }) => [{ id: 'mat', kind: 'mat', center: [r1(W0.pelvis.p[0] + 35), 0, 0], size: [170, 1, 70] }, ...B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.medium })],
  rows: (set, { W0, WN, rep }) => {
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} (arms reaching toward the feet)`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} with the hands at the waist`);
    set('Trunk', 'setup', `Upright: ${X.d0(G.trunkFromVertical(W0))} from vertical, legs straight (knees ${Math.round(G.kneeOf(W0, 'r'))} degrees)`); set('Trunk', 'peak', 'Unchanged (back straight, no rocking)');
    set('Shoulder blades', 'setup', 'Drawn forward (protraction 12 degrees)'); set('Shoulder blades', 'peak', 'Squeezed together (retraction 15 degrees)');
    set('Band', 'setup', `Looped round the balls of the feet; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at the end of the row; at least ${r1(rep.line.d)} cm from the legs`);
    set('Tempo', 'setup', 'Pause 0.6 s reaching'); set('Tempo', 'peak', '1.1 s row, 0.4 s squeeze, 1.8 s back, 0.4 s pause');
  },
});
