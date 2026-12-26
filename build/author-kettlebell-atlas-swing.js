// Kettlebell Atlas Swing:
// feet wide and planted, both hands on one kettlebell handle with long arms.
// Hinge and bend the knees while turning the chest to the right so the bell drops outside the right knee, then drive the
// hips and legs and swing the bell diagonally up across the body to above the left shoulder, standing tall with the chest
// turned left; control it back down the same diagonal. Authored to the right (low right, high left; the player mirrors).
// Body keys from build/families/b4-power.js body() (lunge family legs) with spine rotation added; hands by
// build/families/b7-10.js twoHandsAt (overhand, the bell drawn past the knuckles along the arms), keys every few degrees.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-atlas-swing.json');

const F = P.makeFamily({ toe: 12, half: 19 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const RCH = L.reach(8) + 6.5;
const S = {
  stand: { knee: 6, pitch: -3, rot: 0, elev: 2, dir: [0.4, -1, 0] },
  low: { knee: +(process.env.KL ?? 42), pitch: +(process.env.PL ?? -34), rot: 28, elev: 0, dir: [0.55, -1, 0.5] },
  high: { knee: 5, pitch: 0, rot: -30, elev: 18, dir: [0.35, 0.8, -0.6] },
};
const slerpV = (a, b, f) => { a = V.norm(a); b = V.norm(b); const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d); if (th < 1e-4) return a; const s = Math.sin(th); return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / s), V.scale(b, Math.sin(f * th) / s))); };
const st = {};
function key(A, B, f) {
  const lp = (k) => r1(A[k] + (B[k] - A[k]) * f), rot = lp('rot');
  const b = P.body(F, { feet: flat, knee: lp('knee'), pitch: lp('pitch'), spine: { l5: -2, t12: 0, t6: 1 }, sc: { protract: 6, elevate: lp('elev') } });
  delete b.__spec;
  b.ch.spine_l5.rot = r1(rot * 0.12); b.ch.spine_t12.rot = r1(rot * 0.44); b.ch.spine_t6.rot = r1(rot * 0.44);
  b.ch.neck_c7 = { rot: r1(rot * 0.3), flex: b.ch.neck_c7 ? b.ch.neck_c7.flex : 0 };
  const W = L.fk(b, F.contacts), piv = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), dir = slerpV(A.dir, B.dir, f);
  const ax = V.norm(V.cross([0, 1, 0], dir));
  const far = (d) => { const c0 = V.add(piv, V.scale(dir, d)); return Math.max(V.len(V.sub(V.add(c0, V.scale(ax, 6)), W.shoulder_r.p)), V.len(V.sub(V.sub(c0, V.scale(ax, 6)), W.shoulder_l.p))); };
  let lo = 10, hi = RCH; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (far(m) < RCH - 0.5) lo = m; else hi = m; }
  return T.twoHandsAt(b, V.add(piv, V.scale(dir, lo)), ax, { w: 12, fingers: dir, state: st, elbowFlex: 8, overhand: true, wF: 0.6 });
}
const NK = +(process.env.NK ?? 18), poses = {}, names = { load: [], drive: [], down: [], reset: [] };
poses.stand = key(S.stand, S.stand, 0);
const run = (tag, A, B) => { for (let i = 1; i <= NK; i++) { const n = `${tag}${i}`; poses[n] = key(A, B, i / NK); names[tag].push(n); } };
run('load', S.stand, S.low); run('drive', S.low, S.high);
// back down the same diagonal and back to standing: the same keys in reverse
names.down = names.drive.slice(0, -1).reverse().concat(['load' + NK]);
names.reset = names.load.slice(0, -1).reverse().concat(['stand']);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const seg = (list, t0, t1) => list.map((n, i) => ({ t: +(t0 + (t1 - t0) * inv((i + 1) / list.length)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.setup.end, pose: 'stand' }, ...seg(names.load, ph.load.start, ph.load.end), ...seg(names.drive, ph.drive.start, ph.drive.end),
  { t: ph.top.end, pose: `drive${NK}` }, ...seg(names.down, ph.down.start, ph.down.end), ...seg(names.reset, ph.reset.start, ph.reset.end - 0.3), { t: D, pose: 'stand' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbTwo()]));
const sc = T.holdScan(ex, [{ type: 'two' }]), rep = F.report(ex);
const tl = L.R.buildTimeline(ex); let wd = [1e9, -1e9]; for (let i = 0; i <= 200; i++) { const w = T.EQ.barAt(L.R.evalPose(L.rig, tl.pose(D * i / 200), F.contacts), 'handle').width; wd = [Math.min(wd[0], w), Math.max(wd[1], w)]; }
const Wl = L.fk(poses[`load${NK}`], F.contacts), Wh = L.fk(poses[`drive${NK}`], F.contacts), set = T.setKin(ex);
const rotOf = (p) => Math.round(p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot);
set('Low turn', 'setup', `Knees ≈${Math.round(P.kneeOf(Wl, 'r'))}°, hips ${Math.round(poses[`load${NK}`].ch.hip_r.flex)}°, chest turned ≈${rotOf(poses[`load${NK}`])}° right`); set('Low turn', 'peak', `Bell centre ${r1(T.bellOf(Wl, { type: 'two' }).c[1])} cm up outside the right knee`);
set('High turn', 'setup', 'Standing tall'); set('High turn', 'peak', `Chest turned ≈${-rotOf(poses[`drive${NK}`])}° left, bell centre ${r1(T.bellOf(Wh, { type: 'two' }).c[1])} cm up (left shoulder ${r1(Wh.shoulder_l.p[1])} cm)`);
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', `${r1(ph.load.end - ph.load.start)} s down, ${r1(ph.drive.end - ph.drive.start)} s drive, ${r1(ph.top.end - ph.top.start)} s hold, ${r1(ph.down.end - ph.down.start)} s back down`);
const hp = Math.max(...Object.values(poses).map((p) => Math.max(p.ch.hip_r.flex, p.ch.hip_l.flex))); ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hp - 8), max: Math.ceil(hp + 5) };
console.log(`Kettlebell Atlas Swing: wrote ${L.write(ex)} err ${st.err} width ${wd.map(r1)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-atlas-swing', sc, { slide: rep.slide, maxJump: 12, extra: [wd[1] - wd[0] > 1.2 && 'grip width varies', st.err > 1.2 && 'hands off the handle'] });
