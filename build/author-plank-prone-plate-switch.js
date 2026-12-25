// Plank Prone Plate Switch: a high plank on the hands (a little
// wider than the shoulders) and the balls of the feet, body in one line. A small plate (25 cm) lies flat on the floor outside
// the right hand, held by the rim in the right hand (one-hand plate, pinched; its face flat on the floor). The right hand
// slides it across the floor in front of the hands to the left side, pauses, and slides it back; the left hand and both feet
// stay planted and the hips stay level. Authored with the right hand moving the plate (the player mirrors). Plank from
// build/families/push.js via b7-16 pushAny (as author-plank-alternating-hit-the-ball.js); the right arm is solved so the
// plate disc (gear-bars plateAt) lies flat on the floor at each point of its path.
const L = require('./lib');
const { V, r1, clone } = L;
const B7 = require('./families/b7-16');
const { H, G } = B7;
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('plank-prone-plate-switch');
const ID = meta.exercise.id, D = 25, TH = 3, opt = { two: false, side: 'r', D, thick: TH };

const HX = 46, HZ = 22, PALM = 2.6;
const F = B7.pushAny({ handY: 0, handZ: HZ, ankleZ: 16, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const WR = [HX, PALM, HZ], WL = [HX, PALM, -HZ];
const dist = (a, b) => V.len(V.sub(a, b));
const plank = F.key(WR, WL, [(W) => [(dist(W.shoulder_r.p, WR) - L.reach(6)) * 4, (dist(W.shoulder_l.p, WL) - L.reach(6)) * 4]], { sc: { protract: 8, elevate: 0 }, neck: 0 });
delete plank.__cost;
const PY = TH / 2 + +(process.env.PYA || 0.9);
const PATH = [[HX + 14, PY, HZ + 24], [HX + 22, PY, HZ + 10], [HX + 25, PY, HZ - 6], [HX + 26, PY, 0], [HX + 26, PY, -9]];
const ARMP = ['shoulder_r.plane', 'shoulder_r.elev', 'shoulder_r.axial', 'elbow_r.flex', 'wrist_r.pron', 'wrist_r.flex', 'wrist_r.dev'].map((s) => `ch.${s}`);
const plateBot = (pa) => pa.c[1] - Math.abs(pa.ax[1]) * TH / 2 - Math.sqrt(Math.max(0, 1 - pa.ax[1] ** 2)) * pa.r;
let prevArm = null;
function plateKey(T, sc) {
  const p = clone(plank); p.ch.sc_r = sc;
  if (prevArm) for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) p.ch[j] = clone(prevArm.ch[j]);
  else { p.ch.shoulder_r = { plane: 80, elev: 80, axial: 0 }; p.ch.elbow_r = { flex: 20 }; p.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; }
  const lim = (W, q) => ARMP.map((pth) => { const [, j, c] = pth.split('.'), l = L.rig.byId[j].limits && L.rig.byId[j].limits[c], v = L.getPath(q, pth) ?? 0; return l ? (Math.max(0, l[0] + 1 - v) + Math.max(0, v - l[1] + 1)) * 20 : 0; });
  const objs = [(W) => { const pa = B.GB.plateAt(W, opt); return [(pa.c[0] - T[0]) * 4, (pa.c[2] - T[2]) * 4, (plateBot(pa) - 0.4) * 6]; }, (W) => V.cross(B.GB.plateAt(W, opt).ax, [0, 1, 0]).map((v) => v * 3), (W, q) => [q.ch.wrist_r.flex * 0.02, q.ch.wrist_r.dev * 0.02], lim, (W) => ['forearm_r', 'hand_r', 'thumb_r'].map((id) => Math.max(0, 0.6 - H.bottomOf(W, id)) * 10)];
  const sol = L.solvePose(p, ARMP, objs, { iters: 500 });
  const q = sol.pose; q.ik = Object.assign({}, q.ik, { arm_r: { target: WR.slice(), weight: 0 } });
  { const pa = B.GB.plateAt(L.fk(q, F.contacts), opt); q.__err = +Math.hypot(pa.c[0] - T[0], pa.c[2] - T[2], plateBot(pa) - 0.4).toFixed(2); } prevArm = q; return q;
}
const n = PATH.length, poses = { plank }, err = {};
const names = PATH.map((T, i) => { const nm = `p${i}`; const q = plateKey(T, { protract: r1(10 + 4 * i / (n - 1)), elevate: 2 }); err[nm] = q.__err; delete q.__err; poses[nm] = q; return nm; });
// lift-off: the hand rises from its planted spot to the plate's rim (two in-between keys)
prevArm = null;
const liftUp = (() => { const p = clone(plank); const armC = F.contacts.find((c) => c.id === 'arm_r'); let q = H.fitArm(p, 'r', armC, V.add(WR, [4, 10, 8]), [{ shoulder_r: { plane: 90, elev: 80, axial: 0 }, elbow_r: { flex: 20 }, wrist_r: { pron: 90, flex: -60, dev: 0 } }]); delete q.__cost; q.ik = Object.assign({}, q.ik, { arm_r: { target: WR.slice(), weight: 0 } }); return q; })();
poses.up = liftUp;
B.unwrapKeys(poses, ['plank', 'up', ...names]);
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dur = meta.timeline.duration;
const kf = [{ t: 0, pose: 'p0' }, { t: P.setup.end, pose: 'p0' }];
const ts = B.G.easeTimes(names.slice(1).map((_, i) => (i + 1) / (n - 1)), P.across.start, P.across.end);
names.slice(1).forEach((nm, i) => kf.push({ t: ts[i], pose: nm }));
kf.push({ t: P.rest.end, pose: names[n - 1] });
const tb = B.G.easeTimes(names.slice(0, -1).map((_, i) => (i + 1) / (n - 1)), P.back.start, P.back.end);
names.slice(0, -1).reverse().forEach((nm, i) => kf.push({ t: tb[i], pose: nm }));
kf.push({ t: Dur, pose: 'p0' });
delete poses.plank; delete poses.up;
const ex = H.module_(meta, F.contacts, poses, kf);
ex.props = [P8plate()];
function P8plate() { return B.GB.plateProp({ two: false, D, side: 'r', thick: TH, id: 'plate' }); }
let low = 1e9, hi = -1e9, clr = { d: 1e9 }, handL = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_l', 'leg_r', 'leg_l'], probe: (W, pz, t) => { const pa = B.GB.plateAt(W, opt), bot = pa.c[1] - Math.abs(pa.ax[1]) * TH / 2 - Math.sqrt(Math.max(0, 1 - pa.ax[1] ** 2)) * pa.r; low = Math.min(low, bot); hi = Math.max(hi, bot);
  const c = B.GB.plateClear(W, opt, /^(hand|thumb|forearm)_r$/); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; } });
