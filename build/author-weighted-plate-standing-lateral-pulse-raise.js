// Weighted Plate Standing Lateral Pulse Raise: standing tall,
// feet hip width (planted), knees soft, a small weight plate (25 cm) pinched by the rim in each hand, arms at the sides,
// elbows soft. The arms rise out to the sides in the scapular plane to about shoulder height, make four short pulses (down
// about 15 degrees and back up), then lower slowly. Bilateral. Arm keys as author-dumbbell-lateral-raise.js (b3-shoulders
// armKeys, mirrored); gear: one-hand plates (src/gear/bars.js, pinched at the rim; gear-bars plateAt for clearance).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const meta = require('./families/b8-23-meta').write('weighted-plate-standing-lateral-pulse-raise');
const ID = meta.exercise.id, D = 25;

const base = F.standing({ stance: 12, knee: 6 });
const PLANE = 30, E0 = +(process.env.E0 || 16), ETOP = 84, EPUL = 68;
const palmFor = (elev, plane) => { const e = elev * B.D2R, p = plane * B.D2R; return [-Math.cos(e) * Math.sin(p), -Math.sin(e), -Math.cos(e) * Math.cos(p)]; };
const key = (name, elev, f) => ({ name, plane: PLANE, elev, axial: -20, flex: 14 + 4 * f, pron: 90, palm: palmFor(elev, PLANE), sc: { protract: r1(2 + 2 * f), elevate: r1(6 * f * f) } });
const N = 5, ks = B.fsOf(N).map((f, i) => key(`k${i}`, E0 + (ETOP - E0) * f, f));
const { poses, err } = F.armKeys(base.pose, [...ks, key('pul', EPUL, (EPUL - E0) / (ETOP - E0))], base.contacts);
// timeline: raise k0..k5, four pulses (top -> pul -> top), lower k5..k0
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dur = meta.timeline.duration;
const up = B.G.easeTimes(B.fsOf(N).slice(1), P.raise.start, P.raise.end), dn = B.G.easeTimes(B.fsOf(N).slice(1), P.lower.start, P.lower.end);
const kf = [{ t: 0, pose: 'k0' }, { t: P.raise.start, pose: 'k0' }, ...up.map((t, i) => ({ t, pose: `k${i + 1}` }))];
const pw = (P.pulse.end - P.pulse.start) / 4;
for (let i = 0; i < 4; i++) { kf.push({ t: +(P.pulse.start + pw * (i + 0.5)).toFixed(3), pose: 'pul' }, { t: +(P.pulse.start + pw * (i + 1)).toFixed(3), pose: `k${N}` }); }
dn.forEach((t, i) => kf.push({ t, pose: `k${N - 1 - i}` }));
kf.push({ t: Dur, pose: 'k0' });
const ex = H.module_(meta, base.contacts, poses, kf);
ex.props = P8.onePlates(['r', 'l'], D);
const Wb = L.fk(poses.k0, base.contacts), Wt = L.fk(poses[`k${N}`], base.contacts), Wp = L.fk(poses.pul, base.contacts);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
B.kin(ex, {
  'Shoulder abduction': [`${B.deg(humElev(Wb))} (plates clear of the thighs)`, `${B.deg(humElev(Wt))} at the top, pulsing down to ${B.deg(humElev(Wp))}`],
  'Elbow flexion': [`${B.deg(B.elbowAng(Wb))}`, `${B.deg(B.elbowAng(Wt))}`],
  Grip: [`Small plate (${D} cm) pinched at the rim in each hand`, 'Unchanged'],
  Tempo: ['Pause 0.5 s at the sides', '1.5 s up, 4 pulses of 0.7 s, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: P8.onePlateGeom(['r', 'l'], D), log: { err } });
