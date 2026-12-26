// Batch 8, package b8-06: helpers for sled / lever machine exercises (hack squats, leg presses, lever presses, pulldowns
// and rows, hip thrust levers, cable work). Meta comes from the closest existing module through build/families/b7-01.js
// metaFrom.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const B7 = require('./b7-01');

const gv = (kind, num, slug) => '';
// meta(spec): B7.metaFrom plus a few conveniences (measure, camera default, equipment)
function meta(spec) {
  const set = Object.assign({}, spec.set || {});
  if (spec.equipment) set['exercise.equipment'] = spec.equipment;
  if (spec.measure) set['checks.measure'] = spec.measure;
  if (spec.camera) set['camera.default'] = spec.camera;
  if (spec.bodyPart) set['exercise.bodyPart'] = spec.bodyPart;
  if (spec.difficulty) set['exercise.difficulty'] = spec.difficulty;
  if (spec.notes) for (const [k, v] of Object.entries(spec.notes)) set[`exercise.muscleNotes.${k}`] = v;
  return B7.metaFrom(Object.assign({}, spec, { set }));
}

const LP_KIN = (foot, travel) => [
  ['Knee flexion', 'From nearly straight to about 90-100 degrees; knee forces rise with knee flexion in the leg press (Escamilla 1998)', ['escamilla1998']],
  ['Hip flexion', 'Hips flex deeply at the bottom while the pelvis stays on the pad (common coaching)'],
  ['Ankle', 'Heel stays on the plate; the ankle bends with the knee (common coaching)'],
  ['Seat and back', 'Hips and back stay on the pads through the rep (machine design)'],
  ['Plate travel', travel],
  ['Foot position', foot],
  ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)'],
];
const LP_SAFETY = ['Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Always set the safety stops before loading the sled, and keep the hips on the pad.', 'Knee pain: shorten the range.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'];


/* ---------------- hack squat sleds ---------------- */
const GL3 = () => require('./gear-g3lower');
// One-leg hack squat: hackAuthor's two-leg slide with the right foot alone on the platform (stance ~ midline) and the left
// leg held free, tucked up a little above the working thigh (hip flexion = working hip + lift, knee bent), so it rides with
// the pelvis and never reaches the platform. Rewrites the module with the left leg free and re-checks the loop.
function oneLegHack(id, opt = {}) {
  const G = GL3(), H = require('./hips');
  const res = G.hackAuthor(id, opt), ex = res.ex, lift = opt.lift ?? 28, kneeL = opt.kneeL ?? 95;
  ex.contacts = ex.contacts.filter((c) => c.id !== 'leg_l');
  for (const p of Object.values(ex.poses)) {
    if (p.ik) delete p.ik.leg_l;
    p.ch.hip_l = { flex: r1(Math.min(128, p.ch.hip_r.flex + lift)), abd: opt.abdL ?? 10, rot: 0 };
    p.ch.knee_l = { flex: kneeL }; p.ch.ankle_l = { dorsi: 5 };
  }
  ex.checks.plantedContacts = ['leg_r']; ex.checks.stillJoints = ['ankle_r', 'toe_r'];
  const rep = G.sledTrack(ex, res.S, { planted: ['leg_r'], skip: { car: /^(hand|thumb|forearm)_/ } });
  // the free foot must stay above the platform (top at P0 y) and clear of it
  let low = 1e9; { const tl = R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = R.evalPose(rig, tl.pose((i / 200) * ex.timeline.duration), ex.contacts); low = Math.min(low, W.toe_l.p[1], W.ankle_l.p[1]); } }
  const set = H.setKin(ex);
  set('Foot position', 'setup', `Right foot near the middle of the platform (ankle ${res.hs.stance} cm right of the midline), toes out ${res.hs.toe}°; left leg held up, knee bent`);
  console.log(`  one leg: ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled, freeFootLow: r1(low) })}`);
  console.log(`  rewrote ${L.write(ex)}`);
  G.sledGate(id, rep, { minCar: -1.0, minFixed: -1.0 });
  if (low < res.hs.P0[1] + 4) { console.error(`FAIL ${id}: free foot down to ${r1(low)} cm`); process.exitCode = 1; }
  return { ...res, ex, rep };
}

