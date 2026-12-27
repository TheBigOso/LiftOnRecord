// Sitting Floor Leg Raise: long
// sitting on the mat, legs straight and together, hands planted on the mat behind the hips (fingers forward), chest tall and
// leaning back a little. Both straight legs lift off the mat (hip flexion, toes pointed), hold, and lower slowly until the
// heels touch. The trunk leans back a few more degrees as the legs rise. Hands: arm contacts (constant targets, weight 1),
// arm channels fitted to the IK; legs FK (CA.setLeg places them by their angle from the floor or the heel height).
const F = require('./families/b7-38');
const { L, V, Q, r1, clone, CB, CA, H } = F;
const meta = require('./meta/siting-floor-leg-raise.json');

const S = F.seat({ lean: 20, knee: 100 });
const ph = F.phaseEnds(meta);
const LEAN0 = 20, LEAN1 = 27, RAISE = 24;
const straight = (p, o) => { let q = p; for (const s of ['r', 'l']) q = CA.setLeg(q, s, Object.assign({ knee: 2, dorsi: -30, abd: -1 }, o)); return q; };
let base = straight(S.setLean(S.base, LEAN0), { heel: 0.3, dorsi: -20 }); delete base.ik;
// hands behind the hips, palms flat (fingers forward), arms nearly straight
const W0 = L.fk(base);
const contacts = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [-1, 0.2, s === 'r' ? 0.3 : -0.3] }));
const T = {};
for (const s of ['r', 'l']) { const Sh = W0[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1, z = sg * 24, dy = Sh[1] - F.P.PALM, d = L.reach(14); const dx = Math.sqrt(Math.max(1, d * d - dy * dy - (z - Sh[2]) ** 2)); T[s] = [r1(Sh[0] - dx), F.P.PALM, z]; }
const ARMG = (s) => [{ [`shoulder_${s}`]: { plane: -40, elev: 30, axial: 0 }, [`elbow_${s}`]: { flex: 14 } }, { [`shoulder_${s}`]: { plane: 10, elev: 30, axial: 60 }, [`elbow_${s}`]: { flex: 14 } }];
function plant(p) { let q = clone(p); q.ik = { arm_r: { target: T.r, weight: 1 }, arm_l: { target: T.l, weight: 1 } }; for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), T[s], ARMG(s)); delete q.__cost; } return q; }
function key(f, hold = 0) {
  const lean = LEAN0 + (LEAN1 - LEAN0) * f;
  let p = S.setLean(base, lean + hold);
  p = f > 0 ? straight(p, { deg: RAISE * f + hold }) : straight(p, { heel: 0.3, dorsi: -20 });
  p.ch.sc_r = { protract: 0, elevate: 4 }; p.ch.sc_l = { protract: 0, elevate: 4 };
  return plant(p);
}
const sitK = key(0), k1 = key(0.35), k2 = key(0.7), top = key(1), topH = key(1, 1.5);
const list = [[0, 'sit', sitK], [ph.setup, 'sit'], [ph.setup + (ph.raise - ph.setup) * 0.35, 'k1', k1], [ph.setup + (ph.raise - ph.setup) * 0.7, 'k2', k2], [ph.raise, 'top', top],
  [(ph.raise + ph.hold) / 2, 'topH', topH], [ph.hold, 'top'], [ph.hold + (ph.lower - ph.hold) * 0.35, 'k2'], [ph.hold + (ph.lower - ph.hold) * 0.7, 'k1'], [ph.lower, 'sit'], [ph.rest, 'sit']];
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, contacts, poses, keyframes);
const W = (n) => L.fk(poses[n], contacts), Ws = W('sit'), Wt = W('top');
const set = F.H.setKin(ex);
set('Trunk lean', 'setup', `${F.deg(CB.trunkFromVertical(Ws))} from vertical, hands ${r1(Ws.pelvis.p[0] - T.r[0])} cm behind the pelvis`); set('Trunk lean', 'peak', `${F.deg(CB.trunkFromVertical(Wt))} from vertical with the legs up`);
set('Leg raise', 'setup', 'Heels on the mat'); set('Leg raise', 'peak', `Legs ${F.deg(CA.legFromFloor(Wt, 'r'))} from the floor, heels ${r1(CA.minOf(Wt, ['foot_r', 'calf_r', 'shank_r']))} cm up`);
set('Knees', 'setup', `≈${Math.round(F.H.kneeOf(Ws, 'r'))}° (straight)`); set('Knees', 'peak', 'Unchanged');
set('Tempo', 'setup', `${ph.setup} s seated`); set('Tempo', 'peak', '1 s up, 0.8 s hold, 1.4 s down');
F.finish(ex, 'siting-floor-leg-raise', { measure: 'hipFlexion', bad: (rep) => [] });
console.log('  T', JSON.stringify(T), 'elbow', F.P.elbowAngle(Ws, 'r').toFixed(0), F.P.elbowAngle(Wt, 'r').toFixed(0));
