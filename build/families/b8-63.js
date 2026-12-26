// Batch 8 package b8-63 helpers (bodyweight push-up, plank and step-up variants). Builds on b7-25.js (pushLift,
// twoRepsWithAction, push-up meta defaults), g3-meta.js (meta build), b6-14.js (makeKneePush) and push / b4-floorpush
// without changing them.
//  - spec(o) / pushSpec(o): meta for a drill (g3-meta build) written to build/meta/<id>.json; accepts both the
//    the site/videos/ and /animated-gifs/ links (the number before the first dash is the product reference).
//  - stagKneePush(opt): b6-14 makeKneePush with the hands staggered (right hand dx cm ahead, left hand dx cm behind).
const fs = require('fs'), path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone, fk, solvePose } = L;
const H = require('./hips');
const X = require('./b6-14');
const GM = require('./g3-meta');
const B = require('./b4-floorpush');
const P = require('./prone');

const NOTE = H.NOTE;
const MAT = { id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 64] };

function spec(o) {
  const url = o.url, num = (url.match(/\/(\d+)-/) || [])[1];
  const s = Object.assign({
    ref: [num, url, o.name, false], bodyPart: 'Chest', equipment: ['Body weight'], difficulty: 'Beginner', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
    camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: [], measure: 'trunkFlexion', sources: [],
  }, o);
  s.safety = Object.assign({ cautions: ['Stop if sharp pain, numbness or tingling occurs.'], modify: [], regressions: [], progressions: [] }, s.safety || {});
  const m = GM.build(s);

  m.props = clone(o.props || [MAT]);
  fs.writeFileSync(path.join(__dirname, '../meta', `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

function pushSpec(o) {
  return spec(Object.assign({
    secondary: ['Upper Arms', 'Shoulders'], difficulty: o.knees ? 'Beginner' : 'Intermediate', mechanics: 'Compound (closed-chain horizontal press)', camera: 'side',
    muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max*', 'quads*'] },
    notes: { pec: 'Main mover: presses the body away from the floor.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Keeps the body in one line.', obliques: 'Resist the trunk twisting.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.' },
    kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Elbow tuck (upper arm from the trunk)', 'About 30-45 degrees from the body at the bottom (clinical opinion)'], ['Body line', `${o.knees ? 'Knees' : 'Head, trunk, hips and ankles'} in one straight line with the trunk throughout (clinical opinion)`], ['Wrist extension', 'Palms flat; the wrist is bent back about 90 degrees with the forearm vertical (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
    sources: ['kim2016', 'marcolin2015'],
    planted: ['leg_r', 'leg_l'], props: o.knees ? [MAT] : [MAT],
  }, o, { safety: Object.assign({ cautions: ['Wrist pain: use push-up handles or fists, or raise the hands on a bench.', 'Shoulder pain: keep the elbows tucked and shorten the range.'], modify: [], regressions: [], progressions: [] }, o.safety || {}) }));
}

// Fill any empty kinematics cells with a dash (schema wants strings; blank rows look unfinished)
function dashKin(ex) { for (const k of ex.exercise.kinematics) { if (!k.setup) k.setup = '–'; if (!k.peak) k.peak = '–'; } }
const trySet = (ex) => { const set = H.setKin(ex); return (p, f, v) => { try { set(p, f, v); } catch (e) { /* row not present */ } }; };

/* ---------------- knee push-up with staggered hands (copy of b6-14 makeKneePush, per-side hand x) ---------------- */
const dist = (a, b) => V.len(V.sub(a, b));
const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R.DEG;
function stagKneePush({ handZ = 24, kneeZ = 10, kneeLift = 0.5, flarePole = [-1, 0.25, 0.5], dx = 10, bendDeg = 0 } = {}) {
  const A = P.allFours({});
  const Wf = A.Wf, AT = { r: A.AT.r.slice(), l: A.AT.l.slice() }, K = { r: Wf.knee_r.p.slice(), l: Wf.knee_l.p.slice() };
  for (const s of ['r', 'l']) { const dz = (s === 'r' ? kneeZ : -kneeZ) - K[s][2]; K[s][2] += dz; AT[s][2] += dz; K[s][1] += kneeLift; AT[s][1] += kneeLift; AT[s] = AT[s].map((v) => +v.toFixed(3)); K[s] = K[s].map((v) => +v.toFixed(3)); }
  const legC = A.contacts.filter((c) => c.id.startsWith('leg_'));
  const contacts = [Object.assign(L.handContact('r'), { pole: flarePole.slice() }), Object.assign(L.handContact('l'), { pole: [flarePole[0], flarePole[1], -flarePole[2]] }), ...legC];
  const base = clone(A.fours);
  base.ch.hip_r = { flex: 10, abd: 0, rot: 0 }; base.ch.hip_l = { flex: 10, abd: 0, rot: 0 };
  base.root.rot.pitch = -20; base.root.pos = [K.r[0] + 30, 40, 0];
  const Ws0 = clone(L.POSES.standing().pose); delete Ws0.ik; Ws0.ch.knee_r = { flex: 0 }; Ws0.ch.knee_l = { flex: 0 }; Ws0.ch.hip_r = { flex: 0, abd: 0, rot: 0 }; Ws0.ch.hip_l = { flex: 0, abd: 0, rot: 0 }; const Ws = fk(Ws0);
  const BEND0 = sag(V.sub(Ws.hip_l.p, Ws.knee_l.p), trunkDir(Ws));
  function headSc(p, u) {
    p.ch.sc_r = { protract: r1(8 - 7 * u), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
    const f = 3 - 7 * u; p.ch.neck_c7 = { rot: 0, flex: r1(f * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(f * 0.55) };
    ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j) => { p.ch[j] = { rot: 0, flex: 0, latFlex: 0 }; });
    return p;
  }
  const WR0 = (hx) => [r1(hx + dx), r1(B.PALM), handZ], WL0 = (hx) => [r1(hx - dx), r1(B.PALM), -handZ];
  const ikOf = (hx) => ({ arm_r: { target: WR0(hx), weight: 1 }, arm_l: { target: WL0(hx), weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } });
  const midS = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  // the mid-shoulder distance to the mid-hand point stands in for the arm length (both arms share the load)
  const midH = (hx) => [hx, B.PALM, 0];
  function body(hx, { armD, chestY, u }) {
    const p = headSc(clone(base), u);
    p.ik = { leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
    const objs = [
      (W) => [...V.sub(W.knee_r.p, K.r), ...V.sub(W.knee_l.p, K.l)].map((v) => v * 4),
      (W) => [(sag(V.sub(W.hip_l.p, W.knee_l.p), trunkDir(W)) - BEND0 - bendDeg) * 0.4],
    ];
    if (armD != null) objs.push((W) => [(Math.max(dist(W.shoulder_r.p, WR0(hx)), dist(W.shoulder_l.p, WL0(hx))) - armD) * 4]);
    else objs.push((W) => [(B.chestMinY(W) - chestY) * 4]);
    return solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 500, contacts: legC });
  }
  function key(hx, o) {
    const s = body(hx, o);
    let q = s.pose; q.ik = ikOf(hx);
    for (const sd of ['r', 'l']) { q = B.matchLeg(q, sd, contacts); q = B.matchArm(q, sd, contacts); }
    return { pose: q, cost: s.cost };
  }
  const topKey = (hx, { topElbow = 8 } = {}) => key(hx, { armD: L.reach(topElbow), u: 0 });
  function handXFor(shAhead = 0, topElbow = 8) {
    let lo = K.r[0] + 30, hi = K.r[0] + 110;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, W = fk(topKey(m, { topElbow }).pose, contacts), d = midS(W)[0] - m; if (d > shAhead) lo = m; else hi = m; }
    return r1((lo + hi) / 2);
  }
  function stats(p) {
    const W = fk(p, contacts), m = R.measures(W), t = trunkDir(W), hx = (p.ik.arm_r.target[0] + p.ik.arm_l.target[0]) / 2;
    return { elbow: m.elbowR, elbowL: m.elbowL, flare: B.elbowFlare(W, 'r'), wristExt: B.wristExt(W, 'r'), chestY: B.chestMinY(W), shAhead: midS(W)[0] - hx,
      bodyAng: Math.atan2(t[1], t[0]) / R.DEG, bend: sag(V.sub(W.hip_l.p, W.knee_l.p), t) - BEND0, shW: dist(W.shoulder_r.p, W.shoulder_l.p), kneeErr: Math.max(dist(W.knee_r.p, K.r), dist(W.knee_l.p, K.l)) };
  }
  const ease = (f) => f * f * (3 - 2 * f);
  function rep(hx, { topElbow = 8, botChest = 8, T, nDown = 6, nUp = 4 }) {
    const top = topKey(hx, { topElbow }).pose, cTop = B.chestMinY(fk(top, contacts)), cBot = botChest;
    const poses = { top, bottom: key(hx, { chestY: cBot, u: 1 }).pose };
    const t0 = T.hold, t1 = t0 + T.down, t2 = t1 + T.pause, t3 = t2 + T.up;
    const keyframes = [{ t: 0, pose: 'top' }, { t: t0, pose: 'top' }];
    for (let i = 1; i < nDown; i++) { const u = ease(i / nDown), nm = `down${i}`; poses[nm] = key(hx, { chestY: cTop + (cBot - cTop) * u, u }).pose; keyframes.push({ t: +(t0 + (T.down * i) / nDown).toFixed(3), pose: nm }); }
    keyframes.push({ t: t1, pose: 'bottom' });
    poses.bottomHold = key(hx, { chestY: cBot + 0.4, u: 1 }).pose;
    keyframes.push({ t: +((t1 + t2) / 2).toFixed(3), pose: 'bottomHold' }, { t: t2, pose: 'bottom' });
    for (let i = 1; i < nUp; i++) { const u = 1 - ease(i / nUp), nm = `up${i}`; poses[nm] = key(hx, { chestY: cTop + (cBot - cTop) * u, u }).pose; keyframes.push({ t: +(t2 + (T.up * i) / nUp).toFixed(3), pose: nm }); }
    keyframes.push({ t: t3, pose: 'top' }, { t: T.D, pose: 'top' });
    return { poses, keyframes };
  }
  // sweep: planted wrists / ankles (weight-1 frames), knee drift, floor
  function sweep(ex, n = 600) {
    const tl = R.buildTimeline(ex), out = { slide: 0, knee: 0, floor: 1e9 };
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * ex.timeline.duration, pose = tl.pose(t), W = R.evalPose(rig, pose, contacts);
      for (const c of contacts) { const k = pose.ik[c.id]; if (k && (k.weight ?? 1) >= 0.999) out.slide = Math.max(out.slide, dist(W[c.chain[2]].p, k.target)); }
      out.knee = Math.max(out.knee, dist(W.knee_r.p, K.r), dist(W.knee_l.p, K.l));
      const f = L.shapeMinY(W); if (f.y < out.floor) { out.floor = f.y; out.floorAt = [f.id, +t.toFixed(2)]; }
    }
    for (const k of ['slide', 'knee', 'floor']) out[k] = +out[k].toFixed(3);
    return out;
  }
  return { contacts, AT, K, base, key, topKey, rep, stats, sweep, handXFor, WR0, WL0, ikOf, chestMinY: B.chestMinY };
}

// planted-contact slide over the loop, counted only while the contact's weight is 1 (free limbs are ignored)
function plantSlide(ex, contacts, n = 600) {
  const tl = R.buildTimeline(ex); let out = { slide: 0, at: null };
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * ex.timeline.duration, pose = tl.pose(t), W = R.evalPose(rig, pose, contacts);
    for (const c of contacts) { const k = pose.ik && pose.ik[c.id]; if (k && (k.weight ?? 1) >= 0.999) { const d = dist(W[c.chain[2]].p, k.target); if (d > out.slide) out = { slide: +d.toFixed(3), at: [c.id, +t.toFixed(2)] }; } }
  }
  return out;
}
/* ---------------- push-ups with a leg action at the top ---------------- */
const CB = require('./core-b');
// Free leg s of a planted pose: channels set to st = { flex, abd, rot, knee, dorsi } (missing values from the base), weight 0
function legPose(base, s, st) {
  const q = clone(base), h0 = base.ch[`hip_${s}`];
  q.ch[`hip_${s}`] = { flex: r1(st.flex ?? h0.flex), abd: r1(st.abd ?? h0.abd ?? 0), rot: r1(st.rot ?? h0.rot ?? 0) };
  q.ch[`knee_${s}`] = { flex: r1(st.knee ?? base.ch[`knee_${s}`].flex) }; q.ch[`ankle_${s}`] = { dorsi: r1(st.dorsi ?? base.ch[`ankle_${s}`].dorsi) };
  q.ik = clone(base.ik); q.ik[`leg_${s}`].weight = 0;
  return q;
}
const lerpLeg = (a, b, f) => { const o = {}; for (const k of ['flex', 'abd', 'rot', 'knee', 'dorsi']) o[k] = a[k] + (b[k] - a[k]) * f; return o; };
const legOf = (p, s) => ({ flex: p.ch[`hip_${s}`].flex, abd: p.ch[`hip_${s}`].abd || 0, rot: p.ch[`hip_${s}`].rot || 0, knee: p.ch[`knee_${s}`].flex, dorsi: p.ch[`ankle_${s}`].dorsi });
// Two push-up reps, each followed by an action: rep = F.rep result (keyframes from 0, ending at the top at T.D);
// act = { name: pose } for the right side; seq = [[fraction of the action window, name | null (top)], ...];
// ph = phase ends [setup, lower, press, actR, lower2, press2, actL, reset]. The left action is the mirror image.
function twoRepsWithSeq(rep, act, seq, ph) {
  const poses = Object.assign({}, rep.poses);
  for (const [k, p] of Object.entries(act)) { poses[`${k}R`] = p; const m = CB.mirror(p); poses[`${k}L`] = m; }
  const kfs = [];
  const add = (t, pose) => { if (!kfs.length || t > kfs[kfs.length - 1].t + 1e-3) kfs.push({ t: +t.toFixed(3), pose }); };
  const D1 = rep.keyframes[rep.keyframes.length - 1].t;
  for (const k of rep.keyframes) add(k.t, k.pose);
  const run = (t0, t1, s) => { const d = t1 - t0; for (const [f, n] of seq) add(t0 + d * f, n ? `${n}${s}` : 'top'); add(t1, 'top'); };
  run(D1, ph[3], 'R');
  for (const k of rep.keyframes) if (k.t > 0) add(ph[3] + k.t, k.pose);
  run(ph[3] + D1, ph[6], 'L');
  add(ph[7], 'top');
  return { poses, keyframes: kfs };
}
// Loop probe for free legs: lowest point of the free leg's shank / foot, and the smallest gap from the free leg to the
// other leg and to the trunk / arms (rig shapes; negative = overlap)
const B620 = require('./b6-20');
function legProbe(ex, contacts, n = 400) {
  const tl = R.buildTimeline(ex), out = { footMin: 1e9, legGap: 1e9, bodyGap: 1e9 };
  const LEG = (s) => [`thigh_${s}`, `shank_${s}`, `calf_${s}`, `foot_${s}`].filter((id) => rig.shapes.some((x) => x.id === id));
  const BODY = ['chest', 'abdomen', 'ribcage', 'upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l', 'head'].filter((id) => rig.shapes.some((x) => x.id === id));
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * ex.timeline.duration, pose = tl.pose(t), W = R.evalPose(rig, pose, contacts);
    for (const s of ['r', 'l']) {
      if (!pose.ik[`leg_${s}`] || pose.ik[`leg_${s}`].weight > 0.999) continue;
      const o = s === 'r' ? 'l' : 'r';
      out.footMin = Math.min(out.footMin, ...[`foot_${s}`, `shank_${s}`].map((id) => H.bottomOf(W, id)));
      const lg = B620.shapeGap(W, LEG(s).filter((x) => !/^thigh/.test(x)), LEG(o)).d; if (lg < out.legGap) { out.legGap = lg; out.legAt = +t.toFixed(2); }
      const bg = B620.shapeGap(W, LEG(s), BODY).d; if (bg < out.bodyGap) { out.bodyGap = bg; out.bodyAt = +t.toFixed(2); }
    }
  }
  for (const k of ['footMin', 'legGap', 'bodyGap']) out[k] = +out[k].toFixed(2);
  return out;
}

// Planted push-up top pose with the hips raised dh cm (a small pike while one leg is free): root x / y / pitch solved so
// both shoulders keep their straight-arm distance to the planted hands and the support foot (side o) stays within reach;
// arms and the support leg refitted to their contacts (B.matchArm / matchLeg). free: the free leg side.
function hipsUp(F, top, free, dh) {
  if (!dh) return top;
  const o = free === 'r' ? 'l' : 'r', W0 = fk(top, F.contacts), y0 = W0.pelvis.p[1];
  const HT = { r: top.ik.arm_r.target, l: top.ik.arm_l.target }, AO = top.ik[`leg_${o}`].target;
  const arm = { r: dist(W0.shoulder_r.p, HT.r), l: dist(W0.shoulder_l.p, HT.l) }, legD = dist(W0[`hip_${o}`].p, AO);
  const p = clone(top); p.ik[`leg_${free}`].weight = 0;
  const objs = [(W) => ['r', 'l'].map((s) => (dist(W[`shoulder_${s}`].p, HT[s]) - arm[s]) * 6), (W) => [(W.pelvis.p[1] - y0 - dh) * 2], (W) => [Math.max(0, dist(W[`hip_${o}`].p, AO) - legD + 0.3) * 6]];
  let q = solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 400 }).pose;
  q.ik = clone(top.ik); q.ik[`leg_${free}`].weight = 0;
  for (const s of ['r', 'l']) q = B.matchArm(q, s, F.contacts);
  q = B.matchLeg(q, o, F.contacts);
  return q;
}

// Phase ends for two reps + two actions: T (push-up timing), A (action seconds), tail (reset seconds)
function twoRepPh(T, A, tail = 0.3) { const t3 = T.hold + T.down + T.pause + T.up; return [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + tail].map((v) => +v.toFixed(2)); }
// Floor push-up with a right-leg action after rep 1 and the mirrored left action after rep 2.
// cfg: { meta, T, ph, keys: { name: { leg: {flex, abd, rot, knee, dorsi} (absolute, missing = plank), dh, roll } }, seq,
//        handX, handZ, botChest, kin(set, ctx), lim: { footMin, legGap, bodyGap } }
function legPushUp(cfg) {
  const { makePush } = require('./push');
  const { meta, T, ph } = cfg, ID = meta.exercise.id;
  const HAND_X = cfg.handX ?? 46, HAND_Z = cfg.handZ ?? 24, BOT = cfg.botChest ?? 11;
  const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: cfg.ankleZ ?? 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
  const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT, T });
  const top = rep.poses.top, L0 = legOf(top, 'r');
  const act = {};
  for (const [n, k] of Object.entries(cfg.keys)) {
    let base = hipsUp(F, top, 'r', k.dh || 0);
    if (k.roll) { // pelvis and trunk roll toward the free leg side about the long axis (+ = right side up), planted limbs refitted
      base = clone(base); base.root.rot = Object.assign({}, base.root.rot, { roll: r1((base.root.rot.roll || 0) + k.roll) }); if (k.shift) base.root.pos[2] = r1(base.root.pos[2] + k.shift);
      for (const s of ['r', 'l']) base = B.matchArm(base, s, F.contacts); base = B.matchLeg(base, 'l', F.contacts);
    }
    act[n] = legPose(base, 'r', Object.assign({}, L0, k.leg));
  }
  const { poses, keyframes } = twoRepsWithSeq(rep, act, cfg.seq, ph);
  const ex = H.module_(meta, F.contacts, poses, keyframes);
  X.wrapPoses(ex.poses);
  const st = F.stats(top), bot = F.stats(rep.poses.bottom), lp = legProbe(ex, F.contacts), ps = plantSlide(ex, F.contacts);
  const set = trySet(ex);
  X.pushKin(set, st, bot, { T, botNote: `chest ${BOT} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm)` });
  if (cfg.kin) cfg.kin(set, { F, top, act, L0, st, bot, fk: (p) => fk(p, F.contacts) });
  dashKin(ex);
  ex.checks.plantedContacts = ['arm_r', 'arm_l'];
  const pk = X.fitMeasure(ex, cfg.measure || 'trunkFlexion');
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  probe ${JSON.stringify(lp)} slide ${JSON.stringify(ps)} peak ${pk.toFixed(1)}`);
  X.finishChecks(ex, ID, { slide: ps.slide, floor: 0 });
  const lim = Object.assign({ footMin: -0.3, legGap: -0.3, bodyGap: -0.5 }, cfg.lim || {});
  if (lp.footMin < lim.footMin || lp.legGap < lim.legGap || lp.bodyGap < lim.bodyGap) { console.error(`FAIL ${ID}: free leg clearance`, JSON.stringify(lp)); process.exitCode = 1; }
  return { ex, F, act, top };
}

