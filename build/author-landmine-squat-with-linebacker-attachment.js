// Landmine Squat with Linebacker Attachment:
// standing tall, feet about shoulder width (toes out 12 degrees, planted), facing a landmine pivot on the floor.
// A linebacker yoke sits on the end of the bar (two long neutral handles 56 cm apart, hinged on a crossbar; gear plug-in
// src/gear/b8-12-handles.js). Both hands hold the handles in front of the chest, palms facing in, elbows down. Squat down
// (hips back and down, chest up, about 105 degrees of knee bend) and stand back up. The yoke follows the bar's arc: as the
// body goes down the handles ride up relative to the chest to about chin height, elbows coming forward. The body is the
// gear-g3-bars stance() with the pelvis dropped, moved back and pitched forward (legs fitted to the planted feet); the arms
// are solved onto the handles with the yoke centre on the sphere of the bar's length (222 cm) about the pivot (b8-12.js
// yokeArms, right arm mirrored). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const X = require('./families/gear-g3-bars');
const F = require('./families/b8-12');
const meta = require('./meta/landmine-squat-with-linebacker-attachment.json');

const ID = 'landmine-squat-with-linebacker-attachment', ENV = (k, d) => +(process.env[k] ?? d);
const HANDLES = 'linebacker_b812', WD = F.YOKE.width[HANDLES];
const WIDTH = 36, DROP = ENV('DROP', 40), FWD = ENV('FWD', -22), PITCH = ENV('PITCH', -28);
function body(s) {
  const b = X.stance({ front: 'l', step: 0, width: WIDTH, drop: 3 + DROP * s, fwd: FWD * s, pitch: PITCH * s, toeOut: 12 });
  const p = b.pose;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, latFlex: 0, flex: r1(1 - 5 * s) };
  p.ch.neck_c7 = { rot: 0, flex: r1(-1 + 4 * s) }; p.ch.head_c1 = { rot: 0, flex: r1(-1 + 6 * s) };
  return { pose: p, contacts: b.contacts };
}
const B0 = body(0), contacts = B0.contacts, W0 = L.fk(B0.pose, contacts);
const frame = (W) => { const u = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)); return { M: V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), u, fw: V.norm([u[1], -u[0], 0]) }; };
const f0 = frame(W0), C0 = [ENV('CX', 22), ENV('CY', -14)];
const c0 = V.add(f0.M, V.add(V.scale(f0.fw, C0[0]), V.scale(f0.u, C0[1]))); c0[2] = 0;
const anchor = require('./families/gear-bars').landmineAnchorFor(c0, { R: F.YOKE.reach, y: F.YOKE.pivotY, z: 0 }).map(r1);
const SEQ = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1];
const poses = {}; let guess = [[20, 25, -20, 135, -80], [40, 40, -40, 125, -90], [10, 15, 20, 140, -60]], worst = { grip: 0, dist: 0 };
SEQ.forEach((s, i) => {
  const B = body(s), p = B.pose; p.ch.sc_r = { protract: r1(4 + 4 * s), elevate: r1(2 * s) }; p.ch.sc_l = clone(p.ch.sc_r);
  const fr = frame(L.fk(p, contacts));
  const want = V.add(fr.M, V.add(V.scale(fr.fw, C0[0] + ENV('SX', 4) * s), V.scale(fr.u, C0[1] + ENV('SY', 24) * s))); want[2] = 0;
  const c = F.onSphereC(anchor, want);
  const q = F.yokeArms(p, c, anchor, { width: WD, contacts, guesses: guess, wDir: 0.6 });
  worst.grip = Math.max(worst.grip, q.__err); delete q.__err; delete q.__cost; guess = [require('./families/gear-bars').guessOf(q)];
  worst.dist = Math.max(worst.dist, Math.abs(F.yokeState(L.fk(q, contacts), anchor).err));
  poses[`s${i}`] = q;
});
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration, N = SEQ.length - 1;
const dn = K.easeTimes(SEQ.slice(1), ph.lower.start, ph.lower.end), up = K.easeTimes(SEQ.slice(1), ph.rise.start, ph.rise.end);
const kf = [{ t: 0, pose: 's0' }, { t: ph.lower.start, pose: 's0' }, ...dn.map((t, i) => ({ t, pose: `s${i + 1}` })), { t: ph.bottom.end, pose: `s${N}` },
  ...up.map((t, i) => ({ t, pose: `s${N - 1 - i}` })), { t: D, pose: 's0' }];