// Reverse hack squat: facing the sled, chest on the carriage pad, shoulders under the pads, trunk leaning forward `lean`
// degrees; the rails run parallel to the trunk, so the hips slide back and down. Built with the hack squat sled turned
// round (prop rotY 180): in the prop's own frame the athlete faces -X and the sled's back pad lies on the chest.
// opt: { lean (forward, deg), beta (leg angle behind vertical at the top), kTop, kBot, stance, toe, padBack, padLen }
function reverseHack(id, opt = {}) {
  const G = GL3(), H = require('./hips'), F = require('./b3-shoulders'), B = require('./b3-back'), GLv = require('./gear-lever'), EQ = require('./equip');
  const meta = require(`../meta/${id}.json`), ph = meta.timeline.phases, D = meta.timeline.duration;
  const { lean = 35, stance = 14, toe = 10, beta = 4, kTop = 10, kBot = 95 } = opt;
  const base = clone(L.POSES.standing({ stance, toeOut: toe }).pose); delete base.ik;
  base.root.rot = { pitch: -lean };
  base.ch.neck_c7 = { rot: 0, flex: -lean * 0.45 }; base.ch.head_c1 = { rot: 0, flex: -lean * 0.35 }; // eyes ahead over the pad
  const contacts = ['r', 'l'].map((sd) => H.legC(sd, { pole: [Math.cos(6 * R.DEG), 0.3, (sd === 'r' ? 1 : -1) * Math.sin(6 * R.DEG)], rot: H.footQ(0, sd === 'r' ? -toe : toe) }));
  const W0 = L.fk(base), up = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), dDown = [-up[0], -up[1], 0];
  const thigh = V.len(rig.byId.knee_r.offset), shank = V.len(rig.byId.ankle_r.offset);
  const legAt = (k) => Math.sqrt(thigh * thigh + shank * shank + 2 * thigh * shank * Math.cos(k * R.DEG));
  const P0 = [0, 14, 0], A = [4, r1(P0[1] + L.ANKLE_H), 0];
  const H0 = [A[0] - Math.sin(beta * R.DEG) * legAt(kTop), A[1] + Math.cos(beta * R.DEG) * legAt(kTop), 0];
  const hipAt = (sv) => V.add(H0, V.scale(dDown, sv));
  const kneeAtS = (sv) => { const d = V.len(V.sub(hipAt(sv), A)); return 180 - Math.acos(Math.max(-1, Math.min(1, (thigh * thigh + shank * shank - d * d) / (2 * thigh * shank)))) / R.DEG; };
  let a = 0, b = 90; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (kneeAtS(m) < kBot) a = m; else b = m; }
  const sBot = r1(a);
  const poseAt = (sv) => { const p = clone(base); p.root.pos = hipAt(sv).map(r1); p.ik = { leg_r: { target: [A[0], A[1], stance], weight: 1 }, leg_l: { target: [A[0], A[1], -stance], weight: 1 } }; return F.plantLegs(p, contacts); };
  const Wt = L.fk(poseAt(0), contacts);
  // the sled turned round about its centre (the platform centre): prop-local = (-(x - cx), y, -(z - cz))
  const cx = P0[0];
  const mkS = (shift, gap) => {
    const loc = (p) => [-(p[0] - cx), p[1], -p[2]], wor = (q) => [cx - q[0], q[1], -q[2]];
    const upL = loc(V.add(up, [cx, 0, 0])), dirDeg = r1(Math.atan2(upL[1], upL[0]) / R.DEG);
    const params = { type: 'hack_squat', dirDeg, o: [0, 0], range: [-(sBot + 4), 4], follow: { joints: ['shoulder_r'], t: 0, shift: [0, shift, 0] }, pad: { len: opt.padLen ?? 70, w: 40, t: 9, back: opt.padBack ?? 62, gap, handle: [-12, 27] }, platform: { x: 0, y: P0[1], w: 70, d: 50, angle: 0 } };
    const prop = { id: 'sled', kind: 'sled', center: [cx, 0, 0], rotY: 180, params };
    const S = { prop, P: G.GS.g3sParams(prop), toLocal: loc, toWorld: wor };
    const tg = G.sledTarget(S, Wt); S.P.o = [r1(loc(tg)[0]), r1(loc(tg)[1])]; prop.params.o = S.P.o;
    return S;
  };
  const carClear = (S, pick) => { const parts = G.GS.g3sParts(S.P), s = G.sledTravel(S, Wt), fr = G.GS.g3sFrame(S.P, s); const xf = (q) => S.toWorld(V.add(fr.o, V.add(V.scale(fr.x, q[0]), V.add(V.scale(fr.y, q[1]), [0, 0, q[2]])))); let best = 1e9; for (const part of parts.car.filter(pick)) for (const p of G.partPts(part, xf)) for (const bid of G.BODY) { if (/^(hand|thumb|forearm|upperarm|biceps|deltoid)_/.test(bid)) continue; best = Math.min(best, EQ.pointShape(Wt, p, bid)); } return best; };
  const isShoulderPad = (part) => part.t === 'box' && part.m === 'pad' && part.s[0] === 16, isChestPad = (part) => part.t === 'box' && part.m === 'pad' && part.s[0] > 24;
  let lo = -4, hi = 20; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (carClear(mkS(m, 30), isShoulderPad) < 0.3) lo = m; else hi = m; }
  const shift = r1(hi); let g0 = -5, g1 = 40; for (let i = 0; i < 30; i++) { const m = (g0 + g1) / 2; if (carClear(mkS(shift, m), isChestPad) < 0.3) g0 = m; else g1 = m; }
  if (process.env.DBG) { for (const gg of [-5, 0, 5, 10, 15, 20, 30]) console.log('gap', gg, r1(carClear(mkS(shift, gg), isChestPad))); }
  const S = mkS(shift, r1(g1));
  // hands on the carriage handles in front of the shoulders, constant arm angles (the trunk only translates)
  const og = G.sledTarget(S, Wt), grip = V.add(og, [12, -8, 27]);
  const armed = G.armTo(poseAt(0), 'r', grip, { axis: [0, 1, 0], palm: [0, 0, -1], contacts, iters: 400 });
  const gErr = armed.__err; delete armed.__err; B.mirrorArm(armed);
  const arms = {}; for (const j of ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) arms[j] = clone(armed.ch[j]);
  const at = (f) => { const p = poseAt(sBot * f); Object.assign(p.ch, clone(arms)); return p; };
  const { poses, keyframes } = G.pressLoop(meta, at, 6);
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [S.prop, ...GLv.handProps()];
  const rep = track(ex, S, { planted: ['leg_r', 'leg_l'], skip: { car: /^(hand|thumb|forearm)_/ } });
  const Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
  set('Knee flexion', 'setup', `${d(H.kneeOf(Wt, 'r'))} at the top`); set('Knee flexion', 'peak', `${d(H.kneeOf(Wb, 'r'))} at the bottom`);
  set('Hip flexion', 'setup', `${d(poses.top.ch.hip_r.flex)} (trunk leaning forward on the chest pad)`); set('Hip flexion', 'peak', `${d(poses.bottom.ch.hip_r.flex)} at the bottom`);
  set('Back angle', 'setup', `Chest on the pad, trunk ${d(lean)} forward of vertical; rails parallel to it`); set('Back angle', 'peak', 'Unchanged: the trunk slides down the rails without tipping');
  set('Foot position', 'setup', `Feet ${2 * stance} cm apart (ankle centres), toes out ${toe}°, on a flat platform`); set('Foot position', 'peak', `Unchanged (feet planted); ankle dorsiflexion ${d(poses.bottom.ch.ankle_r.dorsi)} at the bottom`);
  set('Carriage travel', 'setup', 'Carriage at the top of the rails'); set('Carriage travel', 'peak', `${r1(rep.sled.travel[1] - rep.sled.travel[0])} cm down the rails`);
  set('Tempo', 'setup', `Top ${ph[0].end} s`); set('Tempo', 'peak', `${r1(ph[1].end - ph[0].end)} s down, ${r1(ph[2].end - ph[1].end)} s at the bottom, ${r1(ph[3].end - ph[2].end)} s up`);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  dir ${S.P.dirDeg} sBot ${sBot} shift ${shift} gap ${S.P.pad.gap} gripErr ${gErr.toFixed(2)} hip ${poses.top.ch.hip_r.flex} -> ${poses.bottom.ch.hip_r.flex} knee -> ${poses.bottom.ch.knee_r.flex} dorsi ${poses.bottom.ch.ankle_r.dorsi}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled })}`);
  G.sledGate(id, rep, { minCar: -1.0, minFixed: -1.0 });
  if (gErr > 0.6) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
  if (poses.bottom.ch.ankle_r.dorsi > 35) { console.error('FAIL: ankle dorsiflexion past the limit'); process.exitCode = 1; }
  return { ex, S, rep };
}
// sledTrack for a sled with any toLocal / toWorld (rotated props): clearances of fixed and carriage parts in world space
function track(ex, S, { planted = [], skip = {}, every = 20 } = {}) {
  const G = GL3(), H = require('./hips'), EQ = require('./equip');
  const out = { travel: [1e9, -1e9], offLine: 0, offAt: null, clamp: 0, clear: {} };
  let i = 0;
  const rep = H.loopReport(ex, { planted, probe: (W, pz, t) => {
    const tg = S.toLocal(G.sledTarget(S, W)), s = G.GS.g3sTravel(S.P, tg), off = G.GS.g3sOffLine(S.P, tg);
    out.travel = [Math.min(out.travel[0], s), Math.max(out.travel[1], s)];
    if (off > out.offLine) { out.offLine = +off.toFixed(2); out.offAt = +t.toFixed(2); }
    if (s <= S.P.range[0] + 1e-6 || s >= S.P.range[1] - 1e-6) out.clamp++;
    if (i++ % every === 0) {
      const parts = G.GS.g3sParts(S.P), fr = G.GS.g3sFrame(S.P, s);
      const xfs = { fixed: (q) => S.toWorld(q), car: (q) => S.toWorld(V.add(fr.o, V.add(V.scale(fr.x, q[0]), V.add(V.scale(fr.y, q[1]), [0, 0, q[2]])))) };
      for (const grp of ['fixed', 'car']) for (const part of parts[grp]) for (const p of G.partPts(part, xfs[grp])) for (const id of G.BODY) {
        if (skip[grp] && skip[grp].test(id)) continue; const dd = EQ.pointShape(W, p, id);
        if (!out.clear[grp] || dd < out.clear[grp].d) out.clear[grp] = { d: +dd.toFixed(2), id, m: part.m, t: +t.toFixed(2) };
      }
    }
  } });
  out.travel = out.travel.map((v) => +v.toFixed(1));
  return Object.assign(rep, { sled: out });
}

module.exports = { gv, meta, LP_KIN, LP_SAFETY, oneLegHack, reverseHack, track };

/* ---------------- reverse (facing the pad) seated shoulder press ---------------- */
// Seated the other way round on a shoulder press: chest against the pad (a static box pad in front of the chest, no back
// pad), knees either side of the pad's post, trunk upright. The pivot of the handle arc sits low IN FRONT of the athlete
// (arcPress side -1), so the handles travel up and slightly forward. opt: { load: 'plates' | 'stack', grip: 'pronated' |
// 'neutral', name }
function reversePress(meta, opt = {}) {
  const G3 = require('./gear-g3m'), GLv = require('./gear-lever'), Bk = require('./b7-01');
  const neutral = opt.grip === 'neutral';
  let padX = 0;
  const params = { back: null, load: opt.load || 'plates', ...(opt.load === 'stack' ? { stack: { x: 75, z: 0, h: 120 } } : {}), ...(neutral ? { endRot: [90, 0, 0] } : {}) };
  const R = G3.arcPress(meta, {
    type: 'shoulder_press', seq: true, NK: opt.NK ?? 16, ease: (f) => f, params,
    seat: { stance: 21, footAhead: 8, lean: 0 },
    prep: (b) => { const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-10, -18, -26].map((dy) => Bk.chestFrontX(W, S0[1] + dy))) + 4.3); },
    arc: (W0, S) => ({ G0: [r1(S[0] + 4), r1(S[1] + 19), r1(S[2] + (neutral ? 12 : 16))], G1: [r1(S[0] + 9), r1(S[1] + 49), r1(S[2] + (neutral ? 10 : 16))], radius: 85, side: -1 }),
    extra: (W0, S) => { const kx = r1(W0.knee_r.p[0] + 14), py = r1(S[1] - 32); return { pads: [{ c: [padX, r1(S[1] - 15), 0], size: [8, 30, 30], kind: 'box', post: false }, { c: [kx, r1(py / 2), 0], size: [7, py, 7], kind: 'box' }, { c: [r1((kx + padX) / 2), py, 0], size: [r1(kx - padX), 6, 6], kind: 'box' }] }; },
    palm: () => (neutral ? [0, 0.15, -1] : [1, 0.15, 0]), wPalm: 2,
    g0: neutral ? { plane: 40, elev: 60, axial: -10, pron: 10, flex: 125 } : { plane: 8, elev: 66, axial: -80, pron: 100, flex: 120 },
    g1: neutral ? { plane: 40, elev: 165, axial: 0, pron: 10, flex: 15 } : { plane: 20, elev: 165, axial: 30, pron: 90, flex: 15 },
    elbow0: (W0, S) => V.add(S, V.scale(V.norm(neutral ? [0.55, -0.35, 0.75] : [0.25, -0.3, 1]), L.UA)),
    elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
    partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
  });
  G3.kinPress(R, { grip: neutral ? 'Palms facing in on vertical handles' : 'Palms forward on horizontal handles', top: 'overhead', bottom: 'at the shoulders',
    rows: { 'Shoulder elevation': [`${G3.deg(R.poses.top.ch.shoulder_r.elev)} overhead`, `${G3.deg(R.poses.bottom.ch.shoulder_r.elev)} at the shoulders`], Trunk: ['Seated facing the pad, chest against it, trunk upright', 'Unchanged'] },
    tempo: ['Pause 0.5 s overhead', '2 s down, 0.3 s pause, 1.3 s press'] });
  console.log(G3.summary(meta.exercise.name, R));
  return R;
}
module.exports.reversePress = reversePress;

/* ---------------- seated chest-supported lever rows (bilateral) ---------------- */
// Seated on a row machine (prop kind 'lever_machine', type seated_row) with the chest on a pad; both handles ride the lever
// arc from the arms long in front back to beside the trunk. opt: { load, radius, side (pivot side of the chord), y0 / y1
// (hand heights relative to the shoulders at the row's end / start), x0 / x1 (ahead of the shoulders), z (hand offset from
// the shoulder line), grip: 'neutral' | 'pronated', padDy (chest pad centre below the shoulders) }
function seatedRow(meta, opt = {}) {
  const G3 = require('./gear-g3m'), Bk = require('./b7-01'), C = require('./eq-cable');
  const neutral = opt.grip !== 'pronated';
  let padX = 0;
  const R = G3.arcPress(meta, {
    type: 'seated_row', seq: true, NK: opt.NK ?? 14,
    params: { load: opt.load || 'plates', ...(opt.load === 'stack' ? { stack: { x: 105, z: 0, h: 110 } } : {}), endRot: neutral ? [90, 0, 0] : [0, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } },
    prep: (b) => { const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-24, -14, -6].map((dy) => Bk.chestFrontX(W, S0[1] + dy))) + 4.3); },
    arc: (W0, S) => { const z = r1(S[2] + (opt.z ?? 3)); return { G0: [r1(S[0] + (opt.x0 ?? 10)), r1(S[1] + (opt.y0 ?? -20)), z], G1: [r1(S[0] + (opt.x1 ?? 58)), r1(S[1] + (opt.y1 ?? -10)), z], radius: opt.radius ?? 110, side: opt.side ?? 1 }; },
    extra: (W0, S) => ({ pads: [{ c: [padX, r1(S[1] - (opt.padDy ?? 14)), 0], size: [8, 28, 30], kind: 'box', post: false }] }),
    range: (A1) => G3.rangeOf(0, A1, 3),
    palm: () => (neutral ? [0, 0, -1] : [0, -1, 0]), wPalm: opt.wPalm ?? 2,
    g0: neutral ? { plane: -40, elev: 30, axial: 20, pron: 90, flex: 110 } : { plane: -10, elev: 45, axial: -40, pron: 170, flex: 100 },
    g1: neutral ? { plane: 80, elev: 80, axial: 0, pron: 90, flex: 10 } : { plane: 80, elev: 80, axial: -30, pron: 170, flex: 10 },
    elbow0: (W0, S) => V.add(S, V.scale(V.norm(neutral ? [-0.6, -0.75, 0.25] : [-0.55, -0.55, 0.62]), L.UA)),
    elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [-4, -4, 0]), S)), L.UA)),
    partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
  });
  const { set, Wt, Wb, M, rep } = R, d = G3.deg;
  set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the arms reaching forward`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} at the end of the row`);
  set('Shoulder extension', 'setup', 'Arms reaching forward'); set('Shoulder extension', 'peak', `Elbows ${r1(R.S[0] - Wb.elbow_r.p[0])} cm behind the shoulders`);
  set('Grip', 'setup', neutral ? 'Palms facing in on vertical handles' : 'Palms down on horizontal handles'); set('Grip', 'peak', 'Unchanged');
  set('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - R.S[0])} cm ahead of the shoulders; arc radius ${opt.radius ?? 110} cm`); set('Lever', 'peak', `Lever swings ${Math.abs(R.A1)}°; hands within ${G3.offArcOf(rep)} cm of the arc`);
  set('Trunk', 'setup', 'Upright, chest on the pad'); set('Trunk', 'peak', 'Unchanged');
  set('Tempo', 'setup', 'Pause 0.5 s with the arms long'); set('Tempo', 'peak', '1.3 s back, 0.4 s squeeze, 2 s forward');
  G3.fillDash(R.ex);
  console.log(G3.summary(meta.exercise.name, R));
  return R;
}
const ROW_SET = (load) => ({
  'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', `${load} load is user-chosen: start light and keep the chest on the pad.`, 'Let the lever come back onto its stop before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  'exercise.safety.modify': ['Shoulder discomfort: shorten the range at the back.'],
  'exercise.safety.regressions': [`Lighter ${load === 'Stack' ? 'stack load' : 'plates'}.`, 'Seated cable row.'],
  'exercise.safety.progressions': [`Heavier ${load === 'Stack' ? 'stack load' : 'plates'}.`, 'Pause rows with a 2 s squeeze.'],
  'checks.measure': { name: 'hipFlexion', min: 70, max: 100 }, 'camera.default': 'threeQuarter',
});
const ROW_KIN = (grip, lever) => [
  ['Elbow flexion', 'From nearly straight to well bent at the end of the row (clinical opinion)'],
  ['Shoulder extension', 'Elbows travel from in front of the shoulders to behind the trunk (clinical opinion)'],
  ['Grip', grip], ['Lever', lever],
  ['Trunk', 'Chest supported: little spinal load compared with bent-over rowing (Fenwick 2009)', ['fenwick2009']],
  ['Tempo', 'About 1.2 s back and 2 s forward (clinical opinion)'],
];
module.exports.seatedRow = seatedRow; module.exports.ROW_SET = ROW_SET; module.exports.ROW_KIN = ROW_KIN;