const line = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.hip_r.p), V.sub(W.ankle_r.p, W.hip_r.p));
const W0 = L.fk(poses.p0, F.contacts), Wm = L.fk(poses[names[2]], F.contacts);
B.kin(ex, {
  'Body line': [`${Math.round(line(W0))}° off straight`, 'Unchanged (the trunk stays still)'],
  Support: ['Left hand and both feet; right hand on the plate rim', 'Unchanged'],
  'Plate path': [`${D} cm plate flat on the floor outside the right hand`, `Slides ${Math.round(PATH[0][2] - PATH[n - 1][2])} cm across, ${Math.round(PATH[2][0] - HX)} cm in front of the hands`],
  Tempo: ['Hold 0.8 s', '1.6 s across, 0.5 s pause, 1.6 s back'],
});
ex.checks.measure = B7.meas('trunkFlexion', Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, F.contacts)))));
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} err ${JSON.stringify(err)} plateBottom ${low.toFixed(2)}..${hi.toFixed(2)} clr ${JSON.stringify(clr)}`);
const bad = [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', low < -0.5 && 'plate into the floor', hi > 1.5 && 'plate lifts off the floor', clr.d < -0.3 && 'plate into the body', Math.max(...Object.values(err)) > 1 && 'plate target miss', ...B.G.limits(ex.poses)].filter(Boolean);
if (bad.length) { console.error('FAIL: ' + bad.join('; ')); process.exitCode = 1; }
