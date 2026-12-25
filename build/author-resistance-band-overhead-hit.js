// Resistance Band Overhead Hit.
// Staggered stance, left foot forward
// (knees soft, planted leg contacts), back to a wide rack; one band looped high round the right upright, behind and out to
// the right, the right hand holding the other end; the left hand on the hip. From the arm cocked overhead (upper arm up
// beside the head, elbow bent about 100 degrees, hand behind the head) the arm drives forward and over, the elbow
// straightening, until the hand is in front of the hip; the trunk goes from slightly extended to a little forward and
// turns a little left. Then the band draws the arm back up overhead under control. Authored right.
const L = require('./lib');
const { V, Q, R, r1, clone } = L;
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const BP = require('./families/b5-bandpull');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-overhead-hit.json');
const E = (k, d) => +(process.env[k] ?? d);
const RACK_X = E('RX', -45), RACK_W = E('RW', 200), AY = E('AY', 172), TURN = [8, -14], FLEX = [-5, 12];
const st = X.withLeftOnHip(X.staggeredLeft({ front: 22, back: 24, stance: 13, knee: 10 }));
const base = clone(st.pose); base.ch.head_c1 = { rot: 0, flex: 2 };
const lerp = (a, f) => a[0] + (a[1] - a[0]) * f, ease = (u) => u * u * (3 - 2 * u);
const bodyAt = (f) => {
  const p = X.turnTrunk(base, lerp(TURN, ease(f))), fl = lerp(FLEX, ease(f));
  p.ch.spine_l5.flex = r1(fl * 0.3); p.ch.spine_t12.flex = r1(fl * 0.35); p.ch.spine_t6.flex = r1(fl * 0.35);
  p.ch.head_c1.flex = r1(2 - fl * 0.6);
  return p;
};
const u0 = V.norm([0.22, 0.94, 0.26]), u1 = V.norm([0.6, -0.8, -0.1]), EL = [E('E0', 105), 8];
// the forearm bends back from the upper arm in the sweep plane (normal N), behind the head at the start
const N = (() => { const n = V.norm(V.cross(u0, u1)); return V.cross(n, u0)[0] < 0 ? n : V.scale(n, -1); })();
const spec = (f) => ({
  sc: { protract: r1(-4 + 14 * ease(f)), elevate: r1(14 * (1 - ease(f))) },
  at: (S, ff, W) => {
    const q = W.spine_t6.q, k = ease(f);
    const uL = BP.slerp(u0, u1, k), flex = (EL[0] + (EL[1] - EL[0]) * k) * R.DEG;
    const fL = V.add(V.scale(uL, Math.cos(flex)), V.scale(V.norm(V.cross(N, uL)), Math.sin(flex)));
    const u = Q.rot(q, uL), fd = Q.rot(q, fL);
    const elbow = V.add(S, V.scale(u, L.UA - 0.05)), wrist = V.add(elbow, V.scale(V.norm(fd), L.FA - 0.3));
    const palm = V.norm(V.cross(fd, Q.rot(q, [0, 0, 1])).map((v) => -v));
    return { wrist, elbow, wElbow: 2, palm, wPalm: 1, guess: { plane: 40, elev: 160, axial: 40, flex: 100, pron: 80 } };
  },
});
X.build(meta, {
  bodyAt, contacts: st.contacts, spec, mode: 'right', minLine: 0.3, FS: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], maxJump: 6,
  props: () => {
    const rk = EQ.rack({ x: RACK_X, width: RACK_W, hookY: 120, facing: 1 });
    return [rk.prop, ...B5.bandProps({ anchor: [RACK_X + 3, AY, RACK_W / 2], sides: ['r'], color: B5.COLOR.medium })];
  },
  rows: (set, { W0, WN, rep }) => {
    const g0 = EQ.gripPoint(W0, 'r').p, gT = EQ.gripPoint(WN, 'r').p;
    set('Arm path', 'setup', `Hand behind the head at ${Math.round(g0[1])} cm, elbow up`); set('Arm path', 'peak', `Hand in front of the hip at ${Math.round(gT[1])} cm, ${r1(gT[0] - WN.pelvis.p[0])} cm in front of the pelvis`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(W0))); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} (nearly straight)`);
    set('Trunk', 'setup', `Slightly extended (spine ${FLEX[0]} degrees), ribs turned ${TURN[0]} degrees right`); set('Trunk', 'peak', `Spine flexed ${FLEX[1]} degrees, ribs turned ${-TURN[1]} degrees left`);
    set('Band', 'setup', `Looped round the right rack upright ${-RACK_X} cm behind and ${RACK_W / 2} cm out, ${AY} cm up; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm at the finish; at least ${r1(rep.line.d)} cm from the body`);
    set('Tempo', 'setup', 'Cocked 0.5 s'); set('Tempo', 'peak', '0.9 s hit, 0.3 s hold, 1.7 s back, 0.4 s pause');
  },
});