const ex = H.module_(meta, contacts, poses, kf);
ex.props = F.yokeProps({ anchor, handles: HANDLES });
const lm = { dist: 0, clear: { d: 1e9 }, w: [1e9, -1e9] };
const rep = K.scanHeld(ex, [], { probe: (W, pz, t) => {
  const st = F.yokeState(W, anchor); lm.dist = Math.max(lm.dist, Math.abs(st.err)); lm.w = [Math.min(lm.w[0], st.width), Math.max(lm.w[1], st.width)];
  const cc = F.yokeClear(W, anchor, { width: WD }); if (cc.d < lm.clear.d) lm.clear = { ...cc, d: r1(cc.d), t: +t.toFixed(2) };
} });
const Wb = L.fk(poses[`s${N}`], contacts), d = (v) => `≈${Math.round(v)}°`;
const knee = (W) => 180 - V.angle(V.sub(W.hip_r.p, W.knee_r.p), V.sub(W.ankle_r.p, W.knee_r.p)), trunk = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const cb = F.yokeState(Wb, anchor).c, ct = F.yokeState(W0, anchor).c;
const set = H.setKin(ex);
set('Stance width', 'setup', `${r1(W0.ankle_r.p[2] - W0.ankle_l.p[2])} cm, toes out 12°; pivot ${r1(anchor[0] - W0.ankle_r.p[0])} cm in front of the feet`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(knee(W0))); set('Knee flexion', 'peak', `${d(knee(Wb))} at the bottom`);
set('Hip flexion', 'setup', d(poses.s0.ch.hip_r.flex)); set('Hip flexion', 'peak', d(poses[`s${N}`].ch.hip_r.flex));
set('Trunk inclination', 'setup', d(trunk(W0))); set('Trunk inclination', 'peak', `${d(trunk(Wb))} forward at the bottom`);
set('Handles', 'setup', `In front of the chest, ${WD} cm apart (neutral)`); set('Handles', 'peak', `Ride the bar's arc ${r1(ct[1] - cb[1])} cm down and ${r1(ct[0] - cb[0])} cm back, ending about chin height`);
set('Tempo', 'setup', `${r1(ph.lower.end - ph.lower.start)} s down`); set('Tempo', 'peak', `${r1(ph.bottom.end - ph.bottom.start)} s at the bottom, ${r1(ph.rise.end - ph.rise.start)} s up`);
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(knee(Wb) - 6), max: Math.ceil(knee(Wb) + 8) };
console.log(`Landmine Squat with Linebacker Attachment: wrote ${L.write(ex)}\n  anchor ${anchor} worst ${JSON.stringify(worst)} knee ${r1(knee(Wb))}\n  loop ${JSON.stringify({ dist: r1(lm.dist), w: lm.w.map(r1), clear: lm.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump })}`);
const fails = [];
if (worst.grip > 0.8) fails.push(`hands off the handles (${worst.grip})`);
if (lm.dist > 1.5) fails.push(`yoke off the arc ${r1(lm.dist)}`);
if (lm.w[1] - lm.w[0] > 1.2) fails.push(`grip width varies ${lm.w.map(r1)}`);
if (lm.clear.d < 0) fails.push(`bar into the body ${JSON.stringify(lm.clear)}`);
if (rep.slide > 0.05) fails.push('feet slide');
if (rep.floor < -0.5) fails.push('below the floor');
if (rep.jump.v > 4) fails.push(`channel jump ${rep.jump.v}`);
X.report(ID, fails);
