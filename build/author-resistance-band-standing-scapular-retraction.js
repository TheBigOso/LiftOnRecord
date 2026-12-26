// Resistance Band Standing Scapular Retraction.
// Standing tall, feet hip width (planted leg contacts),
// facing a rack upright with a band looped round it at shoulder height, one band end in each hand (two strands from the
// upright). Arms straight in front at shoulder height, palms facing in. With the elbows straight, the shoulder blades go
// from drawn forward (protracted) to squeezed together (retracted); the hands travel a few centimetres straight back
// with the shoulders. Bilateral (right arm solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const F3 = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const BP = require('./families/b5-bandpull');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-standing-scapular-retraction.json');
const PRO = [18, -20];
const st = F3.standing({ stance: 12, knee: 6 });
const P0 = clone(st.pose); P0.ch.head_c1 = { rot: 0, flex: 2 };
const dir = V.norm([1, -0.06, -0.2]);
const spec = (f) => ({
  sc: { protract: r1(PRO[0] + (PRO[1] - PRO[0]) * f), elevate: 0 },
  at: (S) => ({ wrist: V.add(S, V.scale(dir, L.reach(4))), palm: [0, 0, -1], wPalm: 3, guess: { plane: 75, elev: 88, axial: 0, flex: 4, pron: 90 } }),
});
let RA = null;
X.build(meta, {
  base: { pose: P0, contacts: st.contacts }, FS: [0, 0.25, 0.5, 0.75, 1], spec, mode: 'mirror', minLine: 0.5,
  props: ({ W0 }) => {
    const g = EQ.gripPoint(W0, 'r').p;
    RA = BP.rackAnchor({ x: r1(g[0] + 80), y: r1(g[1]) });
    return [RA.rack, RA.band];
  },
  rows: (set, { W0, WN, rep }) => {
    const dx = EQ.gripPoint(W0, 'r').p[0] - EQ.gripPoint(WN, 'r').p[0];
    set('Shoulder blades', 'setup', `Drawn forward (protraction ${PRO[0]} degrees at the collarbone)`); set('Shoulder blades', 'peak', `Squeezed together (retraction ${-PRO[1]} degrees)`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(W0))); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} (straight)`);
    set('Hand travel', 'setup', `Hands at shoulder height, ${Math.round(EQ.gripPoint(W0, 'r').p[2] - EQ.gripPoint(W0, 'l').p[2])} cm apart`); set('Hand travel', 'peak', `${r1(dx)} cm straight back`);
    set('Band', 'setup', `Looped round the rack upright 80 cm in front at ${RA.anchor[1]} cm; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm with the shoulder blades back`);
    set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1 s back, 1 s hold, 1.5 s forward');
  },
});
