// Cheat Curl: a standing barbell
// curl with a deliberate hip drive. Feet hip width, planted; underhand grip (palms forward/up) about shoulder width (44 cm
// between the handle points). From the bar on the thighs the lifter hinges a little forward (hips back, knees soft) with
// the arms long, then drives the hips forward and the trunk back past upright while the elbows bend, so the swing carries
// the bar up to the shoulders; short squeeze with the trunk leaning back a little; then a slow, strict lowering with the
// trunk upright and the elbows at the sides (the heavy eccentric is the point of the cheat). Bodies from b4-power.js
// (body: trunk pitch and knee angle on planted feet); both arms solved onto the bar at every key and in-between key
// (b5-bbhinge.js barArms, nearest-solution mode, underhand: right thumb pointing out), the bar placed from the upper-arm
// and forearm angles in the world (bar shaft kept clear of the thighs at the bottom). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const P8 = require('./families/b8-16');
const meta = require('./meta/cheat-curl.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const GW = ENV('GW', 44), DEG = Math.PI / 180;
const F = P.makeFamily({ toe: 6, half: 11 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const UA = V.len(L.rig.byId.elbow_r.offset);
// forearm reach: elbow to the bar grip point with the wrist straight
const RR = (() => { const q = P.body(F, { feet: flat, knee: 4, pitch: 0 }); delete q.__spec; for (const s of ['r', 'l']) { q.ch[`shoulder_${s}`] = { plane: 0, elev: 0.01, axial: 0 }; q.ch[`elbow_${s}`] = { flex: 0 }; q.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; } const W = L.fk(q, F.contacts); return V.len(V.sub(EQ.gripPoint(W, 'r', BB.GRIP).p, W.elbow_r.p)); })();
const state = {};
const SKIP = /^(hand|thumb|forearm)_/;
// key: { pitch, knee, x, e (upper arm forward of straight down, world deg), a (forearm forward of straight down, world deg), ez (elbow z) }
function solveKey(k, keep) {
  const b = P.body(F, { feet: flat, knee: k.knee, pitch: k.pitch, x: k.x ?? 0, sc: { protract: k.prot ?? 2, elevate: k.elev ?? 0 }, neck: k.neck || [0, 0] }); delete b.__spec;
  const W = L.fk(b, F.contacts), S = W.shoulder_r.p, ez = k.ez ?? 21;
  const dy = Math.sqrt(Math.max(1, UA * UA - (ez - S[2]) ** 2));
  const E = [S[0] + dy * Math.sin(k.e * DEG), S[1] - dy * Math.cos(k.e * DEG), ez];
  let a = k.a;
  const barAt = (aa) => { const r = Math.sqrt(RR * RR - (GW / 2 - ez) ** 2); return [E[0] + r * Math.sin(aa * DEG), E[1] - r * Math.cos(aa * DEG), 0]; };
  if (k.clear) { for (let i = 0; i < 80; i++) { const c = barAt(a); if (EQ.segmentClear(W, [c[0], c[1], -GW / 2 + 6], [c[0], c[1], GW / 2 - 6], EQ.BAR.shaftR, { skip: SKIP }).d >= k.clear) break; a += 0.5; } }
  const c = barAt(a), palm = [Math.cos(a * DEG), Math.sin(a * DEG), 0];
  state.keep = keep; state.nearest = keep;
  const q = X.barArms(b, c, GW, { palm, thumb: [0, 0, 1], elbow: E, elbowW: 1.2, dirW: 3, wristW: 0.3, wflex: [-40, 40], guesses: [[0, 5, 0, 10, 0], [10, 10, 20, 20, 10]] }, state);
  q.__a = a; return q;
}
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const KEY = {
  c0: { pitch: 0, knee: 4, e: 0, a: 4, clear: 1.2 },
  dip: { pitch: ENV('DP', -18), knee: 18, x: -5, e: -2, a: 2, clear: 1.2, neck: [-6, -6] },
  sw1: { pitch: -6, knee: 10, x: -1, e: 4, a: 55, neck: [-2, -2] },
  sw2: { pitch: 5, knee: 5, x: 1, e: 10, a: 115, prot: 0, neck: [2, 2] },
  top: { pitch: ENV('TP', 8), knee: 4, x: 1, e: 16, a: 150, prot: 0, elev: 4, neck: [3, 3] },
  l1: { pitch: 2, knee: 4, e: 8, a: 110 },
  l2: { pitch: 0, knee: 4, e: 3, a: 60 },
};
const lerpK = (A, Bk, f) => { const o = {}; for (const key of ['pitch', 'knee', 'x', 'e', 'a', 'prot', 'elev']) o[key] = (A[key] ?? (key === 'x' || key === 'prot' || key === 'elev' ? (key === 'prot' ? 2 : 0) : 0)) + ((Bk[key] ?? (key === 'prot' ? 2 : 0)) - (A[key] ?? (key === 'prot' ? 2 : 0))) * f; o.neck = [0, 1].map((i) => (A.neck || [0, 0])[i] + ((Bk.neck || [0, 0])[i] - (A.neck || [0, 0])[i]) * f); o.clear = A.clear && Bk.clear ? A.clear : (f < 0.5 && A.clear) ? A.clear * (1 - 2 * f) : 0; return o; };
const poses = {}, kfl = [];
let first = true;
// segment: from key A to key B over [tA, tB], n in-betweens (each solved onto the bar)
function seg(A, nameB, tA, tB, n, ease = true) {
  for (let i = 1; i <= n + 1; i++) {
    const f = i / (n + 1), u = ease ? f * f * (3 - 2 * f) : f, name = i === n + 1 ? nameB : `${nameB}_${i}`;
    if (!poses[name]) poses[name] = solveKey(lerpK(KEY[A], KEY[nameB.replace(/_r$/, '')], f), true);
    kfl.push([tA + (tB - tA) * u, name]);
  }
}
poses.c0 = solveKey(KEY.c0, false); first = false;
// the a angle the clearance needed at the start is the one the loop returns to
KEY.c0.a = poses.c0.__a; KEY.dip.a = Math.max(KEY.dip.a, poses.c0.__a);
kfl.push([0, 'c0'], [T.setup[1], 'c0']);
seg('c0', 'dip', T.dip[0], T.dip[1], 8);
seg('dip', 'sw1', T.swing[0], T.swing[0] + 0.25, 3, false);
seg('sw1', 'sw2', T.swing[0] + 0.25, T.swing[0] + 0.5, 3, false);
seg('sw2', 'top', T.swing[0] + 0.5, T.swing[1], 3);
kfl.push([T.top[1], 'top']);
seg('top', 'l1', T.lower[0], T.lower[0] + 0.9, 3, false);
seg('l1', 'l2', T.lower[0] + 0.9, T.lower[0] + 1.8, 3, false);
seg('l2', 'c0_r', T.lower[0] + 1.8, T.lower[1], 5);
for (const p of Object.values(poses)) delete p.__a;
kfl.push([D, 'c0']);
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, P8.kf(kfl)));
ex.props = [BB.barbellProp({ plateD: 45 })];
const sw = P8.finishBar(null, ex, 'cheat-curl', { skip: SKIP, widthMax: 1.4, bodyMin: 0 });
const pk = P8.fitMeasure(ex, 'trunkFlexion', 3);
const Wn = (n) => L.fk(poses[n], F.contacts), W0 = Wn('c0'), Wd = Wn('dip'), Wt = Wn('top');
const d = (v) => `≈${Math.round(v)}°`, lean = (W) => { const v = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(v[0], v[1]) / DEG; };
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${d(B.elbowOf(W0, 'r'))} with the bar on the thighs`); set('Elbow flexion', 'peak', `${d(B.elbowOf(Wt, 'r'))} at the top`);
set('Trunk swing', 'setup', `Dip: trunk ${d(lean(Wd))} forward of vertical, knees ${d(B.kneeOf(Wd, 'r'))}, arms long`); set('Trunk swing', 'peak', `Hip drive to ${d(-lean(Wt))} behind vertical at the top; lowering with the trunk upright`);
set('Grip', 'setup', `Underhand, ${GW} cm between the handle points`); set('Grip', 'peak', `Held ${sw.width[0]}-${sw.width[1]} cm through the rep`);
set('Tempo', 'setup', `Bar on the thighs ${T.setup[1]} s, dip ${r1(T.dip[1] - T.dip[0])} s`); set('Tempo', 'peak', `Swing up ${r1(T.swing[1] - T.swing[0])} s, squeeze ${r1(T.top[1] - T.top[0])} s, slow lowering ${r1(T.lower[1] - T.lower[0])} s`);
console.log(`Cheat Curl: wrote ${L.write(ex)}\n  RR ${r1(RR)} err ${state.err} sweep ${JSON.stringify(sw)} measure ${pk}`);
if ((state.err || 0) > 0.6) { console.error('FAIL cheat-curl: arms off the bar'); process.exitCode = 1; }
