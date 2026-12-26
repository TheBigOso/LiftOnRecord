// Machine Glute Press: kneeling on all fours on a glute
// press machine (prop kind 'lever_machine', one lever arm behind the athlete carrying a foot pad, weight stack), the left
// shin on the padded knee platform, hands on the padded hand deck under the shoulders and the chest just over a sloped
// chest pad. The right sole presses the pad: from the knee tucked under the hip the leg drives back and up until it is long
// and level with the hips, then returns. The motion is the authored band kneeling rear kick lifted onto the machine's deck
// (DECK cm); the pivot is fitted to the sole's path and each key's right knee is nudged a little so the pad stays exactly
// on the sole. Authored on the right leg. Family build/families/b7-02.js footLever.
// GYM-242 review: the body was on the floor mat with no machine under it. The machine now has a knee platform, a hand
// deck and a chest pad (lever_machine static pads with posts), the body and its contacts are raised by the deck height
// before the lever is fitted, and the floor mat is gone.
const F = require('./families/b7-02');
const L = require('./lib');
const EQ = require('./families/equip');
const BASE = 'band-kneeling-rear-kick', DECK = +(process.env.DECK ?? 42), MAT = 0.6; // contacts were tuned to rest on a 0.6 cm mat
// footLever reads the base loop from src/exercises (gear-g3lower fromBase: a clone of the cached JSON). Lift that loop by
// the deck height here, in this process only, so the lever is fitted to the raised sole path.
const base = require(`../src/exercises/${BASE}.json`);
for (const p of Object.values(base.poses)) {
  if (p.root && p.root.pos) p.root.pos[1] = L.r1(p.root.pos[1] + DECK);
  for (const k of Object.values(p.ik || {})) if (k.target) k.target[1] = +(k.target[1] + DECK).toFixed(3);
}
// pads from the lifted start pose: left shin platform, hand deck, sloped chest pad 1 cm under the chest over the whole loop
const tl = L.R.buildTimeline(base), Ws = [0, 0.25, 0.5, 0.75].map((f) => L.R.evalPose(L.rig, tl.pose(f * base.timeline.duration), base.contacts)), W0 = Ws[0];
const top = DECK + MAT, T = 6;
const kneePad = { c: [L.r1((W0.toe_l.p[0] + W0.knee_l.p[0]) / 2 + 2), L.r1(top - T / 2), L.r1(W0.ankle_l.p[2])], size: [L.r1(W0.knee_l.p[0] - W0.toe_l.p[0] + 18), T, 22], kind: 'box', post: true };
const handPad = { c: [L.r1((W0.wrist_r.p[0] + W0.handtip_r.p[0]) / 2), L.r1(top - T / 2), 0], size: [L.r1(W0.handtip_r.p[0] - W0.wrist_r.p[0] + 16), T, L.r1(2 * W0.wrist_r.p[2] + 18)], kind: 'box', post: true };
const CX = L.r1((W0.spine_t6.p[0] + W0.neck_c7.p[0]) / 2 - 4), TILT = L.r1(Math.atan2(W0.neck_c7.p[1] - W0.spine_t12.p[1], W0.neck_c7.p[0] - W0.spine_t12.p[0]) * 180 / Math.PI), CT = 7, CL = 30;
const chestClear = (cy) => { // least body clearance of the chest pad's top face (sampled) over the loop
  const a = TILT * Math.PI / 180, u = [Math.cos(a), Math.sin(a), 0], n = [-Math.sin(a), Math.cos(a), 0]; let d = 1e9;
  for (const W of Ws) for (let i = -2; i <= 2; i++) for (const z of [-12, 0, 12]) { const p = [CX + u[0] * i * CL / 4 + n[0] * CT / 2, cy + u[1] * i * CL / 4 + n[1] * CT / 2, z]; for (const s of ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen']) { try { d = Math.min(d, EQ.pointShape(W, p, s)); } catch (e) { /* shape id not on this rig */ } } }
  return d;
};
let lo = top, hi = W0.spine_t6.p[1]; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (chestClear(m) > 1.0) lo = m; else hi = m; }
const chestPad = { c: [CX, L.r1(lo), 0], size: [CL, CT, 22], rot: [0, 0, TILT], kind: 'box', post: true };
F.footLever('lever-glute-press', BASE, { fit: { x: [-100, -10], y: [-40, 20] }, minR: 30, maxNudge: 25, gap: 1.0, padLen: 16, footX: 8, alignFoot: true, stack: (piv) => ({ x: Math.round(piv[0] - 28), z: 0, h: 120 }), keepProps: /^none$/, extraPads: [kneePad, handPad, chestPad],
  edit: (ex, { M, rep, piv, Rr, nudge }) => { F.kinRow(ex, 'Lever', `Foot pad on the right sole; pivot (${piv[0]}, ${piv[1]} cm), arm ${L.r1(Rr)} cm; knee platform and hand deck ${DECK} cm high, chest pad ${L.r1(chestClear(lo))} cm under the chest`, `Lever swings ${L.r1(rep.arms.arm_r.range[1] - rep.arms.arm_r.range[0])}°; pad within ${rep.arms.arm_r.offArc} cm of the sole (knee nudged at most ${nudge.toFixed(1)}°)`); } });
