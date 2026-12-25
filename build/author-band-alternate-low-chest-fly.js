// Band Alternate Low Chest Fly.
// Staggered stance (right foot forward, knees soft, planted leg
// contacts) with the back to a rack, a band looped LOW round each upright, one band end per hand. From the arms low beside
// the hips (a little out and back, elbows bent about 20 degrees, palms forward) one arm sweeps forward and up in a wide
// arc until the hand is in front of the upper chest (palm up) and lowers again, the right arm first, then the left, the
// resting arm staying low. Elbow angle fixed. Alternating (right arm solved, left mirrored); path as author-band-low-chest-fly.js.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const BP = require('./families/b5-bandpull');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const meta = require('./meta/band-alternate-low-chest-fly.json');
const MODE = 'alt', RACK_X = -45, RACK_W = 160, AY = 30, FLEX = 20;
const st = B5.staggered({ front: 24, back: 22, stance: 13, knee: 10 });
const base = clone(st.pose);
base.root.rot = { pitch: -4 };
const based = F.plantLegs(base, st.contacts);
based.ch.neck_c7 = { rot: 0, flex: 0 }; based.ch.head_c1 = { rot: 0, flex: 4 };
const d0 = V.norm([-0.1, -0.95, 0.32]), d1 = V.norm([1, 0.38, -0.28]);
const dirAt = (f) => BP.slerp(d0, d1, G.ease(f));
const spec = (f) => ({
  sc: { protract: r1(-4 + 12 * G.ease(f)), elevate: r1(4 * f) },
  at: (S) => {
    const d = dirAt(f), wrist = V.add(S, V.scale(d, L.reach(FLEX)));
    const hint = V.norm(G.lerp([-1, 0, 0.35], [0, -1, 0.45], G.ease(f)));
    const tg = V.sub(dirAt(Math.min(1, f + 0.02)), dirAt(Math.max(0, f - 0.02))), tan = V.norm(V.sub(tg, V.scale(d, V.dot(tg, d))));
    return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1, palm: tan, wPalm: 2, guess: { plane: 20, elev: 20, axial: 0, flex: FLEX, pron: 90 } };
  },
});
X.build(meta, {
  base: { pose: based, contacts: st.contacts }, spec, mode: MODE, minLine: 1,
  props: () => {
    const rk = EQ.rack({ x: RACK_X, width: RACK_W, hookY: 120, facing: 1 });
    return [rk.prop, ...B5.bandProps({ anchor: [RACK_X + 3, AY, RACK_W / 2], color: B5.COLOR.medium })];
  },
  rows: (set, { W0, WN, rep }) => {
    const gR = EQ.gripPoint(WN, 'r').p, gL = EQ.gripPoint(WN, 'l').p;
    set('Arm path', 'setup', `Hands low beside the hips at ${Math.round(EQ.gripPoint(W0, 'r').p[1])} cm, palms forward`);
    set('Arm path', 'peak', MODE === 'mirror' ? `Hands together in front of the upper chest at ${Math.round(gR[1])} cm, ${r1(gR[2] - gL[2])} cm apart, palms up` : `Right hand in front of the upper chest at ${Math.round(gR[1])} cm, palm up; the left arm waits low, then repeats`);
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))}, held`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} (unchanged)`);
    set('Stance', 'setup', 'Staggered: right foot 24 cm forward, left 22 cm back, knees soft, slight forward lean'); set('Stance', 'peak', 'Unchanged (trunk still)');
    set('Band', 'setup', `Looped round the rack uprights ${-RACK_X} cm behind, ${AY} cm up, ${RACK_W} cm apart; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands up to ${rep.strand[1]} cm with the hands up; at least ${r1(rep.line.d)} cm from the body`);
    set('Tempo', 'setup', 'Pause 0.6 s low'); set('Tempo', 'peak', MODE === 'mirror' ? '1.1 s up, 0.4 s squeeze, 1.8 s down, 0.4 s pause' : '1.1 s up and 1.6 s down each arm, right then left');
  },
});
