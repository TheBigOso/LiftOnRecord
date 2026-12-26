// Dynamic Bird Dog.
// All fours; reach the right arm forward and the left leg
// back to level, hold, then round the back and draw the right elbow and left knee together under the body, reach long
// again and return. Authored with the right arm and left leg (the player mirrors). Pelvis fixed; the support hand and knee
// stay planted. All-fours base, reach poses and leg level from author-bird-dog.js; the crunch places the elbow and knee at
// a meeting point under the trunk (solved arm and leg channels) with a little upper-back rounding.
const L = require('./lib');
const { R, V, clone } = L;
const P = require('./families/prone');
const meta = require('./meta/dynamic-bird-dog.json');
const F = require('./families/b7-40');
const C = require('./families/core-a');

const r3 = (v) => Math.round(v * 1000) / 1000;
const HAND_BACK = 0;   // hands under the shoulders (rig and body now match: no offsets for the mesh)

/* ---------- All fours (prone family: shins flat and insteps on the mat, hands under the shoulders) ---------- */
const { fours, contacts, HT, AT, Wf, pitchFit } = P.allFours({ HAND_BACK });

/* ---------- Reaching limbs (FK, contact weight 0) ---------- */
// Arm forward: in line with the trunk, thumb up (hand vertical); f = 0..1 of the reach, `peel` lifts the hand off first.
function armOut(p, s, f) {
  const q = clone(p);
  const tdir = V.norm(V.sub(Wf.neck_c7.p, Wf.pelvis.p));
  const S = L.fk(q).shoulder_r.p;
  // target direction: from straight down (planted) to along the trunk, slightly outward
  const down = V.norm(V.sub(HT.r, S)), fwd = V.norm([1, 0.03, 0.06]);   // reach level with the mat (not up along the inclined trunk)
  const g = Math.min(1, f);
  const dir = V.norm(V.add(V.scale(down, Math.cos(g * Math.PI / 2)), V.scale(fwd, Math.sin(g * Math.PI / 2))));
  const d0 = V.len(V.sub(HT.r, S)), len = d0 + (L.reach(6) - d0) * Math.min(1, g / 0.6);
  const lift = 5 * Math.min(1, g / 0.12) * (1 - g);   // the hand peels straight up first
  const tgt = V.add(V.add(S, V.scale(dir, len)), [0, lift, 0]);
  const w0 = fours.ch.wrist_r, h = Math.min(1, g / 0.5);   // wrist eases from the planted (extended) hand to thumb-up
  const wrist = { pron: r3(w0.pron + (90 - w0.pron) * h), flex: r3(w0.flex * (1 - h)), dev: r3(w0.dev * (1 - h)) };
  const r = L.armToTarget(q, tgt, { wrist, axial: 0, guess: [90, 30 + 150 * g, 0] });
  if (s === 'l') { ['shoulder', 'elbow', 'wrist'].forEach((j) => { q.ch[`${j}_l`] = clone(r.ch[`${j}_r`]); }); q.ik.arm_l.weight = 0; return q; }
  ['shoulder', 'elbow', 'wrist'].forEach((j) => { q.ch[`${j}_r`] = clone(r.ch[`${j}_r`]); }); q.ik.arm_r.weight = 0; return q;
}
// Leg back: hip extends to the trunk line, knee straightens, ankle relaxes; f = 0..1.
function legOut(p, s, f) {
  const q = clone(p), h0 = fours.ch[`hip_${s}`].flex, k0 = fours.ch[`knee_${s}`].flex;
  const kf = f < 0.35 ? k0 + (100 - k0) * (f / 0.35) * 0.3 : k0 + (4 - k0) * ((f - 0.35) / 0.65);    // knee lifts first, then extends
  q.ch[`hip_${s}`] = { flex: r3(h0 + (LEG_HIP - h0) * f), abd: 0, rot: 0 };
  q.ch[`knee_${s}`] = { flex: r3(Math.max(4, kf)) };
  q.ch[`ankle_${s}`] = { dorsi: r3(fours.ch[`ankle_${s}`].dorsi + (-25 - fours.ch[`ankle_${s}`].dorsi) * f) };
  q.ik[`leg_${s}`].weight = 0;
  return q;
}
// Hip angle that puts the straight leg level (horizontal, at hip height).
const LEG_HIP = (() => {
  const q = clone(fours); q.ch.knee_l = { flex: 4 }; q.ik.leg_l.weight = 0;
  const tdir = V.norm(V.sub(Wf.neck_c7.p, Wf.pelvis.p));
  return L.solvePose(q, ['ch.hip_l.flex'], [(W) => V.sub(V.norm(V.sub(W.ankle_l.p, W.hip_l.p)), [-1, 0, 0]).map((v) => v * 10)]).pose.ch.hip_l.flex;
})();

