// Batch 8, package b8-01 (mostly Smith machine work): shared helpers.
//   declinePress(id, opt)   Smith decline press (the set-up of author-smith-decline-close-grip-bench-press.js: 20-degree
//                           decline board, feet under the ankle roller, vertical rails through the chest) with the grip
//                           width, elbow flare, rail offset and hand orientation as options (overhand or underhand).
//   flatPress(id, opt)      Smith flat press with any hand orientation (b6-01.js pressPath with the top over the touch
//                           point, so the bar path is vertical), densified onto the rail line.
//   smithFromEx(id, base, opt)  gear-g3lower.js smithAuthor for a free-barbell module held in memory (not yet on disk).
//   backBarOn(base, cfg)    a module's body motion with a barbell transplanted onto the upper back (b5-bbsquat backBar:
//                           the arms solved once in the T6 frame), ready for smithFromEx(mode 'root').
//   overheadSmith(id, opt)  standing Smith press in front of the face or behind the head (the solve of
//                           author-smith-behind-neck-press.js on a standing base).
//   behindShrug(id, opt)    standing behind-the-back Smith shrug (b5-bbsquat behindBar arms, shoulder girdle elevation).
// Units: cm, world axes (+X forward, +Y up, +Z the figure's right).
const L = require('../lib');
const { R, V, Q, r1, clone } = L;
const EQ = require('./equip');
const BB = require('./barbell');
const SG = require('./gear-smith');
const G = require('./gear-g3lower');

const d = (v) => `≈${Math.round(v)}°`;
const tolerantSet = (ex) => (m, f, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(m)); if (k) k[f] = v; };
const PRON = V.norm([1, 0.6, 0]), SUP = V.norm([-1, 0.7, 0]);
const SUP_SEEDS = []; for (const pr of [-150, -100, -60, -20, 20]) for (const [pl, el, ax] of [[0, 55, 0], [20, 70, -60], [10, 80, 60], [30, 60, 30]]) SUP_SEEDS.push([pl, el, ax, 100, pr]);

