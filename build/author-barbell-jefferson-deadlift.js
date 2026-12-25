// Barbell Jefferson Deadlift: the
// straddle lift. The bar runs front to back between the feet (bar axis along the lifter's forward direction); wide stance
// (ankle centres 60 cm apart), toes out 30 degrees, knees out over the toes. The right hand grips the bar in front of the
// body and the left hand behind it, both between the legs, palms facing in (each hand like a suitcase handle), 30 cm
// between the handle centres along the bar. From the floor (plates resting on the floor, hips low, back flat, trunk fairly
// upright) the lifter stands up with the bar rising straight up between the legs to arm's length below the groin (the
// top keeps the knees soft and a little hip flexion, the most upright that keeps the bar clear of the groin), then lowers it back to the floor. The
// body is balanced over mid-foot (b3-back.js hinge, b7-11-style pitch search for the plates on the floor); the arms are
// solved each onto its own grip point (b6-02.js armsOnBarBoth). Authored with the right hand in front (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const W6 = require('./families/b6-02');
const M6 = require('./families/b6-14');
const meta = require('./meta/barbell-jefferson-deadlift.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const HALF = ENV('HALF', 30), TOE = ENV('TOE', 30), GW = ENV('GW', 30), KG = 40, MIDFOOT = 5, KNEE_B = ENV('KB', 125);
const F = makeFamily({ toe: TOE, half: HALF });
for (const c of F.contacts) { const t = TOE * Math.PI / 180, s = c.id.endsWith('_r') ? 1 : -1; c.pole = [+Math.cos(t).toFixed(4), 0, +(s * Math.sin(t)).toFixed(4)]; }
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const AX = [1, 0, 0];
const state = {};
const GUESS = [[60, 20, 30, 5, 90], [80, 30, 0, 5, 90], [40, 15, 20, 5, 60], [0, 10, 0, 5, 90], [90, 20, -30, 5, 120]];
// bar centre under the shoulders' midpoint (x), height from straight-arm reach to the grip points
const arms = (p) => {
  const W0 = L.fk(p, F.contacts), S = W0.shoulder_r.p, Rg = BB.reachG(p) - 0.6, xc = S[0] + ENV('DX', 0);
  const yc = S[1] - Math.sqrt(Math.max(1, Rg * Rg - (GW / 2) ** 2 - S[2] * S[2]));
  const c = [xc, yc, 0], g = EQ.barGrips(c, AX, GW);
  const q = W6.armsOnBarBoth(p, g.r, g.l, { palm: [0, 0, -1], thumb: [1, 0, 0], ax: AX, dirW: 1.5, elbowW: 0.1, left: { palm: [0, 0, -1], thumb: [-1, 0, 0] }, guesses: GUESS, extra: [(W, qq) => [(qq.ch.elbow_r.flex - 4) * 0.3]] }, state);
  return X.wrapBody(q);
};
const sp = { l5: -3, t12: 0, t6: 2 }, scB = { protract: 2, elevate: -6 };
const hinge = (pitch, knee, g) => B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: r1(sp.l5 * g), t12: r1(sp.t12 * g), t6: r1(sp.t6 * g) }, sc: { protract: r1(scB.protract * g), elevate: r1(-2 + scB.elevate * g) }, kg: KG, midfoot: MIDFOOT, arms });
const bopt = { grip: BB.GRIP };
let pa = -5, pb = -70;
for (let i = 0; i < 22; i++) { const pm = (pa + pb) / 2, r = hinge(pm, KNEE_B, 1); if (EQ.barMinY(r.W, bopt) > 0.05) pa = pm; else pb = pm; }
const PITCH_B = r1((pa + pb) / 2);
// top: the straightest knee (and matching hip) that keeps the bar shaft clear of the groin / thighs
const barClr = (W) => BB.barBodyClear(W, { skip: /^(hand|thumb|forearm)_/ }).d;
// (straight arms put the bar at the groin with the hips fully open, so the top keeps a little hip flexion: the pitch is the
// most upright that leaves the shaft 1.2 cm under the body)
const KNEE_T = ENV('KT', 8), topAt = (pt) => hinge(pt, KNEE_T, 0);
let ka = 0, kb = -40; for (let i = 0; i < 14; i++) { const m = (ka + kb) / 2; if (barClr(topAt(m).W) > 1.2) kb = m; else ka = m; }
const PITCH_T = r1(kb);
const at = (f) => { const gk = 1 - Math.pow(1 - f, 1.6), gp = Math.pow(f, 1.3); return hinge(PITCH_B + (PITCH_T - PITCH_B) * gp, KNEE_B + (KNEE_T - KNEE_B) * gk, 1 - f).pose; };
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.62, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`p${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'p0' }, ...X.eased('p', FS, ph.pull[0], ph.pull[1]), { t: ph.lockout[1], pose: `p${N}` }, ...X.eased('p', FS, ph.lower[0], ph.lower[1], true), { t: D, pose: 'p0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const sw = BB.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
const Wb = F.fk(poses.p0), Wt = F.fk(poses[`p${N}`]), bb = EQ.barAt(Wb, BB.GRIP), bt = EQ.barAt(Wt, BB.GRIP), pB = poses.p0;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', `${d(B.kneeOf(Wb, 'r'))} with the plates on the floor`); set('Knee flexion', 'peak', `${d(B.kneeOf(Wt, 'r'))} at the top, hips nearly open (trunk ${d(B.trunkLean(Wt))} forward) so the bar hangs just below the groin`);
set('Hip flexion', 'setup', `${d(pB.ch.hip_r.flex)} (joint channel); hips ${r1(Wb.hip_r.p[1])} cm high, knees ${r1(Wb.knee_r.p[1])} cm`); set('Hip flexion', 'peak', `${d(poses[`p${N}`].ch.hip_r.flex)} at the top`);
set('Trunk inclination', 'setup', `${d(B.trunkLean(Wb))} from vertical, back flat`); set('Trunk inclination', 'peak', `${d(B.trunkLean(Wt))} at the top`);
set('Bar path', 'setup', `Bar along the forward axis between the feet, centre ${r1(bb.c[1])} cm up; right hand ${GW} cm in front of the left`); set('Bar path', 'peak', `Rises ${r1(bt.c[1] - bb.c[1])} cm, drifting ${r1(Math.abs(bt.c[0] - bb.c[0]))} cm fore-aft; ${r1(sw.barBody)} cm off the body at the closest`);
set('Stance', 'setup', `Ankle centres ${2 * HALF} cm apart, toes out ${TOE}°`); set('Stance', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Set up ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.pull[1] - ph.pull[0])} s up, ${r1(ph.lockout[1] - ph.lockout[0])} s at the top, ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(D - ph.lower[1])} s reset`);
const pk = M6.fitMeasure(ex, 'kneeFlexion');
const lim = M6.limitViol(ex);
console.log(`Barbell Jefferson Deadlift: wrote ${L.write(ex)}\n  pitch ${PITCH_B} knee ${KNEE_B} hip ${pB.ch.hip_r.flex} top knee ${KNEE_T} pitch ${PITCH_T} bar ${bb.c.map(r1)} -> ${bt.c.map(r1)} plates low ${r1(EQ.barMinY(Wb, bopt))} knee peak ${r1(pk)} limits ${JSON.stringify(lim)}\n  sweep ${JSON.stringify(sw)} gripErr ${(state.err || 0).toFixed(2)}`);
const bad = [];
if (sw.widthRange > 1.0 || (state.err || 0) > 0.5) bad.push('hands off the bar');
if (sw.barFloor < -0.15 || sw.barBody < -0.3) bad.push(`bar through the floor or body ${JSON.stringify(sw.barBodyAt)}`);
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('planted feet move');
if (pB.ch.hip_r.flex > 139) bad.push('hip flexion at the rig limit');
if (lim.length) bad.push('joint limits');
if (bad.length) { console.error(`FAIL barbell-jefferson-deadlift: ${bad.join('; ')}`); process.exitCode = 1; }
