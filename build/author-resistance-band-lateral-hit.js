// Resistance Band Lateral Hit.
// Staggered stance, left foot
// forward (knees soft, planted leg contacts), side-on to a rack standing out to the right; one band looped round its near upright at
// a little above head height (so the band runs over the bent arm), the right hand holding the other end; the left hand on the hip. From the right arm
// out to the side at shoulder height (elbow bent about 90 degrees, forearm forward, fist palm down) the bent arm swings
// forward and across like a hook until the fist is in front of the left chest, the ribs turning about 25 degrees to the
// left; then the band draws it back out under control. The elbow angle and height stay fixed. Authored right.
const L = require('./lib');
const { V, Q, R, r1, clone } = L;
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const BC = require('./families/b5-bandcore');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-lateral-hit.json');
const AYD = +(process.env.AYD ?? 40), UX = +(process.env.UX ?? 5), UZ = +(process.env.UZ ?? 100), TURN = [6, +(process.env.T1 ?? -24)], PLANE = [-15, +(process.env.P1 ?? 95)], ELEV = [80, 84];
const st = X.withLeftOnHip(X.staggeredLeft({ front: 22, back: 24, stance: 13, knee: 10 }));
const base = clone(st.pose); base.ch.head_c1 = { rot: 0, flex: 4 };
const lerp = (a, f) => a[0] + (a[1] - a[0]) * f, ease = (u) => u * u * (3 - 2 * u);
const bodyAt = (f) => X.turnTrunk(base, lerp(TURN, ease(f)));
const spec = (f) => ({
  sc: { protract: r1(-6 + 16 * ease(f)), elevate: 2 },
  at: (S, ff, W) => {
    const p = lerp(PLANE, ease(f)) * R.DEG, e = lerp(ELEV, ease(f)) * R.DEG, q = W.spine_t6.q;
    const u = Q.rot(q, [Math.sin(e) * Math.sin(p), -Math.cos(e), Math.sin(e) * Math.cos(p)]), fa = Q.rot(q, [Math.cos(p), 0.05, -Math.sin(p)]);
    const elbow = V.add(S, V.scale(u, L.UA - 0.05)), wrist = V.add(elbow, V.scale(V.norm(fa), L.FA - 0.3));
    return { wrist, elbow, wElbow: 2, palm: Q.rot(q, [0, -1, 0]), wPalm: 2, guess: { plane: -15, elev: 80, axial: -60, flex: 90, pron: 90 } };
  },
});
X.build(meta, {
  bodyAt, contacts: st.contacts, spec, mode: 'right', minLine: 0.3,
  props: ({ S0 }) => {
    const rk = BC.uprightX(UX, UZ, { toward: -1, hookY: 120 });
    return [rk.prop, ...B5.bandProps({ anchor: rk.anchor(r1(S0[1] + AYD), [0, -3]), sides: ['r'], color: B5.COLOR.medium })];
  },
  rows: (set, { W0, WN, rep, S0 }) => {
    const gT = EQ.gripPoint(WN, 'r').p;
    set('Arm swing', 'setup', `Upper arm out to the side, ${Math.abs(PLANE[0])} degrees behind the shoulder line, fist ${Math.round(EQ.gripPoint(W0, 'r').p[1])} cm high`); set('Arm swing', 'peak', `Fist in front of the left chest, ${r1(-gT[2])} cm left of the midline at ${Math.round(gT[1])} cm`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(W0))); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} (unchanged)`);
    set('Trunk rotation', 'setup', `Ribs ${TURN[0]} degrees toward the band`); set('Trunk rotation', 'peak', `Ribs ${-TURN[1]} degrees toward the hit (spine rotation, hips still)`);
    set('Band', 'setup', `Looped round a rack upright ${UZ} cm out to the right, level with the body, about 40 cm above shoulder height (so the band passes over the bent arm); strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm at the hit; at least ${r1(rep.line.d)} cm from the body`);
    set('Tempo', 'setup', 'Guard 0.5 s'); set('Tempo', 'peak', '0.8 s hit, 0.3 s hold, 1.6 s back, 0.4 s pause');
  },
});
