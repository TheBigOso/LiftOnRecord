// Resistance Band Shoulder External Rotation in Support.
// 
// Seated tall on the end of a flat bench, feet flat (planted leg contacts); a padded box stands beside the bench under
// the right elbow, its top at elbow height with the upper arm out at about shoulder height in the scapular plane (about
// 30 degrees forward of the frontal plane). The band is looped round a rack upright in front, in line with the forearm,
// at hand height; the right hand holds it, elbow bent 90 degrees, forearm pointing forward, palm down; the left hand
// rests on the hip. With the elbow on the support the forearm turns up about the upper arm to vertical, then lowers
// slowly. Authored right.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const S2 = require('./families/b4-shoulders2');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-shoulder-external-rotation-in-support.json');
const PLANE = 30, ELEV = 84, ER = 4.5; // elbow shape radius below the joint (cm)
const be = S2.benchEnd({ stance: 22, toe: 10, front: 14 });
const P0 = S2.leftOnHip(be.pose); P0.ch.sc_r = { protract: 2, elevate: 2 };
let RK = null, BOX = null;
X.build(meta, {
  base: { pose: P0, contacts: be.contacts }, FS: [0, 0.2, 0.4, 0.6, 0.8, 1], spec: X.er90Spec({ plane: PLANE, elev: ELEV, phi: [0, 90] }), mode: 'right', minLine: 0.3,
  props: ({ W0 }) => {
    const g = EQ.gripPoint(W0, 'r').p, E = W0.elbow_r.p, sh = W0.shoulder_r.p;
    // support box: top just under the elbow, set out from the trunk along the upper arm so it stays clear of the thigh
    const top = r1(E[1] - ER), cx = r1(E[0] + 2), cz = r1(E[2] + 4);
    BOX = { id: 'support', kind: 'box', center: [cx, 0, cz], size: [26, top, 22] };
    const fd = V.norm([g[0] - E[0], 0, g[2] - E[2]]), ax = V.add(g, V.scale(fd, 70));
    RK = G.rackAt({ x: r1(ax[0]), z: r1(ax[2]), y: r1(g[1] - 3) });
    return [be.bench.prop, BOX, RK.rack, ...B5.bandProps({ anchor: RK.anchor, sides: ['r'], color: B5.COLOR.light })];
  },
  extraCheck: (ex, { keys, contacts }) => {
    const mv = X.elbowTravel(keys, contacts);
    // the box clears the body (point samples along its top edges vs the body shapes) apart from the elbow resting on it
    let clr = { d: 1e9 };
    H.loopReport(ex, { probe: (W) => {
      const [cx, , cz] = BOX.center, [sx, sy, sz] = BOX.size;
      for (let i = 0; i <= 6; i++) for (let k = 0; k <= 6; k++) for (const y of [sy, sy * 0.6, sy * 0.3]) {
        const p = [cx - sx / 2 + (sx * i) / 6, y, cz - sz / 2 + (sz * k) / 6];
        for (const id of ['thigh_r', 'quad_r', 'ribcage', 'pelvis', 'hand_l', 'forearm_l', 'buttock_r']) { const d = EQ.pointShape(W, p, id); if (d < clr.d) clr = { d: +d.toFixed(2), id }; }
      }
    } });
    const W = L.fk(keys[0], contacts), gap = W.elbow_r.p[1] - BOX.size[1];
    if (mv > 1 || clr.d < 0.5 || gap < 2) { console.error(`FAIL support: elbow moves ${mv}, box ${JSON.stringify(clr)}, elbow joint ${r1(gap)} cm above the box`); process.exitCode = 1; }
    console.log(`  box clearance ${JSON.stringify(clr)} elbow joint ${r1(gap)} cm above the box top`);
  },
  rows: (set, { W0, WN, rep, keys, contacts }) => {
    set('External rotation', 'setup', `Forearm forward, ${X.forearmUp(W0)} degrees from horizontal`); set('External rotation', 'peak', `Forearm ${X.forearmUp(WN)} degrees up (vertical)`);
    set('Upper arm', 'setup', `On the support (box ${BOX.size[1]} cm high), ${PLANE} degrees forward of the frontal plane, ${ELEV} degrees from the trunk`); set('Upper arm', 'peak', `Unchanged (elbow moves ${X.elbowTravel(keys, contacts)} cm)`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(W0))); set('Elbow flexion', 'peak', X.d0(X.elbowAng(WN)));
    set('Band', 'setup', `Looped round a rack upright about 70 cm in front along the forearm, ${RK.anchor[1]} cm up; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm with the forearm up`);
    set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down');
  },
});
