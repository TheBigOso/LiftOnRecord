// Standing Side Crunch Elbow to Knee:
// standing tall, feet hip width, fingertips lightly behind the head with the elbows wide. The right knee lifts up
// and out to the side (hip flexion, abduction and external rotation) while the trunk side-bends toward it (with a little
// flexion and turn) so the right elbow comes down toward the knee; the foot goes back down and the same happens on the left.
// The pelvis shifts over the standing foot; the lifted leg's contact is released (weight 0, channels set) and the standing
// foot stays planted. The left side is the mirror image. Built on the b7-38 standing kit and the core-b cradle.
const F = require('./families/b7-38');
const { L, V, r1, clone, CB } = F;
const meta = require('./meta/standing-side-crunch-elbow-to-knee.json');

const K = F.standKit();
const ph = F.phaseEnds(meta);
const up0 = K.key({});
const cr = CB.cradle(up0, { elbowAnt: -4, elbowOut: 20 }); delete cr.__cost;
const arms = (p) => F.copyArms(p, cr);
const TOP = { lat: 38, flex: 22, rot: -22, shift: -8, hip: { flex: 92, abd: 45, rot: -38 }, knee: 118 };
function crunch(f) {
  const e = F.ease(f);
  return arms(K.key({ lat: TOP.lat * e, flex: TOP.flex * e, rot: TOP.rot * e, shift: TOP.shift * Math.min(1, f * 2.5), neck: { flex: 8 * e },
    lift: f > 0 ? { s: 'r', hip: { flex: r1(TOP.hip.flex * e), abd: r1(TOP.hip.abd * e), rot: r1(TOP.hip.rot * e) }, knee: r1(5 + (TOP.knee - 5) * e), ankle: r1(-10 * e) } : null }));
}
// weight shift first (both feet down), then the knee lifts as the trunk bends
const stand = arms(up0), shiftK = arms(K.key({ shift: TOP.shift * 0.8 }));
const c1 = crunch(0.35), c2 = crunch(0.7), top = crunch(1);
const M = (p) => CB.mirror(p);
const list = [[0, 'stand', stand], [ph.stand, 'stand']];
const side = (t0, t1, t2, sfx, P) => {
  list.push([t0 + (t1 - t0) * 0.2, `shift${sfx}`, P(shiftK)], [t0 + (t1 - t0) * 0.5, `c1${sfx}`, P(c1)], [t0 + (t1 - t0) * 0.75, `c2${sfx}`, P(c2)], [t1, `top${sfx}`, P(top)],
    [t1 + (t2 - t1) * 0.35, `c2${sfx}`], [t1 + (t2 - t1) * 0.6, `c1${sfx}`], [t1 + (t2 - t1) * 0.82, `shift${sfx}`], [t2, 'stand']);
};
side(ph.stand, ph.crunchR, ph.backR, 'R', (p) => p);
side(ph.backR, ph.crunchL, ph.backL, 'L', M);
list.push([ph.rest, 'stand']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, K.contacts, poses, keyframes);
const lat = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[2], d[1]) / L.R.DEG; };
const W = (n) => L.fk(poses[n], K.contacts), Ws = W('stand'), Wt = W('topR');
const G = require('./families/b6-20');
const gap = G.shapeGap(Wt, ['upperarm_r', 'forearm_r'], ['thigh_r', 'quad_r']);
const set = F.H.setKin(ex);
set('Trunk lateral flexion', 'setup', `Upright (${F.deg(lat(Ws))})`); set('Trunk lateral flexion', 'peak', `${F.deg(lat(Wt))} toward the lifted knee (pelvis to C7), with ${F.deg(TOP.flex)} of flexion and ${F.deg(-TOP.rot)} of turn`);
set('Knee raise', 'setup', 'Both feet down'); set('Knee raise', 'peak', `Knee ${r1(Wt.knee_r.p[1] - Ws.knee_r.p[1])} cm higher and ${r1(Wt.knee_r.p[2] - Ws.knee_r.p[2])} cm out; elbow-knee distance ${r1(V.len(V.sub(Wt.elbow_r.p, Wt.knee_r.p)))} cm (joints)`);
set('Standing leg', 'setup', 'Feet planted hip width'); set('Standing leg', 'peak', `Left foot planted, pelvis ${r1(Ws.pelvis.p[2] - Wt.pelvis.p[2])} cm over it, knee ${F.deg(F.H.kneeOf(Wt, 'l'))}`);
set('Tempo', 'setup', `${ph.stand} s standing`); set('Tempo', 'peak', '1 s crunch, 0.9 s back; then the other side');
F.finish(ex, 'standing-side-crunch-elbow-to-knee', { measure: 'trunkFlexion', bad: [gap.d < -1 && `arm into the thigh ${JSON.stringify(gap)}`].filter(Boolean) });
console.log('  gap', JSON.stringify(gap));