/* ---------------- step-up with a high knee drive (author-step-up.js keys, single.js family) ---------------- */
// Stand facing a 40 cm box; right foot onto the box, drive up through it; the left knee drives up to about hip height
// (standing tall on the right leg on the box, short hold), then the left foot steps back down to the floor behind and the
// right foot follows. opt: { arms(p) arm setter (default hands on hips), stick: prop to add, kneeX, kneeLift }
function stepUpKnee(meta, opt = {}) {
  const { makeSingle, com, dorsiOf } = require('./single');
  const F = makeSingle({ toe: 6, half: 9 });
  const box = meta.props.find((p) => p.kind === 'box');
  const BH = box.size[1], EDGE = box.center[0] - box.size[0] / 2, BX = EDGE + 11, BALL_L = 7.8;
  const ARMS = opt.arms || F.handsOnHips;
  const fl = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
  const ON_BOX = fl(BX, 9, { lift: BH }), FLOOR_R = fl(0, 9), FLOOR_L = fl(0, -9);
  const sp = (root, pitch, feet, spine = { l5: -2, t12: 0, t6: 0 }) => ({ root, pitch, spine, feet, arms: ARMS });
  const P = (s) => { const q = F.pose(Object.assign({}, s, { arms: ARMS })); return q; };
  const knee = (s) => (W) => [(F.kneeOf(W, s[0]) - s[1]) * 0.5];
  const dorsi = (side, d) => (W) => [(dorsiOf(W, side) - d) * 0.5];
  const onLeft = (rf, kneeL = 5, pitch = -3) => F.balanceTall(sp([2, 88, -6], pitch, { l: FLOOR_L, r: rf }), { knee: kneeL, side: 'l', cx: 4, cz: -9 });
  const onBoxTall = (lf, kneeR = 4, pitch = -3) => F.balanceTall(sp([BX - 4, 125, 6], pitch, { r: ON_BOX, l: lf }), { knee: kneeR, cx: BX + 4, cz: 9 });
  const onBox = (lf, kneeR, pitch, d) => F.solve(sp([BX - 6, 110, 8], pitch, { r: ON_BOX, l: lf }), ['root.0', 'root.1', 'root.2'],
    [knee(['r', kneeR]), d == null ? (W) => [(com(W)[0] - BX - 3) * 0.5] : dorsi('r', d), (W) => [com(W)[2] - 9]]);
  const split = (pitch, dR, lf = FLOOR_L) => {
    const kl = lf.c === 'ball' ? 4 : 7, at = (x) => F.rootY(sp([x, 90, 0], pitch, { r: ON_BOX, l: lf }), kl, 'l');
    let a = -15, b = 40, s2;
    for (let i = 0; i < 30; i++) { const x = (a + b) / 2; s2 = at(x); if (dorsiOf(F.fk(F.build(s2)), 'r') < dR) a = x; else b = x; }
    return at(r1((a + b) / 2));
  };
  const mixRoot = (a, b, f) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine });
  const rollL = (base, pitch) => Object.assign(clone(base), { arms: ARMS, feet: { r: ON_BOX, l: { c: 'roll', pitch, ballX: F.BALL_X, z: -9 } } });
  const standOn = (x, lift) => { let s2 = sp([x - 2, 88 + lift, 0], 0, { r: fl(x, 9, { lift }), l: fl(x, -9, { lift }) }, { l5: 0, t12: 0, t6: 0 });
    for (let i = 0; i < 6; i++) { s2 = F.rootY(s2, 4); s2.root[0] = r1(s2.root[0] - (com(F.fk(P(s2)))[0] - x - 4)); } return F.rootY(s2, 4); };
  const stand = standOn(0, 0);
  const S = {};
  S.plant = split(-16, 26);
  S.pushA = split(-20, 30, { c: 'ball', x: BALL_L, z: -9 });
  S.pushRoll = rollL(mixRoot(S.plant, S.pushA, 0.25), 16); S.pushRoll2 = rollL(mixRoot(S.plant, S.pushA, 0.5), 32); S.pushRoll3 = rollL(mixRoot(S.plant, S.pushA, 0.75), 47);
  S.pushA = rollL(S.pushA, 56);
  S.drive = onBox(fl(4, -9, { lift: 9, w: 0, pitch: 25 }), 55, -18, 31);
  S.leftUp = onBoxTall(fl(26, -9, { lift: 50, w: 0, pitch: 12 }), 10, -6);
  const KX = opt.kneeX ?? (BX + 30), KL = opt.kneeLift ?? (BH + 44);
  S.knee = onBoxTall(fl(KX, -9, { lift: KL, w: 0, pitch: 25 }), 4, -2);       // left knee at about hip height, toes down
  S.kneeH = onBoxTall(fl(KX + 1, -9, { lift: KL + 1.5, w: 0, pitch: 25 }), 4, -2);
  S.leftBack = onBoxTall(fl(4, -9, { lift: BH + 9, w: 0, pitch: 12 }), 18, -10);
  S.reach = onBox(fl(6, -9, { lift: 16, w: 0, pitch: 45 }), 78, -30, 32);
  S.touch = split(-34, 27, { c: 'ball', x: BALL_L, z: -9 });
  S.back = split(-18, 25);
  S.rLift = onLeft(fl(BX - 4, 9, { lift: BH + 3, w: 0, pitch: 8 }), 6, -8);
  S.rBack = onLeft(fl(3, 9, { lift: BH, w: 0, pitch: 38 }), 6, -5);
  S.rPre = onLeft(fl(0, 9, { lift: 0.8, w: 0 }), 5, -2);
  S.rHigh = onLeft(fl(18, 9, { lift: BH + 9, w: 0, pitch: 10 }), 6, -6);
  S.rUp = onLeft(fl(6, 9, { lift: 14, w: 0, pitch: 15 }), 5, -4);
  S.rPrePlant = onLeft(fl(BX - 1, 9, { lift: BH + 1.2, w: 0, pitch: 0 }), 7, -10);
  const poses = { stand: P(stand) };
  for (const [k, s2] of Object.entries(S)) poses[k] = P(s2);
  poses.roll1 = P(rollL(mixRoot(S.touch, S.back, 0.25), 46)); poses.roll2 = P(rollL(mixRoot(S.touch, S.back, 0.5), 31)); poses.roll3 = P(rollL(mixRoot(S.touch, S.back, 0.75), 15));
  poses.touch = P(rollL(S.touch, 60));
  const keyframes = [
    { t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 0.98, pose: 'rUp' }, { t: 1.16, pose: 'rHigh' }, { t: 1.32, pose: 'rPrePlant' }, { t: 1.45, pose: 'plant' },
    { t: 1.6, pose: 'plant' }, { t: 1.66, pose: 'pushRoll' }, { t: 1.72, pose: 'pushRoll2' }, { t: 1.78, pose: 'pushRoll3' }, { t: 1.84, pose: 'pushA' }, { t: 2.0, pose: 'drive' }, { t: 2.25, pose: 'leftUp' }, { t: 2.5, pose: 'knee' },
    { t: 3.1, pose: 'kneeH' }, { t: 3.3, pose: 'knee' }, { t: 3.75, pose: 'leftBack' }, { t: 4.3, pose: 'reach' }, { t: 4.5, pose: 'touch' }, { t: 4.58, pose: 'roll1' }, { t: 4.66, pose: 'roll2' }, { t: 4.74, pose: 'roll3' },
    { t: 4.85, pose: 'back' }, { t: 5.05, pose: 'rLift' }, { t: 5.27, pose: 'rBack' }, { t: 5.45, pose: 'rPre' }, { t: 5.6, pose: 'stand' }, { t: 6.4, pose: 'stand' }];
  const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: clone(meta.props), contacts: F.contacts,
    timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };
  if (opt.stick) ex.props.push(opt.stick);
  const rep = F.report(ex);
  const W = (k) => F.fk(poses[k]);
  return { ex, rep, F, poses, W, BH, EDGE, BX, com };
}

module.exports = { stepUpKnee, twoRepPh, legPushUp, hipsUp, legPose, lerpLeg, legOf, twoRepsWithSeq, legProbe, plantSlide, spec, pushSpec, MAT, NOTE, dashKin, trySet, stagKneePush, dist, trunkDir, sag };
