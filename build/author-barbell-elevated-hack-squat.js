// Barbell Elevated Hack Squat: the barbell hack squat
// (bar held behind the legs on straight arms, overhand grip just outside the thighs) done with both heels on a low block,
// the balls of the feet on the floor (feet pitched about 12 degrees heel-up). The raised heels let the knees travel well
// forward over the toes, so the trunk stays more upright than in the flat-foot hack squat. The squat comes from the heel
// squat engine (b6-01.js heelSquat: block placed under the heels, legs fitted to the planted feet); the arms are then
// solved onto the bar behind the legs at every dense key (b5-bbsquat.js behindBar, the bar kept clear of the legs).
// Bilateral, both feet planted.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b6-01');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/barbell-elevated-hack-squat.json');

const STANCE = 12, TOE = 10, HEEL = 12, GW = 56, KB = 100;
const FS = Array.from({ length: 21 }, (_, i) => i / 20);
const depths = {}; FS.forEach((f, i) => { depths[`d${i}`] = f; });
depths.bottom = 1;
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const T0 = 0.8, T1 = 2.8, T2 = 3.2, T3 = 4.4, D = 6;
const keyframes = [{ t: 0, pose: 'd0' }];
FS.forEach((f, i) => keyframes.push({ t: +(T0 + (T1 - T0) * inv(f)).toFixed(3), pose: `d${i}` }));
keyframes.push({ t: 3.0, pose: 'bottomSettle' });
for (let i = FS.length - 1; i >= 0; i--) keyframes.push({ t: +(T2 + (T3 - T2) * inv(1 - FS[i])).toFixed(3), pose: `d${i}` });
keyframes.push({ t: D, pose: 'd0' });
const { ex, report: r, contacts, poses, block } = F.heelSquat({
  stance: STANCE, toe: TOE, heel: HEEL, ballX: 0.5, kneeTop: 3, kneeBottom: KB, pitchBottom: +(process.env.PB ?? -18), backBottom: +(process.env.BK ?? -18), kneeOut: 0.5,
  spine: { l5: 4, t12: 2, t6: 0 }, lead: 1.5, settle: 0.3, topPose: 'd0', depths, keyframes,
}, meta);
// arms onto the bar behind the legs (dense keys in depth order, each solve seeding the next)
const arms = S5.behindBar({ gw: GW, clear: 1.0 });
for (const k of [...FS.map((f, i) => `d${i}`), 'bottom', 'bottomSettle']) poses[k] = arms.armsFn(poses[k]);
ex.props = [BB.barbellProp(), block];
const SKIP = /^(hand|thumb|forearm)_/;
const sw = BB.sweep(ex, { skip: SKIP, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W, pz, t, o) => { const b = EQ.barAt(W, BB.GRIP).c; o.barY = Math.min(o.barY ?? 1e9, b[1]); o.legs = Math.min(o.legs ?? 1e9, S5.behindClear(W, b[0], b[1], GW / 2 - 4)); } });

const Wt = L.fk(poses.d0, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Heel block', 'setup', `${block.size[1]} cm block under the heels, feet ${HEEL}° heel-up with the balls of the feet on the floor`); set('Heel block', 'peak', `Unchanged; peak ankle dorsiflexion ${d(r.dorsi)} relative to the foot`);
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; knees ${r1(Wb.knee_r.p[0] - Wb.toe_r.p[0])} cm past the toe joints`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical`);
set('Bar position', 'setup', `Behind the thighs on straight arms, ${GW} cm overhand grip (handle centres); bar ${r1(bt.c[1])} cm high`);
set('Bar position', 'peak', `Behind the legs ${r1(bb.c[1])} cm high (knee joints ${r1(Wb.knee_r.p[1])} cm); kept at least ${r1(sw.legs)} cm off the legs all rep`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
const lim = S5.limits(ex);
console.log(`Barbell Elevated Hack Squat: wrote ${L.write(ex)}\n  ${JSON.stringify({ ...r, block: undefined })}\n  sweep ${JSON.stringify(sw)} grip ${arms.st.worst.toFixed(2)} limits ${JSON.stringify(lim)}`);
S5.gate('barbell-elevated-hack-squat', sw, { gripWorst: arms.st.worst });
if (sw.legs < 0.5) { console.error('FAIL: bar touches the legs'); process.exitCode = 1; }
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
const m = ex.checks.measure; if (r.knee[1] < m.min || r.knee[1] > m.max) { console.error('FAIL: peak knee outside the measure range'); process.exitCode = 1; }
