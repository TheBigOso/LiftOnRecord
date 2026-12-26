// Batch 8, package b8-60: shared helpers for the b8-60 authors.
//  - derive(srcId, spec, mod): clone an existing module's meta (build/meta/<srcId>.json) into a new id with its own name,
//    aliases and movement reference reference (movement reference only; the page could not be read), then apply mod(m) for the
//    exercise-specific text (cues, mistakes, kinematics norms, phases). Writes build/meta/<id>.json and returns it.
//  - cues(m, list) / mistakes(m, list) / kin(m, list): replace those blocks from compact arrays.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { clone } = L;

const LISTING = 'Catalog entry only (the page could not be read; blocked by the proxy). Movement from the exercise name and standard coaching.';
function derive(srcId, spec, mod) {
  const m = clone(JSON.parse(fs.readFileSync(path.join(__dirname, `../meta/${srcId}.json`), 'utf8')));
  const e = m.exercise;
  const num = (spec.url.match(/\/(\d+)-/) || [])[1] || '';
  const kind = /animated-gifs/.test(spec.url) ? 'animated GIF' : 'video';
  e.id = spec.id; e.name = spec.name; e.aliases = spec.aliases || [];
  e.reference = { source: '', productRef: num, title: spec.name, url: spec.url, listing: LISTING, note: '' };
  e.sources = e.sources.filter((s) => s.id !== 'movement-reference');
  e.sources.unshift({ id: 'movement-reference', title: `${spec.name}, ${kind} (movement reference)`, url: spec.url });
  for (const k of ['bodyPart', 'secondaryBodyParts', 'equipment', 'difficulty', 'mechanics', 'plane', 'laterality', 'authoredSide', 'muscles', 'breathing', 'muscleNotes']) if (spec[k] !== undefined) e[k] = spec[k];
  if (spec.rx) e.prescription = Object.assign(e.prescription || {}, spec.rx);
  if (spec.cues) cues(m, spec.cues);
  if (spec.mistakes) mistakes(m, spec.mistakes);
  if (spec.kin) kin(m, spec.kin);
  if (spec.safety) e.safety = Object.assign(e.safety, spec.safety);
  if (spec.camera) m.camera.default = spec.camera;
  if (spec.props !== undefined) m.props = spec.props;
  if (mod) mod(m);
  // keep activation and notes in step with the muscle lists: drop strays, give a missing muscle a scaled copy of a
  // stabilizer curve (illustrative)
  const mus = Object.values(e.muscles).flat(), act = m.activation;
  for (const k of Object.keys(act)) if (!mus.includes(k)) delete act[k];
  const ref = act.core || act[e.muscles.stabilizer?.find((x) => act[x])] || Object.values(act)[0];
  for (const k of mus) if (!act[k]) act[k] = ref.map(([t, v]) => [t, +(v * 0.9).toFixed(2)]);
  for (const k of Object.keys(e.muscleNotes || {})) if (!mus.includes(k) && !mus.includes(`${k}_r`)) delete e.muscleNotes[k];
  // every kinematics row starts blank; the author fills setup / peak
  for (const k of e.kinematics) { k.setup = k.setup || ''; k.peak = k.peak || ''; }
  fs.writeFileSync(path.join(__dirname, `../meta/${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
// list: [phaseId, text] ; phases point at the first cue of their phase id when theirs is replaced
function cues(m, list) {
  m.exercise.cues = list.map(([phase, text], i) => ({ id: `c${i + 1}`, phase, text }));
  for (const ph of m.timeline.phases) { const c = m.exercise.cues.find((x) => x.phase === ph.id); ph.cue = c ? c.id : 'c1'; }
}
function mistakes(m, list) { m.exercise.mistakes = list.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix })); }
// list: [measure, norm, sources?]
function kin(m, list) { m.exercise.kinematics = list.map(([measure, norm, sources]) => ({ measure, setup: '', peak: '', norm, sources: sources || [] })); }


/* =====================================================================================================================
   floorDip(meta, opt): triceps dip with the palms on the floor behind the hips (a copy of g3-benches.handsBehindDip's
   floor branch, surfaceH 0, copied so the shared family stays untouched) with two extras:
     opt.lift = { up }    the right leg is held straight off the floor (contact weight 0), its foot `up` cm above the
                          left knee's height... solved per key as an ankle height (single-leg floor dip)
     opt.table = true     after each dip the hips drive up into a reverse table top (thighs and trunk level, shins
                          upright, arms straight) and lower again; the feet are planted far enough out for both
   Keyframes follow the meta phases: setup, lower, bottom, press, (bridge, hold, drop), reset.
   ===================================================================================================================== */
const { R, V, Q, r1, rig } = L;
const H = require('./hips');
const T3b = require('./b3-triceps');
const dg = (v) => `≈${Math.round(v)}°`;
function fail(id, list) {
  const f = list.filter(([ok]) => !ok).map(([, m]) => m);
  if (f.length) { console.error(`FAIL ${id}: ${f.join('; ')}`); process.exitCode = 1; } else console.log(`OK ${id}`);
}
function floorDip(meta, opt = {}) {
  const id = meta.exercise.id, SH = 0, EDGE = 0, PALM = 2.6, HZ = opt.hz ?? 22;
  const FPITCH = 0, A_CORNER = 8;
  const handQ = (sd) => Q.mul(Q.axis([0, 1, 0], (opt.fingerYaw ?? 0) * (sd === 'r' ? -1 : 1)), Q.mul(Q.axis([0, 0, 1], -FPITCH), sd === 'r' ? L.handRotR : L.handRotL));
  const a = FPITCH * R.DEG, pal = [EDGE - A_CORNER * Math.cos(a), SH + A_CORNER * Math.sin(a)], WRIST = [r1(pal[0] + PALM * Math.sin(a)), r1(pal[1] + PALM * Math.cos(a))];
  const BACK = opt.back ?? 3, FOOT_X = opt.footX ?? 50, FOOT_Z = opt.footZ ?? 13, TOP_FLEX = 8;
  const HAND = { r: [WRIST[0], WRIST[1], HZ], l: [WRIST[0], WRIST[1], -HZ] };
  const FY = L.ANKLE_H;
  const FOOT = { r: [FOOT_X, FY, FOOT_Z], l: [FOOT_X, FY, -FOOT_Z] };
  const POLE = [-1, 0, 0.3];
  const contacts = [Object.assign(H.handC('r', POLE), { handRot: H.qArr(handQ('r')) }), Object.assign(H.handC('l', [POLE[0], POLE[1], -POLE[2]]), { handRot: H.qArr(handQ('l')) }), H.legC('r', { pole: [1, 0.2, 0.15], rot: H.footQ(0, -6) }), H.legC('l', { pole: [1, 0.2, -0.15], rot: H.footQ(0, 6) })];
  const legOf = (sd) => contacts.find((c) => c.id === `leg_${sd}`), armOf = (sd) => contacts.find((c) => c.id === `arm_${sd}`);
  const SC = { protract: -18, elevate: -4 };
  const base = (() => { const pp = L.POSES.standing().pose; delete pp.ik;
    Object.assign(pp.ch, { spine_l5: { rot: 0, flex: 4, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: -2, latFlex: 0 }, neck_c7: { rot: 0, flex: 4 }, head_c1: { rot: 0, flex: 2 },
      sc_r: clone(SC), sc_l: clone(SC), hip_r: { flex: opt.hip ?? 85, abd: 4, rot: 0 }, hip_l: { flex: opt.hip ?? 85, abd: 4, rot: 0 }, knee_r: { flex: opt.knee ?? 90 }, knee_l: { flex: opt.knee ?? 90 } }); return pp; })();
  const trunkLean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.neck_c7.p[0] - W.pelvis.p[0]);
  const rearX = (W) => Math.min(...['buttock_r', 'buttock_l', 'pelvis'].map((sid) => T3b.extremePt(W, T3b.shapeOf(sid), [-1, 0, 0])[0]));
  const seatOf = (W) => Math.min(H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'pelvis'));
  const third = (shY) => (W) => [(seatOf(W) - Math.max(1, opt.seatTop - Math.max(0, (opt.sh0 ?? 52) - shY) * (opt.seatK ?? 1.4))) * 1.5];
  const rootFor = (shY) => L.solvePose(clone(base), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(rearX(W) - (EDGE + BACK)) * 3], third(shY), (W) => [(W.shoulder_r.p[1] - shY) * 3]], { iters: 300 }).pose;
  const ARM_G = (sd) => [{ [`shoulder_${sd}`]: { plane: -50, elev: 30, axial: 0 }, [`elbow_${sd}`]: { flex: 30 }, [`wrist_${sd}`]: { pron: 0, flex: -80, dev: 0 } }, { [`shoulder_${sd}`]: { plane: -55, elev: 70, axial: 40 }, [`elbow_${sd}`]: { flex: 90 }, [`wrist_${sd}`]: { pron: 0, flex: -80, dev: 0 } }];
  function fitAll(pp, legs = ['r', 'l']) {
    pp.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 }, leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
    for (const sd of legs) pp = H.fitLeg(pp, sd, legOf(sd), FOOT[sd], { rot: 0, abd: 4, handRot: legOf(sd).handRot });
    for (const sd of ['r', 'l']) { pp = H.fitArm(pp, sd, armOf(sd), HAND[sd], ARM_G(sd)); pp[`__cost_${sd}`] = pp.__cost; delete pp.__cost; }
    return pp;
  }
  // free right leg: straight, its ankle `up` cm above the floor (hip flexion solved), contact weight 0
  function liftLeg(pp) {
    if (!opt.lift) return pp;
    pp.ch.knee_r = { flex: opt.lift.knee ?? 4 }; pp.ch.ankle_r = { dorsi: opt.lift.dorsi ?? -25 }; pp.ch.hip_r = { flex: 60, abd: 2, rot: 0 };
    const s = L.solvePose(pp, ['ch.hip_r.flex'], [(W) => [(W.ankle_r.p[1] - opt.lift.up) * 1]], { iters: 200 }).pose;
    pp.ch.hip_r.flex = r1(s.ch.hip_r.flex);
    pp.ik.leg_r.weight = 0;
    return pp;
  }
  const poseFor = (shY) => liftLeg(fitAll(rootFor(shY), opt.lift ? ['l'] : ['r', 'l']));
  const armDist = (shY) => { const W = L.fk(rootFor(shY)); return V.len(V.sub(W.shoulder_r.p, HAND.r)); };
  let lo = SH + 38, hi = SH + 60, shTop = SH + 50;
  for (let i = 0; i < 40; i++) { shTop = (lo + hi) / 2; if (armDist(shTop) > L.reach(TOP_FLEX)) hi = shTop; else lo = shTop; }
  lo = shTop - 45; hi = shTop - 5; let shBot = shTop - 20;
  const lowEnough = (shY) => { const W = L.fk(Object.assign(rootFor(shY), { ik: { arm_r: { target: HAND.r, weight: 1 } } }), contacts); return W.elbow_r.p[1] >= W.shoulder_r.p[1] || (opt.minHip != null && seatOf(W) <= opt.minHip); };
  for (let i = 0; i < 30; i++) { shBot = (lo + hi) / 2; if (!lowEnough(shBot)) hi = shBot; else lo = shBot; }
  shTop = r1(shTop); shBot = r1(shBot);
  const ease = T3b.ease, at = (u) => poseFor(shTop + (shBot - shTop) * u);
  const poses = { top: at(0), d1: at(ease(0.25)), d2: at(ease(0.5)), d3: at(ease(0.75)), bottom: at(1) };
  // reverse table top: trunk level with the thighs, arms straight; blends from the top pose
  if (opt.table) {
    const W0 = L.fk(poses.top, contacts);
    const elevOf = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], Math.abs(W.neck_c7.p[0] - W.pelvis.p[0])) / R.DEG;
    const thl = V.len(rig.byId.knee_r.offset), shl = V.len(rig.byId.ankle_r.offset);
    const legD = (k) => Math.sqrt(thl * thl + shl * shl + 2 * thl * shl * Math.cos(k * R.DEG));
    const E0 = elevOf(W0), D0 = V.len(V.sub(W0.hip_r.p, FOOT.r)), D1 = legD(opt.tableKnee ?? 90);
    const tt = (f) => {
      const pp = clone(poses.top);
      for (const sd of ['r', 'l']) pp.ch[`hip_${sd}`] = { flex: r1(poses.top.ch[`hip_${sd}`].flex * (1 - f)), abd: 4, rot: 0 };
      const sol = L.solvePose(pp, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
        (W) => [(V.len(V.sub(W.shoulder_r.p, HAND.r)) - L.reach(TOP_FLEX)) * 4],
        (W) => [(elevOf(W) - (E0 + ((opt.tableElev ?? 4) - E0) * f)) * 0.5],
        (W) => [(V.len(V.sub(W.hip_r.p, FOOT.r)) - (D0 + (D1 - D0) * f)) * 3],
      ], { iters: 400 }).pose;
      return liftLeg(fitAll(sol));
    };
    poses.b1 = tt(ease(0.25)); poses.b2 = tt(ease(0.5)); poses.b3 = tt(ease(0.75)); poses.table = tt(1);
  }
  const costs = Object.values(poses).map((pp) => Math.max(pp.__cost_r, pp.__cost_l)); Object.values(poses).forEach((pp) => { delete pp.__cost_r; delete pp.__cost_l; });
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
  const at2 = (pid, f) => +(ph[pid].start + (ph[pid].end - ph[pid].start) * f).toFixed(3);
  const kf = [['top', 0], ['top', at2('lower', 0)], ['d1', at2('lower', 0.3)], ['d2', at2('lower', 0.55)], ['d3', at2('lower', 0.8)], ['bottom', at2('lower', 1)], ['bottom', at2('bottom', 1)],
    ['d3', at2('press', 0.25)], ['d2', at2('press', 0.5)], ['d1', at2('press', 0.75)], ['top', at2('press', 1)]];
  if (opt.table) kf.push(['b1', at2('bridge', 0.3)], ['b2', at2('bridge', 0.55)], ['b3', at2('bridge', 0.8)], ['table', at2('bridge', 1)], ['table', at2('hold', 1)], ['b3', at2('drop', 0.2)], ['b2', at2('drop', 0.45)], ['b1', at2('drop', 0.7)], ['top', at2('drop', 1)]);
  kf.push(['top', meta.timeline.duration]);
  const ex = H.module_(meta, contacts, poses, kf.map(([pose, t]) => ({ t, pose })));
  ex.props = [{ id: 'mat', kind: 'mat', center: [opt.table ? 30 : 20, 0, 0], size: [opt.table ? 200 : 180, 1, 60] }];
  const planted = opt.lift ? ['arm_r', 'arm_l', 'leg_l'] : ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
  ex.checks.plantedContacts = planted;
  const pr = { face: 1e9, seat: 1e9, liftLow: 1e9 };
  const rep = H.loopReport(ex, { planted, probe: (W) => {
    pr.face = Math.min(pr.face, rearX(W) - EDGE);
    pr.seat = Math.min(pr.seat, seatOf(W));
    if (opt.lift) pr.liftLow = Math.min(pr.liftLow, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'));
  } });
  const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
  const shExt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return V.angle(ua, V.scale(t, -1)) * (V.dot(ua, [1, 0, 0]) < 0 ? 1 : -1); };
  const uaTilt = (W) => Math.asin(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p))[1]) / R.DEG;
  const set = H.setKin(ex);
  const has = (p) => ex.exercise.kinematics.some((x) => x.measure.startsWith(p));
  set('Elbow flexion', 'setup', `${dg(T3b.elbowOf(Wt, 'r'))} (straight, not locked)`); set('Elbow flexion', 'peak', `${dg(T3b.elbowOf(Wb, 'r'))} at the bottom`);
  if (has('Shoulder extension')) { set('Shoulder extension', 'setup', `${dg(shExt(Wt))} (upper arm behind the trunk line)`); set('Shoulder extension', 'peak', `${dg(shExt(Wb))} at the bottom`); }
  if (has('Upper arm')) { set('Upper arm angle to the floor', 'setup', `${dg(-uaTilt(Wt))} (arm pointing down and back)`); set('Upper arm angle to the floor', 'peak', `${dg(-uaTilt(Wb))} at the bottom`); }
  const travel = V.len(V.sub(Wt.pelvis.p, Wb.pelvis.p));
  set('Hip travel', 'setup', `Buttocks ${Math.round(seatOf(Wt))} cm off the floor with straight arms`); set('Hip travel', 'peak', `${Math.round(travel)} cm down in the dip (buttocks ${Math.round(pr.seat)} cm off the floor at the lowest)`);
  const info = { shTop, shBot, travel: r1(travel), elbow: [r1(T3b.elbowOf(Wt, 'r')), r1(T3b.elbowOf(Wb, 'r'))], cost: +Math.max(...costs).toExponential(1), slide: rep.slide, floor: rep.floor, face: r1(pr.face), seat: r1(pr.seat) };
  let tableTravel = 0;
  if (opt.table) {
    const Wtt = L.fk(poses.table, contacts);
    const level = Math.atan2(Wtt.neck_c7.p[1] - Wtt.pelvis.p[1], Math.abs(Wtt.neck_c7.p[0] - Wtt.pelvis.p[0])) / R.DEG;
    const thigh = Math.atan2(Wtt.knee_r.p[1] - Wtt.hip_r.p[1], Wtt.knee_r.p[0] - Wtt.hip_r.p[0]) / R.DEG;
    tableTravel = V.len(V.sub(Wtt.pelvis.p, Wt.pelvis.p));
    Object.assign(info, { tableLevel: r1(level), thigh: r1(thigh), knee: poses.table.ch.knee_r.flex, hipT: poses.table.ch.hip_r.flex, tableTravel: r1(tableTravel) });
    if (has('Table top')) { set('Table top', 'setup', 'Hips low between the hands and feet'); set('Table top', 'peak', `Trunk ${dg(level)} from level, thighs ${dg(thigh)} from level, knees ${dg(poses.table.ch.knee_r.flex)}; hips ${Math.round(Wtt.hip_r.p[1])} cm off the floor`); }
  }
  if (opt.lift) { info.liftLow = r1(pr.liftLow); if (has('Raised leg')) { set('Raised leg', 'setup', `Right leg straight, foot ${Math.round(Wt.ankle_r.p[1])} cm off the floor`); set('Raised leg', 'peak', `Held off the floor through the rep (lowest point ${r1(pr.liftLow)} cm up)`); } }
  const meas = Math.max(travel, tableTravel);
  ex.checks.measure = { name: 'rootTravel', min: Math.floor(meas - 2), max: Math.ceil(meas + 2) };
  if (opt.kin) opt.kin(set, { Wt, Wb, poses, contacts });
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(info)}`);
  fail(id, [[rep.slide <= 0.05, 'planted contacts slide'], [rep.floor > -0.5, `below the floor ${rep.floor} ${JSON.stringify(rep.floorAt)}`], [Math.max(...costs) < 2, 'arm fit'], [pr.face > -1.5, 'buttocks behind the hands'], [pr.seat > 0.5, 'buttocks on the floor'], [!opt.lift || pr.liftLow > 2, 'raised leg touches the floor']]);
  return { ex, poses, contacts, info };
}


/* =====================================================================================================================
   barDip(meta, opt): parallel-bar (dip_station) moves with the hands planted on the bars (g3-benches.dips hand set-up),
   driven by a shoulder path instead of a fixed dip scheme. opt.path(u) for u in [0, 1] (0 = start, 1 = end of the
   working stroke) returns { dx: shoulder x minus the wrist target x, dy: shoulder y above the wrist target (or 'reach'
   = straight arms at that dx), lean: trunk lean forward of vertical (deg), sc: { protract, elevate } }. opt.elbow(u,
   HAND) optional elbow target (world) for the right arm (mirrored for the left). Legs: opt.hip, opt.knee, opt.ankle.
   Keyframes: kfDownUp over the meta phases lower / bottom / press. opt.extraProps(ex, poses, contacts) adds props.
   ===================================================================================================================== */
const GB = require('./gear-benches');
function barDip(meta, opt = {}) {
  const id = meta.exercise.id;
  const params = Object.assign({ barH: opt.barH ?? 125, gap: opt.gap ?? 52 }, opt.params || {});
  const ds0 = GB.dipStation({ x: 0, params });
  const hands = GB.dipHands(ds0, { x: 0, tilt: opt.tilt ?? 35, pole: opt.pole ?? 0.5 });
  if (opt.handPitch) { // turn the hands about the bar axis's normal (world z): fingers from straight down toward forward
    const D = require('./dumbbell');
    for (const s of ['r', 'l']) {
      const h = hands[s]; let q = Q.mul(Q.axis([0, 0, 1], opt.handPitch), s === 'r' ? h.handRot : Q.mirrorZ(hands.r.handRot));
      if (s === 'l') q = Q.mirrorZ(Q.mul(Q.axis([0, 0, 1], opt.handPitch), hands.r.handRot));
      h.handRot = q; h.wrist = V.sub(h.bar, Q.rot(q, D.GRIP.bar.off)).map(r1); h.contact.handRot = q.map((v) => +v.toFixed(6));
    }
  }
  const HAND = { r: hands.r.wrist, l: hands.l.wrist };
  const contacts = [hands.r.contact, hands.l.contact];
  const TOP_FLEX = opt.topFlex ?? 6;
  const base = (() => {
    const p = L.POSES.standing().pose; delete p.ik;
    Object.assign(p.ch, { spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: { rot: 0, flex: opt.t12 ?? 2, latFlex: 0 }, spine_t6: { rot: 0, flex: opt.t6 ?? 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 2 },
      hip_r: { flex: opt.hip ?? 12, abd: opt.abd ?? 3, rot: 0 }, hip_l: { flex: opt.hip ?? 12, abd: opt.abd ?? 3, rot: 0 }, knee_r: { flex: opt.knee ?? 80 }, knee_l: { flex: opt.knee ?? 80 },
      ankle_r: { dorsi: opt.ankle ?? -20 }, ankle_l: { dorsi: opt.ankle ?? -20 } });
    return p;
  })();
  const trunkLean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.neck_c7.p[0] - W.pelvis.p[0]);
  function rootFor(shX, shY, k) {
    const b = clone(base); b.ch.sc_r = clone(k.sc); b.ch.sc_l = clone(k.sc);
    if (k.hip != null) { b.ch.hip_r.flex = k.hip; b.ch.hip_l.flex = k.hip; }
    if (k.knee != null) { b.ch.knee_r.flex = k.knee; b.ch.knee_l.flex = k.knee; }
    return L.solvePose(b, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
      (W) => [(W.shoulder_r.p[0] - shX) * 3], (W) => [(trunkLean(W) - k.lean) * 0.5], (W) => [(W.shoulder_r.p[1] - shY) * 3]], { iters: 300 }).pose;
  }
  const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 0, elev: 5, axial: 0 }, [`elbow_${s}`]: { flex: 6 }, [`wrist_${s}`]: { pron: 90, flex: -30, dev: 0 } }, { [`shoulder_${s}`]: { plane: -40, elev: 50, axial: 30 }, [`elbow_${s}`]: { flex: 90 }, [`wrist_${s}`]: { pron: 90, flex: -40, dev: 0 } }, { [`shoulder_${s}`]: { plane: -50, elev: 20, axial: 40 }, [`elbow_${s}`]: { flex: 120 }, [`wrist_${s}`]: { pron: 90, flex: -10, dev: 0 } }];
  const ctx = {};
  function at(u) {
    const k = opt.path(u, ctx), shX = HAND.r[0] + k.dx;
    let shY;
    if (k.dy === 'reach') { // straight arms: shoulder height where the arm length is the near-straight reach
      let lo = HAND.r[1] + 10, hi = HAND.r[1] + 70;
      for (let i = 0; i < 40; i++) { shY = (lo + hi) / 2; const W = L.fk(rootFor(shX, shY, k)); if (V.len(V.sub(W.shoulder_r.p, HAND.r)) > L.reach(TOP_FLEX)) hi = shY; else lo = shY; }
    } else shY = HAND.r[1] + k.dy;
    if (u === 0) ctx.topDy = shY - HAND.r[1];
    let p = rootFor(shX, shY, k);
    p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
    const cost = [];
    for (const s of ['r', 'l']) {
      let c = contacts.find((cc) => cc.id === `arm_${s}`);
      if (opt.handTurn) { // per-key hand orientation: turned about world z by handTurn * u (left mirrored)
        const qr = Q.norm(Q.mul(Q.axis([0, 0, 1], opt.handTurn * (opt.turnEase ? opt.turnEase(u) : u)), contacts[0].handRot));
        const q = (s === 'r' ? qr : Q.mirrorZ(qr)).map((v) => +v.toFixed(6));
        c = Object.assign(clone(c), { handRot: q }); p.ik[`arm_${s}`].handRot = q;
      }
      const E0 = opt.elbow ? opt.elbow(u, HAND.r) : null;
      if (E0) {
        const E = s === 'r' ? E0 : [E0[0], E0[1], -E0[2]];
        const q0 = clone(p); const objs = [L.obj.at(`wrist_${s}`, HAND[s], 3), L.obj.at(`elbow_${s}`, E, 1.5), L.obj.reg(`ch.shoulder_${s}.axial`, 0, 0.01)];
        let best = null;
        for (const g of GUESS(s)) { const q = clone(q0); Object.assign(q.ch, clone(g)); const r = L.solvePose(q, [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`], objs, { iters: 300 }); if (!best || r.cost < best.cost) best = r; }
        p = best.pose; p = H.fitArm(p, s, c, HAND[s], [{ [`shoulder_${s}`]: clone(p.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(p.ch[`elbow_${s}`]), [`wrist_${s}`]: { pron: 90, flex: -30, dev: 0 } }]);
      } else p = H.fitArm(p, s, c, HAND[s], GUESS(s));
      cost.push(p.__cost); delete p.__cost;
    }
    p.__c = Math.max(...cost);
    for (const j of Object.keys(p.ch)) for (const cc in p.ch[j]) p.ch[j][cc] = r1(L.wrap(p.ch[j][cc]));
    return p;
  }
  const ease = T3b.ease;
  const N = opt.n ?? 4, poses = { top: at(0) };
  for (let i = 1; i < N; i++) poses[`d${i}`] = at(ease(i / N));
  poses.bottom = at(1);
  const costs = Object.values(poses).map((p) => p.__c); Object.values(poses).forEach((p) => delete p.__c);
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
  const t = (pid, f) => +(ph[pid].start + (ph[pid].end - ph[pid].start) * f).toFixed(3);
  const keyframes = [{ t: 0, pose: 'top' }, { t: t('lower', 0), pose: 'top' }];
  for (let i = 1; i < N; i++) keyframes.push({ t: t('lower', i / N), pose: `d${i}` });
  keyframes.push({ t: t('lower', 1), pose: 'bottom' }, { t: t('bottom', 1), pose: 'bottom' });
  for (let i = N - 1; i >= 1; i--) keyframes.push({ t: t('press', (N - i) / N), pose: `d${i}` });
  keyframes.push({ t: t('press', 1), pose: 'top' }, { t: meta.timeline.duration, pose: 'top' });
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [ds0.prop];
  if (opt.extraProps) opt.extraProps(ex, poses, contacts);
  const pr = { body: { d: 1e9 }, feet: 1e9 };
  const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W, pz, tt) => {
    const b = GB.bodyClear(W, ds0, { skip: opt.skip || /^(hand_|thumb_|forearm_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +tt.toFixed(2) });
    pr.feet = Math.min(pr.feet, L.shapeMinY(W).y);
    if (opt.probe) opt.probe(W, pz, tt, pr);
  } });
  const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
  const travel = V.len(V.sub(Wt.pelvis.p, Wb.pelvis.p));
  ex.checks.plantedContacts = ['arm_r', 'arm_l'];
  ex.checks.measure = { name: 'rootTravel', min: Math.max(0, Math.floor(travel - 2)), max: Math.ceil(travel + 2) };
  const set = H.setKin(ex);
  const info = { travel: r1(travel), elbow: [r1(T3b.elbowOf(Wt, 'r')), r1(T3b.elbowOf(Wb, 'r'))], lean: [r1(trunkLean(Wt)), r1(trunkLean(Wb))], armFit: +Math.max(...costs).toExponential(1), feet: r1(pr.feet), body: pr.body, slide: rep.slide };
  if (opt.kin) opt.kin(set, { Wt, Wb, poses, contacts, travel, trunkLean, pr, HAND, info });
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(info)}`);
  fail(id, [[rep.slide <= 0.05, 'planted hands slide'], [pr.feet >= 2, `feet near the floor (${r1(pr.feet)} cm)`], [pr.body.d >= -0.5, `body into the station ${JSON.stringify(pr.body)}`], [Math.max(...costs) <= 2, `arm fit ${costs.map((c) => c.toFixed(1))}`], ...((opt.checks && opt.checks(pr)) || [])]);
  return { ex, poses, contacts, info, HAND, ds0 };
}

module.exports = { derive, cues, mistakes, kin, LISTING, floorDip, barDip, fail, dg };

