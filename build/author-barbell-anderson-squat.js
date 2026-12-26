// Barbell Anderson Squat: a back
// squat that starts from the bottom. Inside a power rack the safety pins are set so the bar rests on them at about
// parallel; the lifter squats under the bar (high bar on the upper traps, hands about 80 cm apart, feet a little wider
// than the hips, toes out 28 degrees, planted), drives up from a dead stop, stands tall, lowers back until the bar settles
// on the pins, and rests it there for a moment before the next rep. Built on the squat family (squat.js) with the
// barbell.js arms, as author-barbell-full-squat.js; the key order starts at the bottom.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const F = require('./families/squat');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/barbell-anderson-squat.json');

const STANCE = 22, TOE = 28, GW = 80;
const BAR_T6 = [-5.2, 14.4, 0], ELBOW_T6 = [-8, -20, 10], SC = { protract: -8, elevate: 4 };
let gripWorst = 0;
const barOn = (W) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BAR_T6));
const armsFn = (p) => {
  p.ch.sc_r = clone(SC); p.ch.sc_l = clone(SC);
  const W = L.fk(p), c = barOn(W), grips = EQ.barGrips(c, BB.AX, GW), fwd = Q.rot(W.spine_t6.q, [1, 0, 0]);
  const E = V.add(W.shoulder_r.p, V.scale(V.norm(Q.rot(W.spine_t6.q, ELBOW_T6)), L.UA));
  const q = BB.armsOnBar(p, grips.r, { palm: fwd, thumb: [0, 0, -1], elbow: E, elbowW: 0.3, dirW: 1.5, guesses: [[-20, 20, -120, 135, 0], [-30, 40, -100, 130, 60], [0, 50, -110, 120, 0], [-40, 50, -60, 130, 0]] });
  gripWorst = Math.max(gripWorst, BB.gripErr(L.fk(q), grips)); delete q.__cost;
  return q;
};
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 102, pitchBottom: -30, backBottom: -26, footX: -12, kneeOut: 1.5,
  spine: { l5: 10, t12: 3, t6: 0 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'bottom' }, { t: 0.8, pose: 'bottom' }, { t: 1.45, pose: 'rise50' }, { t: 2.1, pose: 'stand' }, { t: 2.7, pose: 'stand' }, { t: 3.2, pose: 'l25' },
    { t: 3.7, pose: 'l50' }, { t: 4.15, pose: 'l75' }, { t: 4.6, pose: 'bottom' }, { t: 5.0, pose: 'bottomSettle' }, { t: 5.4, pose: 'bottom' }, { t: 6, pose: 'bottom' }],
}, meta);

// props: barbell on the back; power rack around the lifter, the safety pins under the bar's inner shaft at the bottom
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
const pinTop = r1(bb.c[1] - EQ.BAR.shaftR - 0.3), safetyY = r1(pinTop - 2);
const RACK_X = r1((bt.c[0] + bb.c[0]) / 2);
const rack = EQ.rack({ x: RACK_X, depth: 80, width: 120, height: 215, hookY: Math.round(bt.c[1] - 6), safetyY, id: 'power_rack' }).prop;
ex.props = [BB.barbellProp(), rack];
const SKIP = /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/;
const sw = BB.sweep(ex, { skip: SKIP, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
const rest = BB.sweep(ex, {}).barBody;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', `${d(r.knee[1])} with the bar on the pins (start)`); set('Knee flexion', 'peak', `${d(F.kneeOf(Wt, 'r'))} standing; hip joints ${r1(Wb.hip_r.p[1] - Wb.knee_r.p[1])} cm relative to the knee joints at the bottom`);
set('Hip flexion', 'setup', `${d(r.hipBottom)} on the pins (joint channel)`); set('Hip flexion', 'peak', `${d(r.hipTop)} standing`);
set('Trunk inclination', 'setup', `${d(r.trunkBottom)} forward of vertical on the pins`); set('Trunk inclination', 'peak', `${d(r.trunkTop)} standing`);
set('Bar position', 'setup', `High bar on the upper traps, ${GW} cm grip; pins ${pinTop} cm above the floor (bar resting on them at the bottom)`); set('Bar position', 'peak', `Bar ${r1(bt.c[1] - bb.c[1])} cm of vertical travel, ${r1(Math.abs(bt.c[0] - bb.c[0]))} cm fore-aft`);
set('Tempo', 'setup', '0.8 s set on the pins'); set('Tempo', 'peak', '1.3 s up, 0.6 s stand, 1.9 s down, 1.4 s dead stop');
const pk = M.fitMeasure(ex, 'kneeFlexion');
console.log(`Barbell Anderson Squat: wrote ${L.write(ex)}\n  knee ${r1(pk)} hip ${r.hipBottom} pins ${pinTop} rack ${RACK_X}\n  sweep ${JSON.stringify(sw)} trapsRest ${rest} gripErr ${gripWorst.toFixed(2)}`);
K.fail(meta.exercise.id, [[sw.widthRange <= 1.0 && gripWorst <= 0.5, 'hands off the bar'], [sw.barFloor >= 0 && sw.barBody >= 0 && rest >= -1.5, 'bar through floor/body'], [sw.slide <= 0.05 && sw.drift <= 0.05, 'feet move'], [r.hipBottom <= 139.5, 'hip limit']]);