/* ---------------- lever machine from a base module object (copy of gear-g3lower.js leverFromBase taking the base itself) ---------------- */
// opt as leverFromBase plus baseProps (props kept from the base; default its bench / box / mat / wall props)
function leverFromObj(id, base, opt = {}) {
  const { resample, armTo, round, attachMeta, kinFromBase } = GL3(); const ARM_GUESSES = [[0, 30, 0, 90, 90], [20, 40, 40, 120, 90], [40, 60, 60, 120, 0], [-20, 20, -30, 60, 90], [60, 80, 0, 100, 90], [10, 90, 90, 140, 0], [-40, 40, 0, 130, 90]];
  const H = require('./hips'), GL = require('./gear-lever'), B = require('./b3-back');
  const meta = require(`../meta/${id}.json`), contacts = base.contacts;
  const { poses, keyframes } = resample(base, opt.dt ?? 0.1);
  const names = keyframes.map((k) => k.pose);
  // machine: preset + overrides; the followed point of the first key fixes the end (rest) and the pivot (pivotRel)
  const mk = (extra) => GL.machine(opt.type, Object.assign({}, opt.params || {}, { follow: opt.follow }, extra)); // center: machine origin (x, z of the pivot frame stay prop-local)
  const M0 = mk({});
  const W0 = L.fk(poses[names[0]], contacts), T0 = GL.targetOf(M0, W0, 'arm');
  let rel = opt.pivotRel;
  if (opt.fit) { // pivot (inside fit.x / fit.y ranges, relative to the first followed point) whose arc best matches the base path
    const pts = names.map((nm) => GL.targetOf(M0, L.fk(poses[nm], contacts), 'arm')); let best = null;
    for (let x = opt.fit.x[0]; x <= opt.fit.x[1]; x += 2.5) for (let y = opt.fit.y[0]; y <= opt.fit.y[1]; y += 2.5) {
      const q = [T0[0] + x, T0[1] + y], R0 = Math.hypot(T0[0] - q[0], T0[1] - q[1]); let w = 0; for (const pt of pts) w = Math.max(w, Math.abs(Math.hypot(pt[0] - q[0], pt[1] - q[1]) - R0));
      if (!best || w < best.w) best = { w, rel: [x, y] };
    }
    rel = best.rel; console.log(`  fitted pivot ${rel} (worst radial ${best.w.toFixed(2)} cm before the root correction)`);
  }
  const cz = r1(T0[2]), piv = [r1(T0[0] + rel[0]), r1(T0[1] + rel[1]), 0];
  const M = mk({ pivot: piv, end: [r1(T0[0]), r1(T0[1]), r1(opt.endZ ?? 0)], center: [0, 0, cz] }); // the machine centred on the followed point's z
  const Rr = Math.hypot(T0[0] - piv[0], T0[1] - piv[1]);
  // root correction: |target - pivot| = R (bisection on the root x shift; the feet stay on their IK targets)
  let worst = 0;
  const radial = (p) => { const T = GL.targetOf(M, L.fk(p, contacts), 'arm'); return Math.hypot(T[0] - piv[0], T[1] - piv[1]) - Rr; };
  const handPose = (p, prev) => {
    if (!opt.handles) return p;
    const hd = opt.handles; let q = p;
    for (const sd of ['r', 'l']) {
      const g = [hd.r[0], hd.r[1], sd === 'r' ? hd.r[2] : -hd.r[2]], pm = hd.palm ? [hd.palm[0], hd.palm[1], sd === 'r' ? hd.palm[2] : -hd.palm[2]] : null;
      const start = clone(q); if (prev) for (const j of [`shoulder_${sd}`, `elbow_${sd}`, `wrist_${sd}`]) start.ch[j] = clone(prev.ch[j]);
      q = armTo(start, sd, g, { axis: hd.axis || [0, 0, 1], palm: pm, contacts, iters: 300, guesses: prev ? null : ARM_GUESSES });
      worst = Math.max(worst, q.__err); delete q.__err;
    }
    return q;
  };
  let prev = null, rootWorst = 0;
  for (const nm of names) {
    let p = poses[nm];
    if (opt.correct !== false) {
      const f0 = radial(p); let a = -25, b = 25; const sgn = Math.sign(radial(Object.assign(clone(p), { root: Object.assign({}, p.root, { pos: [p.root.pos[0] + 1, p.root.pos[1], p.root.pos[2]] }) })) - f0) || 1;
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2, q = clone(p); q.root.pos[0] = p.root.pos[0] + m; if (radial(q) * sgn < 0) a = m; else b = m; }
      const dx = (a + b) / 2; p.root.pos[0] = +(p.root.pos[0] + dx).toFixed(2); rootWorst = Math.max(rootWorst, Math.abs(dx));
    }
    p = handPose(p, prev); prev = p;
    // refit the leg channels to the IK so the stored angles match what is drawn
    for (const c of contacts) if (p.ik && p.ik[c.id] && (p.ik[c.id].weight ?? 1) > 0.999 && /^leg_/.test(c.id)) p = H.fitLeg(p, c.id.slice(-1), c, p.ik[c.id].target, p.ik[c.id].handRot ? { handRot: p.ik[c.id].handRot } : {});
    poses[nm] = round(p);
  }
  const ex = attachMeta(clone(base), meta); ex.poses = poses; ex.keyframes = keyframes; ex.contacts = contacts;
  ex.props = [...(opt.baseProps || (base.props || []).filter((pp) => /^(bench|box|mat|wall)$/.test(pp.kind) && !pp.attach)), M.prop, ...(opt.noHands ? [] : GL.handProps()), ...(opt.extraProps || [])];
  const rep = GL.track(ex, M, { planted: opt.planted || ex.checks.plantedContacts || [], skip: opt.skipClear || /^(hand|thumb|forearm)_/, partSkip: opt.partSkip, n: 800 });
  kinFromBase(ex, base);
  if (opt.edit) opt.edit(ex, { M, rep, piv, Rr });
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pivot ${piv} R ${r1(Rr)} root shift <= ${r1(rootWorst)} cm, hand err ${worst.toFixed(2)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
  GL.gate(id, rep, Object.assign({ maxOffArc: 0.8 }, opt.gate || {}));
  if (worst > 0.6) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
  return { ex, M, rep };
}

