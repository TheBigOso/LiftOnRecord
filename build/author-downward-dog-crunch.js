// Downward Dog Crunch.
// Downward dog; lift the straight right leg up behind (three-legged dog); then shift the
// shoulders forward over the hands toward a plank, round the back and drive the right knee in toward the nose; push back
// to the three-legged dog and lower the foot. Authored with the right leg (the player mirrors). Hands planted throughout.
// Dog, three-legged dog, plank-to-dog roll (trunk re-solved for the arm bend and leg reach, FK standing leg with its toes
// on their floor spot) all from author-three-leg-dog-pose.js; the crunch keys add a rounded back and the tucked right leg.
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const meta = require('./meta/downward-dog-crunch.json');
const F = require('./families/b7-40');
const C = require('./families/core-a');
const H = require('./families/hips');

const r3 = (v) => Math.round(v * 1000) / 1000;
const lerp = (a, b, s) => a + (b - a) * s;
const smooth = (u) => u * u * (3 - 2 * u);
const HEEL = 15;     // dog: heels about 5 cm off the floor (foot pitched 15° heel-up); keeps dorsiflexion near the 30° research peak
const KNEE_DOG = 4;  // soft standing knee (research 2.5° ± 5.7°)
const ELBOW = 5;     // straight, not locked
const ARM_TRUNK = 8; // arms nearly in line with the trunk, head between the upper arms (shoulder flexion ≈ 172°)
const SHIFT = 0;     // hips stay put as the leg lifts (pelvis level and square); a forward shift changed the arm line too much
const LIFT_HIP = 0;  // lifted leg in line with the trunk line (pelvis -> C7), hips square

const footQ = (phi) => Q.axis([0, 0, 1], -phi); // foot pitched phi° heel-up (0 = flat), toes along +X
const footPitch = (q) => { const f = Q.rot(q, [1, 0, 0]); return -Math.atan2(f[1], f[0]) / R.DEG; };
const TOE_OFF = rig.byId.toe_r.offset;
const legLen = (kf) => { const a = V.len(rig.byId.knee_r.offset), b = V.len(rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
const ankleFromToe = (toe, phi) => V.sub(toe, Q.rot(footQ(phi), TOE_OFF));
// The rig foot is one rigid shape (no toe joint): as it rolls from tucked toes (plank) to heels-down (dog) it pivots about
// its lowest point, which stays on one floor spot F (the toe joint itself moves a little). F is set by the dog foot
// (heel pitch HEEL) under the plank toe position.
const FOOT_SHAPE = rig.shapes.find((x) => x.id === 'foot_r');
const lowRel = (phi) => { const g = R.shapeWorld({ ankle_r: { p: [0, 0, 0], q: footQ(phi) } }, FOOT_SHAPE), n = Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); return g.axes.reduce((c, a) => V.sub(c, V.scale(a, a[1] / n)), g.c); };
const floorSpot = (toe) => { const A = ankleFromToe(toe, HEEL), lo = lowRel(HEEL); return [A[0] + lo[0], 0, toe[2]]; };
const ankleFor = (toe, phi) => { const F = floorSpot(toe), lo = lowRel(phi); return [F[0] - lo[0], F[1] - lo[1], F[2]]; };
const footLow = (W, s) => { const g = R.shapeWorld(W, rig.shapes.find((x) => x.id === `foot_${s}`)), n = Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); return g.axes.reduce((c, a) => V.sub(c, V.scale(a, a[1] / n)), g.c); };

// ---- Start: high plank from the shared helper. Its hand contacts stay planted for the whole clip.
const { pose: plank0, contacts: handC } = L.POSES.plank();
const W0 = L.fk(plank0, handC);
const TOE = { r: W0.toe_r.p.slice(), l: W0.toe_l.p.slice() };
const PHI_PLANK = footPitch(W0.ankle_l.q);
const footRotDog = footQ(HEEL).map((v) => +v.toFixed(6));
const contacts = [...handC, Object.assign(L.legContact('r'), { handRot: footRotDog }), Object.assign(L.legContact('l'), { handRot: footRotDog })];
const ANK = { r: ankleFor(TOE.r, HEEL).map(r3), l: ankleFor(TOE.l, HEEL).map(r3) };
const WT = { r: plank0.ik.arm_r.target, l: plank0.ik.arm_l.target };
plank0.ik.leg_r = { target: ANK.r, weight: 0 };
plank0.ik.leg_l = { target: ANK.l, weight: 0 };

