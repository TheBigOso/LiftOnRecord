// Kettlebell Side Swing: feet wide
// and planted, knees soft, both hands on one kettlebell handle with long arms. The bell swings like a pendulum in front of
// the body from side to side, up to about shoulder height on each side, the chest turning with it (spine rotation, mostly
// thoracic) and the knees bending a little more as it passes through the bottom. One swing right and one left per loop;
// the left half is the mirror of the right. Body keys from build/families/b4-power.js body() (lunge family legs), hands by
// build/families/b7-10.js twoHandsAt (the bell drawn past the knuckles, along the arms). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-side-swing.json');

const F = P.makeFamily({ toe: 12, half: 19 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PH = +(process.env.PH ?? 70), RCH = L.reach(8) + 6.5;
const st = {};
function key(phi, tall = false) {
  const u = Math.abs(phi) / PH, rot = +(process.env.RF ?? 0.42) * phi;
  const b = P.body(F, { feet: flat, knee: tall ? 6 : r1(24 - 14 * u), pitch: tall ? -3 : r1(-15 + 8 * u), spine: { l5: -2, t12: 0, t6: 1 }, sc: { protract: 8, elevate: r1(2 + 10 * u) } });
  delete b.__spec;
  b.ch.spine_l5.rot = r1(rot * 0.12); b.ch.spine_t12.rot = r1(rot * 0.44); b.ch.spine_t6.rot = r1(rot * 0.44);
  b.ch.neck_c7 = { rot: r1(rot * 0.3), flex: b.ch.neck_c7 ? b.ch.neck_c7.flex : 0 };
  const W = L.fk(b, F.contacts), piv = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const a = phi * L.R.DEG, dir = V.norm([0.42, -Math.cos(a), Math.sin(a)]);
  const ax = V.norm(V.cross([0, 1, 0], dir));
  // distance along dir from the shoulder midpoint so the farther hand's shoulder just reaches its grip point
  const far = (d) => { const c0 = V.add(piv, V.scale(dir, d)); return Math.max(V.len(V.sub(V.add(c0, V.scale(ax, 6)), W.shoulder_r.p)), V.len(V.sub(V.sub(c0, V.scale(ax, 6)), W.shoulder_l.p))); };
  let lo = 10, hi = RCH; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (far(m) < RCH - 0.5) lo = m; else hi = m; }
  const c = V.add(piv, V.scale(dir, lo));
  const q = T.twoHandsAt(b, c, ax, { w: 12, fingers: dir, state: st, elbowFlex: 8, overhand: true, wF: +(process.env.WF ?? 0.6) }); if (process.env.DBG) console.log(phi, st.r.err, st.l.err); return q;
}
const poses = { stand: key(0, true), low: key(0) };
const NK = +(process.env.NK ?? 20), UP = Array.from({ length: NK }, (_, i) => r1(PH * (i + 1) / NK)), DN = UP.slice(0, -1).reverse();
UP.forEach((p, i) => { poses[`u${i}`] = key(p); });
DN.forEach((p, i) => { poses[`d${i}`] = key(p); });
for (const k of Object.keys(poses)) if (/^[ud]/.test(k)) poses[`m${k}`] = T.X.mirror(poses[k]);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const seg = (names, t0, t1) => names.map((n, i) => ({ t: +(t0 + (t1 - t0) * (i + 1) / names.length).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.setup.end, pose: 'stand' }, ...seg(['low', ...UP.map((_, i) => `u${i}`)], ph.right.start, ph.right.end),
  ...seg([...DN.map((_, i) => `d${i}`), 'low'], ph.middle.start, ph.middle.end), ...seg(UP.map((_, i) => `mu${i}`), ph.left.start, ph.left.end),
  ...seg([...DN.map((_, i) => `md${i}`), 'low'], ph.middle2.start, ph.middle2.end), { t: D, pose: 'stand' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbTwo()]));
const sc = T.holdScan(ex, [{ type: 'two' }]), rep = F.report(ex);
const tl = L.R.buildTimeline(ex); let wd = [1e9, -1e9]; for (let i = 0; i <= 200; i++) { const w = T.EQ.barAt(L.R.evalPose(L.rig, tl.pose(D * i / 200), F.contacts), 'handle').width; wd = [Math.min(wd[0], w), Math.max(wd[1], w)]; }
const Wt = L.fk(poses[`u${UP.length - 1}`], F.contacts), Wl = L.fk(poses.low, F.contacts), set = T.setKin(ex), rc = poses[`u${UP.length - 1}`].ch;
const bt = T.bellOf(Wt, { type: 'two' });
set('Trunk rotation', 'setup', 'Facing forward'); set('Trunk rotation', 'peak', `≈${Math.round(rc.spine_l5.rot + rc.spine_t12.rot + rc.spine_t6.rot)}° toward each side (mostly thoracic)`);
set('Bell height', 'setup', `Hanging in front, bell centre ${r1(T.bellOf(Wl, { type: 'two' }).c[1])} cm up at the bottom`); set('Bell height', 'peak', `Bell centre ${r1(bt.c[1])} cm up at the top (shoulders at ${r1(Wt.shoulder_r.p[1])} cm)`);
set('Knees', 'setup', `≈${Math.round(P.kneeOf(L.fk(poses.stand, F.contacts), 'r'))}° standing`); set('Knees', 'peak', `≈${Math.round(P.kneeOf(Wl, 'r'))}° as the bell passes the bottom`);
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', `${r1(ph.right.end - ph.right.start)} s up to the right, ${r1(ph.middle.end - ph.middle.start)} s through the middle, then the same to the left`);
const pk = Math.max(rep.kneeR[1], rep.kneeL[1]); ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 5) };
console.log(`Kettlebell Side Swing: wrote ${L.write(ex)} err ${JSON.stringify([st.r.err, st.l.err, st.err])} width ${wd.map(r1)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-side-swing', sc, { slide: rep.slide, maxJump: 12, extra: [wd[1] - wd[0] > 1.2 && 'grip width varies', st.err > 1 && 'hands off the handle'] });