/* ---------------- Smith decline press ---------------- */
// opt: { GW, flare, dip, DX (rails toward the feet from the shoulder joints), grip: 'over' | 'under', angle }
function declinePress(id, opt = {}) {
  const meta = require(`../meta/${id}.json`);
  const CA = require('./core-a'), M = require('./b4-core2'), GB = require('./gear-benches'), C = require('./b3-chest'), H = require('./hips'), F = require('./b5-bbpress');
  const ANGLE = opt.angle ?? 20, ANK_X = -26, KNEE = 88, GW = opt.GW, DX = opt.DX ?? 14, FLARE = opt.flare ?? 45, DIP = opt.dip ?? 30;
  const under = opt.grip === 'under';
  const lie0 = M.lie({ kneeFlex: 90, headRest: 'none' });
  lie0.ch.sc_r = { protract: -6, elevate: -2 }; lie0.ch.sc_l = clone(lie0.ch.sc_r);
  const FP = CA.plantFeet(lie0, KNEE);
  const dx = ANK_X - FP.targets.r[0];
  const flat = clone(FP.pose); flat.root.pos[0] = r1(flat.root.pos[0] + dx); for (const k in flat.ik) flat.ik[k].target[0] = r1(flat.ik[k].target[0] + dx);
  const benchAt = (rollerAt, rollerUp) => GB.declineBench({ x: 0, params: { angle: ANGLE, rollerAt, rollerUp } });
  const frame = GB.boardFrame(benchAt(10, 13)), contacts = frame.contacts(FP.contacts), base = frame.pose(flat);
  const W0 = L.fk(base, contacts);
  const rollerAt = r1(-(ANK_X + 7));
  const footGap = (db) => GB.bodyClear(W0, db, { skip: /^(?!foot_|toe|shank_|calf_)/, parts: /^pad[5-7]$/ }).d;
  let lo = 6, hi = 24; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (footGap(benchAt(rollerAt, m)) >= 0.3) hi = m; else lo = m; }
  const db = benchAt(rollerAt, r1(hi + 0.05));
  const S = W0.shoulder_r.p, Fr = C.trunkFrame(W0), along = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p));
  const RAIL_X = r1(S[0] + along[0] * DX), sm0 = SG.smith({ x: RAIL_X });
  const yb = r1(BB.chestTop(W0, RAIL_X) + 0.3);
  const PALM = under ? SUP : PRON, THUMB = under ? [0, 0, 1] : [0, 0, -1], SEEDS = under ? SUP_SEEDS : F.SEEDS;
  const extra = under ? [(W, q) => [(q.ch.wrist_r.pron - (opt.pron ?? -20)) * 0.02]] : [];
  let gripWorst = 0;
  const solve = (y, seeds, E, eW) => SG.armsOnSmith(base, sm0, y, GW, { palm: PALM, thumb: THUMB, dirW: 0.4, wristW: 0.01, guesses: seeds, elbow: E, elbowW: eW, extra });
  const arm = (y, f, seed) => {
    const E = V.add(S, V.scale(C.upperArmDir(Fr, FLARE, DIP), L.UA));
    const q = solve(y, seed ? [seed] : SEEDS, f < 1 ? E : null, 0.5 * (1 - f));
    gripWorst = Math.max(gripWorst, BB.gripErr(L.fk(q, contacts), SG.grips(sm0, y, GW))); delete q.__cost; return q;
  };
  let ta = yb + 20, tb = yb + 70; for (let i = 0; i < 24; i++) { const y = (ta + tb) / 2, q = solve(y, SEEDS, null, 0); if (BB.gripErr(L.fk(q, contacts), SG.grips(sm0, y, GW)) < 0.1 && q.ch.elbow_r.flex > 8) ta = y; else tb = y; }
  const yt = r1(ta);
  const path = F.refine((f, prev) => F.strip(arm(yb + (yt - yb) * f, f, prev && F.seedOf(prev))), 16, GW, contacts);
  const settle = F.strip(arm(yb - 0.2, 0, F.seedOf(path[0].pose)));
  const T = C.phaseT(meta), { poses, keyframes } = F.repKeysF(path, T, settle);
  const ex = H.module_(meta, contacts, poses, keyframes);
  const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
  G.railFix(ex, { x0: RAIL_X, slope: 0, z: 0, width: GW }, 'arms', 0.05);
  const HOOK_Y = Math.round(yt - 5), SAFETY_Y = Math.floor(yb - 4);
  const sm = SG.smith({ x: RAIL_X, hookY: HOOK_Y, safetyY: SAFETY_Y, restY: HOOK_Y });
  ex.props = [db.prop, ...sm.props];
  const sw = SG.sweep(ex, sm, { planted: ['leg_r', 'leg_l'] });
  const set = tolerantSet(ex);
  set('Bench angle', 'setup', `${ANGLE}° decline, head at the low end`); set('Bench angle', 'peak', 'Upper back and head on the board (rig shapes)');
  set('Grip width', 'setup', `${under ? 'Underhand' : 'Overhand'}, ${GW} cm between the bar grips (≈${(GW / (2 * S[2])).toFixed(1)}x the shoulder-joint width)`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
  set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} at the top`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} with the bar on the chest`);
  set('Elbow flare', 'setup', 'Arms reaching up to the bar'); set('Elbow flare', 'peak', `${d(C.elbowFlare(Wb))} from the trunk at the bottom`);
  set('Bar path', 'setup', `Vertical rails through the lower chest; top ${r1(yt)} cm high`); set('Bar path', 'peak', `Bar on the chest at ${r1(yb)} cm; ${r1(yt - yb)} cm of travel`);
  set('Legs', 'setup', `Knees ${d(CA.kneeOf(W0, 'r'))}, feet under the roller`); set('Legs', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s touch, ${r1(T.r - T.p)} s up`);
  const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  rail x ${RAIL_X} bar ${yb} -> ${yt} gripErr ${gripWorst.toFixed(2)} keys ${Object.keys(ex.poses).length} bottom elbow ${BB.elbowOf(Wb, 'r').toFixed(0)} flare ${C.elbowFlare(Wb).toFixed(0)}\n  sweep ${JSON.stringify(sw)}`);
  SG.fail(sw);
  if (gripWorst > 0.5) { console.error('FAIL: hands off the bar'); process.exitCode = 1; }
  return { ex, sw };
}