// FK leg: hip flex and ankle dorsi (knee bend prescribed) so the ankle sits at `ank` with the foot pitched `phi`
// (the toe then lands on TOE). The trunk solve already set the hip-to-ankle distance for this knee bend.
function solveLeg(pose, side, ank, phi, kneeF) {
  const set = (x) => { const q = clone(pose); q.ch[`hip_${side}`] = { flex: x[0], abd: 0, rot: 0 }; q.ch[`knee_${side}`] = { flex: r3(kneeF) }; q.ch[`ankle_${side}`] = { dorsi: x[1] }; return q; };
  const res = (x) => { const W = L.fk(set(x)); return [...V.sub(W[`ankle_${side}`].p, ank).map((v) => v * 4), (footPitch(W[`ankle_${side}`].q) - phi) * 0.5]; };
  const c = pose.ch;
  const sol = R.solveLM([c[`hip_${side}`]?.flex ?? 0, c[`ankle_${side}`]?.dorsi ?? 10], res, { iters: 400 });
  return set(sol.x.map(r3));
}
// Trunk: root x/y (and optionally pitch) so the elbows keep a 5° bend and the hip-to-ankle distance matches the knee bend.
function solveTrunk(pose, ank, kneeF, opt = {}) {
  const paths = opt.pitch ? ['root.pos.0', 'root.pos.1', 'root.rot.pitch'] : ['root.pos.0', 'root.pos.1'];
  if (opt.fixX) paths.shift();
  const set = (x) => { const q = clone(pose); paths.forEach((p, i) => L.setPathV(q, p, x[i])); return q; };
  const res = (x) => {
    const W = L.fk(set(x));
    const r = [(V.len(V.sub(W.hip_l.p, ank.l)) - legLen(kneeF)) * 3, (V.len(V.sub(W.shoulder_l.p, WT.l)) - L.reach(ELBOW)) * 3];
    if (opt.pitch) r.push((V.angle(V.sub(WT.l, W.shoulder_l.p), V.sub(W.neck_c7.p, W.pelvis.p)) - ARM_TRUNK) * 0.3);
    return r;
  };
  const sol = R.solveLM(paths.map((p) => L.getPath(pose, p)), res, { iters: 400 });
  return set(sol.x.map(r3));
}
const withLegs = (pose, phi, kneeF) => {
  let p = pose;
  for (const s of ['r', 'l']) p = solveLeg(p, s, ankleFor(TOE[s], phi), phi, kneeF);
  return p;
};
const setIK = (p, wR, wL) => { p.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 }, leg_r: { target: ANK.r, weight: wR }, leg_l: { target: ANK.l, weight: wL } }; return p; };