const A = (p, f, g, arm, leg) => legOut(armOut(p, arm, f), leg, g);
// crunch: elbow and knee meet under the trunk, a little thoracic rounding
const Wf0 = L.fk(fours, contacts);
const MF = +(process.env.MF || 0.55);
const meet = V.add(V.add(V.scale(Wf0.shoulder_r.p, 1 - MF), V.scale(Wf0.hip_l.p, MF)), [0, +(process.env.MY || -6), -3]);
function crunch(u) {
  const out = A(fours, 1, 1, 'r', 'l');
  let q = clone(out);
  for (const [j, f] of [['spine_t12', 6], ['spine_t6', 6], ['spine_l5', 2]]) q.ch[j] = Object.assign({ rot: 0, latFlex: 0, flex: 0 }, q.ch[j], { flex: r3(((fours.ch[j] && fours.ch[j].flex) || 0) + f * u) });
  q.ch.neck_c7 = Object.assign({}, q.ch.neck_c7, { flex: r3((fours.ch.neck_c7.flex || 0) + 10 * u) });
  const Wq = L.fk(q, contacts), m = V.add(meet, [0, 0, 0]);
  const KA = +(process.env.KA || 58) * Math.PI / 180, KM = V.add(Wf0.hip_l.p, [38 * Math.sin(KA), -38 * Math.cos(KA), 6]), EM = V.add(KM, [6, 5, 3]);
  const Wo = L.fk(out, contacts), elbowT = V.add(V.scale(EM, u), V.scale(Wo.elbow_r.p, 1 - u)), kneeT = V.add(V.scale(KM, u), V.scale(Wo.knee_l.p, 1 - u));
  const ap = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex'];
  q.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
  if (u >= 0.5) { q.ch.shoulder_r = clone(fours.ch.shoulder_r); q.ch.elbow_r = { flex: 60 }; q.ch.hip_l = clone(fours.ch.hip_l); q.ch.knee_l = clone(fours.ch.knee_l); }
  // forearm hangs forward and down under the chest (QA: it used to point up through the trunk)
  const wristT = V.add(elbowT, [18 * u, -6 * u, -4 * u]);
  q = L.solvePose(q, ap, [L.obj.at('elbow_r', elbowT, 3), L.obj.at('wrist_r', wristT, 1.5 * u), L.obj.reg('ch.elbow_r.flex', 10 + 80 * u, 0.02), L.obj.reg('ch.shoulder_r.axial', 0, 0.005), C.limitPen(ap, 10)], { iters: 400 }).pose;
  const lp = ['ch.hip_l.flex', 'ch.hip_l.abd', 'ch.knee_l.flex'];
  q = L.solvePose(q, lp, [L.obj.at('knee_l', kneeT, 3), L.obj.reg('ch.knee_l.flex', 4 + 136 * u, 0.08), L.obj.reg('ch.hip_l.abd', 0, 0.3), C.limitPen(lp, 10)], { iters: 300 }).pose;
  q.ch.ankle_l = { dorsi: r3(-25 + 10 * u) };
  return q;
}
const poses = { fours, aPeel: A(fours, 0.12, 0.12, 'r', 'l'), aMid: A(fours, 0.55, 0.55, 'r', 'l'), aOut: A(fours, 1, 1, 'r', 'l'), aReach: A(fours, 1.03, 1.02, 'r', 'l'), cIn: crunch(1) };
// mid: knee folds first (foot stays high), thigh half way, arm half way between reach and tuck
poses.cMid = (() => { const a = poses.aOut, b = poses.cIn, q = clone(b); const mix = (x, y, f) => r3(x + (y - x) * f);
  for (const c of ['plane', 'elev', 'axial']) q.ch.shoulder_r[c] = mix(a.ch.shoulder_r[c], b.ch.shoulder_r[c], 0.5); q.ch.elbow_r = { flex: mix(a.ch.elbow_r.flex, b.ch.elbow_r.flex, 0.6) };
  q.ch.hip_l = { flex: mix(a.ch.hip_l.flex, b.ch.hip_l.flex, 0.35), abd: mix(a.ch.hip_l.abd || 0, b.ch.hip_l.abd, 0.5), rot: 0 }; q.ch.knee_l = { flex: r3(Math.max(b.ch.knee_l.flex - 5, 120)) };
  for (const j of ['spine_t12', 'spine_t6', 'spine_l5', 'neck_c7']) q.ch[j] = Object.assign({}, b.ch[j], { flex: mix(a.ch[j].flex || 0, b.ch[j].flex || 0, 0.5) }); return q; })();