/* ---------------- Smith flat press, any grip ---------------- */
// opt: { GW, bottomDX, flare, dip, grip: 'over' | 'under', angle (back pad), where }
function flatPress(id, opt = {}) {
  const meta = require(`../meta/${id}.json`);
  const F6 = require('./b6-01'), C = require('./b3-chest'), H = require('./hips'), F = require('./b5-bbpress');
  const under = opt.grip === 'under', GW = opt.GW;
  const P = F6.pressPath(meta, { angle: opt.angle ?? 0, GW, bottomDX: opt.bottomDX, topDX: opt.bottomDX, flare: opt.flare, dip: opt.dip, foreW: 1.0, wristBot: under ? -20 : -15, wristTop: under ? -10 : -8,
    palm: under ? SUP : PRON, thumb: under ? [0, 0, 1] : [0, 0, -1], seeds: under ? SUP_SEEDS : F.SEEDS, dirW: 0.6, ...(under ? { pron: -20 } : {}) });
  const ex = H.module_(meta, P.contacts, P.poses, P.keyframes);
  const railX = P.cb[0];
  G.railFix(ex, { x0: railX, slope: 0, z: 0, width: GW }, 'arms', 0.05);
  const Wt = L.fk(P.poses.top, P.contacts), Wb = L.fk(P.poses.bottom, P.contacts);
  const bt = EQ.barAt(Wt, SG.GRIP).c, bb = EQ.barAt(Wb, SG.GRIP).c;
  const HOOK_Y = Math.round(bt[1] - 5), SAFETY_Y = Math.floor(bb[1] - 4);
  const sm = SG.smith({ x: railX, hookY: HOOK_Y, safetyY: SAFETY_Y, restY: HOOK_Y });
  ex.props = [P.B.prop, ...sm.props];
  const sw = SG.sweep(ex, sm, { planted: ['leg_r', 'leg_l'] });
  const set = tolerantSet(ex), S = P.S, T = P.T;
  set('Bench angle', 'setup', opt.angle ? `Back pad ${opt.angle}°` : 'Flat bench'); set('Bench angle', 'peak', 'Head, upper back and buttocks on the bench');
  set('Grip width', 'setup', `${under ? 'Underhand' : 'Overhand'}, ${GW} cm between the bar grips (shoulder joints ${r1(2 * S[2])} cm apart)`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
  set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} at the top (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} at the bottom`);
  set('Elbow flare', 'setup', 'Arms reaching up to the bar'); set('Elbow flare', 'peak', `${d(C.elbowFlare(Wb))} from the trunk at the bottom`);
  set('Bar path', 'setup', `Vertical Smith rails ${r1(railX - S[0])} cm toward the feet from the shoulder joints; top ${r1(bt[1] - P.B.top)} cm above the bench`);
  set('Bar path', 'peak', `Bottom ${opt.where || 'on the chest'}, ${r1(bt[1] - bb[1])} cm of travel straight down the rails`);
  set('Knee flexion', 'setup', `${d(H.kneeOf(P.W0, 'r'))}, feet ${2 * P.foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s at the bottom, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
  const tf = V.angle(V.sub(P.W0.neck_c7.p, P.W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  rail x ${railX} bar ${r1(bb[1])} -> ${r1(bt[1])} gripErr ${P.gripWorst().toFixed(2)} keys ${Object.keys(ex.poses).length} bottom elbow ${BB.elbowOf(Wb, 'r').toFixed(0)} flare ${C.elbowFlare(Wb).toFixed(0)}\n  sweep ${JSON.stringify(sw)}`);
  SG.fail(sw);
  if (P.gripWorst() > 0.5) { console.error('FAIL: hands off the bar'); process.exitCode = 1; }
  return { ex, sw };
}

/* ---------------- smithAuthor for an in-memory base module ---------------- */
function smithFromEx(id, base, opt = {}) {
  const meta = require(`../meta/${id}.json`);
  const r = G.smithify(base, opt), ex = G.attachMeta(r.ex, meta);
  G.kinFromBase(ex, base);
  const row = ex.exercise.kinematics.find((k) => /^Bar (path|position)/.test(k.measure));
  const ang = Math.abs(r.sm.incline) < 0.5 ? 'vertical rails' : `rails ${Math.abs(r.sm.incline).toFixed(1)}° from vertical (top toward the ${r.sm.incline > 0 ? 'front' : 'back'})`;
  if (row && /^Bar path/.test(row.measure)) { row.setup = `Smith ${ang}, bar ${r1(r.top)} cm high at the top`; row.peak = `${r1(r.bot)} cm at the bottom (${r1(r.top - r.bot)} cm along the rails)`; }
  if (opt.edit) opt.edit(ex, r);
  const sw = SG.sweep(ex, r.sm, { skip: opt.skip || /^(hand|thumb|forearm)_/, planted: opt.planted });
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  rail ${JSON.stringify(r.line)} incline ${r.sm.incline} (free-bar fit ${r.fit.incline}) keys ${Object.keys(ex.poses).length} gripErr ${r.fit.gripWorst}\n  sweep ${JSON.stringify(sw)}`);
  SG.fail(sw, opt.fail || {});
  return { ex, r, sw };
}

/* ---------------- barbell transplanted onto the upper back ---------------- */
// Every pose keeps its body channels; the arms (and shoulder blades) are solved onto a bar fixed in the T6 frame (high bar
// by default), so the bar rides with the trunk. Replaces held dumbbells / kettlebells by the barbell prop.
function backBarOn(base, cfg = {}) {
  const SQ = require('./b5-bbsquat');
  const bb = SQ.backBar(Object.assign({}, SQ.HIGH_BAR, cfg));
  const ex = clone(base);
  for (const [k, p] of Object.entries(ex.poses)) { const q = bb.armsFn(clone(p)); for (const j of ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) p.ch[j] = clone(q.ch[j]); }
  ex.contacts = (ex.contacts || []).filter((c) => !/^arm_/.test(c.id));
  ex.props = [...(ex.props || []).filter((p) => !p.attach), BB.barbellProp()];
  return { ex, worst: bb.st.worst };
}

/* ---------------- standing Smith overhead press (front or behind the head) ---------------- */
// opt: { GW, side: 'front' | 'back', gap (bar shaft off the face / back of the head), base (module id for the standing
//        body: first key), palm, elbowDir(f) -> trunk-space direction }
function overheadSmith(id, opt = {}) {
  const meta = require(`../meta/${id}.json`);
  const C = require('./b3-chest'), H = require('./hips'), F = require('./b5-bbpress');
  const GW = opt.GW, GAP = opt.gap ?? 3, back = opt.side === 'back';
  const src = G.fromBase(opt.base || 'barbell-strict-curl'), contacts = src.contacts;
  const base = clone(src.poses[src.keyframes[0].pose]);
  base.ch.neck_c7 = { rot: 0, flex: back ? 8 : -2 }; base.ch.head_c1 = { rot: 0, flex: back ? 6 : -4 };
  base.ch.sc_r = { protract: back ? -4 : 0, elevate: 4 }; base.ch.sc_l = clone(base.ch.sc_r);
  const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
  // face / back-of-head extent
  let xEdge = back ? 1e9 : -1e9;
  for (const id2 of ['head', 'hair', 'nose', 'jaw', 'chin']) {
    const sh = L.rig.shapes.find((s) => s.id === id2); if (!sh) continue;
    const g = R.shapeWorld(W0, sh);
    if (g.kind === 'capsule') xEdge = back ? Math.min(xEdge, g.a[0] - g.r[0], g.b[0] - g.r[1]) : Math.max(xEdge, g.a[0] + g.r[0], g.b[0] + g.r[1]);
    else { const e = Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); xEdge = back ? Math.min(xEdge, g.c[0] - e) : Math.max(xEdge, g.c[0] + e); }
  }
  const RAIL_X = r1(back ? xEdge - GAP - EQ.BAR.shaftR : xEdge + GAP + EQ.BAR.shaftR), sm0 = SG.smith({ x: RAIL_X });
  const skip = /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/;
  const clearAt = (W, y) => EQ.segmentClear(W, [RAIL_X, y, -GW / 2 + 6], [RAIL_X, y, GW / 2 - 6], EQ.BAR.shaftR, { skip }).d;
  let yBot;
  if (back) { let ya = S[1] - 10, yb = S[1] + 30; for (let i = 0; i < 40; i++) { const m = (ya + yb) / 2; if (clearAt(W0, m) < 1) ya = m; else yb = m; } yBot = r1(yb); }
  else { // front: the bar comes down to the top of the chest (just over the collarbones), clear of the chin
    let ya = S[1] - 25, yb = S[1] + 25; for (let i = 0; i < 40; i++) { const m = (ya + yb) / 2; if (clearAt(W0, m) < 1) ya = m; else yb = m; }
    yBot = r1(Math.max(yb, S[1] + (opt.botAbove ?? 2)));
  }
  const PALM = opt.palm || [1, 0.1, 0];
  const SEEDS = [[0, 90, 90, 100, 90], [10, 90, 60, 90, 0], [-10, 100, 100, 110, 90], [0, 80, 90, 120, 180], [40, 80, 60, 120, 90], [60, 70, 30, 120, 60]];
  const eDir = opt.elbowDir || ((f) => (back ? [-0.25, -0.15 + 0.6 * f, 1] : [0.35, -0.3 + 0.7 * f, 1]));
  let gripWorst = 0;
  const solve = (y, seeds, E, eW) => SG.armsOnSmith(base, sm0, y, GW, { palm: PALM, thumb: [0, 0, -1], dirW: 0.5, wristW: 0.02, guesses: seeds, elbow: E, elbowW: eW });
  const arm = (y, f, seed) => {
    const E = V.add(S, V.scale(V.norm(eDir(f)), L.UA));
    const q = solve(y, seed ? [seed] : SEEDS, f < 1 ? E : null, 0.6 * (1 - f));
    gripWorst = Math.max(gripWorst, BB.gripErr(L.fk(q, contacts), SG.grips(sm0, y, GW))); delete q.__cost; return q;
  };
  let ta = yBot + 20, tb = yBot + 75; for (let i = 0; i < 24; i++) { const y = (ta + tb) / 2, q = solve(y, SEEDS, null, 0); if (BB.gripErr(L.fk(q, contacts), SG.grips(sm0, y, GW)) < 0.1 && q.ch.elbow_r.flex > 10) ta = y; else tb = y; }
  const yTop = r1(ta);
  const path = F.refine((f, prev) => F.strip(arm(yBot + (yTop - yBot) * f, f, prev && F.seedOf(prev))), 12, GW, contacts);
  const T = C.phaseT(meta), { poses, keyframes } = F.repKeysF(path, T, null);
  const ex = H.module_(meta, contacts, poses, keyframes);
  const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
  G.railFix(ex, { x0: RAIL_X, slope: 0, z: 0, width: GW }, 'arms', 0.05);
  const HOOK_Y = Math.round(yTop - 5), SAFETY_Y = Math.floor(yBot - 2);
  const sm = SG.smith({ x: RAIL_X, hookY: HOOK_Y, safetyY: SAFETY_Y, restY: HOOK_Y });
  ex.props = [...sm.props];
  const sw = SG.sweep(ex, sm, { planted: ['leg_r', 'leg_l'] });
  const set = tolerantSet(ex);
  const elevOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
  set('Grip width', 'setup', `${GW} cm between the bar grips (shoulder joints ${r1(2 * S[2])} cm apart)`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
  set('Shoulder elevation', 'setup', `${d(elevOf(Wt))} at the top`); set('Shoulder elevation', 'peak', `${d(elevOf(Wb))} at the bottom (upper arm from hanging)`);
  set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} at the top`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} at the bottom`);
  set('Bar path', 'setup', `Vertical rails ${GAP + EQ.BAR.shaftR} cm ${back ? 'behind the back of the head' : 'in front of the face'}; top ${r1(yTop)} cm high`);
  set('Bar path', 'peak', `Bottom ${r1(yBot)} cm high (${r1(yBot - S[1])} cm from the shoulder joints); ${r1(yTop - yBot)} cm of travel`);
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s at the bottom, ${r1(T.r - T.p)} s up`);
  const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(tf - 3)), max: Math.ceil(tf + 3) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  rail x ${RAIL_X} (shoulder x ${r1(S[0])}) bar ${yBot} -> ${yTop} gripErr ${gripWorst.toFixed(2)} keys ${Object.keys(ex.poses).length} bottom elbow ${BB.elbowOf(Wb, 'r').toFixed(0)} elev ${elevOf(Wb).toFixed(0)}\n  sweep ${JSON.stringify(sw)}`);
  SG.fail(sw);
  if (gripWorst > 0.5) { console.error('FAIL: hands off the bar'); process.exitCode = 1; }
  return { ex, sw };
}

