// Barbell Jerk Dip Squat: the jerk
// dip-and-drive drill. Bar in the front rack across the front delts (b5-extra frontRack fixed to the upper trunk; a full
// grip a little wider than the shoulders, 56 cm between the hands, elbows forward), feet about hip width (ankle centres 30
// cm apart), toes out 10 degrees, planted. A short, controlled dip straight down (knees about 58 degrees, the hips about 10 cm lower, trunk vertical,
// hips only a little back), a sharp stop, then an explosive drive back to full extension; the bar stays on the shoulders.
// Authored as the drill with the heels down (the full drive onto the balls of the feet belongs to the jerk itself). Built
// on the squat family (squat.js author) as author-barbell-front-chest-squat.js, with a short dip and a fast timeline.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-extra');
const P5 = require('./families/b5-bbpress');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/barbell-jerk-dip-squat.json');

const STANCE = 15, TOE = 10, KB = +(process.env.KB ?? 58);
const st = L.POSES.standing({ stance: STANCE, toeOut: TOE });
const RACK = X.frontRack(st.pose, { gw: +(process.env.GW ?? 56), contacts: st.contacts });
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: KB, pitchBottom: +(process.env.PB ?? -3), backBottom: +(process.env.BK ?? -9), footX: -12, kneeOut: 1.0,
  spine: { l5: 2, t12: 0, t6: -1 }, arms: 'none', armsFn: (p) => RACK.apply(p), lead: 1.5, settle: 0.4,
  depths: { stand: 0, l50: 0.5, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.05, pose: 'l50' }, { t: 1.3, pose: 'bottom' }, { t: 1.38, pose: 'bottomSettle' }, { t: 1.45, pose: 'bottom' },
    { t: 1.62, pose: 'rise50' }, { t: 1.8, pose: 'stand' }, { t: 3.2, pose: 'stand' }],
}, meta);
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, RACK.grip), bb = EQ.barAt(Wb, RACK.grip);
ex.props = [RACK.prop()];
let arms = { d: 1e9 };
const sw = X.barSweep(ex, { grip: RACK.grip, skip: /^(hand|thumb|forearm)_|^deltoid_/, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W) => { const c = P5.shapesClear(W, ['upperarm_r', 'forearm_r'], ['thigh_r', 'quad_r', 'thigh_l', 'quad_l']); if (c.d < arms.d) arms = { d: +c.d.toFixed(2), a: c.a, b: c.b }; } });
const rest = X.barSweep(ex, { grip: RACK.grip, n: 150 }).barBody;

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`, MID = -12 + 6;
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knee joints; ankle dorsiflexion ${d(r.dorsi)}`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical; bar ${r1(bb.c[0] - MID)} cm from mid-foot`);
set('Front rack', 'setup', `Bar across the front delts, full grip, ${Math.round(RACK.width)} cm between the hands; elbows ${r1(RACK.elbowT6[0] - RACK.shoulderT6[0])} cm in front of the shoulders, wrists extended ${Math.round(-RACK.arms.wrist_r.flex)}°`); set('Front rack', 'peak', `Unchanged: the bar rides with the trunk (grip width ${sw.width.join('-')} cm)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '0.5 s dip, 0.15 s stop, 0.35 s drive, 1.4 s finish and reset');
delete r.Wb; delete r.Wt;
const lim = S5.limits(ex);
console.log(`Barbell Jerk Dip Squat: wrote ${L.write(ex)}\n  rack ${JSON.stringify({ cost: RACK.cost, gripErr: RACK.gripErr, width: RACK.width })}\n  ${JSON.stringify(r)}\n  sweep ${JSON.stringify(sw)} rest ${rest} arms-vs-thighs ${JSON.stringify(arms)} limits ${JSON.stringify(lim)}`);
const bad = [];
if (sw.widthRange > 1.0) bad.push('grip width varies');
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5) bad.push('bar through the floor or the body');
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('planted feet move');
if (arms.d < 0) bad.push('arms through the thighs');
if (Object.keys(lim).length) bad.push('joint limits');

{ const m = ex.checks.measure; if (r.knee[1] < m.min || r.knee[1] > m.max) bad.push('peak knee outside the measure range'); }
if (bad.length) { console.error(`FAIL barbell-jerk-dip-squat: ${bad.join('; ')}`); process.exitCode = 1; }
