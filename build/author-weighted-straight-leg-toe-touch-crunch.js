// Weighted Straight Leg Toe Touch Crunch: supine on a mat with
// both legs straight up toward the ceiling (hips about 85 degrees, knees soft, still), a weight plate (30 cm) held in both
// hands at 3 and 9 o'clock with long arms above the chest. Curl the head and shoulder blades off the mat and reach the
// plate up along the legs toward the toes, squeeze, lower with control. The pelvis and legs stay still; the curl is spine
// and neck flexion (lying base and setters as author-vertical-sit-up.js, core-a); both hands are solved onto the plate rim
// with b7-31 twoGrip on an arc about the mid-shoulder point (family b8-23 raiseRig on each curled pose).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b7-38');
const { CA } = F;
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const meta = require('./families/b8-23-meta').write('weighted-straight-leg-toe-touch-crunch');
const ID = meta.exercise.id, Dp = 30;

const B0 = CA.lie({ kneeFlex: 0, headRest: 'floor' });
const lie = CA.setLegs(B0.pose, { deg: 84, knee: 8, dorsi: -10, abd: -1 });
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
function curl(k, prev) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 }); CA.neck(p, k.neck == null ? NECK0 : k.neck);
  const W = L.fk(p), Sm = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), shin = V.scale(V.add(W.knee_r.p, W.ankle_r.p), 0.5);
  const eShin = Math.atan2(shin[0] - Sm[0], -(shin[1] - Sm[1])) / B.D2R, e = 180 - k.reach * (180 - eShin) * +(process.env.RF || 0.6);
  const R = P8.raiseRig({ pose: p, contacts: [] }, { D: Dp, sc: false, regPlane: 85, regPron: 80, regAxial: 0 });
  const q = R.key(e, prev, 1, { tilt: e - 90 });
  return { q, R };
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, reach: 0.1 },
  { name: 'peel', l5: 0.5, t12: 8, t6: 11, neck: 22, reach: 0.5 },
  { name: 'top', l5: 2, t12: 22, t6: 18, neck: 30, reach: 1 },
  { name: 'topHold', l5: 2.5, t12: 23, t6: 18.5, neck: 30, reach: 1.03 },
  { name: 'down', l5: 0.5, t12: 6, t6: 8, neck: 20, reach: 0.45 },
];
const poses = {}, err = {}; let prev = null, R0 = null;
for (const k of KEYS) { const { q, R } = curl(k, prev); err[k.name] = q.__err; delete q.__err; delete q.__cost; poses[k.name] = q; prev = q; R0 = R0 || R; }
B.unwrapKeys(poses, KEYS.map((k) => k.name));
const ph = F.phaseEnds(meta);
const keyframes = [[0, 'lie'], [ph.setup, 'lie'], [ph.setup + 0.4, 'peel'], [ph.curl, 'top'], [ph.squeeze, 'topHold'], [ph.squeeze + 0.8, 'down'], [ph.lower, 'lie'], [ph.rest, 'lie']].map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = CA.buildModule(meta, poses, keyframes, []);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }, B.GB.plateProp(R0.opt)];
const Wl = L.fk(lie), Wt = L.fk(poses.topHold);
B.kin(ex, {
  'Trunk curl': [F.deg(CA.upperFromFloor(L.fk(poses.lie))), `${F.deg(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`],
  'Hip flexion': [`${F.deg(CA.legFromFloor(Wl, 'r'))} legs from the floor, knees ${F.deg(CA.kneeOf(Wl, 'r'))}`, 'Unchanged (pelvis and legs still)'],
  Plate: [`${Dp} cm plate held at the rim, arms long above the chest`, `Plate ${r1(V.len(V.sub(B.GB.plateAt(Wt, R0.opt).c, Wt.ankle_r.p)))} cm from the ankles`],
  Tempo: ['0.6 s set', '1 s up, 0.4 s squeeze, 1.5 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { planted: [], geom: (W) => ({ caps: [], discs: [B.GB.plateAt(W, R0.opt)] }), skip: /^(hand|thumb)_/, log: { err } });
