// Resistance Band Standing 90 degrees Shoulder Extrernal Rotation.
// 
// Standing tall, feet hip width (planted leg contacts), facing a rack; the band is looped round the upright in line with
// the right shoulder at about hand height, the right hand holding the other end. The right upper arm is out to the side
// at shoulder height (about 10 degrees forward of the frontal plane), the elbow bent 90 degrees, the forearm pointing
// forward, palm down. With the upper arm still, the forearm turns up about it until it points to the ceiling (about 90
// degrees of external rotation), then lowers slowly against the band. The left arm hangs relaxed. Authored right.
const L = require('./lib');
const { V, r1, clone } = L;
const F3 = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-standing-90-degrees-shoulder-extrernal-rotation.json');
const st = F3.standing({ stance: 12, knee: 6 });
const P0 = clone(st.pose); P0.ch.sc_r = { protract: 0, elevate: 4 };
P0.ch.shoulder_l = { plane: 10, elev: 8, axial: 10 }; P0.ch.elbow_l = { flex: 12 }; P0.ch.wrist_l = { pron: 80, flex: 0, dev: 0 };
let RK = null;
X.build(meta, {
  base: { pose: P0, contacts: st.contacts }, FS: [0, 0.2, 0.4, 0.6, 0.8, 1], spec: X.er90Spec({ plane: 10, elev: 88, phi: [0, 90] }), mode: 'right', minLine: 0.3,
  props: ({ W0 }) => {
    const g = EQ.gripPoint(W0, 'r').p;
    RK = G.rackAt({ x: r1(g[0] + 75), z: r1(g[2]), y: r1(g[1] - 4) });
    return [RK.rack, ...B5.bandProps({ anchor: RK.anchor, sides: ['r'], color: B5.COLOR.light })];
  },
  extraCheck: (ex, { keys, contacts }) => { const mv = X.elbowTravel(keys, contacts); if (mv > 1) { console.error(`FAIL elbow moves ${mv}`); process.exitCode = 1; } },
  rows: (set, { W0, WN, rep, keys, contacts }) => {
    set('External rotation', 'setup', `Forearm forward, ${X.forearmUp(W0)} degrees from horizontal`); set('External rotation', 'peak', `Forearm ${X.forearmUp(WN)} degrees up (vertical)`);
    set('Upper arm', 'setup', `Out to the side at ${Math.round(W0.elbow_r.p[1] - W0.shoulder_r.p[1])} cm from shoulder height, 10 degrees forward of the frontal plane`); set('Upper arm', 'peak', `Unchanged (elbow moves ${X.elbowTravel(keys, contacts)} cm)`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(W0))); set('Elbow flexion', 'peak', X.d0(X.elbowAng(WN)));
    set('Band', 'setup', `Looped round the rack upright about 75 cm in front, in line with the hand, ${RK.anchor[1]} cm up; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm with the forearm up`);
    set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down');
  },
});
