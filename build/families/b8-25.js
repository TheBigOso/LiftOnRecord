// Batch 8 package b8-25 helpers: a compact meta builder (g3-meta.js via the b7-25 spec shape, with GIF links handled)
// and the shared builders for the package's authors (standing calf raises with turned feet, etc.).
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./hips');
const GM = require('./g3-meta');

/* ---------------- meta ---------------- */
// spec(o): o as in b7-25 spec (ref filled from the url; videos and animated GIFs both handled), written to build/meta.
function spec(o) {
  const url = o.url, num = (url.match(/(?:videos|animated-gifs)\/(\d+)-/) || [])[1], gif = /animated-gifs/.test(url);
  const s = Object.assign({
    ref: [num, url, o.name, false], bodyPart: 'Chest', equipment: ['Body weight'], difficulty: 'Beginner', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
    camera: 'threeQuarter', planted: [], still: [], measure: 'rootTravel', sources: [],
  }, o);
  s.safety = Object.assign({ cautions: ['Stop if sharp pain, numbness or tingling occurs.'], modify: [], regressions: [], progressions: [] }, s.safety || {});
  const m = GM.build(s);

  if (o.props) m.props = o.props;
  fs.writeFileSync(path.join(__dirname, '../meta', `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

/* ---------------- standing calf raise with turned feet ---------------- */
// As author-bodyweight-explosive-calf-raise.js (b7-25), at a normal tempo: each foot pivots about a fixed point under the
// ball of the foot. toe > 0 turns the toes out, toe < 0 turns them in. Hands on the hips. One rep per loop:
// T = { set, up, hold, down, rest } seconds.
function calfRaise(meta, { toe = 0, half = 9.5, pitchTop = 32, T = { set: 0.6, up: 1.0, hold: 0.8, down: 1.8, rest: 0.4 } } = {}) {
  const id = meta.exercise.id;
  const st = L.POSES.standing({ stance: half, toeOut: toe }).pose;
  const yawOf = (s) => (s === 'r' ? -toe : toe);
  const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yawOf(s)) }));
  const legOnly = contacts.slice(0, 2);
  const footShape = rig.shapes.find((x) => x.id === 'foot_r');
  const BALL_LX = 14, solY = (lx) => footShape.c[1] - footShape.r[1] * Math.sqrt(1 - ((lx - footShape.c[0]) / footShape.r[0]) ** 2);
  const B_LOCAL = [BALL_LX, solY(BALL_LX), 0];
  const ANK = { r: [0, L.ANKLE_H, half], l: [0, L.ANKLE_H, -half] };
  const B = {}; for (const s of ['r', 'l']) B[s] = V.add(ANK[s], Q.rot(H.footQ(0, yawOf(s)), B_LOCAL));
  const ankleFor = (s, pitch) => V.sub(B[s], Q.rot(H.footQ(pitch, yawOf(s)), B_LOCAL)).map((v) => +v.toFixed(3));
  function poseAt(pitch) {
    const p = clone(st), f = pitch / pitchTop;
    p.ik = {};
    for (const s of ['r', 'l']) p.ik[`leg_${s}`] = { target: ankleFor(s, pitch), weight: 1, handRot: H.qArr(H.footQ(pitch, yawOf(s))) };
    const dx = (p.ik.leg_r.target[0] + p.ik.leg_l.target[0]) / 2 + 2.5 * f;
    p.root.pos = [r1(dx * 10) / 10, 90, 0]; p.root.rot = { pitch: r1(-1.5 * f), yaw: 0, roll: 0 };
    p.ch.neck_c7 = { rot: 0, flex: r1(0.6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(0.7 * f) };
    let a = 70, b = 110;
    for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, legOnly), 'r') > 4) a = y; else b = y; }
    p.root.pos[1] = +((a + b) / 2).toFixed(2);
    let q = p;
    for (const s of ['r', 'l']) q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target, { handRot: p.ik[`leg_${s}`].handRot, rot: -toe });
    q.ch.sc_r = { protract: 5, elevate: 0 }; q.ch.sc_l = { protract: 5, elevate: 0 };
    return H.handsOnHips(q);
  }
  const N = 10, poses = {};
  for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(pitchTop * i / N));
  poses.top2 = poseAt(pitchTop + 0.6);
  const easeIO = (f) => f * f * (3 - 2 * f);
  const inv = (y) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (easeIO(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const t0 = T.set, t1 = t0 + T.up, t2 = t1 + T.hold, t3 = t2 + T.down, D = t3 + T.rest;
  const keyframes = [{ t: 0, pose: 'p0' }, { t: t0, pose: 'p0' }];
  for (let i = 1; i <= N; i++) keyframes.push({ t: +(t0 + T.up * inv(i / N)).toFixed(3), pose: `p${i}` });
  keyframes.push({ t: +((t1 + t2) / 2).toFixed(3), pose: 'top2' }, { t: +t2.toFixed(3), pose: `p${N}` });
  for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(t2 + T.down * inv(1 - i / N)).toFixed(3), pose: `p${i}` });
  keyframes.push({ t: +D.toFixed(3), pose: 'p0' });
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = clone(meta.props || []);
  let ballDrift = 0, heelMax = 0;
  const heelY = (W, s) => { const g = R.shapeWorld(W, rig.shapes.find((x) => x.id === `foot_${s}`)); return V.add(g.c, V.scale(g.axes[0], -1))[1]; };
  const heel0 = heelY(L.fk(poses.p0, contacts), 'r');
  const rep = H.loopReport(ex, { planted: [], probe: (W) => { for (const s of ['r', 'l']) { const bp = V.add(W[`ankle_${s}`].p, Q.rot(W[`ankle_${s}`].q, B_LOCAL)); ballDrift = Math.max(ballDrift, V.len(V.sub(bp, B[s]))); } heelMax = Math.max(heelMax, heelY(W, 'r') - heel0); } });
  const W0 = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts);
  const set = H.setKin(ex);
  set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (foot flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (foot ${pitchTop}° heel-up)`);
  set('Heel height', 'setup', '0 cm (heels down)'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
  set('Foot angle', 'setup', `Toes ${toe >= 0 ? 'out' : 'in'} ≈${Math.abs(toe)}° each`); set('Foot angle', 'peak', 'Unchanged (balls of the feet planted)');
  set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
  set('Tempo', 'setup', `Stand ${T.set} s`); set('Tempo', 'peak', `${T.up} s up, ${T.hold} s hold, ${T.down} s down`);
  const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
  ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ballDrift ${ballDrift.toFixed(3)} heelRise ${r1(heelMax)} travel ${r1(travel)}`);
  require('./b6-14').finishChecks(ex, id, rep);
  if (ballDrift > 0.05) { console.error(`FAIL ${id}: ball of the foot slides`); process.exitCode = 1; }
  if (heelMax < 5) { console.error(`FAIL ${id}: heels do not leave the floor`); process.exitCode = 1; }
  return ex;
}

module.exports = { spec, calfRaise };

/* ---------------- low-bar chin-ups (feet on the floor) ---------------- */
// Hands fixed on a low bar with an underhand grip (as author-chin-up.js: world-locked hand frames, arm contacts weight 1),
// feet planted on the floor (leg contacts with fixed ankle targets and foot frames). Each key gives the root x, pitch
// (+ = top back, away from the bar), spine, shoulder blades and the elbow angle; the root height is the one that puts the
// shoulder reach(flex) from the wrist, then the legs are fitted to the ankle targets and the arms to the wrists.
// opt: { barH, barX, gz, tilt, feet: { half, x, y, pitch, yaw }, keys: { name: { x, pitch, flex, spine:[3], neck:[2], sc, hip: guess } },
//   frames: [[name, t]], width }
const EQ = require('./equip');
function lowBarPull(meta, opt) {
  const id = meta.exercise.id, D2R = Math.PI / 180, barH = opt.barH, gz = opt.gz, tilt = opt.tilt ?? 2;
  const PB = EQ.pullupBar({ x: opt.barX ?? 0, height: barH, width: opt.width ?? 120 }), bar = PB.bar;
  const fl = [0, Math.cos(tilt * D2R), -Math.sin(tilt * D2R)], XL = [-1, 0, 0], YL = V.scale(fl, -1), ZL = V.cross(XL, YL);
  const rotL = Q.fromBasis(XL, YL, ZL), rotR = Q.mirrorZ(rotL), qa = (q) => q.map((v) => +v.toFixed(6));
  const POLE = opt.pole || [1, -0.3, 0.45];
  const ft = opt.feet, fq = (s) => H.footQ(ft.pitch ?? 0, s === 'r' ? -(ft.yaw ?? 0) : (ft.yaw ?? 0));
  const contacts = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [POLE[0], POLE[1], s === 'r' ? POLE[2] : -POLE[2]], handRot: qa(s === 'r' ? rotR : rotL) }))
    .concat(['r', 'l'].map((s) => H.legC(s, { rot: fq(s) })));
  const grip = { r: [bar.c[0], barH, gz], l: [bar.c[0], barH, -gz] };
  const WT = {}; for (const s of ['r', 'l']) WT[s] = V.sub(grip[s], Q.rot(s === 'r' ? rotR : rotL, [2.2, -7.2, 0])).map((v) => +v.toFixed(2));
  const AT = { r: [ft.x, ft.y ?? L.ANKLE_H, ft.half], l: [ft.x, ft.y ?? L.ANKLE_H, -ft.half] };
  const st = L.POSES.standing().pose; delete st.ik;
  function bodyPose(k, y) {
    const p = clone(st);
    p.root.pos = [k.x, y, 0]; p.root.rot = { pitch: k.pitch, yaw: 0, roll: 0 };
    ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, latFlex: 0, flex: (k.spine || [0, 0, 0])[i] }; });
    const nk = k.neck || [0, 0]; p.ch.neck_c7 = { rot: 0, flex: nk[0] }; p.ch.head_c1 = { rot: 0, flex: nk[1] };
    p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
    for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = Object.assign({ flex: 60, abd: 4, rot: 0 }, k.hip || {}); p.ch[`knee_${s}`] = { flex: k.knee ?? 60 }; p.ch[`ankle_${s}`] = { dorsi: 0 }; }
    p.ch.shoulder_r = { plane: 45, elev: 160, axial: 0 }; p.ch.shoulder_l = clone(p.ch.shoulder_r); p.ch.elbow_r = { flex: k.flex }; p.ch.elbow_l = { flex: k.flex };
    return p;
  }
  function rootY(k) {
    const want = L.reach(k.flex); let a = 0, b = 200;
    for (let i = 0; i < 40; i++) { const y = (a + b) / 2, S = L.fk(bodyPose(k, y)).shoulder_r.p; if (S[1] < WT.r[1] && V.len(V.sub(S, WT.r)) > want) a = y; else b = y; }
    return r1(((a + b) / 2) * 10) / 10;
  }
  const guessArm = (k, s) => [50, 75].map((pl) => ({ [`shoulder_${s}`]: { plane: pl, elev: 180 - k.flex * 0.8, axial: 0 }, [`elbow_${s}`]: { flex: k.flex } }));
  const poses = {}, legErr = {};
  const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
  const legD = (knee) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(knee * Math.PI / 180));
  // k.x === 'auto': the root x (and height) that puts the hip legD(k.knee) from the ankle target
  function autoX(k) {
    const want = legD(k.knee ?? 5); let a = opt.xRange ? opt.xRange[0] : -40, b = opt.xRange ? opt.xRange[1] : 80;
    const dist = (x) => { const kk = Object.assign({}, k, { x }); const W = L.fk(bodyPose(kk, rootY(kk))); return V.len(V.sub(W.hip_r.p, AT.r)); };
    const sgn = Math.sign(dist(b) - dist(a));
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((dist(m) - want) * sgn > 0) b = m; else a = m; }
    return r1((a + b) / 2);
  }
  for (const [name, k0] of Object.entries(opt.keys)) {
    const k = Object.assign({}, k0); if (k.x === 'auto') k.x = autoX(k);
    let p = bodyPose(k, k.y ?? rootY(k));
    p.ik = {};
    for (const s of ['r', 'l']) {
      const c = contacts.find((cc) => cc.id === `leg_${s}`);
      p = H.fitLeg(p, s, c, AT[s], { handRot: H.qArr(fq(s)), rot: -(ft.yaw ?? 0), abd: k.abd ?? 4 });
      p.ik[`leg_${s}`] = { target: AT[s].slice(), weight: 1, handRot: H.qArr(fq(s)) };
    }
    for (const s of ['r', 'l']) { p.ik[`arm_${s}`] = { target: WT[s], weight: 1 }; p = H.fitArm(p, s, contacts.find((cc) => cc.id === `arm_${s}`), WT[s], guessArm(k, s)); delete p.__cost; }
    const W = L.fk(p, contacts); legErr[name] = r1(Math.max(...['r', 'l'].map((s) => V.len(V.sub(W[`ankle_${s}`].p, AT[s])))));
    poses[name] = p;
  }
  const keyframes = opt.frames.map(([pose, t]) => ({ t, pose }));
  require('./b6-14').wrapPoses(poses);
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [PB.prop].concat(opt.props || []);
  const barA = V.sub(bar.c, [0, 0, 60]), barB = V.add(bar.c, [0, 0, 60]);
  let barClr = { d: 1e9 }, grip2 = 0;
  const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W, pz, t) => { const c = EQ.segmentClear(W, barA, barB, bar.r, { skip: /^(hand|thumb)_/, n: 24 }); if (c.d < barClr.d) barClr = { d: r1(c.d), id: c.id, t: r1(t) }; for (const s of ['r', 'l']) grip2 = Math.max(grip2, V.len(V.sub(EQ.gripPoint(W, s).p, grip[s]))); } });
  return { ex, rep, poses, contacts, WT, AT, barClr, grip2, legErr, bar, grip };
}
module.exports.lowBarPull = lowBarPull;

/* ---------------- high plank with the right knee drawn to targets (as b7-27 spiderPlank) ---------------- */
// moves: [{ name, top: { flex, abd, rot, knee, dorsi }, draw, hold, ret }] (phase ids from the meta). The right foot leaves
// the floor (leg IK weight 0) and the leg is driven by FK channels (knee folds first so the foot clears the mat).
// opt.push: makePush options (handY etc.); opt.props; opt.checkTrunk: also check the knee against the trunk shapes.
function plankFlow(meta, moves, opt = {}) {
  const id = meta.exercise.id, { makePush } = require('./push'), K = require('./b7-27');
  const F = makePush(Object.assign({ handY: 0, handZ: 25, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] }, opt.push || {}));
  const plank = F.rep(46, { topElbow: 8, botChest: 11, T: { hold: 0.8, down: 1.8, pause: 0.3, up: 1.1, D: 5.0 } }).poses.top;
  const h0 = plank.ch.hip_r, k0 = plank.ch.knee_r.flex, a0 = plank.ch.ankle_r.dorsi;
  const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  function draw(TOP, f) {
    const q = clone(plank), fk1 = sm(f / 0.55), fa = sm(f / 0.7), ff = sm((f - 0.1) / 0.9);
    q.ch.hip_r = { flex: r1(h0.flex + (TOP.flex - h0.flex) * ff), abd: r1(h0.abd + (TOP.abd - h0.abd) * fa), rot: r1(h0.rot + (TOP.rot - h0.rot) * fa) };
    q.ch.knee_r = { flex: r1(k0 + (TOP.knee - k0) * fk1) }; q.ch.ankle_r = { dorsi: r1(a0 + (TOP.dorsi - a0) * fk1) };
    q.ik.leg_r.weight = f > 0 ? 0 : 1;
    return q;
  }
  const poses = { plank }, list = [['plank', meta.timeline.phases[0].id, 0], ['plank', meta.timeline.phases[0].id, 1]];
  for (const m of moves) {
    const n = m.name;
    Object.assign(poses, { [`${n}_peel`]: draw(m.top, 0.05), [`${n}_1`]: draw(m.top, 0.25), [`${n}_2`]: draw(m.top, 0.5), [`${n}_3`]: draw(m.top, 0.75), [`${n}_top`]: draw(m.top, 1), [`${n}_hold`]: draw(m.top, 1.02), [`${n}_near`]: draw(m.top, 0.03) });
    list.push([`${n}_peel`, m.draw, 0.1], [`${n}_1`, m.draw, 0.35], [`${n}_2`, m.draw, 0.6], [`${n}_3`, m.draw, 0.8], [`${n}_top`, m.draw, 1]);
    if (m.hold) list.push([`${n}_hold`, m.hold, 0.5], [`${n}_top`, m.hold, 1]);
    list.push([`${n}_3`, m.ret, 0.2], [`${n}_2`, m.ret, 0.45], [`${n}_1`, m.ret, 0.7], [`${n}_near`, m.ret, 0.92], ['plank', m.ret, 1]);
  }
  list.push(['plank', 'end']);
  const keyframes = K.kf(meta, list);
  const X = require('./b6-14'); X.wrapPoses(poses);
  const ex = H.module_(meta, F.contacts, poses, keyframes); ex.props = clone(opt.props || [K.MAT(10, 200)]);
  const B620 = require('./b6-20');
  let legMin = 1e9, legBody = 1e9, legTrunk = 1e9;
  const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W, pz) => {
    if (pz.ik.leg_r.weight < 0.999 && pz.ch.knee_r.flex > k0 + 10) legMin = Math.min(legMin, ...['foot_r', 'shank_r', 'calf_r'].map((s) => H.bottomOf(W, s) - (opt.handY || 0) * 0));
    for (const a of ['knee_r', 'ankle_r']) for (const b of ['elbow_r', 'wrist_r', 'shoulder_r', 'elbow_l', 'wrist_l', 'shoulder_l']) legBody = Math.min(legBody, V.len(V.sub(W[a].p, W[b].p)));
    if (opt.checkTrunk) legTrunk = Math.min(legTrunk, B620.shapeGap(W, ['thigh_r', 'shank_r', 'calf_r', 'foot_r'].filter((x) => rig.shapes.some((q) => q.id === x)), ['ribcage', 'chest', 'abdomen', 'thigh_l', 'shank_l', 'forearm_l', 'upperarm_l', 'hand_l'].filter((x) => rig.shapes.some((q) => q.id === x))).d);
  } });
  return { ex, rep, poses, plank, F, legMin, legBody, legTrunk, k0, h0 };
}
module.exports.plankFlow = plankFlow;