const ph = F.phaseT(meta), at = (id, x) => ph[id][0] + (ph[id][1] - ph[id][0]) * x;
const keyframes = F.seq([['fours', 0], ['fours', ph.set[1]], ['aPeel', at('reach', 0.2)], ['aMid', at('reach', 0.55)], ['aOut', ph.reach[1]], ['aReach', ph.hold[1]], ['cMid', at('crunch', 0.5)], ['cIn', ph.crunch[1]],
  ['cMid', at('reach2', 0.45)], ['aOut', ph.reach2[1]], ['aMid', at('down', 0.4)], ['aPeel', at('down', 0.8)], ['fours', ph.down[1]]]);
const H = require('./families/hips');
const ex = H.module_(meta, contacts, poses, keyframes);
F.hipMeasure(ex, 4, 4);
const Wc = L.fk(poses.cIn, contacts), Wo = L.fk(poses.aOut, contacts);
const ek = V.len(V.sub(Wc.elbow_r.p, Wc.knee_l.p));
const kneeFixed = ['r', 'l'].map((s) => ({ joint: `knee_${s}`, p: Wf[`knee_${s}`].p, when: (pz) => pz.ik[`leg_${s}`].weight >= 0.999 }));
const sw = P.sweep(ex, kneeFixed);
const B16 = require('./families/b6-16');
const rep = C.scan(ex);
let limbMin = 1e9; { const tl = L.R.buildTimeline(ex); for (let t = 0; t <= tl.duration; t += 0.01) { const pz = tl.pose(t); if (pz.ik.arm_r.weight > 0.001) continue; const W = L.R.evalPose(L.rig, pz, contacts); limbMin = Math.min(limbMin, P.bottomOf(W, 'hand_r'), P.bottomOf(W, 'foot_l'), P.bottomOf(W, 'shank_l')); } }
const set = F.setKin(ex), d = F.deg;
set('Arm', 'Hand under the shoulder', `Level forward at the reach; elbow ${Math.round(ek)} cm from the knee in the crunch`);
set('Leg', 'Knee under the hip', `Level back (hip ${d(poses.aOut.ch.hip_l.flex)}); hip ${d(poses.cIn.ch.hip_l.flex)}, knee ${d(poses.cIn.ch.knee_l.flex)} in the crunch`);
set('Trunk', 'Flat back', 'Upper back rounds about 14° in the crunch');
set('Tempo', '0.6 s on all fours', '1 s reach, 0.3 s hold, 1 s crunch, 1 s reach, 0.8 s down');
F.finish('Dynamic Bird Dog', ex, rep, [sw.slide > 0.05 && 'planted hand or knee slides', ek > 12 && `elbow ${ek.toFixed(1)} cm from the knee`, limbMin < 0.05 && `moving limb touches the mat (${limbMin.toFixed(1)})`]);
console.log('  ek', ek.toFixed(1), 'sweep', JSON.stringify(sw));
if (process.env.DBG) for (const n of ['cMid', 'cIn']) { const W = L.fk(poses[n], contacts); console.log(n, JSON.stringify(poses[n].ch.hip_l), JSON.stringify(poses[n].ch.knee_l), 'knee', W.knee_l.p.map(L.r1), 'ankle', W.ankle_l.p.map(L.r1), 'foot', P.bottomOf(W, 'foot_l').toFixed(1), 'elbow', W.elbow_r.p.map(L.r1), 'hip', W.hip_l.p.map(L.r1)); }
