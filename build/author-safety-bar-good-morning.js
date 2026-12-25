// Safety Bar Good Morning: feet
// about hip width, knees soft, a safety squat bar across the upper back (padded yoke on the upper traps, sleeves cambered
// down and forward, two handles over the shoulders held in front of the chest with the elbows down). Push the hips back
// and tip the trunk forward with a flat back until it is close to level (hip flexion about 80-90 degrees, knees about 20
// degrees), then drive the hips forward to stand tall. The bar is body-mounted on the T6 joint (gear plug-in
// src/gear/b7-11-bars.js) and the arms are solved once onto its handles and carried by the trunk (T6 and the shoulder
// girdle keep the same channels, so the hands stay on the handles). The body and bar are balanced over mid-foot (b3-back
// hinge). Both feet planted. Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const H4 = require('./families/b4-hinges');
const H = require('./families/hips');
const G = require('./families/gear-bars');
const S = require('./families/gear-b7-11');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const EQ = require('./families/equip');
const X5 = require('./families/b5-bbhinge');
const meta = require('./meta/safety-bar-good-morning.json');

const E = (k, v) => +(process.env[k] ?? v);
const F = makeFamily({ toe: 6, half: 12 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = E('P', -72), KNEE_TOP = 5, KNEE = E('K', 20), SC = { protract: 0, elevate: 4 };
const stand = F.pose(F.stand(feet, { knee: KNEE_TOP }));
stand.ch.spine_t6 = { rot: 0, flex: 0, latFlex: 0 }; stand.ch.sc_r = clone(SC); stand.ch.sc_l = clone(SC);
const W0 = L.fk(stand, F.contacts), T6 = W0.spine_t6;
const toLocal = (p) => Q.rot(Q.conj(T6.q), V.sub(p, T6.p));
// yoke: behind the neck, lowered until the pad rests on the upper traps (0.3 cm clear of the body shapes)
const c7 = toLocal(W0.neck_c7.p), PX = r1(c7[0] - E('BACK', 4));
const padClear = (off, W = W0) => { const g = S.ssbGeometry(W, off); return X5.barGeomClear(W, { caps: g.caps.filter((c) => c[3] === 'pad'), discs: [] }, /^(hand|thumb|forearm)_/); };
let ya = c7[1] + 20, yb = c7[1] - 20;
for (let i = 0; i < 30; i++) { const m = (ya + yb) / 2; if (padClear([PX, m, 0]).d >= 0.3) ya = m; else yb = m; }
const OFF = [PX, r1(ya), 0];
// arms onto the handles (right arm solved, mirrored)
const gR = S.ssbGrip(W0, OFF, 1), Sh = W0.shoulder_r.p;
const armQ = G.armTo(stand, gR.p, { grip: 'handle', thumb: gR.ax, palm: V.norm([-0.2, -0.5, -0.85]), wDir: 0.6, elbow: V.add(Sh, [E('EX', 6), -22, 3]), wElbow: 0.3, mirror: true, contacts: F.contacts,
  guesses: [[40, 60, 60, 120, 90], [60, 50, 30, 130, 0], [30, 70, 80, 110, 150], [80, 60, 0, 120, 60], [20, 40, 40, 140, 90]] });
const armErr = armQ.__err; delete armQ.__err; delete armQ.__cost;
const ARMS = ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l'];
const arms = (p) => { for (const j of ARMS) p.ch[j] = clone(armQ.ch[j]); return p; };
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  return B.hinge(F, { pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.5)), feet, spine: { l5: r1(-4 * g), t12: r1(-1 * g), t6: 0 }, sc: SC, kg: 30, grip: 'handle', midfoot: 5, arms }).pose;
}
const T = H4.phaseT(meta), [T0, T1] = T.lower, [T2, T3] = T.rise, D = meta.timeline.duration;
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
poses.settle = at(0.985);
const keyframes = [{ t: 0, pose: 'h0' }, ...H4.easedKeys('h', FS, T0, T1), { t: T1 + 0.15, pose: 'settle' }, { t: T2, pose: `h${N}` }, ...H4.easedKeys('h', FS, T2, T3, true), { t: D, pose: 'h0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [S.ssbProp(OFF)];
// loop: bar vs body / floor, pad on the traps, hands on the handles
const lp = { bar: { d: 1e9 }, pad: { d: 1e9 }, minY: 1e9, hand: 0 };
const rep = B.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
{
  const tl = L.R.buildTimeline(ex);
  for (let i = 0; i <= 300; i++) {
    const t = (i / 300) * D, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts);
    const c = S.ssbClear(W, OFF); if (c.d < lp.bar.d) lp.bar = { d: r1(c.d), id: c.id, t: r1(t) };
    const pc = padClear(OFF, W); if (pc.d < lp.pad.d) lp.pad = { d: r1(pc.d), id: pc.id, t: r1(t) };
    lp.minY = Math.min(lp.minY, S.ssbMinY(W, OFF));
    for (const [sd, s] of [['r', 1], ['l', -1]]) lp.hand = Math.max(lp.hand, V.len(V.sub(EQ.gripPoint(W, sd, 'handle').p, S.ssbGrip(W, OFF, s).p)));
  }
}
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]), set = H.setKin(ex);
set('Hip flexion', 'setup', K.d(poses.h0.ch.hip_r.flex)); set('Hip flexion', 'peak', `${K.d(poses[`h${N}`].ch.hip_r.flex)} (joint channel), trunk ${K.d(90 - B.trunkLean(Wb))} above horizontal`);
set('Knee flexion', 'setup', K.d(B.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', K.d(B.kneeOf(Wb, 'r')));
set('Trunk inclination', 'setup', 'Upright, back flat'); set('Trunk inclination', 'peak', `Spine channels ${poses[`h${N}`].ch.spine_l5.flex}°/${poses[`h${N}`].ch.spine_t12.flex}°/0° (L5/T12/T6): neutral`);
set('Tempo', 'setup', `Stand ${T0} s`); set('Tempo', 'peak', `${r1(T1 - T0)} s down, ${r1(T2 - T1)} s pause, ${r1(T3 - T2)} s up, ${r1(D - T3)} s reset`);
const pk = M.fitMeasure(ex, 'hipFlexion');
console.log(`Safety Bar Good Morning: wrote ${L.write(ex)}\n  offset ${OFF} armErr ${armErr} elbow ${armQ.ch.elbow_r.flex} hip ${poses.h0.ch.hip_r.flex}->${poses[`h${N}`].ch.hip_r.flex} peak ${r1(pk)} knee ${Math.round(B.kneeOf(Wb, 'r'))} trunk ${r1(90 - B.trunkLean(Wb))}\n  loop ${JSON.stringify(lp)} slide ${rep.slide} drift ${rep.drift} floor ${rep.floor}`);
K.fail('safety-bar-good-morning', [[armErr < 0.6, `hands off the handles ${armErr}`], [lp.hand < 0.8, `hands drift off the handles ${lp.hand}`], [lp.bar.d > -0.5, `bar into the body ${JSON.stringify(lp.bar)}`], [lp.pad.d > -0.8, `pad sinks into the body ${JSON.stringify(lp.pad)}`], [lp.minY > 0, 'bar below the floor'], [rep.slide <= 0.05 && rep.drift <= 0.05, 'feet slide']]);