module.exports.leverFromObj = leverFromObj;

/* ---------------- lever hip thrust (plate-loaded hip thrust machine) ---------------- */
// The base hip thrust's body motion (upper back pivoting on the bench, feet planted) under a lever whose roller pad rides on
// the hip crease: the pad follows a pelvis-fixed point `ahead` cm in front of and `up` cm above the hip joints (the pelvis
// frame, through gear-g3lower lineFollow on the hip -> L5 line); the pivot is fitted low in front of the athlete.
// opt: { stagger (left foot moved forward, cm), support: 'bench' | 'box', ahead, up, fit, keepHands }
function hipLever(id, baseId, opt = {}) {
  const G = GL3(), H = require('./hips');
  const base = clone(require(`../../src/exercises/${baseId}.json`));
  if (opt.stagger) { // left foot further forward, still flat: re-fit the left leg in every pose
    const cl = base.contacts.find((c) => c.id === 'leg_l');
    for (const [nm, p] of Object.entries(base.poses)) { if (!p.ik || !p.ik.leg_l) continue; p.ik.leg_l.target = [r1(p.ik.leg_l.target[0] + opt.stagger), p.ik.leg_l.target[1], r1(p.ik.leg_l.target[2] + (opt.staggerIn ?? 0))]; base.poses[nm] = H.fitLeg(p, 'l', cl, p.ik.leg_l.target); }
  }
  if (opt.depth != null && opt.depth < 1) { // shallower bottom: every pose blended toward the top pose (root and channels), legs re-fitted
    const top = base.poses[opt.topPose || 'top'], lerpA = (a, b, f) => a + (b - a) * f;
    for (const [nm, p] of Object.entries(base.poses)) {
      if (p === top) continue; const f = opt.depth;
      p.root.pos = p.root.pos.map((v, i) => r1(lerpA(top.root.pos[i], v, f)));
      if (p.root.rot) for (const k in p.root.rot) p.root.rot[k] = r1(lerpA((top.root.rot || {})[k] ?? 0, p.root.rot[k], f));
      for (const j in p.ch) for (const c in p.ch[j]) if (top.ch[j] && top.ch[j][c] != null) p.ch[j][c] = r1(lerpA(top.ch[j][c], p.ch[j][c], f));
      for (const c of base.contacts) if (/^leg_/.test(c.id) && p.ik && p.ik[c.id]) base.poses[nm] = H.fitLeg(base.poses[nm], c.id.slice(-1), c, p.ik[c.id].target);
    }
  }
  let props = (base.props || []).filter((pp) => /^(bench|box)$/.test(pp.kind) && !pp.attach);
  if (opt.support === 'box') props = props.map((pp) => { if (pp.kind !== 'bench') return pp; const b = { id: 'stepbox', kind: 'box', center: pp.center.slice(), size: (pp.size || [36, 42, 40]).slice(), color: '#3a4352' }; return b; });
  const lf = G.lineFollow(rig.byId.spine_l5.offset, [opt.ahead ?? 17, opt.up ?? 2]);
  return leverFromObj(id, base, Object.assign({
    type: 'calf_raise', follow: { joints: ['hip_r', 'spine_l5'], t: lf.t, off: lf.off, shift: null }, fit: opt.fit || { x: [-140, 120], y: [-70, 70] }, correct: opt.correct ?? false,
    params: { armZ: opt.armZ ?? 30, endKind: 'roller', endSize: [opt.rollerLen ?? 46, opt.rollerR ?? 6], range: [-100, 100], load: 'plates', plateAt: 0.3, pads: [] },
    baseProps: props, noHands: true, skipClear: /^(hand|thumb|forearm)_/, partSkip: { pads: /^(hand|thumb|forearm)_/ }, dt: 0.08,
    edit: (ex, { rep, piv, M }) => {
      const k = ex.exercise.kinematics.find((x) => x.measure === 'Lever pad'); const T0 = M.P.end;
      if (k) { k.setup = `Roller across the front of the hips (${opt.ahead ?? 17} cm in front of and ${opt.up ?? 2} cm above the hip joints, pelvis frame); pivot ${Math.abs(r1(piv[0] - T0[0]))} cm ${piv[0] < T0[0] ? 'toward the head' : 'toward the feet'} and ${Math.abs(r1(T0[1] - piv[1]))} cm ${piv[1] > T0[1] ? 'above' : 'below'} (at the top of the support)`; k.peak = `Lever swings ${r1(rep.arms.arm.range[1] - rep.arms.arm.range[0])}°; pad within ${rep.arms.arm.offArc} cm of the hips`; }
      if (opt.handsOnPad) { // both hands hold the roller, solved per key from the previous key (left mirrored)
        const B = require('./b3-back'); let prev = null, worst = 0;
        for (const k of ex.keyframes) {
          const p = ex.poses[k.pose]; if (p.__done) continue;
          const W = L.fk(p, ex.contacts), E = GL3().GS ? require('./gear-lever').endAt(M, 'arm', require('./gear-lever').angleOf(M, W, 'arm')) : null;
          const start = clone(p); if (prev) for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) start.ch[j] = clone(prev.ch[j]);
          const q = GL3().armTo(start, 'r', [E[0], E[1], opt.handZ ?? 12], { axis: [0, 0, 1], contacts: ex.contacts, iters: 250, guesses: prev ? null : [[0, 40, 0, 90, 60], [30, 60, 0, 90, 90], [-20, 30, 0, 120, 60]], grip: 'handle' });
          worst = Math.max(worst, q.__err); delete q.__err; B.mirrorArm(q);
          for (const j of ['shoulder', 'elbow', 'wrist']) for (const sd of ['r', 'l']) p.ch[`${j}_${sd}`] = clone(q.ch[`${j}_${sd}`]);
          p.__done = true; prev = q;
        }
        for (const p of Object.values(ex.poses)) delete p.__done;
        ex.props.push(...require('./gear-lever').handProps());
        console.log(`  hands on the roller: worst grip error ${worst.toFixed(2)} cm`);
        if (worst > 1) { console.error(`FAIL ${id}: hands off the roller`); process.exitCode = 1; }
      }
      { // measured rows (the base's own rows no longer apply after the depth change)
        const ps = Object.values(ex.poses), lo = ps.reduce((a, b) => (b.ch.hip_r.flex > a.ch.hip_r.flex ? b : a)), hi = ps.reduce((a, b) => (b.ch.hip_r.flex < a.ch.hip_r.flex ? b : a));
        const Wl = L.fk(lo, ex.contacts), Wh = L.fk(hi, ex.contacts), dg = (v) => `≈${Math.round(v)}°`, inc = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[1], Math.abs(d[0])) / R.DEG; };
        const put = (m, a, b) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(m)); if (k) { k.setup = a; k.peak = b; } };
        put('Hip flexion', `${dg(lo.ch.hip_r.flex)} at the bottom`, `${dg(hi.ch.hip_r.flex)} at the top`);
        put('Knee flexion', `${dg(H.kneeOf(Wl, 'r'))} at the bottom`, `${dg(H.kneeOf(Wh, 'r'))} at the top${opt.stagger ? ' (working leg)' : ''}`);
        put('Trunk inclination', `${dg(inc(Wl))} (hips below the shoulders)`, `${dg(inc(Wh))} at the top`);
      }
      if (opt.edit) opt.edit(ex, { rep, piv, M });
      require('./gear-g3m').fillDash(ex);
    },
  }, opt.lever || {}));
}
module.exports.hipLever = hipLever;

