// Band Cross Body One Arm Chest Press.
// Staggered stance (right foot forward, knees soft, planted leg
// contacts) with the back to a rack; one band looped round the right upright at about shoulder height, the right hand
// holding the other end beside the right chest (elbow back and out, palm down); the left hand on the hip. The right hand
// presses forward and across the body until it is in front of the left side of the chest, arm nearly straight, then
// returns. The trunk stays square. Authored right (the player mirrors for the left arm).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const meta = require('./meta/band-cross-body-one-arm-chest-press.json');
const RACK_X = -45, RACK_W = 190;
const st = X.withLeftOnHip(B5.staggered({ front: 24, back: 22, stance: 13, knee: 10 }));
const base = clone(st.pose);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const dir = V.norm([0.86, -0.12, -0.52]);
const spec = (f) => ({
  sc: { protract: r1(-8 + 20 * f), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, [11, -13, 6]), w1 = V.add(S, V.scale(dir, L.reach(12)));
    const wrist = G.lerp(w0, w1, G.ease(f));
    const hint = V.norm(G.lerp([-0.75, -0.6, 0.45], [-0.2, -0.75, 0.6], f));
    return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1, palm: V.norm(G.lerp([1, -0.1, 0], [0.75, -0.1, -0.6], f)), wPalm: 2, guess: { plane: -10, elev: 50, axial: 30, flex: 110, pron: 90 } };
  },
});
X.build(meta, {
  base: { pose: base, contacts: st.contacts }, FS: [0, 0.25, 0.5, 0.75, 1], spec, mode: 'right', minLine: 0.3,
  props: ({ S0 }) => {
    const rk = EQ.rack({ x: RACK_X, width: RACK_W, hookY: 120, facing: 1 });
    return [rk.prop, ...B5.bandProps({ anchor: [RACK_X + 3, r1(S0[1]), RACK_W / 2], sides: ['r'], color: B5.COLOR.medium })];
  },
  rows: (set, { W0, WN, rep, S0 }) => {
    const gT = EQ.gripPoint(WN, 'r').p;
    set('Press angle', 'setup', `Hand beside the right chest, ${r1(S0[1] - EQ.gripPoint(W0, 'r').p[1])} cm below the shoulder`); set('Press angle', 'peak', `Hand in front of the left chest, ${r1(-gT[2])} cm left of the midline, ${r1(gT[0] - S0[0])} cm in front of the shoulder`);
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} at the chest`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} (nearly straight)`);
    set('Stance', 'setup', 'Staggered: right foot 24 cm forward, left 22 cm back, knees soft; left hand on the hip'); set('Stance', 'peak', 'Unchanged (trunk square)');
    set('Band', 'setup', `Looped round the right rack upright ${-RACK_X} cm behind at shoulder height (${r1(S0[1])} cm); strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm across the body; at least ${r1(rep.line.d)} cm from the body`);
    set('Tempo', 'setup', 'Pause 0.6 s at the chest'); set('Tempo', 'peak', '1.1 s press, 0.4 s squeeze, 1.8 s back, 0.4 s pause');
  },
});
