// Barbell Sitting Alternate Leg Raise:
// long sitting on the mat, legs straight and together, trunk tall
// (leaning back about 8 degrees), a barbell resting across the upper back with the hands just outside the shoulders (the
// back-rack arms of author-barbell-full-squat.js, fixed in the spine_t6 frame). The straight right leg lifts by hip
// flexion (knee straight, toes up), lowers to a heel touch, then the left leg does the same. Legs FK (core-a.js setLeg by
// the leg's angle from the floor); no planted contacts (the pelvis stays put on the mat). Family b7-38.js seat / finish.
const F = require('./families/b7-38');
const { L, V, Q, r1, clone, CB, CA, H } = F;
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const meta = require('./meta/barbell-sitting-alternate-leg-raise.json');
const S = F.seat({ lean: 8, knee: 100, spine: { l5: 4, t12: 2, t6: 0 } });
const ph = F.phaseEnds(meta);
const LEAN = 8, RAISE = 28, GW = 80;
const BAR_T6 = [-5.2, 14.4, 0], ELBOW_T6 = [-8, -20, 10], SC = { protract: -8, elevate: 4 };
let gripWorst = 0;
const armsFn = (p) => {
  p.ch.sc_r = clone(SC); p.ch.sc_l = clone(SC);
  const W = L.fk(p), c = V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BAR_T6)), grips = EQ.barGrips(c, BB.AX, GW), fwd = Q.rot(W.spine_t6.q, [1, 0, 0]);
  const E = V.add(W.shoulder_r.p, V.scale(V.norm(Q.rot(W.spine_t6.q, ELBOW_T6)), L.UA));
  const q = BB.armsOnBar(p, grips.r, { palm: fwd, thumb: [0, 0, -1], elbow: E, elbowW: 0.3, dirW: 1.5, guesses: [[-20, 20, -120, 135, 0], [-30, 40, -100, 130, 60], [0, 50, -110, 120, 0], [-40, 50, -60, 130, 0]] });
  gripWorst = Math.max(gripWorst, BB.gripErr(L.fk(q), grips)); delete q.__cost;
  return q;
};
const flat = (p, s) => CA.setLeg(p, s, { heel: 0.3, dorsi: -12, knee: 2, abd: -1 });
let base = flat(flat(S.setLean(S.base, LEAN), 'r'), 'l'); delete base.ik;
base = armsFn(base);
const arms = { sc_r: base.ch.sc_r, sc_l: base.ch.sc_l, shoulder_r: base.ch.shoulder_r, shoulder_l: base.ch.shoulder_l, elbow_r: base.ch.elbow_r, elbow_l: base.ch.elbow_l, wrist_r: base.ch.wrist_r, wrist_l: base.ch.wrist_l };
const key = (s, f) => { let p = clone(base); if (f > 0) p = CA.setLeg(p, s, { deg: RAISE * f, dorsi: -8, knee: 2, abd: -1 }); Object.assign(p.ch, clone(arms)); return p; };
const r1k = key('r', 0.4), r2k = key('r', 0.8), rt = key('r', 1), l1k = key('l', 0.4), l2k = key('l', 0.8), lt = key('l', 1);
const a = (x, y, u) => x + (y - x) * u;
const list = [[0, 'sit', clone(base)], [ph.setup, 'sit'],
  [a(ph.setup, ph.raiseR, 0.35), 'r1', r1k], [a(ph.setup, ph.raiseR, 0.7), 'r2', r2k], [ph.raiseR, 'rt', rt], [a(ph.raiseR, ph.lowerR, 0.25), 'rt'], [a(ph.raiseR, ph.lowerR, 0.55), 'r2'], [a(ph.raiseR, ph.lowerR, 0.8), 'r1'], [ph.lowerR, 'sit'],
  [a(ph.lowerR, ph.raiseL, 0.35), 'l1', l1k], [a(ph.lowerR, ph.raiseL, 0.7), 'l2', l2k], [ph.raiseL, 'lt', lt], [a(ph.raiseL, ph.lowerL, 0.25), 'lt'], [a(ph.raiseL, ph.lowerL, 0.55), 'l2'], [a(ph.raiseL, ph.lowerL, 0.8), 'l1'], [ph.lowerL, 'sit']];
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, [], poses, keyframes);
ex.props = [BB.barbellProp()];
const SKIP = /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/;
const sw = BB.sweep(ex, { skip: SKIP, planted: [] });
const Ws = L.fk(poses.sit), Wt = L.fk(poses.rt);
const set = F.H.setKin(ex);
set('Leg raise', 'setup', `Heels on the mat, trunk ${F.deg(CB.trunkFromVertical(Ws))} from vertical, bar on the upper back (${GW} cm grip)`); set('Leg raise', 'peak', `Each leg ${F.deg(CA.legFromFloor(Wt, 'r'))} from the floor, heel ${r1(CA.minOf(Wt, ['foot_r', 'calf_r', 'shank_r']))} cm up, knee straight`);
set('Tempo', 'setup', `${ph.setup} s seated`); set('Tempo', 'peak', '1 s up and 1.2 s down for each leg');
F.finish(ex, 'barbell-sitting-alternate-leg-raise', { measure: 'hipFlexion', bad: () => [sw.widthRange > 1.0 || gripWorst > 0.5 ? 'hands off the bar' : null, sw.barFloor < 0 || sw.barBody < 0 ? `bar collision ${JSON.stringify(sw.barBodyAt)}` : null].filter(Boolean) });
console.log('  sweep', JSON.stringify(sw), 'gripErr', gripWorst.toFixed(2));