/* ---------------- hands on handles carried by a lever arm ---------------- */
// For each key: the lever angle the player will show, the right handle at the arm's end + off (prop-local, at rest; the
// left handle mirrored in z), rotated with the arm; the right arm is solved onto it from the previous key and mirrored.
// Adds two small handle grips as armPads (drawn by the gear) and the held items that close the hands.
function handsOnLever(id, ex, M, off, { axis = [0, 0, 1], len = 12, guesses = null } = {}) {
  const GLv = require('./gear-lever'), G = require('../../src/gear/lever.js'), B = require('./b3-back');
  const arm = M.arms[0], e0 = G.leverEnd0(M.P, arm);
  M.P.armPads = [...(M.P.armPads || []), ...[1, -1].map((s) => ({ c: [r1(e0[0] + off[0]), r1(e0[1] + off[1]), r1(s * off[2])], size: axis[2] ? [3, 3, len] : [len, 3, 3], rot: [0, 0, 0] }))];
  M.prop.params.armPads = M.P.armPads;
  let prev = null, worst = 0; const done = new Set();
  for (const k of ex.keyframes) {
    if (done.has(k.pose)) continue; done.add(k.pose);
    const p = ex.poses[k.pose], W = L.fk(p, ex.contacts), a = GLv.angleOf(M, W, arm.id);
    const g = M.toWorld(G.leverRotate(M.P, arm, [e0[0] + off[0], e0[1] + off[1], off[2]], a));
    const start = clone(p); if (prev) for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) start.ch[j] = clone(prev.ch[j]);
    const q = GL3().armTo(start, 'r', g, { axis, contacts: ex.contacts, iters: 250, guesses: prev ? null : (guesses || [[0, 40, 0, 90, 60], [30, 60, 0, 90, 90], [60, 80, -60, 90, 100], [-20, 30, 0, 120, 60]]), grip: 'handle' });
    worst = Math.max(worst, q.__err); delete q.__err; B.mirrorArm(q);
    for (const j of ['shoulder', 'elbow', 'wrist']) for (const sd of ['r', 'l']) p.ch[`${j}_${sd}`] = clone(q.ch[`${j}_${sd}`]);
    prev = q;
  }
  ex.props = ex.props.filter((pp) => !/^hand_on_machine/.test(pp.id)).concat(GLv.handProps());
  console.log(`  hands on the lever handles: worst grip error ${worst.toFixed(2)} cm`);
  if (worst > 1) { console.error(`FAIL ${id}: hands off the handles (${worst.toFixed(2)} cm)`); process.exitCode = 1; }
  return worst;
}
module.exports.handsOnLever = handsOnLever;
