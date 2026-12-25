// Dumbbell Half Kneeling Filly Press: half kneeling on a pad
// (b4-shoulders3 halfKneel: right knee down under the hip, toes tucked, left foot flat in front, both knees about 90
// degrees, trunk tall). Both dumbbells racked at the shoulders, palms forward, elbows under the wrists and a little in
// front (scapular plane). The right arm presses to nearly straight while the left holds at the shoulder, lowers, then the
// left arm presses while the right holds (the filly press). Press keys from b4-shoulders2 pressKeys (as
// author-dumbbell-alternate-shoulder-press.js); whole-loop scan with b7-14 finish. Bilateral loop (one rep per arm).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const S = require('./families/b4-shoulders2');
const K = require('./families/b4-shoulders3');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-half-kneeling-filly-press.json');
const ID = meta.exercise.id;

const PAD = 3.5;
const base = K.halfKneel({ down: 'r', kneeY: 5.0, toePitch: 88, frontKnee: 90, width: 10, thigh: 4 });
const P0 = base.pose, ctc = base.contacts;
const { poses: P, err } = S.pressKeys(P0, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
P.topHold = clone(P.top); P.topHold.ch.elbow_r.flex = P.topHold.ch.elbow_l.flex = r1(P.top.ch.elbow_r.flex + 2);
const poses = { both: S.combine(P0, P.bottom, P.bottom) };
for (const k of ['p25', 'p50', 'p75', 'top', 'topHold']) { poses[`R_${k}`] = S.combine(P0, P[k], P.bottom); poses[`L_${k}`] = S.combine(P0, P.bottom, P[k]); }
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const rep1 = (side, s, h, l) => {
  const u = (T[s].end - T[s].start) / 4, d = (T[l].end - T[l].start) / 4;
  return [{ t: T[s].start, pose: 'both' }, { t: T[s].start + u * 1.1, pose: `${side}_p25` }, { t: T[s].start + u * 2.05, pose: `${side}_p50` }, { t: T[s].start + u * 3, pose: `${side}_p75` }, { t: T[h].start, pose: `${side}_top` },
    { t: T[h].end, pose: `${side}_topHold` }, { t: T[l].start + d * 1.1, pose: `${side}_p75` }, { t: T[l].start + d * 2.1, pose: `${side}_p50` }, { t: T[l].start + d * 3.05, pose: `${side}_p25` }, { t: T[l].end, pose: 'both' }];
};
const keyframes = [{ t: 0, pose: 'both' }, ...rep1('R', 'pressR', 'topR', 'lowerR'), ...rep1('L', 'pressL', 'topL', 'lowerL'), { t: meta.timeline.duration, pose: 'both' }]
  .map((k) => ({ t: +k.t.toFixed(3), pose: k.pose }));
const ex = H.module_(meta, ctc, poses, keyframes);
ex.props = [B.dbProp('r'), B.dbProp('l')];
{ const Wk = L.fk(P0, ctc); ex.props.push({ id: 'mat', kind: 'mat', center: [r1(Wk.knee_r.p[0] - 4), 0, r1(Wk.knee_r.p[2])], size: [34, PAD, 26] }); }
const Wb = L.fk(poses.both, ctc), Wt = L.fk(poses.R_top, ctc);
B.kin(ex, {
  Stance: [`Down knee ${Math.round(H.kneeOf(Wb, 'r'))}°, front knee ${Math.round(H.kneeOf(Wb, 'l'))}°`, 'Unchanged'],
  'Shoulder elevation': [`${B.deg(B.humElev(Wb))} (dumbbells at the shoulders)`, `${B.deg(B.humElev(Wt))} (pressing arm)`],
  'Elbow flexion': [`${B.deg(B.elbowAng(Wb))}, forearm vertical`, `${B.deg(B.elbowAng(Wt))} (nearly straight)`],
  'Opposite arm': ['Both dumbbells at the shoulders', `Holds at the shoulder (elbow ${B.deg(B.elbowAng(Wt, 'l'))})`],
  Tempo: ['Pause 0.7 s, both at the shoulders', '1.5 s up, 0.3 s at the top, 1.8 s down per arm, 0.6 s between arms'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err } });
