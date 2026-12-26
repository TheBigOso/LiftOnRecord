// Plate Pinch: standing tall, feet hip width (planted), a smooth
// weight plate pinched by its rim between the fingers and the thumb in each hand (thumb on one face, fingers on the other),
// arms long at the sides, held for time. Static grip hold; the loop shows the pick-up squeeze, a long hold with a slight
// settling of the shoulders and relaxed breathing, and keeps the pinch. Bilateral. Arm poses from b3-shoulders armKeys
// (mirrored); gear: one-hand plates (src/gear/bars.js; thick 5 cm to suggest a pair of thin plates pinched together).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const meta = require('./families/b8-23-meta').write('plate-pinch');
const ID = meta.exercise.id, D = 28, TH = 5;

const base = F.standing({ stance: 12, knee: 3 });
const PLANE = 20, ELEV = +(process.env.ELEV || 13);
const palmFor = (elev, plane) => { const e = elev * B.D2R, p = plane * B.D2R; return [-Math.cos(e) * Math.sin(p), -Math.sin(e), -Math.cos(e) * Math.cos(p)]; };
const key = (name, elev, sc) => ({ name, plane: PLANE, elev, axial: -10, flex: 8, pron: 90, palm: palmFor(elev, PLANE), sc });
const { poses, err } = F.armKeys(base.pose, [key('a', ELEV, { protract: 2, elevate: 2 }), key('b', ELEV - 1, { protract: 1, elevate: -2 }), key('c', ELEV - 0.5, { protract: 1.5, elevate: 0 })], base.contacts);
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dur = meta.timeline.duration;
const kf = [{ t: 0, pose: 'a' }, { t: P.setup.end, pose: 'b' }, { t: +(P.hold.start + 1.4).toFixed(2), pose: 'c' }, { t: +(P.hold.start + 2.8).toFixed(2), pose: 'b' }, { t: P.hold.end, pose: 'c' }, { t: Dur, pose: 'a' }];
const ex = H.module_(meta, base.contacts, poses, kf);
ex.props = P8.onePlates(['r', 'l'], D, TH);
const W0 = L.fk(poses.b, base.contacts);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
B.kin(ex, {
  'Arm position': [`Arms long at the sides, ${B.deg(humElev(W0))} out from the trunk (plates clear of the thighs)`, 'Unchanged through the hold'],
  Grip: [`Plate (${D} cm) pinched at the rim, thumb on one face, fingers on the other`, 'Unchanged'],
  Trunk: ['Upright', 'Unchanged'],
  Tempo: ['Pick up and set the pinch 0.8 s', 'Hold (loop shows 4 s of a 20-40 s hold)'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: P8.onePlateGeom(['r', 'l'], D, TH), log: { err } });
