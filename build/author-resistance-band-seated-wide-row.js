// Resistance Band Seated Wide Row.
// Seated tall on the end of a flat bench, feet flat (planted leg contacts),
// facing a rack with a band looped round each upright at about chest height, one band end per hand. From the arms
// reaching forward (palms down) the elbows pull back and out, upper arms about level with the shoulders (about 75-80
// degrees from the trunk), until the hands are beside the chest and the shoulder blades are squeezed together; then the
// arms reach forward again under control. The trunk stays still. Bilateral (right arm solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const BP = require('./families/b5-bandpull');
const S2 = require('./families/b4-shoulders2');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-seated-wide-row.json');
const be = S2.benchEnd({ stance: 22, toe: 10, front: 14 });
const P0 = clone(be.pose);
const spec = (f) => ({
  sc: { protract: r1(12 - 30 * G.ease(f)), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, V.scale(V.norm([1, -0.12, 0.12]), L.reach(10)));
    const E1 = V.add(S, V.scale(V.norm([-0.3, -0.2, 0.93]), L.UA)), w1 = V.add(E1, V.scale(V.norm([1, 0.05, -0.12]), L.FA - 0.3));
    const wrist = G.lerp(w0, w1, G.ease(f));
    const hint = V.norm(G.lerp([0, -0.6, 0.8], [-0.4, -0.15, 0.9], f));
    return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1, palm: [0, -1, 0], wPalm: 2, guess: { plane: 60, elev: 80, axial: -60, flex: 20, pron: 90 } };
  },
});
let RP = null;
X.build(meta, {
  base: { pose: P0, contacts: be.contacts }, FS: [0, 0.2, 0.4, 0.6, 0.8, 1], spec, mode: 'mirror', minLine: 0.5,
  props: ({ W0 }) => {
    const g = EQ.gripPoint(W0, 'r').p;
    RP = BP.rackPair({ x: r1(g[0] + 70), y: r1(g[1]), width: 110 });
    return [be.bench.prop, RP.rack, ...RP.bands];
  },
  rows: (set, { W0, WN, rep }) => {
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} (arms reaching)`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} with the hands beside the chest`);
    set('Upper arm', 'setup', `${X.d0(G.humElev(W0))} from the trunk`); set('Upper arm', 'peak', `${X.d0(G.humElev(WN))} from the trunk (elbows out)`);
    set('Shoulder blades', 'setup', 'Drawn forward (protraction 12 degrees)'); set('Shoulder blades', 'peak', 'Squeezed together (retraction 18 degrees)');
    set('Band', 'setup', `Looped round the rack uprights about 70 cm in front at ${RP.anchors.r[1]} cm, 110 cm apart; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at the end of the row; at least ${r1(rep.line.d)} cm from the body`);
    set('Tempo', 'setup', 'Pause 0.6 s reaching'); set('Tempo', 'peak', '1.1 s row, 0.4 s squeeze, 1.8 s back, 0.4 s pause');
  },
});
