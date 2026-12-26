// Kettlebell Pullover Dead Bug.
// Copied from author-dead-bug.js: supine, low back flat, hips and knees at 90 degrees (tabletop), both hands on one
// kettlebell handle straight up over the chest (two-hand kettlebell, build/families/b7-10.js twoHands, the bell above the
// hands). Both arms take the bell overhead in an arc with straight arms while the left leg straightens toward the floor;
// return; then overhead again with the right leg. No planted contacts: the pelvis and trunk stay still on the mat.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const C = require('./families/core-b');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-pullover-dead-bug.json');

/* ---------------- Lying base: flat low back, head on the mat ---------------- */
let base = C.lie({ kneeFlex: 90, spine: { l5: 3, t12: 2, t6: 4 }, pitch: 93 });
base = C.headDown(base, 0.2);
const P = base.root.rot.pitch;

// Arms straight up: wrist directly above the shoulder (world vertical), palms facing each other.
function armUp(pose, s, elbow = 4) {
  const p = clone(pose);
  p.ch[`elbow_${s}`] = { flex: elbow }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
  p.ch[`shoulder_${s}`] = { plane: 90, elev: 90, axial: 0 };
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(W[`wrist_${s}`].p[0] - W[`shoulder_${s}`].p[0]) * 2]]).pose;
}
// Arm overhead, beside the ear, the hand hovering `hover` cm above the mat.
function armOver(pose, s, hover = 4) {
  const p = clone(pose);
  p.ch[`elbow_${s}`] = { flex: 6 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
  p.ch[`shoulder_${s}`] = { plane: 90, elev: 160, axial: 0 };
  const ids = (s === 'r' ? C.ARM_R : C.ARM_L);
  return L.solvePose(p, [`ch.shoulder_${s}.elev`], [(W) => [(Math.min(...ids.map((id) => C.bottomOf(W, id))) - hover) * 2]]).pose;
}
// Tabletop leg: thigh vertical, shin level.
function legTable(pose, s) {
  const p = clone(pose);
  p.ch[`hip_${s}`] = { flex: 90, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 90 }; p.ch[`ankle_${s}`] = { dorsi: -12 };
  return L.solvePose(p, [`ch.hip_${s}.flex`, `ch.knee_${s}.flex`], [(W) => [(W[`knee_${s}`].p[0] - W[`hip_${s}`].p[0]) * 2, (W[`ankle_${s}`].p[1] - W[`knee_${s}`].p[1]) * 2]]).pose;
}
// Lowered leg: knee almost straight, heel hovering `hover` cm above the mat.
function legLow(pose, s, hover = 9, knee = 6) {
  const p = clone(pose);
  p.ch[`hip_${s}`] = { flex: 20, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi: -18 };
  const ids = (s === 'r' ? C.LEG_R : C.LEG_L).filter((id) => !/thigh|quad/.test(id));
  return L.solvePose(p, [`ch.hip_${s}.flex`], [(W) => [(Math.min(...ids.map((id) => C.bottomOf(W, id))) - hover) * 2]]).pose;
}
const legsT = legTable(legTable(base, 'r'), 'l');
// both hands on the handle: grip points on an arc of the straight arms from over the chest (th 0) toward the head (th deg)
const Wb0 = L.fk(legsT), SM = V.scale(V.add(Wb0.shoulder_r.p, Wb0.shoulder_l.p), 0.5), RCH = L.reach(6) + 4.5;
const st = { seeds: [[90, 90, 0, 6, 0], [60, 100, 30, 6, 0], [110, 80, -30, 6, 0]] };
function arms(p, th) { const a = th * R.DEG, dir = [-Math.sin(a), Math.cos(a), 0], c = V.add([SM[0], SM[1], 0], V.scale(dir, Math.sqrt(RCH * RCH - SM[2] * SM[2] * 0.6))); const q = T.twoHands(p, c, { w: 12, fingers: dir, state: st, extra: [(W, qq) => [(qq.ch.elbow_r.flex - 6) * 0.5]] }); return q; }
const TH = +(process.env.TH ?? 72);
let top = arms(legsT, 0);
// Reach A: right arm overhead, left leg long. Hold: a touch further (exhale).
const reachLegs = legLow(top, 'l', 9), holdLegs = legLow(top, 'l', 7.5, 4);
const mixLegs = (q, f) => { for (const j of ['hip_l', 'knee_l', 'ankle_l']) q.ch[j] = Object.fromEntries(Object.keys(top.ch[j]).map((k) => [k, r1(top.ch[j][k] + (reachLegs.ch[j][k] - top.ch[j][k]) * f)])); return q; };
const FR = [0.18, 0.36, 0.54, 0.7, 0.82, 0.92], poses = { top };
FR.forEach((f, i) => { poses[`a${i}`] = mixLegs(arms(legsT, TH * f), f); });
const reachA = arms(reachLegs, TH), holdA = arms(holdLegs, TH + 4);
Object.assign(poses, { reachA, holdA, reachB: C.mirror(reachA), holdB: C.mirror(holdA) });
FR.forEach((f, i) => { poses[`b${i}`] = C.mirror(poses[`a${i}`]); });
const kf = (s0, t0, t1, back) => FR.map((f, i) => ({ t: +(back ? t1 - (t1 - t0) * f : t0 + (t1 - t0) * f).toFixed(3), pose: `${s0}${i}` }));
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, ...kf('a', 0.8, 2.0), { t: 2.0, pose: 'reachA' }, { t: 2.6, pose: 'holdA' }, ...kf('a', 2.6, 3.8, true).reverse(), { t: 3.8, pose: 'top' }, { t: 4.2, pose: 'top' },
  ...kf('b', 4.2, 5.4), { t: 5.4, pose: 'reachB' }, { t: 6.0, pose: 'holdB' }, ...kf('b', 6.0, 7.2, true).reverse(), { t: 7.2, pose: 'top' }, { t: 8.0, pose: 'top' }];
