// Barbell Elevated Heel Clean Grip Squat:
// front squat with both heels on a low block (balls of the feet on the floor, feet pitched about 15 degrees
// heel-up). Bar in the clean-grip front rack: across the front delts against the throat, resting in the fingers with the
// hands just outside the shoulders, elbows high and forward, wrists extended (b5-extra frontRack, solved once relative to
// the upper trunk so the bar rides with the trunk and the grip width is constant). Feet about hip width (ankle centres 28
// cm apart), toes out 12 degrees, both feet planted. The raised heels and the front load let the knees travel far forward
// with a very upright trunk; full depth (knees about 125 degrees). 2 s down, short pause, 1.2 s up. The block is sized to
// the heels (b6-01 heelSquat). Squat rack behind. Bilateral.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b6-01');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-extra');
const P5 = require('./families/b5-bbpress');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/barbell-elevated-heel-clean-grip-squat.json');

const STANCE = 14, TOE = 12, HEEL = +(process.env.HEEL ?? 15), KB = +(process.env.KB ?? 125);
const st = L.POSES.standing({ stance: STANCE, toeOut: TOE });
const RACK = X.frontRack(st.pose, { gw: 64, contacts: st.contacts });
const { ex, report: r, poses, block, Wt, Wb } = F.heelSquat({
  stance: STANCE, toe: TOE, heel: HEEL, ballX: 0.5, kneeTop: 3, kneeBottom: KB, pitchBottom: +(process.env.PB ?? -12), backBottom: +(process.env.BK ?? -26), kneeOut: 0.5,
  spine: { l5: 6, t12: 2, t6: -2 }, armsFn: (p) => RACK.apply(p), lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
const bt = EQ.barAt(Wt, RACK.grip), bb = EQ.barAt(Wb, RACK.grip);
const RACK_X = r1(Math.min(bt.c[0], bb.c[0]) - 50), HOOK_Y = Math.round(bt.c[1] - 6);
ex.props = [RACK.prop(), block, EQ.rack({ x: RACK_X, hookY: HOOK_Y, height: 200, width: 120 }).prop];
let arms = { d: 1e9 };
const sw = X.barSweep(ex, { grip: RACK.grip, skip: /^(hand|thumb|forearm)_|^deltoid_/, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W) => { const c = P5.shapesClear(W, ['upperarm_r', 'forearm_r'], ['thigh_r', 'quad_r', 'thigh_l', 'quad_l']); if (c.d < arms.d) arms = { d: +c.d.toFixed(2), a: c.a, b: c.b }; } });
const rest = X.barSweep(ex, { grip: RACK.grip, n: 150 }).barBody;

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`, MID = Wt.ankle_r.p[0] + 6;
set('Heel block', 'setup', `${block.size[1]} cm block under the heels, feet ${HEEL}° heel-up with the balls of the feet on the floor`); set('Heel block', 'peak', `Unchanged; peak ankle dorsiflexion ${d(r.dorsi)} relative to the foot`);
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knees, knees ${r1(Wb.knee_r.p[0] - Wb.toe_r.p[0])} cm past the toe joints`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical; bar ${r1(bb.c[0] - MID)} cm from mid-foot`);
set('Front rack', 'setup', `Bar across the front delts in the fingers, ${Math.round(RACK.width)} cm between the hands, elbows high and forward`); set('Front rack', 'peak', `Unchanged: the bar rides with the trunk (grip width ${sw.width.join('-')} cm)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
const lim = S5.limits(ex);
console.log(`Barbell Elevated Heel Clean Grip Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(Object.assign({}, r, { block: undefined }))}\n  sweep ${JSON.stringify(sw)} rest ${rest} arms ${JSON.stringify(arms)} limits ${JSON.stringify(lim)}`);
const bad = [];
if (sw.widthRange > 1.0) bad.push('grip width varies');
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5) bad.push('bar through the floor or the body');
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('planted feet move');
if (arms.d < 0) bad.push('arms through the thighs');
if (Object.keys(lim).length) bad.push('joint limits');
if (r.hipBottom > 139.5) bad.push('hip flexion at the rig limit');
{ const m = ex.checks.measure; if (r.knee[1] < m.min || r.knee[1] > m.max) bad.push('peak knee outside the measure range'); }
if (bad.length) { console.error(`FAIL barbell-elevated-heel-clean-grip-squat: ${bad.join('; ')}`); process.exitCode = 1; }
