// Cross Mountain Climber Kick against Wall.
// Same standing incline plank and cross-body knee drive as the b7-39
// cross mountain climber against the wall, plus a kick: after the knee comes across toward the opposite elbow, the knee
// straightens and the foot kicks out low across the body, then bends back and steps home. Standing incline plank: hands on a wall at about chest height, arms straight,
// feet back so the body leans in one line (about 24 degrees from vertical). Drive the right knee up and across toward the
// left elbow, step it back, then the left knee toward the right elbow. Hands planted on the wall throughout; each foot is
// planted (weight 1) while down and released (weight 0) for its drive, channels fitted to the planted leg first so the
// switch is seamless (as author-plank-jack.js). Body, wall hands and planted feet from author-push-up-wall.js (hips.js).
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/cross-mountain-climber-kick-against-wall.json');
const LEAN0 = 24, FOOT_Z = 9, TOP_ELBOW = 10, HAND_DROP = 6, HAND_OUT = 4;
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, 0) })).concat([H.wallHand('r'), H.wallHand('l')]);
const AR = [0, L.ANKLE_H, FOOT_Z], AL = [0, L.ANKLE_H, -FOOT_Z];
const legLen = (kf) => { const a = V.len(rig.byId.knee_r.offset), b = V.len(rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
const LEG_D = legLen(3);
const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R.DEG;
const st = L.POSES.standing({ stance: FOOT_Z });
const base = clone(st.pose); delete base.ik;
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 3 }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
const BEND0 = (() => { const W = L.fk(base); return sag(V.sub(W.hip_l.p, W.ankle_l.p), trunkDir(W)); })();
const legsObj = (W) => [(V.len(V.sub(W.hip_r.p, AR)) - LEG_D) * 4, (V.len(V.sub(W.hip_l.p, AL)) - LEG_D) * 4, (sag(V.sub(W.hip_l.p, AL), trunkDir(W)) - BEND0) * 0.6];
const leanOf = (W) => V.angle(V.sub(W.neck_c7.p, V.scale(V.add(AR, AL), 0.5)), [0, 1, 0]);
const noseX = (W) => H.frontOf(W, 'nose');
function body(u, extra) {   // u: 0 top, 1 bottom (shoulder blades and head)
  const p = clone(base);
  p.ch.sc_r = { protract: r1(8 - 8 * u), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(2 - 3 * u) }; p.ch.head_c1 = { rot: 0, flex: r1(2 - 3 * u) };
  p.root.rot = { pitch: -LEAN0 };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [legsObj, extra], { iters: 400 });
  let q = s.pose;
  q.ik = { leg_r: { target: AR, weight: 1 }, leg_l: { target: AL, weight: 1 } };
  for (const sd of ['r', 'l']) { q = H.fitLeg(q, sd, contacts.find((c) => c.id === `leg_${sd}`), sd === 'r' ? AR : AL); delete q.__cost; }
  return q;
}
// top: lean LEAN0 from vertical; the hands go on the wall at straight-arm reach in front of the shoulders
const top0 = body(0, (W) => [(leanOf(W) - LEAN0) * 0.5]);
const S0 = L.fk(top0).shoulder_r.p;
const HAND = H.wallHandTargets(S0, { flex: TOP_ELBOW, drop: HAND_DROP, inset: -HAND_OUT });
const withArms = (q) => {
  q = clone(q);
  q.ik = Object.assign(q.ik || {}, { arm_r: { target: HAND.r, weight: 1 }, arm_l: { target: HAND.l, weight: 1 } });
  for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], H.WALL_ARM_GUESS(s)); delete q.__cost; }
  for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  return q;
};
const poses = { top: withArms(top0) };
const WALL_X = H.wallFaceX(poses.top, contacts);
const top = poses.top;
top.ik = { leg_r: { target: AR, weight: 1 }, leg_l: { target: AL, weight: 1 }, arm_r: { target: HAND.r, weight: 1 }, arm_l: { target: HAND.l, weight: 1 } };
const free = (p) => { const q = clone(p); q.ik.leg_r.weight = 0; return q; };
// right knee drive: hip flexion f, adduction (across), a small trunk turn toward the knee; heel lifts as the foot leaves
function drive(f, turn) {
  const q = free(top);
  q.ch.hip_r = { flex: r1(top.ch.hip_r.flex + 92 * f), abd: r1(-23 * f * f + 10 * f * (1 - f)), rot: r1(-12 * f) };
  const g = Math.min(1.04, f * 1.8); q.ch.knee_r = { flex: r1(top.ch.knee_r.flex + 100 * g) }; q.ch.ankle_r = { dorsi: r1(top.ch.ankle_r.dorsi - 25 * f) };
  for (const j of ['spine_t12', 'spine_t6']) q.ch[j] = Object.assign({}, q.ch[j] || { flex: 0, latFlex: 0 }, { rot: r1(-turn / 2), flex: r1(((q.ch[j] && q.ch[j].flex) || 0) + 4 * f) });
  q.ch.spine_l5 = Object.assign({}, q.ch.spine_l5, { flex: r1((q.ch.spine_l5.flex || 0) + 6 * f) });
  return q;
}
// kick: from the drive the knee straightens and the foot swings low across the body (hip less flexed, more adducted)
function kick(f) {
  const q = drive(1 - 0.55 * f, 10 - 4 * f);
  q.ch.hip_r = { flex: r1(top.ch.hip_r.flex + KICK.flex * f + 92 * (1 - f)), abd: r1(-23 - (KICK.abd - 23) * f), rot: r1(-12 + 4 * f) };
  q.ch.knee_r = { flex: r1(top.ch.knee_r.flex + 104 * (1 - f) + KICK.knee * f) }; q.ch.ankle_r = { dorsi: r1(top.ch.ankle_r.dorsi - 25 + 10 * f) };
  return q;
}
const KICK = { flex: +(process.env.KF || 70), abd: +(process.env.KA || 20), knee: 6 };
poses.rel = free(top); poses.mid = drive(0.45, 4); poses.up = drive(1, 10); poses.kmid = kick(0.5); poses.kick = kick(1); poses.kickH = kick(1.03);
for (const n of ['rel', 'mid', 'up', 'kmid', 'kick', 'kickH']) poses[n + 'L'] = F.mirrorPose(poses[n]);
const ph = F.phaseT(meta), tt = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = F.seq([['top', 0], ['top', ph.set[1]], ['rel', ph.set[1] + 0.03], ['mid', tt('driveR', 0.45)], ['up', ph.driveR[1]], ['kmid', tt('kickR', 0.4)], ['kick', tt('kickR', 0.8)], ['kickH', ph.kickR[1]], ['mid', tt('backR', 0.6)], ['rel', ph.backR[1] - 0.03], ['top', ph.backR[1]],
  ['relL', ph.backR[1] + 0.03], ['midL', tt('driveL', 0.45)], ['upL', ph.driveL[1]], ['kmidL', tt('kickL', 0.4)], ['kickL', tt('kickL', 0.8)], ['kickHL', ph.kickL[1]], ['midL', tt('backL', 0.6)], ['relL', ph.backL[1] - 0.03], ['top', ph.backL[1]], ['top', ph.rest[1]]]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(WALL_X + 5), 0, 0], size: [10, 220, 140] }];
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
F.hipMeasure(ex, 5, 5);
const B16 = require('./families/b6-16');
const rep = C.scan(ex, { gap: (W) => B16.legGap(W), toe: (W) => Math.min(W.toe_r.p[1], W.toe_l.p[1]), wall: (W) => WALL_X - Math.max(...['knee_r', 'knee_l', 'toe_r', 'toe_l', 'nose'].map((j) => (W[j] ? W[j].p[0] : -1e9))) });
const Wt = L.fk(top, contacts), Wu = L.fk(poses.up, contacts), Wk = L.fk(poses.kickH, contacts), set = F.setKin(ex), d = F.deg;
set('Body line', `${d(leanOf(Wt))} from vertical (ankles to C7), heels down`, 'Held');
set('Knee drive', 'Feet together', `Hip ${d(poses.up.ch.hip_r.flex)}, adduction ${d(-poses.up.ch.hip_r.abd)}; knee ${Math.round(V.len(V.sub(Wu.knee_r.p, Wu.elbow_l.p)))} cm from the opposite elbow, ${Math.round(-Wu.knee_r.p[2])} cm across the midline`);
set('Kick', 'Knee bent in the drive', `Knee straight (${d(C.kneeOf(Wk, 'r'))}), foot ${Math.round(-Wk.ankle_r.p[2])} cm across the midline and ${Math.round(Wk.ankle_r.p[1])} cm up`);
set('Hands', `Wrists ${Math.round(HAND.r[1])} cm up, ${Math.round(2 * HAND.r[2])} cm apart; wall ${Math.round(WALL_X)} cm in front of the ankles`, 'Planted');
set('Tempo', 'Set 0.5 s', 'About 1.35 s per side (drive, kick, step back)');
F.finish('Cross Mountain Climber Kick against Wall', ex, rep, [rep.wall[0] < 1 && 'body into the wall', rep.gap[0] < -0.5 && `legs pass through each other ${rep.gap[0]}`]);
console.log('  kick ankle', Wk.ankle_r.p.map(r1));
if (process.env.DBG) for (const n in poses) console.log('  gap', n, B16.legGap(L.fk(poses[n], contacts)).toFixed(1));