keyframes.sort((a, b) => a.t - b.t);
const ex = C.moduleOf(meta, poses, keyframes, []);
ex.props = [T.kbTwo()];
const hipBand = [top.ch.hip_r.flex, top.ch.hip_l.flex];
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(Math.max(...hipBand)) - 3, max: Math.ceil(Math.max(...hipBand)) + 3 };

const rep = C.scan(ex, { still: ['pelvis'] });
const Wt = L.fk(top), Wh = L.fk(holdA), Wr = L.fk(reachA);
const heel = (W, s) => Math.min(C.bottomOf(W, `foot_${s}`), C.bottomOf(W, `calf_${s}`), C.bottomOf(W, `shank_${s}`));
const hand = (W, s) => Math.min(...(s === 'r' ? C.ARM_R : C.ARM_L).map((id) => C.bottomOf(W, id)));
Object.assign(rep, { pitch: P, spine: [base.ch.spine_l5.flex, base.ch.spine_t12.flex, base.ch.spine_t6.flex], tabletop: { hip: top.ch.hip_r.flex, knee: r1(C.kneeOf(Wt, 'r')), shoulder: top.ch.shoulder_r.elev },
  reach: { hip: reachA.ch.hip_l.flex, knee: r1(C.kneeOf(Wr, 'l')), heel: r1(heel(Wr, 'l')), shoulder: reachA.ch.shoulder_r.elev, hand: r1(hand(Wr, 'r')) },
  hold: { hip: holdA.ch.hip_l.flex, heel: r1(heel(Wh, 'l')), shoulder: holdA.ch.shoulder_r.elev, hand: r1(hand(Wh, 'r')) }, measure: ex.checks.measure });
const thighW = (W, s) => Math.atan2(W[`knee_${s}`].p[1] - W[`hip_${s}`].p[1], W[`knee_${s}`].p[0] - W[`hip_${s}`].p[0]) / R.DEG;
C.setKin(ex, 'Tabletop', `Hip ${C.deg(top.ch.hip_r.flex)} (thigh ${C.deg(thighW(Wt, 'r'))} from the floor), knee ${C.deg(C.kneeOf(Wt, 'r'))}`, 'The other leg stays in tabletop');
C.setKin(ex, 'Lowered leg', 'Tabletop', `Hip ${C.deg(holdA.ch.hip_l.flex)}, knee ${C.deg(C.kneeOf(Wh, 'l'))}, heel ${Math.round(heel(Wh, 'l'))} cm above the mat`);
C.setKin(ex, 'Reaching arm', 'Both arms straight up, hands on the handle over the chest', `Arms ${TH + 4}° from vertical toward the head, hands ${Math.round(hand(Wh, 'r'))} cm above the mat`);
C.setKin(ex, 'Low back', `Lumbar segment ${C.deg(base.ch.spine_l5.flex)} (flat)`, 'Unchanged: pelvis and trunk do not move');
C.setKin(ex, 'Tempo', 'Tabletop 0.8 s', '1.2 s reach, 0.6 s pause, 1.2 s return, per side; 8 s loop');
const sc = T.holdScan(ex, [{ type: 'two' }]);
const wd = (() => { const tl = R.buildTimeline(ex); let a = 1e9, b = -1e9; for (let i = 0; i <= 120; i++) { const w = T.EQ.barAt(R.evalPose(rig, tl.pose(ex.timeline.duration * i / 120), []), 'handle').width; a = Math.min(a, w); b = Math.max(b, w); } return [a, b]; })();
console.log(`  bell ${JSON.stringify(sc.bells)} width ${wd.map(r1)} err ${st.err}`);
C.finish(ex, rep, 'Kettlebell Pullover Dead Bug');
T.gate('kettlebell-pullover-dead-bug', sc, { extra: [wd[1] - wd[0] > 1.2 && 'grip width varies', st.err > 1 && 'hands off the handle'] });