// ---- Plank (s = 0) and down dog (s = 1).
const TRUNK = {
  plank: { pitch: plank0.root.rot.pitch, sc: [6, 0], neck: 0, sh: { plane: 90, elev: 72, axial: 0 } },
  dog: { sc: [9, 14], neck: 4, sh: { plane: 90, elev: 165, axial: 0 } },
};
const base = clone(plank0);
['hip_r', 'hip_l'].forEach((j) => { base.ch[j] = { flex: 0, abd: 0, rot: 0 }; });
const ankAt = (phi) => ({ r: ankleFor(TOE.r, phi), l: ankleFor(TOE.l, phi) });
function trunkPose(s, pitch) {
  const p = clone(base);
  p.root.rot.pitch = pitch;
  p.ch.sc_r = { protract: r3(lerp(TRUNK.plank.sc[0], TRUNK.dog.sc[0], s)), elevate: r3(lerp(TRUNK.plank.sc[1], TRUNK.dog.sc[1], s)) };
  p.ch.sc_l = clone(p.ch.sc_r);
  const nf = r3(lerp(TRUNK.plank.neck, TRUNK.dog.neck, s));
  p.ch.neck_c7 = { rot: 0, flex: r3(nf * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r3(nf * 0.6) };
  const sh = { plane: 90, elev: r3(lerp(TRUNK.plank.sh.elev, TRUNK.dog.sh.elev, s)), axial: 0 };
  p.ch.shoulder_r = clone(sh); p.ch.shoulder_l = clone(sh);
  return p;
}
// Dog: solve pitch too (arms nearly in line with the trunk).
let dog = solveTrunk(Object.assign(trunkPose(1, -125), { root: { pos: [-32, 68, 0], rot: { pitch: -125 } } }), ankAt(HEEL), KNEE_DOG, { pitch: true });
dog = withLegs(dog, HEEL, KNEE_DOG);
TRUNK.dog.pitch = dog.root.rot.pitch;
let plank = withLegs(solveTrunk(trunkPose(0, TRUNK.plank.pitch), ankAt(PHI_PLANK), 0), PHI_PLANK, 0);

// ---- Roll between plank and dog: eased keys; at each key the trunk is re-solved (arms 5°, legs reach) and
// the FK legs put the toes back on their spot with the foot pitch blended from tucked toes to heels-down.
const ROLL_N = 16;
function rollPose(s) {
  if (s <= 0) return plank; if (s >= 1) return dog;
  const phi = lerp(PHI_PLANK, HEEL, s), kf = lerp(0, KNEE_DOG, s);
  let p = trunkPose(s, r3(lerp(TRUNK.plank.pitch, TRUNK.dog.pitch, s)));
  p.root.pos = [lerp(plank.root.pos[0], dog.root.pos[0], s), lerp(plank.root.pos[1], dog.root.pos[1], s), 0];
  p = solveTrunk(p, ankAt(phi), kf);
  return withLegs(p, phi, kf);
}

// ---- Three-legged dog: hips drift forward a little, pelvis stays square, right leg in line with the trunk.
function liftPose(extraHip) {
  let p = clone(dog);
  p.root.pos[0] = r3(p.root.pos[0] + SHIFT);
  p = solveTrunk(p, ankAt(HEEL), KNEE_DOG, { pitch: false, fixX: true });
  // re-solve pitch with x fixed so the elbows keep their bend: use pitch + y
  const set = (x) => { const q = clone(p); q.root.pos[1] = x[0]; q.root.rot.pitch = x[1]; return q; };
  const res = (x) => { const W = L.fk(set(x)); return [(V.len(V.sub(W.hip_l.p, ANK.l)) - legLen(KNEE_DOG)) * 3, (V.len(V.sub(W.shoulder_l.p, WT.l)) - L.reach(ELBOW)) * 3]; };
  p = set(R.solveLM([p.root.pos[1], p.root.rot.pitch], res, { iters: 300 }).x.map(r3));
  p = solveLeg(p, 'l', ANK.l, HEEL, KNEE_DOG);
  // Right leg: thigh along the trunk line (pelvis -> C7 reversed) plus extraHip° of extension, knee straight,
  // ankle flexed (heel reaching back, toes toward the floor), a little internal rotation so the toes point down, not out.
  const set2 = (x) => { const q = clone(p); q.ch.hip_r = { flex: x[0], abd: 0, rot: 4 }; q.ch.knee_r = { flex: 1 }; q.ch.ankle_r = { dorsi: 6 }; return q; };
  const res2 = (x) => { const W = L.fk(set2(x)); const tr = V.sub(W.pelvis.p, W.neck_c7.p), th = V.sub(W.knee_r.p, W.hip_r.p); const a = Math.atan2(th[1], -th[0]) - Math.atan2(tr[1], -tr[0]); return [(a / R.DEG - extraHip) * 1]; };
  return set2(R.solveLM([LIFT_HIP], res2, { iters: 200 }).x.map(r3));
}
const lift = liftPose(LIFT_HIP), liftBreath = liftPose(LIFT_HIP + 3);
// Lift-off / landing keys: eased blend of every channel between dog and lift, standing leg re-solved.
function blendPose(a, b, s) {
  const fa = {}, fb = {};
  const flat = (o, out, pre) => { for (const k in o) { const v = o[k], p = pre ? `${pre}.${k}` : k; if (typeof v === 'number') out[p] = v; else if (Array.isArray(v)) v.forEach((x, i) => { out[`${p}.${i}`] = x; }); else if (v && typeof v === 'object') flat(v, out, p); } return out; };
  flat(a, fa, ''); flat(b, fb, '');
  const p = clone(a);
  for (const k in fa) if (k in fb && !k.startsWith('ik.')) L.setPathV(p, k, r3(lerp(fa[k], fb[k], s)));
  return solveLeg(p, 'l', ANK.l, HEEL, KNEE_DOG);
}
const U_OFF = 0.6 / 1.8; // lift-off key 0.6 s into the 1.8 s lift
const liftOff = blendPose(dog, lift, smooth(U_OFF));
const landing = blendPose(dog, lift, smooth(0.6 / 1.6)); // 0.6 s before dog over the 1.6 s lower (mirrors liftOff)

// ---- Crunch: near-plank body (roll s), back rounded, right knee driven toward the nose; left leg FK on its toe spot
function crunchPose(s, u) {
  const phi = lerp(PHI_PLANK, HEEL, s), kf = lerp(0, KNEE_DOG, s);
  let p = trunkPose(s, r3(lerp(TRUNK.plank.pitch, TRUNK.dog.pitch, s)));
  p.root.pos = [lerp(plank.root.pos[0], dog.root.pos[0], s), lerp(plank.root.pos[1], dog.root.pos[1], s), 0];
  for (const [j, f] of [['spine_l5', 5], ['spine_t12', 8], ['spine_t6', 6]]) p.ch[j] = { rot: 0, latFlex: 0, flex: r3(f * u) };
  p.ch.neck_c7 = { rot: 0, flex: r3(p.ch.neck_c7.flex + 8 * u) }; p.ch.head_c1 = { rot: 0, flex: r3(p.ch.head_c1.flex + 10 * u) };
  p = solveTrunk(p, ankAt(phi), kf, { pitch: false });
  p = solveLeg(p, 'l', ankleFor(TOE.l, phi), phi, kf);
  p.ch.hip_r = { flex: r3(KH * u + 20 * (1 - u)), abd: 0, rot: 0 }; p.ch.knee_r = { flex: r3(KK * Math.min(1, u * 1.3) + 60 * (1 - Math.min(1, u * 1.3))) }; p.ch.ankle_r = { dorsi: r3(-10) };
  return p;
}
const KH = +(process.env.KH || 135), KK = +(process.env.KK || 135), SC = +(process.env.SC || 0.12);
const crunch = crunchPose(SC, 1), crunchH = crunchPose(SC, 1.04);
// path from the three-legged dog (v = 0) to the crunch (v = 1): body rolls forward (roll s from the dog to SC), back
// rounds, right thigh swings forward while the knee folds first (the foot stays high)
const ease = smooth;
function pathPose(v) {
  const q = crunchPose(lerp(1, SC, ease(v)), v);
  q.ch.hip_r = { flex: r3(lerp(lift.ch.hip_r.flex, KH, ease(v))), abd: 0, rot: r3(4 * (1 - v)) };
  q.ch.knee_r = { flex: r3(v < 0.45 ? lerp(1, 115, v / 0.45) : lerp(115, KK, (v - 0.45) / 0.55)) };
  q.ch.ankle_r = { dorsi: r3(lerp(6, -10, v)) };
  return q;
}
const VS = [0.15, 0.3, 0.45, 0.6, 0.75, 0.88];
const poses = { dog: setIK(clone(dog), 1, 1), liftOff: setIK(liftOff, 0, 1), lift: setIK(lift, 0, 1), landing: setIK(landing, 0, 1), crunch: setIK(crunch, 0, 0), crunchH: setIK(crunchH, 0, 0), lift0: setIK(clone(lift), 0, 0) };
VS.forEach((v, i) => { poses[`p${i + 1}`] = setIK(pathPose(v), 0, 0); });
const ph = F.phaseT(meta), at = (id, x) => ph[id][0] + (ph[id][1] - ph[id][0]) * x;
const kf = [['dog', 0], ['dog', ph.dog[1]], ['liftOff', at('lift', 0.35)], ['lift', ph.lift[1]], ['lift0', at('crunch', 0.06)]];
VS.forEach((v, i) => kf.push([`p${i + 1}`, at('crunch', 0.06 + 0.94 * v)]));
kf.push(['crunch', ph.crunch[1]], ['crunchH', ph.hold[1]]);
[...VS].reverse().forEach((v, i) => kf.push([`p${VS.length - i}`, at('back', 0.94 * (1 - v))]));
kf.push(['lift0', at('back', 0.94)], ['lift', ph.back[1]], ['landing', at('lower', 0.5)], ['dog', ph.lower[1]]);
const keyframes = F.seq(kf);
const ex = H.module_(meta, contacts, poses, keyframes);
F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex);
const tl = R.buildTimeline(ex);
let toeL = 0, wr = 0, footR = 1e9;
for (let i = 0; i <= 800; i++) { const t = (i / 800) * tl.duration, pz = tl.pose(t), W = R.evalPose(rig, pz, contacts); const FL = floorSpot(TOE.l); toeL = Math.max(toeL, Math.hypot(footLow(W, 'l')[0] - FL[0], footLow(W, 'l')[1] - FL[1])); wr = Math.max(wr, V.len(V.sub(W.wrist_r.p, WT.r)), V.len(V.sub(W.wrist_l.p, WT.l))); if (t > ph.dog[1] + 0.3 && t < ph.back[1]) footR = Math.min(footR, C.minOf(W, ['foot_r', 'shank_r', 'calf_r'])); }
const Wc = L.fk(crunch, contacts), Wd = L.fk(dog, contacts);
const kneeNose = V.len(V.sub(Wc.knee_r.p, Wc.nose ? Wc.nose.p : Wc.head_c1.p));
const set = F.setKin(ex), dd = F.deg;
set('Hip flexion', `${dd(dog.ch.hip_l.flex)} in the dog`, `${dd(crunch.ch.hip_r.flex)} right hip at the knee drive (knee ${Math.round(kneeNose)} cm from the head)`);
set('Shoulder position', `Shoulders behind the hands (dog)`, `Shoulders ${Math.round(Wc.shoulder_r.p[0] - WT.r[0])} cm from over the wrists in the crunch`);
set('Lifted leg', 'On the floor', `Straight up behind in line with the trunk (hip ${dd(lift.ch.hip_r.flex)})`);
set('Tempo', 'Dog 0.8 s', '0.9 s lift, 1.1 s crunch, 0.3 s squeeze, 1 s back, 0.5 s lower');
F.finish('Downward Dog Crunch', ex, rep, [toeL > 1.5 && `standing foot drifts ${toeL.toFixed(2)}`, wr > 0.3 && `hands slide ${wr.toFixed(2)}`, footR < 0.5 && `right leg touches the floor (${footR.toFixed(1)})`]);
console.log('  toeL', toeL.toFixed(2), 'wrists', wr.toFixed(3), 'footR', footR.toFixed(1), 'kneeNose', kneeNose.toFixed(1));
if (process.env.DBG) for (const n in poses) { const W = L.fk(poses[n], contacts); console.log(n, 'wr', Math.max(V.len(V.sub(W.wrist_r.p, WT.r)), V.len(V.sub(W.wrist_l.p, WT.l))).toFixed(3), 'shToWr', V.len(V.sub(W.shoulder_l.p, WT.l)).toFixed(1), 'reach', L.reach(0).toFixed(1), 'kneeHead', V.len(V.sub(W.knee_r.p, W.head_c1.p)).toFixed(1)); }
if (process.env.DBG2) { let best = [0, 0]; for (let i = 0; i <= 2000; i++) { const t = (i / 2000) * tl.duration, W = R.evalPose(rig, tl.pose(t), contacts); const e = Math.max(V.len(V.sub(W.wrist_r.p, WT.r)), V.len(V.sub(W.wrist_l.p, WT.l))); if (e > best[0]) best = [e, t]; } console.log('worst', best, JSON.stringify(keyframes.map((k) => [k.t, k.pose]))); }
