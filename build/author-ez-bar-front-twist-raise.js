// EZ bar Front Twist Raise:
// standing tall, feet hip width (planted), overhand grip on the
// outer cambers of an EZ curl bar (44 cm between the grip points), the bar in front of the thighs. Straight arms raise the
// bar to shoulder height; holding it there, the trunk turns about 40 degrees to the right (hips square), back through the
// middle to 40 degrees left, back to the middle, and the bar is lowered. Both arms are solved on the bar's cambers
// (b8-40.js ezFront: armsOnBar along the camber axis, mirrored) for each raise angle; the turn is spine rotation with the
// arm channels held, so the bar turns with the chest at a constant grip width. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-curls');
const H = require('./families/hips');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const FB = require('./families/b8-40');
const { G } = FB;
const meta = require('./meta/ez-bar-front-twist-raise.json');
const GW = G.EZ.width, ROT = 40;
const bar = G.ezProp({ width: GW, grip: 'outer' });
const { contacts, base } = C.standing({}, { sc: { protract: 2, elevate: 0 } });
const arm = FB.ezFront(base, contacts, GW);
// start angle: the smallest that keeps the bar (and plates) clear of the thighs
let lo = 0, hi = 40, A = {};
for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (G.ezClear(L.fk(arm(m), contacts), bar.params).d >= 1.0) hi = m; else lo = m; }
const A0 = r1(hi + 0.5);
const NK = 8, AS = Array.from({ length: NK + 1 }, (_, i) => r1(A0 + (90 - A0) * i / NK));
const poses = {};
AS.forEach((a, i) => { poses[`r${i}`] = arm(a); });
for (const k in poses) { const e = poses[k].__err, kk = poses[k].__kink; A[k] = [r1(e), r1(kk)]; delete poses[k].__err; delete poses[k].__kink; }
const top = poses[`r${NK}`];
for (const f of [0.5, 1]) { poses[`R${f * 10}`] = FB.twist(top, -ROT * f); poses[`Lt${f * 10}`] = FB.twist(top, ROT * f); }
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const kf = [{ t: 0, pose: 'r0' }, { t: ph.setup[1], pose: 'r0' }];
for (let i = 1; i < NK; i++) kf.push({ t: FB.eased(ph.raise[0], ph.raise[1], i / NK), pose: `r${i}` }); kf.push({ t: ph.raise[1], pose: `r${NK}` });
const [a1, b1] = ph.right, [a2, b2] = ph.left;
kf.push({ t: r1(a1 + (b1 - a1) * 0.2), pose: 'R5' }, { t: r1(a1 + (b1 - a1) * 0.45), pose: 'R10' }, { t: r1(a1 + (b1 - a1) * 0.6), pose: 'R10' }, { t: r1(a1 + (b1 - a1) * 0.8), pose: 'R5' }, { t: b1, pose: `r${NK}` });
kf.push({ t: r1(a2 + (b2 - a2) * 0.2), pose: 'Lt5' }, { t: r1(a2 + (b2 - a2) * 0.45), pose: 'Lt10' }, { t: r1(a2 + (b2 - a2) * 0.6), pose: 'Lt10' }, { t: r1(a2 + (b2 - a2) * 0.8), pose: 'Lt5' }, { t: b2, pose: `r${NK}` });
for (let i = NK - 1; i >= 1; i--) kf.push({ t: FB.eased(ph.lower[0], ph.lower[1] - 0.2, 1 - i / NK), pose: `r${i}` }); kf.push({ t: r1(ph.lower[1] - 0.2), pose: 'r0' }, { t: D, pose: 'r0' });
FB.fillRot(poses);
const ex = H.module_(meta, contacts, poses, kf);
ex.props = [bar];
const sw = FB.ezSweep(ex, bar);
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(top, contacts), WR = L.fk(poses.R10, contacts), ez = G.ezAt(Wt);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const elev = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]);
set('Front raise', 'setup', `Arms ${d(elev(Wb))} from hanging, bar at the thighs`); set('Front raise', 'peak', `${d(elev(Wt))}: bar at shoulder height (${r1(ez.c[1] - Wt.shoulder_r.p[1])} cm from the shoulder joints)`);
set('Trunk rotation', 'setup', 'Facing forward'); set('Trunk rotation', 'peak', `${ROT}° to each side (spine rotation), hips and feet still`);
set('Arms', 'setup', 'Straight, overhand on the outer cambers'); set('Arms', 'peak', `Held at shoulder height through the turn (elbows ${d(L.R ? 180 - V.angle(V.sub(Wt.shoulder_r.p, Wt.elbow_r.p), V.sub(Wt.wrist_r.p, Wt.elbow_r.p)) : 0)})`);
set('Bar', 'setup', `${GW} cm between the grip points`); set('Bar', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm); turned with the chest to ${r1(Math.atan2(-G.ezAt(WR).c[2], G.ezAt(WR).c[0]) * 180 / Math.PI)}° off the midline`);
set('Tempo', 'setup', `Hold ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.raise[1] - ph.raise[0])} s raise, ${r1(ph.right[1] - ph.right[0])} s each turn, ${r1(ph.lower[1] - ph.lower[0])} s lower`);
const pk = M.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  A0 ${A0} errs ${JSON.stringify(A)} trunk ${r1(pk)}\n  sweep ${JSON.stringify(sw)}`);
K.fail(meta.exercise.id, [[sw.width[1] - sw.width[0] <= 1.0, 'grip width varies'], [Math.max(...Object.values(A).map((x) => x[0])) <= 0.6, 'hands off the bar'], [sw.kink <= 4, 'hands off the cambers'], [sw.clear.d >= 0, `bar into the body ${JSON.stringify(sw.clear)}`], [sw.slide <= 0.05, 'feet slide'], [sw.floor >= -0.5, 'floor']]);
