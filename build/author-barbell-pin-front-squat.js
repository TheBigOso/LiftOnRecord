// Barbell Pin Front Squat: a front
// squat started from the bottom inside a power rack. The safety pins are set so the bar rests on them with the thighs about
// parallel (knees about 105 degrees); the lifter sets up under it in the front rack (bar across the front delts against
// the throat, in the fingers, hands a little wider than the shoulders, elbows high; b5-extra frontRack) with the feet a
// little wider than the hips (ankle centres 44 cm apart, toes out 25 degrees, planted). Each rep starts with the bar dead on
// the pins: brace, drive up to standing, short stand, squat back down under control and set the bar back on the pins (it
// sinks onto them a few mm), pause, repeat. The squat path of author-barbell-front-chest-squat.js (squat.js author) with
// the keyframes starting from the bottom; pins on the power rack's safeties under the bar's sleeves. Bilateral.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-extra');
const P5 = require('./families/b5-bbpress');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/barbell-pin-front-squat.json');

const STANCE = 22, TOE = 25, KB = +(process.env.KB ?? 106);
const st = L.POSES.standing({ stance: STANCE, toeOut: TOE });
const RACK = X.frontRack(st.pose, { gw: 64, contacts: st.contacts });
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: KB, pitchBottom: +(process.env.PB ?? -16), backBottom: +(process.env.BK ?? -32), footX: -12, kneeOut: 1.5,
  spine: { l5: 6, t12: 2, t6: -2 }, arms: 'none', armsFn: (p) => RACK.apply(p), lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  // from the pins: dead stop (bar settled on the pins), drive up, stand, lower, settle back on the pins
  keyframes: [{ t: 0, pose: 'bottomSettle' }, { t: 0.8, pose: 'bottomSettle' }, { t: 1.0, pose: 'bottom' }, { t: 1.6, pose: 'rise50' }, { t: 2.2, pose: 'stand' }, { t: 2.8, pose: 'stand' },
    { t: 3.3, pose: 'l25' }, { t: 3.8, pose: 'l50' }, { t: 4.3, pose: 'l75' }, { t: 4.8, pose: 'bottom' }, { t: 5.0, pose: 'bottomSettle' }, { t: 6, pose: 'bottomSettle' }],
}, meta);
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, RACK.grip), bb = EQ.barAt(Wb, RACK.grip);
// power rack around the lifter: safeties (4 cm tall boxes centred on safetyY) under the bar's settled bottom height
const bs = EQ.barAt(L.fk(poses.bottomSettle, contacts), RACK.grip), pinTop = r1(bs.c[1] - EQ.BAR.shaftR), SAFETY_Y = r1(pinTop - 2);
const RACK_X = r1((bt.c[0] + bb.c[0]) / 2 - 10), HOOK_Y = Math.round(bt.c[1] - 6);
ex.props = [RACK.prop(), EQ.rack({ x: RACK_X, depth: 120, hookY: HOOK_Y, height: 210, width: 120, safetyY: SAFETY_Y, id: 'power_rack' }).prop];
let arms = { d: 1e9 };
const sw = X.barSweep(ex, { grip: RACK.grip, skip: /^(hand|thumb|forearm)_|^deltoid_/, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W) => { const c = P5.shapesClear(W, ['upperarm_r', 'forearm_r'], ['thigh_r', 'quad_r', 'thigh_l', 'quad_l']); if (c.d < arms.d) arms = { d: +c.d.toFixed(2), a: c.a, b: c.b }; } });
const rest = X.barSweep(ex, { grip: RACK.grip, n: 150 }).barBody;

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`, MID = -12 + 6;
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knee joints; ankle dorsiflexion ${d(r.dorsi)}`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical; bar ${r1(bb.c[0] - MID)} cm from mid-foot`);
set('Front rack', 'setup', `Bar across the front delts in the fingers, ${Math.round(RACK.width)} cm between the hands; elbows ${r1(RACK.elbowT6[0] - RACK.shoulderT6[0])} cm in front of the shoulders, wrists extended ${Math.round(-RACK.arms.wrist_r.flex)}°`); set('Front rack', 'peak', `Unchanged: the bar rides with the trunk (grip width ${sw.width.join('-')} cm)`);
set('Tempo', 'setup', 'Dead stop on the pins 0.8 s'); set('Tempo', 'peak', '1.4 s up, 0.6 s stand, 2.0 s down, 1.2 s settled on the pins');
set('Pin height', 'setup', `Pins set so the bar rests on them with the thighs about parallel: their tops ${pinTop} cm above the floor`); set('Pin height', 'peak', 'The bar settles on the pins for about 1 s each rep (dead stop)');
delete r.Wb; delete r.Wt;
const lim = S5.limits(ex);
console.log(`Barbell Pin Front Squat: wrote ${L.write(ex)}\n  rack ${JSON.stringify({ cost: RACK.cost, gripErr: RACK.gripErr, width: RACK.width })}\n  ${JSON.stringify(r)}\n  sweep ${JSON.stringify(sw)} rest ${rest} arms-vs-thighs ${JSON.stringify(arms)} limits ${JSON.stringify(lim)}`);
const bad = [];
if (sw.widthRange > 1.0) bad.push('grip width varies');
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5) bad.push('bar through the floor or the body');
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('planted feet move');
if (arms.d < 0) bad.push('arms through the thighs');
if (Object.keys(lim).length) bad.push('joint limits');
if (r.hipBottom > 139.5) bad.push('hip flexion at the rig limit');
{ const m = ex.checks.measure; if (r.knee[1] < m.min || r.knee[1] > m.max) bad.push('peak knee outside the measure range'); }
if (bad.length) { console.error(`FAIL barbell-pin-front-squat: ${bad.join('; ')}`); process.exitCode = 1; }
