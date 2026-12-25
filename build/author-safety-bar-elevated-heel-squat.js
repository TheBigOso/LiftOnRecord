// Safety Bar Elevated Heel Squat:
// a squat with both heels on a low block (the balls of the feet on the floor, feet pitched about 15 degrees heel-up) and a
// safety squat bar across the upper back: padded yoke on the upper traps, cambered sleeves, the two handles over the
// shoulders held in front of the chest with the elbows down. The raised heels and the bar's camber keep the trunk upright
// while the knees travel far forward and the hips sink below the knees; drive back up. Bilateral. Legs and trunk:
// b6-01 heelSquat (as author-barbell-elevated-heel-squat.js); the bar is body-mounted on T6 (gear plug-in
// src/gear/b7-11-bars.js) with the arms solved once onto its handles and carried by the trunk (b8-55 ssbBack).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b6-01');
const H = require('./families/hips');
const S7 = require('./families/gear-b7-11');
const S = require('./families/b8-55');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/safety-bar-elevated-heel-squat.json');

const STANCE = 13, TOE = 10, HEEL = +(process.env.HEEL ?? 15), KB = +(process.env.KB ?? 122);
// reference standing pose as the squat keys build it (sc 2/2, spine 0) for the bar and the arm solve
const st = L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose; delete st.ik;
st.ch.sc_r = { protract: 2, elevate: 2 }; st.ch.sc_l = { protract: 2, elevate: 2 };
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) st.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
const SB = S.ssbBack(st);
const armsFn = (p) => SB.arms(p);
const { ex, report: r, poses, block, Wt, Wb } = F.heelSquat({
  stance: STANCE, toe: TOE, heel: HEEL, ballX: 0.5, kneeTop: 3, kneeBottom: KB, pitchBottom: +(process.env.PB ?? -18), backBottom: +(process.env.BK ?? -20), kneeOut: 0.5,
  spine: { l5: 8, t12: 3, t6: 0 }, armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);
ex.props = [S7.ssbProp(SB.OFF), block];
// loop: bar vs body and floor, hands on the handles, feet
const lp = { bar: { d: 1e9 }, minY: 1e9, hand: 0 };
{
  const EQ = require('./families/equip'), tl = L.R.buildTimeline(ex);
  for (let i = 0; i <= 300; i++) {
    const t = (i / 300) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts);
    const c = S7.ssbClear(W, SB.OFF); if (c.d < lp.bar.d) lp.bar = { d: r1(c.d), id: c.id, t: r1(t) };
    lp.minY = Math.min(lp.minY, S7.ssbMinY(W, SB.OFF));
    for (const [sd, s] of [['r', 1], ['l', -1]]) lp.hand = Math.max(lp.hand, V.len(V.sub(EQ.gripPoint(W, sd, 'handle').p, S7.ssbGrip(W, SB.OFF, s).p)));
  }
}
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Heel block', 'setup', `${block.size[1]} cm block under the heels, feet ${HEEL}° heel-up with the balls of the feet on the floor`); set('Heel block', 'peak', `Unchanged; peak ankle dorsiflexion ${d(r.dorsi)} relative to the foot`);
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knees`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
const lim = S5.limits(ex);
console.log(`Safety Bar Elevated Heel Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  bar ${JSON.stringify(SB.OFF)} armErr ${SB.armErr} loop ${JSON.stringify(lp)} limits ${JSON.stringify(lim)}`);
const bad = [];
if (SB.armErr > 0.6) bad.push(`hands off the handles ${SB.armErr}`); if (lp.hand > 0.8) bad.push(`hands drift ${lp.hand}`); if (lp.bar.d < -0.5) bad.push(`bar into the body ${JSON.stringify(lp.bar)}`);
if (lp.minY < 0) bad.push('bar below the floor'); if (Object.keys(lim).length) bad.push('joint limits'); if (r.hipBottom > 139.5) bad.push('hip flexion at the rig limit');
const m = ex.checks.measure; if (r.knee[1] < m.min || r.knee[1] > m.max) bad.push(`peak knee ${r.knee[1]} outside ${m.min}-${m.max}`);
if (bad.length) { console.error(`FAIL safety-bar-elevated-heel-squat: ${bad.join('; ')}`); process.exitCode = 1; }
