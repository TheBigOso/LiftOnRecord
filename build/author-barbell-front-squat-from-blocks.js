// Barbell Front Squat (from blocks):
// a front squat that starts and ends at the bottom with the bar resting on the safety pins of a power rack
// (pin / dead-stop front squat). Bar in the front rack across the front delts against the throat, in the fingers (hands a
// little wider than the shoulders), elbows high, wrists extended (b5-extra frontRack, fixed to the upper trunk). Feet a
// little wider than the hips (ankle centres 44 cm apart), toes out 25 degrees, planted. From the bottom (knees about 108
// degrees, thighs near parallel, the bar on the pins) the lifter stands up, re-braces at the top, sits back down until the
// bar settles on the pins, and pauses. The pin height is set from the bar's bottom position. As
// author-barbell-front-chest-squat.js (squat.js author, b5-extra barSweep) with the rep reversed and a power rack.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-extra');
const P5 = require('./families/b5-bbpress');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/barbell-front-squat-from-blocks.json');

const STANCE = 22, TOE = 25, KB = +(process.env.KB ?? 108);
const st = L.POSES.standing({ stance: STANCE, toeOut: TOE });
const RACK = X.frontRack(st.pose, { gw: 64, contacts: st.contacts });
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: KB, pitchBottom: +(process.env.PB ?? -16), backBottom: +(process.env.BK ?? -33), footX: -12, kneeOut: 1.5,
  spine: { l5: 6, t12: 2, t6: -2 }, arms: 'none', armsFn: (p) => RACK.apply(p), lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'bottom' }, { t: 1.0, pose: 'bottom' }, { t: 1.6, pose: 'rise50' }, { t: 2.4, pose: 'stand' }, { t: 2.9, pose: 'stand' }, { t: 3.35, pose: 'l25' }, { t: 3.8, pose: 'l50' }, { t: 4.25, pose: 'l75' },
    { t: 4.7, pose: 'bottom' }, { t: 5.1, pose: 'bottomSettle' }, { t: 5.6, pose: 'bottom' }],
}, meta);
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, RACK.grip), bb = EQ.barAt(Wb, RACK.grip);
// power rack around the lifter: safety pins along the sides at the bar's bottom height (the bar rests on them), J-hooks
// at shoulder height; the plates sit outside the uprights
const SAFE_Y = r1(bb.c[1] - EQ.BAR.shaftR - 0.2), RACK_X = r1(bb.c[0] - 12), HOOK_Y = Math.round(bt.c[1] - 6);
ex.props = [RACK.prop(), EQ.rack({ x: RACK_X, depth: 120, hookY: HOOK_Y, height: 215, width: 120, safetyY: SAFE_Y }).prop];
let arms = { d: 1e9 };
const sw = X.barSweep(ex, { grip: RACK.grip, skip: /^(hand|thumb|forearm)_|^deltoid_/, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W) => { const c = P5.shapesClear(W, ['upperarm_r', 'forearm_r'], ['thigh_r', 'quad_r', 'thigh_l', 'quad_l']); if (c.d < arms.d) arms = { d: +c.d.toFixed(2), a: c.a, b: c.b }; } });
const rest = X.barSweep(ex, { grip: RACK.grip, n: 150 }).barBody;

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`, MID = -12 + 6;
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knee joints; ankle dorsiflexion ${d(r.dorsi)}`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical; bar ${r1(bb.c[0] - MID)} cm from mid-foot`);
set('Front rack', 'setup', `Bar across the front delts in the fingers, ${Math.round(RACK.width)} cm between the hands; elbows ${r1(RACK.elbowT6[0] - RACK.shoulderT6[0])} cm in front of the shoulders, wrists extended ${Math.round(-RACK.arms.wrist_r.flex)}°`); set('Front rack', 'peak', `Unchanged: the bar rides with the trunk (grip width ${sw.width.join('-')} cm)`);
set('Pins', 'setup', `Bar resting on the safety pins at ${r1(bb.c[1])} cm (pin top ${SAFE_Y} cm)`); set('Pins', 'peak', `Lifted ${r1(bt.c[1] - bb.c[1])} cm to standing; set back on the pins each rep`);
set('Tempo', 'setup', 'Brace at the bottom 1.0 s'); set('Tempo', 'peak', '1.4 s up, 0.5 s at the top, 1.8 s down to the pins, 0.9 s dead stop');
delete r.Wb; delete r.Wt;
const lim = S5.limits(ex);
console.log(`Barbell Front Squat from Blocks: wrote ${L.write(ex)}\n  rack ${JSON.stringify({ cost: RACK.cost, gripErr: RACK.gripErr, width: RACK.width })}\n  ${JSON.stringify(r)}\n  sweep ${JSON.stringify(sw)} rest ${rest} arms-vs-thighs ${JSON.stringify(arms)} limits ${JSON.stringify(lim)}`);
const bad = [];
if (sw.widthRange > 1.0) bad.push('grip width varies');
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5) bad.push('bar through the floor or the body');
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('planted feet move');
if (arms.d < 0) bad.push('arms through the thighs');
if (Object.keys(lim).length) bad.push('joint limits');
if (r.hipBottom > 139.5) bad.push('hip flexion at the rig limit');
{ const m = ex.checks.measure; if (r.knee[1] < m.min || r.knee[1] > m.max) bad.push('peak knee outside the measure range'); }
if (bad.length) { console.error(`FAIL barbell-front-squat-from-blocks: ${bad.join('; ')}`); process.exitCode = 1; }
