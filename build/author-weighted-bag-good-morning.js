// Weighted Bag Good Morning: feet
// hip width, knees soft, a sandbag (55 cm long, 22 cm across) lying across the upper back on the traps, both hands holding
// it near its ends. Push the hips back and tip the trunk forward with a flat back until it is close to level (hip flexion
// about 80-90 degrees, knees about 20 degrees, as in Vigotsky 2015), then drive the hips forward to stand tall. The bag is
// fixed in the upper-trunk (spine_t6) frame, resting on the back with 0.3 cm to spare (gear: src/gear/b7-28-sandbag.js);
// the arms are solved once onto its ends (barbell family armsOnBar) and carried by the trunk. Balance over the mid-foot
// (b3-back hinge). Both feet planted. Bilateral. Built like author-dumbbell-good-morning.js.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const HG = require('./families/b4-hinges');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('weighted-bag-good-morning');
const ENV = (k, d) => +(process.env[k] ?? d);
const F = makeFamily({ toe: 6, half: 10 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = ENV('P', -74), KNEE_TOP = 5, KNEE = ENV('K', 20), BAG_L = 55, BAG_D = 22, R_BAG = BAG_D / 2;
const SKIP = /^(hand|thumb|forearm|upperarm|biceps|deltoid)_/;
const stand = F.pose(F.stand(feet, { knee: KNEE_TOP }));
stand.ch.sc_r = { protract: -8, elevate: 4 }; stand.ch.sc_l = { protract: -8, elevate: 4 };
// bag centre: from the back-squat bar spot on the traps, out along the back-up normal until the bag clears the body
const BAR_T6 = [-5.2, 14.4, 0], NRM = V.norm([-0.55, 0.85, 0]);
const Ws = L.fk(stand);
const clearAt = (s) => { const o = V.add(BAR_T6, V.scale(NRM, s)), g = K.bagAt(Ws, 'spine_t6', o); return EQ.segmentClear(Ws, V.add(g.c, V.scale(g.ax, -(BAG_L / 2 - 4))), V.add(g.c, V.scale(g.ax, BAG_L / 2 - 4)), R_BAG, { skip: SKIP, n: 16 }).d; };
let lo = 0, hi = 20; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (clearAt(m) < 0.3) lo = m; else hi = m; }
const OFF = V.add(BAR_T6, V.scale(NRM, hi)).map((v) => +v.toFixed(2));
// hands on the bag ends: grip points just in front of and below the bag's axis, 46 cm apart
const GW = ENV('GW', 46);
const grips0 = (() => { const g = K.bagAt(Ws, 'spine_t6', OFF), dn = V.add(V.scale(Q.rot(Ws.spine_t6.q, [1, 0, 0]), R_BAG * 0.55), V.scale(Q.rot(Ws.spine_t6.q, [0, -1, 0]), R_BAG * 0.55)); return EQ.barGrips(V.add(g.c, dn), BB.AX, GW); })();
const fwd = Q.rot(Ws.spine_t6.q, [1, 0, 0]);
const armed = BB.armsOnBar(stand, grips0.r, { palm: fwd, thumb: [0, 0, -1], elbow: V.add(Ws.shoulder_r.p, V.scale(V.norm(Q.rot(Ws.spine_t6.q, [-4, -20, 12])), L.UA)), elbowW: 0.3, dirW: 1.2, guesses: [[-20, 20, -120, 135, 0], [-30, 40, -100, 130, 60], [0, 50, -110, 120, 0], [-40, 50, -60, 130, 0]] });
const gripErr = BB.gripErr(L.fk(armed), grips0); delete armed.__cost;
const ARMS = ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l'];
const arms = (p) => { for (const j of ARMS) p.ch[j] = clone(armed.ch[j]); return p; };
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  return B.hinge(F, { pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.5)), feet, spine: { l5: r1(-4 * g), t12: r1(-1 * g), t6: r1(1 * g) }, kg: 8, midfoot: 5, arms }).pose;
}
const T = HG.phaseT(meta), [T0, T1] = T.lower, [T2, T3] = T.rise, D = meta.timeline.duration;
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {}; FS.forEach((f, i) => { poses[`h${i}`] = at(f); }); poses.settle = at(0.985);
K.wrapAll(poses);
const keyframes = [{ t: 0, pose: 'h0' }, ...HG.easedKeys('h', FS, T0, T1), { t: T1 + 0.15, pose: 'settle' }, { t: T2, pose: `h${N}` }, ...HG.easedKeys('h', FS, T2, T3, true), { t: D, pose: 'h0' }];
const ex = HG.makeEx(meta, { poses, keyframes, props: [K.bagProp({ offset: OFF, length: BAG_L, diameter: BAG_D })], contacts: F.contacts });
const rep = B.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
// bag vs body and floor over the loop; hands stay on the bag ends
let bagClear = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 300) * D), F.contacts), g = K.bagAt(W, 'spine_t6', OFF);
  bagClear = Math.min(bagClear, EQ.segmentClear(W, V.add(g.c, V.scale(g.ax, -(BAG_L / 2 - 4))), V.add(g.c, V.scale(g.ax, BAG_L / 2 - 4)), R_BAG, { skip: SKIP, n: 16 }).d); } }
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]);
K.kinFill(ex, {
  'Hip flexion': [`≈${Math.round(poses.h0.ch.hip_r.flex)}°`, `≈${Math.round(poses[`h${N}`].ch.hip_r.flex)}° (joint channel), trunk ≈${Math.round(90 - B.trunkLean(Wb))}° above horizontal`],
  'Knee flexion': [`≈${Math.round(B.kneeOf(Wt, 'r'))}°`, `≈${Math.round(B.kneeOf(Wb, 'r'))}°`], 'Lumbar motion': ['Neutral', `Spine channels ${poses[`h${N}`].ch.spine_l5.flex}°/${poses[`h${N}`].ch.spine_t12.flex}°/${poses[`h${N}`].ch.spine_t6.flex}° (L5/T12/T6)`],
  Tempo: [`Stand ${T0} s`, `${r1(T1 - T0)} s down, ${r1(T2 - T1)} s pause, ${r1(T3 - T2)} s up, ${r1(D - T3)} s reset`],
});
K.measureFit(ex, 'hipFlexion', 5);
const fails = []; if (rep.slide > 0.05 || rep.drift > 0.05) fails.push('planted feet slide'); if (bagClear < -0.5) fails.push(`bag into the body ${r1(bagClear)}`); if (gripErr > 1.5) fails.push(`hands off the bag ${r1(gripErr)}`); if (rep.floor < -0.5) fails.push('below the floor');
console.log(`Weighted Bag Good Morning: wrote ${L.write(ex)}\n  ${JSON.stringify({ OFF, gripErr: r1(gripErr), bagClear: r1(bagClear), hip: [poses.h0.ch.hip_r.flex, poses[`h${N}`].ch.hip_r.flex], arm: [armed.ch.shoulder_r, armed.ch.elbow_r], floor: rep.floor, measure: ex.checks.measure })}`);
K.report(meta.exercise.id, fails);
