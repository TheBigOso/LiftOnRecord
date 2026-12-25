// Barbell Decline Shrug:
// lying face up on a 20-degree decline bench (gear pack decline_bench), head at
// the low end, knees bent with the feet hooked under the ankle roller (b8-14.js declineBase). The bar is held over the
// shoulders with straight arms, overhand about shoulder width (54 cm between the handle centres). With the elbows kept
// straight, the shoulder blades are drawn together and down onto the bench (bar at its lowest), then spread apart and
// forward around the rib cage so the bar rises a few centimetres straight up (the shrug: protraction), held briefly and
// lowered by squeezing the shoulder blades back together. Only the shoulder blades move; the arms stay straight. Arms
// solved onto the bar at every key (b5-bbpress.js armKey / refine: mirrored, constant grip width). Bench-press stands at
// the head end. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const F = require('./families/b5-bbpress');
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-decline-shrug.json');

const GW = 54, ELBOW = 4, SC0 = { protract: -10, elevate: -3 }, SC1 = { protract: +(process.env.PRO ?? 22), elevate: 1 };
const L0 = Z.declineBase({ angle: 20 }), { base, contacts } = L0;
const reach = BB.reachG(base, ELBOW);
const PALM = V.norm([1, 0.3, 0]), THUMB = [0, 0, -1];
const SEEDS = [[60, 85, 30, 10, 90], [10, 80, 0, 10, 90], [30, 70, 60, 10, 60], [30, 70, -60, 10, 170], [0, 55, 0, 10, 120]];
const bodyAt = (f) => { const p = clone(base); p.ch.sc_r = { protract: r1(SC0.protract + (SC1.protract - SC0.protract) * f), elevate: r1(SC0.elevate + (SC1.elevate - SC0.elevate) * f) }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
// bar straight above the shoulder joint line (world vertical), at straight-arm reach from the shoulder joints
const X0 = L.fk(bodyAt(0), contacts).shoulder_r.p[0];
const key = (f, prev) => {
  const p = bodyAt(f), S = L.fk(p, contacts).shoulder_r.p, dz = GW / 2 - S[2];
  const g = [X0 + 2, S[1] + Math.sqrt(reach * reach - dz * dz - (X0 + 2 - S[0]) ** 2), GW / 2];
  return F.armKey(p, contacts, g, { palm: PALM, thumb: THUMB, dirW: 0.5, wrist: -6, wristW: 0.2, seeds: prev ? [F.seedOf(prev)] : SEEDS, extra: [(W, q) => [(q.ch.elbow_r.flex - ELBOW) * 0.5]] });
};
const path = F.refine((f, prev) => F.strip(key(f, prev)), 8, GW, contacts, { from: 1 });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration, poses = {}, keyframes = [];
const nm = (i) => (i === 0 ? 'down' : i === path.length - 1 ? 'up' : `k${i}`);
path.forEach((k, i) => { poses[nm(i)] = k.pose; });
keyframes.push({ t: 0, pose: 'down' });
path.forEach((k, i) => keyframes.push({ t: +(ph.shrug.start + (ph.shrug.end - ph.shrug.start) * k.f).toFixed(3), pose: nm(i) }));
for (let i = path.length - 1; i >= 0; i--) keyframes.push({ t: +(ph.lower.start + (ph.lower.end - ph.lower.start) * (1 - path[i].f)).toFixed(3), pose: nm(i) });
keyframes.push({ t: D, pose: 'down' });
const ex = H.module_(meta, contacts, poses, keyframes);
const Wd = L.fk(poses.down, contacts), Wu = L.fk(poses.up, contacts), bd = EQ.barAt(Wd, BB.GRIP), bu = EQ.barAt(Wu, BB.GRIP);
ex.props = [L0.B.prop, BB.barbellProp(), F.stands(L0.W0, bu.c).prop];
let gripErr = 0; for (const k of path) gripErr = Math.max(gripErr, F.widthErr(k.pose, contacts, GW));
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], fixed: ['pelvis'] });
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Bench angle', 'setup', `${L0.angle}° decline, head at the low end, feet under the roller`); set('Bench angle', 'peak', 'Unchanged (back and head on the board)');
set('Shoulder blades', 'setup', `Drawn together and down (clavicle protraction ${SC0.protract}°)`); set('Shoulder blades', 'peak', `Spread forward around the ribs (protraction ${SC1.protract}°)`);
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wd, 'r'))} (straight)`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wu, 'r'))} (still straight)`);
set('Bar path', 'setup', `Over the shoulder joints, ${GW} cm overhand grip`); set('Bar path', 'peak', `Rises ${r1(bu.c[1] - bd.c[1])} cm straight up`);
set('Tempo', 'setup', `Hold ${ph.setup.end} s`); set('Tempo', 'peak', `${r1(ph.shrug.end - ph.shrug.start)} s up, ${r1(ph.hold.end - ph.hold.start)} s hold, ${r1(ph.lower.end - ph.lower.start)} s down`);
const tf = V.angle(V.sub(L0.W0.neck_c7.p, L0.W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Barbell Decline Shrug: wrote ${L.write(ex)}\n  keys ${path.length} bar ${bd.c.map(r1)} -> ${bu.c.map(r1)} elbow ${r1(BB.elbowOf(Wd, 'r'))}/${r1(BB.elbowOf(Wu, 'r'))}\n  sweep ${JSON.stringify(sw)} keyWidthErr ${gripErr.toFixed(2)}`);
const bad = [];
if (sw.widthRange > 1.0 || gripErr > 0.5) bad.push('grip width');
if (sw.barFloor < 0 || sw.barBody < 0) bad.push('bar collision');
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('planted feet slide or the pelvis moves');
if (bu.c[1] - bd.c[1] < 3) bad.push('bar barely moves');
if (bad.length) { console.error(`FAIL barbell-decline-shrug: ${bad.join('; ')}`); process.exitCode = 1; }
