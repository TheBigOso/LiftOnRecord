// Band Low Alternate Chest Press:
// staggered stance (right foot forward, knees soft, planted leg contacts) with
// the back to a rack, a band looped round each upright above shoulder height, one band end per hand. From both hands beside
// the chest (elbows back and out about 45 degrees, palms down) the right hand presses forward and down (about 17 degrees below horizontal, a high-to-low press) to
// nearly straight and returns, then the left; the resting hand stays at the chest. Same press path as
// author-band-low-chest-press.js (the low press counterpart, alternating). Alternating (right arm solved, left from the mirror).
const L = require('./lib');
const { V, R, r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const meta = require('./meta/band-low-alternate-chest-press.json');
const DECL = 25, RACK_X = -50, RACK_W = 160;
const st = B5.staggered({ front: 24, back: 22, stance: 13, knee: 10 });
const base = clone(st.pose);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const dir = V.norm([Math.cos(DECL * R.DEG), -Math.sin(DECL * R.DEG), -0.1]);
const spec = (f) => ({
  sc: { protract: r1(-8 + 16 * f), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, [11, -13, 6]), w1 = V.add(S, V.scale(dir, L.reach(10)));
    const wrist = G.lerp(w0, w1, G.ease(f));
    const hint = V.norm(G.lerp([-0.75, -0.6, 0.45], [-0.1, -0.85, 0.5], f));
    return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1, palm: V.norm([dir[0], dir[1], 0]), wPalm: 2, guess: { plane: -10, elev: 50, axial: 30, flex: 110, pron: 90 } };
  },
});
X.build(meta, {
  base: { pose: base, contacts: st.contacts }, FS: [0, 0.25, 0.5, 0.75, 1], spec, mode: 'alt', minLine: 1,
  props: ({ S0 }) => {
    const AY = r1(S0[1] + 28);
    const rk = EQ.rack({ x: RACK_X, width: RACK_W, hookY: 120, facing: 1 });
    return [rk.prop, ...B5.bandProps({ anchor: [RACK_X + 3, AY, RACK_W / 2], color: B5.COLOR.medium })];
  },
  rows: (set, { W0, WN, rep, S0 }) => {
    const gT = EQ.gripPoint(WN, 'r').p, gB = EQ.gripPoint(W0, 'r').p;
    set('Press angle', 'setup', `Hands beside the chest, ${r1(S0[1] - gB[1])} cm below shoulder height`); set('Press angle', 'peak', `Right hand forward and down to ${r1(WN.shoulder_r.p[1] - gT[1])} cm below the shoulder; left hand stays at the chest`);
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} at the chest`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} (nearly straight)`);
    set('Stance', 'setup', 'Staggered: right foot 24 cm forward, left 22 cm back, knees soft'); set('Stance', 'peak', 'Unchanged (trunk still)');
    set('Band', 'setup', `Looped round the rack uprights ${-RACK_X} cm behind, ${r1(S0[1] + 28)} cm up, ${RACK_W} cm apart; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm at full reach; at least ${r1(rep.line.d)} cm from the body`);
    set('Tempo', 'setup', 'Pause 0.5 s at the chest'); set('Tempo', 'peak', '1.1 s press and 1.6 s back each arm, right then left');
  },
});
