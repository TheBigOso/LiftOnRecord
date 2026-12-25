// Explosive Dynamic Plank: the
// plyometric plank up-down. From a forearm plank (feet a little wider than hip width, planted), push the floor away hard
// with both forearms at once so the arms leave the mat together, and land with both hands under the shoulders in a high
// plank; hold briefly, then hop both hands off and drop back onto both forearms together. Two reps per loop. Built on the
// elbow-up-and-down dynamic plank (b6-18 forearm plank, same contacts): each arm contact switches between the forearm
// spot and the hand spot only through weight-0 (flight) keys, so a planted target never moves.
const L = require('./lib');
const { V, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const CA = require('./families/core-a');
const B = require('./families/b6-18');
const K = require('./families/b7-36');
const meta = require('./meta/explosive-dynamic-plank.json');

const F = B.forearmPlank();
const { plank0, raw, contacts, E, WT, AT } = F;
const W0 = L.fk(plank0, contacts);
const HT = { r: [B.r3(E.r[0] + 4), P.PALM, B.r3(E.r[2] + 1)], l: [B.r3(E.l[0] + 4), P.PALM, B.r3(E.l[2] - 1)] };
const ARM_HP = L.reach(5);
const ik = (r, l) => ({ arm_r: { target: r.slice(), weight: 1 }, arm_l: { target: l.slice(), weight: 1 }, leg_r: { target: AT.r.slice(), weight: 1 }, leg_l: { target: AT.l.slice(), weight: 1 } });
const straightOf = (s, d = ARM_HP) => (W) => [(V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - d) * 6];
const LEGLEN = V.len(L.rig.byId.knee_r.offset) + V.len(L.rig.byId.ankle_r.offset);
const reachFeet = (W) => ['r', 'l'].map((s) => Math.max(0, V.len(V.sub(W[`hip_${s}`].p, AT[s])) - LEGLEN + 1) * 6);
function body(objs, ikT, seed) {
  const p = clone(seed || raw); p.ik = ikT;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = Object.assign({ rot: 0, flex: 0, latFlex: 0 }, p.ch[j]);
  const s = B.solve(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, contacts, 800);
  return { pose: s.pose, cost: s.cost };
}
const HP = body([straightOf('r'), straightOf('l'), reachFeet, (W) => [(W.shoulder_r.p[0] - HT.r[0]) * 0.5]], ik(HT.r, HT.l));
const hp = HP.pose;
// in-between bodies for the flight: root blended from the forearm plank toward the high plank, lifted `up` cm
function blend(f, up) { const q = clone(hp), a = plank0.root, b = hp.root; q.root.pos = a.pos.map((v, i) => B.r3(v + (b.pos[i] - v) * f + (i === 1 ? up : 0))); q.root.rot = { pitch: B.r3(a.rot.pitch + (b.rot.pitch - a.rot.pitch) * f) }; return q; }
function arm(p, s, target, w, up = 0) {
  const q = clone(p); q.ik[`arm_${s}`] = { target: V.add(target, [0, up, 0]).map(B.r3), weight: 1 };
  const f = P.fitArm(q, s, contacts, `arm_${s}`);
  f.ik[`arm_${s}`] = { target: target.slice(), weight: w };
  return f;
}
const fitLegs = (p) => P.fitLeg(P.fitLeg(p, 'r', contacts), 'l', contacts);
const both = (p, T, w, up) => { const q = clone(p); q.ik = ik(T.r, T.l); return fitLegs(arm(arm(q, 'r', T.r, w, up), 'l', T.l, w, up)); };
const fp0 = clone(plank0); fp0.ik = ik(WT.r, WT.l);
const poses = {
  fp: both(fp0, WT, 1),
  popF: both(blend(+(process.env.PF || 0.7), +(process.env.PU || 1)), WT, 0, +(process.env.PH || 14)),    // forearms leave the mat
  airH: both(blend(1, 0), HT, 0, +(process.env.AH || 10)),     // hands travel over their spots
  hp: both(hp, HT, 1),
  liftH: both(blend(1, 0), HT, 0, +(process.env.AH || 10)),    // hands hop off
  airF: both(blend(+(process.env.PF || 0.7), +(process.env.PU || 1)), WT, 0, +(process.env.PH || 14)),       // forearms over their spots
};
const keyframes = [{ t: 0, pose: 'fp' }, { t: 0.6, pose: 'fp' }, { t: 0.95, pose: 'popF' }, { t: 1.12, pose: 'airH' }, { t: 1.3, pose: 'hp' }, { t: 2.0, pose: 'hp' },
  { t: 2.15, pose: 'liftH' }, { t: 2.33, pose: 'airF' }, { t: 2.5, pose: 'fp' }, { t: 3.0, pose: 'fp' }, { t: 3.35, pose: 'popF' }, { t: 3.52, pose: 'airH' }, { t: 3.7, pose: 'hp' }, { t: 4.4, pose: 'hp' },
  { t: 4.55, pose: 'liftH' }, { t: 4.73, pose: 'airF' }, { t: 4.9, pose: 'fp' }, { t: 5.6, pose: 'fp' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const Wh = L.fk(hp, contacts);
const rise = V.len(V.sub(Wh.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(rise * 0.8), max: Math.ceil(rise * 1.25 + 4) };
const onFore = (s) => (pz) => pz.ik[`arm_${s}`].weight >= 0.999 && V.len(V.sub(pz.ik[`arm_${s}`].target, WT[s])) < 0.01;
const fixed = ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s], when: onFore(s) }));
const sw = P.sweep(ex, fixed);
const sc = CA.scan(ex, { handY: (W) => Math.min(W.wrist_r.p[1], W.wrist_l.p[1]), elbowY: (W) => Math.min(W.elbow_r.p[1], W.elbow_l.p[1]) });
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${B.deg(P.elbowAngle(W0, 'r'))} on the forearms`); set('Elbow flexion', 'peak', `${B.deg(P.elbowAngle(Wh, 'r'))} on the hands`);
set('Shoulder height', 'setup', `${Math.round(W0.shoulder_r.p[1])} cm (forearm plank)`); set('Shoulder height', 'peak', `${Math.round(Wh.shoulder_r.p[1])} cm (high plank); pelvis rises ${Math.round(rise)} cm`);
set('Body line', 'setup', `${B.deg(B.bodyLine(W0))} off straight`); set('Body line', 'peak', `${B.deg(B.bodyLine(Wh))} off straight in the high plank`);
set('Arm flight', 'setup', 'Both forearms planted'); set('Arm flight', 'peak', 'Both arms leave the mat together for about 0.35 s each way; the feet stay planted');
set('Tempo', 'setup', '0.6 s forearm plank'); set('Tempo', 'peak', '0.5 s pop up, 0.7 s high plank, 0.5 s hop down, 0.5 s forearm plank; 2 reps per loop');

console.log(`Explosive dynamic plank: wrote ${L.write(ex)} HP cost ${HP.cost.toFixed(4)}\n  sweep ${JSON.stringify(sw)} scan ${JSON.stringify(sc)}`);
if (sw.slide > 0.05 || sw.floor < -0.5 || sc.limits.length || sc.slide > 0.05) { console.error('FAIL explosive-dynamic-plank'); process.exitCode = 1; }
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) { const W = L.fk(p, contacts), W2 = L.R.evalPose(L.rig, p, contacts); console.log(n, L.shapeMinY(W2).id, L.shapeMinY(W2).y.toFixed(1), 'legErr', ['r', 'l'].map((s) => V.len(V.sub(W2[`ankle_${s}`].p, AT[s])).toFixed(2)), 'fkVsIk ankle', V.len(V.sub(W.ankle_r.p, W2.ankle_r.p)).toFixed(2), 'wristY', W2.wrist_r.p[1].toFixed(1), 'elbow', P.elbowAngle(W2, 'r').toFixed(0)); }