module.exports = { declinePress, flatPress, smithFromEx, backBarOn, overheadSmith, tolerantSet, PRON, SUP, SUP_SEEDS };

/* ---------------- meta ---------------- */
// B7.metaFrom plus: addSources (ids copied from any meta already in the repo), kin rows checked against the final sources,
// post(m) for free edits. Rewrites build/meta/<id>.json.
function meta(spec) {
  const fs = require('fs'), path = require('path'), B7 = require('./b7-01');
  const m = B7.metaFrom(Object.assign({}, spec, { kin: undefined }));
  const e = m.exercise;
  for (const sid of spec.addSources || []) {
    if (e.sources.some((s) => s.id === sid)) continue;
    let found = null;
    for (const f of fs.readdirSync(path.join(__dirname, '../meta'))) { const mm = JSON.parse(fs.readFileSync(path.join(__dirname, '../meta', f), 'utf8')); const s = (mm.exercise.sources || []).find((x) => x.id === sid); if (s) { found = s; break; } }
    if (!found) throw new Error(`${spec.id}: source ${sid} not found in the repo`); e.sources.push(found);
  }
  if (spec.kin) {
    const ids = new Set(e.sources.map((s) => s.id));
    e.kinematics = spec.kin.map(([measure, norm, src = []]) => { for (const s of src) if (!ids.has(s)) throw new Error(`${spec.id}: source ${s}`); return { measure, setup: '', peak: '', norm, sources: src }; });
  }
  if (spec.post) spec.post(m);
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${spec.id}: section symbol`);
  fs.writeFileSync(path.join(__dirname, `../meta/${spec.id}.json`), txt);
  delete require.cache[require.resolve(path.join(__dirname, `../meta/${spec.id}.json`))];
  return m;
}
module.exports.meta = meta;

/* ---------------- behind-the-back Smith shrug ---------------- */
// Standing tall (lunge.js stand, feet planted), shoulder blades drawn back, arms long to the Smith bar behind the thighs.
// The vertical rail line sits just clear of the buttocks and thighs (b5-bbsquat behindClear over the travel); for each
// key the shoulder girdles elevate (from -3 to elevTop degrees) and the bar sits at the lowest height the arms reach (the
// arms as long as the rig allows: its shoulder plane limit makes the elbows bend a little near the top of a narrow-grip
// shrug). Keys on the dumbbell-shrug timing (e0 hang ... eN top), densified onto the rails. opt: { GW, elevTop, protract, n }
function behindShrug(id, opt = {}) {
  const meta = require(`../meta/${id}.json`);
  const { makeFamily } = require('./lunge'), SQ = require('./b5-bbsquat'), H = require('./hips');
  const F = makeFamily({ toe: 6, half: 10 }), contacts = F.contacts;
  const p0 = F.pose(F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 }));
  const GW = opt.GW, PRO = opt.protract ?? -20, n = opt.n ?? 8, top = opt.elevTop ?? 20;
  const W0 = L.fk(p0, contacts);
  let X = 1e9; for (let y = 72; y <= 98; y += 2) { let a = -40, b = 10; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (SQ.behindClear(W0, m, y, GW / 2 - 4) > (opt.clear ?? 1.2)) a = m; else b = m; } X = Math.min(X, a); }
  X = r1(X);
  const sm0 = SG.smith({ x: X });
  const GUESS = [[-10, 15, 15, 2, -165], [-30, 10, 60, 2, 170], [-58, 6, 150, 5, 130], [138, 4, 0, 10, 60], [-80, 15, 0, 5, 30]];
  const poses = {}; let seed = null, worst = 0; const ys = [];
  for (let i = 0; i <= n; i++) {
    const p = clone(p0); p.ch.sc_r = { protract: PRO, elevate: r1(-3 + ((top + 3) * i) / n) }; p.ch.sc_l = clone(p.ch.sc_r);
    const solve = (y) => SG.armsOnSmith(p, sm0, y, GW, { palm: [-1, 0, 0], thumb: [0, 0, -1], dirW: 0.5, guesses: seed ? [seed, GUESS[3]] : GUESS });
    let a = (ys.length ? ys[ys.length - 1] - 1 : 70), b = (ys.length ? ys[ys.length - 1] + 6 : 90); for (let k = 0; k < 11; k++) { const y = (a + b) / 2, q = solve(y); if (BB.gripErr(L.fk(q, contacts), SG.grips(sm0, y, GW)) < 0.1) b = y; else a = y; }
    const y = r1(b + 0.3), q = solve(y); delete q.__cost;
    worst = Math.max(worst, BB.gripErr(L.fk(q, contacts), SG.grips(sm0, y, GW)));
    seed = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron, q.ch.wrist_r.flex, q.ch.wrist_r.dev];
    poses[`e${i}`] = q; ys.push(y);
  }
  const ref = require('../../src/exercises/dumbbell-shrug.json');
  const keyframes = clone(ref.keyframes).map((k) => ({ t: k.t, pose: k.pose === 'down' ? 'e0' : k.pose === 'up' ? `e${n}` : k.pose }));
  const ex = H.module_(meta, contacts, poses, keyframes);
  G.railFix(ex, { x0: X, slope: 0, z: 0, width: GW }, 'arms', 0.05);
  const HOOK_Y = Math.round(ys[0] + 4), SAFETY_Y = Math.floor(ys[0] - 3);
  const sm = SG.smith({ x: X, hookY: HOOK_Y, safetyY: SAFETY_Y, restY: HOOK_Y });
  ex.props = [...sm.props];
  const sw = SG.sweep(ex, sm, { planted: ['leg_r', 'leg_l'] });
  const Wa = L.fk(poses.e0, contacts), Wb = L.fk(poses[`e${n}`], contacts);
  const set = tolerantSet(ex);
  set('Shoulder girdle elevation', 'setup', 'Shoulders relaxed down and drawn back, arms long'); set('Shoulder girdle elevation', 'peak', `Shoulders ${r1(Wb.shoulder_r.p[1] - Wa.shoulder_r.p[1])} cm higher (clavicle elevation ${top}°)`);
  set('Arm position', 'setup', `Arms long behind the body (elbows ${d(BB.elbowOf(Wa, 'r'))})`); set('Arm position', 'peak', `Elbows ${d(BB.elbowOf(Wb, 'r'))} at the top`);
  set('Grip width', 'setup', `Overhand, ${GW} cm between the bar grips (shoulder joints ${r1(2 * Wa.shoulder_r.p[2])} cm apart)`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm)`);
  set('Bar path', 'setup', `Vertical rails ${r1(Wa.hip_r.p[0] - X)} cm behind the hip joints, bar ${r1(ys[0])} cm high`); set('Bar path', 'peak', `${r1(ys[n])} cm at the top (${r1(ys[n] - ys[0])} cm up the rails)`);
  set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', '1 s up, 1 s hold, 1.5 s down');
  ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(V.angle(V.sub(Wa.neck_c7.p, Wa.pelvis.p), [0, 1, 0]) + 5) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  rail x ${X} bar ${ys.join(' ')} gripErr ${worst.toFixed(2)} elbows ${poses[`e${n}`].ch.elbow_r.flex}\n  sweep ${JSON.stringify(sw)}`);
  SG.fail(sw);
  if (worst > 0.5) { console.error('FAIL: hands off the bar'); process.exitCode = 1; }
  return { ex, sw };
}
module.exports.behindShrug = behindShrug;

/* ---------------- bar inverted rows (feet on the floor) ---------------- */
// Compact meta (g3-meta.js) with the movement reference reference given here (url, number, title).
function gmeta(spec, url) {
  const fs = require('fs'), G3M = require('./g3-meta');
  const num = (url.match(/\/(\d+)-/) || [])[1];
  const s = Object.assign({ difficulty: 'Beginner', equipment: ['Body weight'], camera: 'threeQuarter' }, spec, { ref: [num, url, spec.name, false] });
  const m = G3M.write(s);

  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${spec.id}: section symbol`);
  fs.writeFileSync(require('path').join(__dirname, '../meta', `${spec.id}.json`), txt);
  return m;
}
// gear-g3-bars.js leanRow (style 'fixed': hands fixed on a low bar, the body turns about the heels) with the bar drawn as
// a low pull-up bar station. opt: { grip: 'over' | 'under', HZ (hand |z|), HU / HN (top hand along the body / off the
// chest), alphaT, alphaB, knee (bent-knee body: feet flat), elbowZ }
function barRow(m, opt = {}) {
  const X3 = require('./gear-g3-bars'), F23 = require('./b7-23');
  const under = opt.grip === 'under', HZ = opt.HZ ?? 21, ID = m.exercise.id;
  const knee = opt.knee != null;
  const FS = [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.13, 0.17, 0.22, 0.3, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93, 1];
  const res = X3.leanRow(m, {
    ...(knee ? { body: { knee: opt.knee, ankle: opt.ankle ?? 15, heelX: 120 } } : {}),
    style: 'fixed', alphaT: opt.alphaT, ...(opt.alphaB != null ? { alphaB: opt.alphaB } : {}), reachFlex: opt.reachFlex ?? 15, FS,
    topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, opt.HU ?? -11), V.add(V.scale(n, opt.HN ?? 15), [0, 0, HZ - W.shoulder_r.p[2]]))),
    guess: under ? [[60, 40, 60, 5, -60], [55, 50, 40, 20, -90], [70, 50, 80, 10, -30]] : [[60, 40, -30, 5, 150], [55, 50, -10, 20, 140]],
    sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
    arm: (f, W, ub, nb, S) => ({ thumb: under ? [0, 0, 1] : [0, 0, -1], palm: under ? ub : V.scale(ub, -1), elbow: V.add(S, V.add(V.scale(ub, -20 * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, (opt.elbowZ ?? 4) + 2 * f]))), wElbow: 0.3 * f }),
  });
  const { ex, alphaB, alphaT, contacts, poses, N, timing, Ht } = res;
  const fails = res.fails.filter((f) => !/hands slide|body through the floor/.test(f));
  for (let i = 1; i <= N; i++) X3.unwrapArms(poses[`r${i}`], poses[`r${i - 1}`]);
  const bar = EQ.pullupBar({ x: r1(Ht[0]), height: r1(Ht[1]), width: 120, id: 'bar' });
  ex.props = [bar.prop, { id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }];
  const lp = { hand: 0, bar: { d: 1e9 } };
  const barA = [Ht[0], Ht[1], -55], barB = [Ht[0], Ht[1], 55];
  const sw = X3.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
    for (const s of ['r', 'l']) lp.hand = Math.max(lp.hand, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? Ht : [Ht[0], Ht[1], -Ht[2]])));
    const b = EQ.segmentClear(W, barA, barB, 1.6, { skip: /^(hand|thumb)_/, n: 20 }); if (b.d < lp.bar.d) lp.bar = { d: r1(b.d), id: b.id, t: r1(t) };
  } });
  if (sw.slide > 0.05) fails.push(`planted contacts slide ${sw.slide}`);
  if (lp.hand > 1.0) fails.push(`hands off the bar ${r1(lp.hand)} cm`);
  if (lp.bar.d < 0.5) fails.push(`body through the bar ${JSON.stringify(lp.bar)}`);
  if (sw.floor < -0.5) fails.push(`body through the floor ${sw.floor}`);
  const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
  const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
  ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(Wb), tf(Wt)) - 3), max: Math.ceil(Math.max(tf(Wb), tf(Wt)) + 3) };
  const set = tolerantSet(ex), kn = (W) => Math.round(180 - V.angle(V.sub(W.hip_r.p, W.knee_r.p), V.sub(W.ankle_r.p, W.knee_r.p)));
  set('Body angle', 'setup', `${knee ? 'Knee-to-head line' : 'Body'} ≈${Math.round(alphaB)}° from level at the bottom`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the top; bar ${Math.round(Ht[1])} cm high`);
  set('Elbow flexion', 'setup', `≈${X3.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X3.elbowDeg(Wt)}° with the chest at the bar (${lp.bar.d} cm clear)`);
  set('Grip', 'setup', `${under ? 'Underhand' : 'Overhand'}, hands ${Math.round(2 * Ht[2])} cm apart (shoulder joints about 40 cm)`); set('Grip', 'peak', `Hands fixed on the bar; the body turns about the ${knee ? 'feet' : 'heels'}`);
  set('Legs', 'setup', knee ? `Knees ≈${kn(Wb)}° bent, feet flat` : 'Legs straight, heels on the floor'); set('Legs', 'peak', knee ? `Knees ≈${kn(Wt)}°; feet stay planted` : 'Heels stay planted');
  set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s up, ${r1(timing.t2 - timing.t1)} s squeeze, ${r1(timing.t3 - timing.t2)} s down`);
  F23.write(ex);
  console.log('  ', JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), gripErr: res.worst, lp, measure: ex.checks.measure, sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump } }));
  X3.report(ID, fails);
  return res;
}
module.exports.gmeta = gmeta; module.exports.barRow = barRow;
