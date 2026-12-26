// Batch 8 package b8-54 helpers. A meta writer on top of g3-meta.js,
// plus small shared bits. Builds on other families by importing them, never editing them.
const fs = require('fs');
const path = require('path');
const GM = require('./g3-meta');
const H = require('./hips');

const LISTING = (url) => `${/animated-gifs/.test(url) ? 'Animated GIF' : 'Video'} (movement reference only; title and number from the package list; the page could not be read from this environment, so the movement follows the exercise name and standard coaching)`;

// o: g3-meta spec without `ref`; o.url = the movement reference link. Writes build/meta/<id>.json and returns the meta.
function meta(o) {
  const url = o.url, num = (url.match(/\/(\d+)-/) || [])[1];
  const s = Object.assign({
    ref: [num, url, o.name, false], bodyPart: 'Chest', equipment: ['Body weight'], difficulty: 'Beginner', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
    camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: [], measure: 'trunkFlexion', sources: [],
  }, o);
  s.safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, s.safety || {});
  if (!s.safety.cautions.some((c) => /sharp pain/.test(c))) s.safety.cautions.unshift('Stop if sharp pain, numbness or tingling occurs.');
  const m = GM.build(s);

  if (o.props) m.props = o.props;
  if (o.cameraFull) m.camera = o.cameraFull;
  if (o.checks) Object.assign(m.checks, o.checks);
  if (o.guidesFull) m.guides = o.guidesFull;
  if (o.prescriptionExtra) Object.assign(m.exercise.prescription, o.prescriptionExtra);
  fs.writeFileSync(path.join(__dirname, '../meta', `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

// Patch an existing meta object (from another family's writer) with this package's reference block, then rewrite it.
function relink(m, url, name) {
  const num = (url.match(/\/(\d+)-/) || [])[1];
  m.exercise.reference = { source: '', productRef: num, title: name, url, listing: LISTING(url), note: H.NOTE };
  const g = m.exercise.sources.find((x) => x.id === 'movement-reference');
  if (g) { g.title = `${name}, ${/animated-gifs/.test(url) ? 'animated GIF' : 'video'} (movement reference)`; g.url = url; }
  fs.writeFileSync(path.join(__dirname, '../meta', `${m.exercise.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

// Push-up defaults (same rows as b7-25 pushSpec, filled by b6-14 pushKin), merged with o; written through meta().
const PUSH_KIN = (knees) => [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Elbow tuck (upper arm from the trunk)', 'About 30-45 degrees from the body at the bottom (clinical opinion)'], ['Body line', `${knees ? 'Knees' : 'Head, trunk, hips and ankles'} in one straight line with the trunk throughout (clinical opinion)`], ['Wrist extension', 'Palms flat; the wrist is bent back about 90 degrees with the forearm vertical (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]];
function pushMeta(o) {
  return meta(Object.assign({
    secondary: ['Upper Arms', 'Shoulders'], difficulty: o.knees ? 'Beginner' : 'Intermediate', mechanics: 'Compound (closed-chain horizontal press)', camera: 'side',
    muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max*', 'quads*'] },
    notes: { pec: 'Main mover: presses the body away from the floor.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Keeps the body in one line.', obliques: 'Resist the trunk twisting.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.' },
    kin: PUSH_KIN(o.knees), sources: ['kim2016', 'marcolin2015'], planted: ['leg_r', 'leg_l'],
    props: o.knees ? [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }] : [],
  }, o, { safety: Object.assign({ cautions: ['Wrist pain: use push-up handles or fists, or raise the hands on a bench.', 'Shoulder pain: keep the elbows tucked and shorten the range.'], modify: [], regressions: [], progressions: [] }, o.safety || {}) }));
}

/* ---------------- box-assisted pull-up (both feet or the right foot on a box under the bar) ---------------- */
// Overhand bar grip as author-pull-up.js (hands planted with arm contacts), feet planted on top of a box under the bar
// (leg contacts); each key solves the root for a shoulder point and a trunk lean (as author-ring-self-assisted-pull-up.js)
// and the IK bends the arms and legs. opt.single: only the right foot on the box, the left leg hangs bent behind (FK).
function boxPull(meta, opt = {}) {
  const L = require('../lib');
  const { R, V, Q, rig, r1, clone } = L;
  const EQ = require('./equip');
  const X14 = require('./b6-14');
  const id = meta.exercise.id, single = !!opt.single;
  const BAR_H = opt.barH ?? 225, GZ = 26, TILT = 6, BOX_H = opt.boxH ?? 62, FOOT_X = opt.footX ?? -12, HALF = single ? 9 : 12, TOE = 6;
  const PB = EQ.pullupBar({ height: BAR_H, width: 120 }), bar = PB.bar, D2R = Math.PI / 180;
  const fl = [0, Math.cos(TILT * D2R), -Math.sin(TILT * D2R)], XL = [1, 0, 0], YL = V.scale(fl, -1), ZL = V.cross(XL, YL);
  const rotL = Q.fromBasis(XL, YL, ZL), rotR = Q.mirrorZ(rotL), qArr = (q) => q.map((v) => +v.toFixed(6)), POLE = [0.35, -0.25, 1];
  const armC = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [POLE[0], POLE[1], s === 'r' ? POLE[2] : -POLE[2]], handRot: qArr(s === 'r' ? rotR : rotL) }));
  const legSides = single ? ['r'] : ['r', 'l'];
  const legC = legSides.map((s) => H.legC(s, { rot: H.footQ(0, s === 'r' ? -TOE : TOE), pole: [1, 0.2, s === 'r' ? 0.35 : -0.35] }));
  const contacts = [...armC, ...legC];
  const grip = { r: [bar.c[0], BAR_H, GZ], l: [bar.c[0], BAR_H, -GZ] };
  const wristT = (s) => V.sub(grip[s], Q.rot(s === 'r' ? rotR : rotL, [2.2, -7.2, 0])).map((v) => +v.toFixed(2));
  const WT = { r: wristT('r'), l: wristT('l') };
  const FT = { r: [FOOT_X, BOX_H + L.ANKLE_H, HALF], l: [FOOT_X, BOX_H + L.ANKLE_H, -HALF] };
  const probe = (() => { const p = clone(L.POSES.standing().pose); delete p.ik; return p; })();
  const lean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.pelvis.p[0] - W.neck_c7.p[0]);
  function bodyKey(k) {
    const p = clone(probe);
    ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine ?? 0 }; });
    p.ch.neck_c7 = { rot: 0, flex: k.neck ?? 0 }; p.ch.head_c1 = { rot: 0, flex: k.neck ?? 0 };
    p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
    p.ch.shoulder_r = { plane: 20, elev: 150, axial: 0 }; p.ch.shoulder_l = clone(p.ch.shoulder_r); p.ch.elbow_r = { flex: 30 }; p.ch.elbow_l = { flex: 30 };
    if (single) { p.ch.hip_l = { flex: r1(k.freeHip), abd: 3, rot: 0 }; p.ch.knee_l = { flex: r1(k.freeKnee) }; p.ch.ankle_l = { dorsi: -20 }; }
    p.ik = Object.fromEntries(legSides.map((s) => [`leg_${s}`, { target: FT[s], weight: 1 }]));
    const sol = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(W.shoulder_r.p[0] - k.sx) * 3, (W.shoulder_r.p[1] - k.sy) * 3, (lean(W) - k.lean) * 0.5]], { iters: 400, contacts: legC });
    let q = sol.pose;
    q.ik = Object.assign({ arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 } }, Object.fromEntries(legSides.map((s) => [`leg_${s}`, { target: FT[s], weight: 1 }])));
    for (const sd of legSides) q = H.fitLeg(q, sd, legC[sd === 'r' ? 0 : 1], FT[sd], { rot: sd === 'r' ? -TOE : TOE });
    for (const sd of ['r', 'l']) { q = H.fitArm(q, sd, armC[sd === 'r' ? 0 : 1], WT[sd], [{ [`shoulder_${sd}`]: { plane: 20, elev: 160, axial: 0 }, [`elbow_${sd}`]: { flex: 20 } }, { [`shoulder_${sd}`]: { plane: 30, elev: 110, axial: 30 }, [`elbow_${sd}`]: { flex: 100 } }]); delete q.__cost; }
    return q;
  }
  const SH_B = r1(WT.r[1] - Math.sqrt(Math.max(0, L.reach(12) ** 2 - (WT.r[2] - 20) ** 2)));
  const RISE = opt.rise ?? 40;
  const KEY = {
    bottom: { sx: -4, sy: SH_B, lean: 6, sc: { protract: 4, elevate: 24 }, spine: 1, neck: 0, freeHip: 20, freeKnee: 95 },
    m1: { sx: -5, sy: SH_B + RISE * 0.3, lean: 7, sc: { protract: 0, elevate: 10 }, spine: 0, neck: -2, freeHip: 14, freeKnee: 92 },
    m2: { sx: -7, sy: SH_B + RISE * 0.62, lean: 8, sc: { protract: -8, elevate: 2 }, spine: -2, neck: -3, freeHip: 8, freeKnee: 90 },
    m3: { sx: -9, sy: SH_B + RISE * 0.9, lean: 9, sc: { protract: -12, elevate: -4 }, spine: -3, neck: -3, freeHip: 4, freeKnee: 88 },
    top: { sx: -10, sy: SH_B + RISE, lean: 10, sc: { protract: -14, elevate: -8 }, spine: -3, neck: -3, freeHip: 2, freeKnee: 88 },
  };
  const poses = {}; for (const [n, k] of Object.entries(KEY)) poses[n] = bodyKey(k);
  const keyframes = [['bottom', 0], ['bottom', 0.8], ['m1', 1.2], ['m2', 1.55], ['m3', 1.85], ['top', 2.1], ['top', 2.5], ['m3', 2.9], ['m2', 3.4], ['m1', 3.95], ['bottom', 4.5], ['bottom', 5.0]].map(([pose, t]) => ({ t, pose }));
  X14.wrapPoses(poses);
  const ex = H.module_(meta, contacts, poses, keyframes);
  const box = { id: 'box', kind: 'box', center: [FOOT_X + (single ? 7 : 4), 0, single ? 6 : 0], size: [single ? 38 : 45, BOX_H, single ? 45 : 60] };
  ex.props = [PB.prop, box];
  const planted = ['arm_r', 'arm_l', ...legSides.map((s) => `leg_${s}`)];
  let gripErr = 0, barClr = 1e9, boxPen = 1e9;
  const boxTop = BOX_H, bx0 = box.center[0] - box.size[0] / 2, bx1 = box.center[0] + box.size[0] / 2, bz0 = box.center[2] - box.size[2] / 2, bz1 = box.center[2] + box.size[2] / 2;
  const rep = H.loopReport(ex, { planted, probe: (W) => {
    for (const s of ['r', 'l']) gripErr = Math.max(gripErr, V.len(V.sub(EQ.gripPoint(W, s).p, grip[s])));
  } });
  const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts);
  // free foot / shins vs the box (single): lowest point of the free leg above the box top or outside its footprint
  if (single) for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); for (const id2 of ['foot_l', 'shank_l', 'calf_l', 'toe_l']) { if (!rig.shapes.some((x) => x.id === id2)) continue; const y = H.bottomOf(W, id2), c = W.ankle_l.p; if (c[0] > bx0 && c[0] < bx1 && c[2] > bz0 && c[2] < bz1) boxPen = Math.min(boxPen, y - boxTop); } }
  const elbow = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
  const chin = H.bottomOf(Wt, 'jaw') - BAR_H;
  const set = H.setKin(ex);
  set('Elbow flexion', 'setup', `≈${elbow(Wb)}° (arms straight)`); set('Elbow flexion', 'peak', `≈${elbow(Wt)}° at the top`);
  set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}° on the box`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° at the top`);
  set('Chin height', 'setup', `Chin ${Math.round(BAR_H - H.bottomOf(Wb, 'jaw'))} cm below the bar`); set('Chin height', 'peak', `Chin ${r1(chin)} cm above the bar`);
  set('Set-up', 'setup', `Bar ${BAR_H} cm; ${single ? 'right foot' : 'feet'} on a ${BOX_H} cm box under the bar; grip ${2 * GZ} cm`); set('Set-up', 'peak', `Grip within ${gripErr.toFixed(2)} cm of the bar line`);
  set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down, 0.5 s reset');
  const pk = X14.fitMeasure(ex, 'rootTravel', 3);
  console.log(`${id}: wrote ${L.write(ex)} SH_B ${SH_B} chin ${r1(chin)} elbow ${elbow(Wb)}->${elbow(Wt)} knee ${Math.round(H.kneeOf(Wb, 'r'))}->${Math.round(H.kneeOf(Wt, 'r'))} gripErr ${gripErr.toFixed(2)} travel ${pk.toFixed(1)} boxPen ${boxPen === 1e9 ? '-' : r1(boxPen)}\n  ${JSON.stringify(rep)}`);
  const fails = [];
  if (rep.slide > 0.05) fails.push(`planted contacts slide ${rep.slide}`);
  if (chin < 0) fails.push('chin below the bar');
  if (gripErr > 1.5) fails.push('grip off the bar');
  if (boxPen < -0.5) fails.push('free foot into the box');
  X14.finishChecks(ex, id, rep);
  if (fails.length) { console.error(`FAIL ${id}: ${fails.join('; ')}`); process.exitCode = 1; }
  return ex;
}

module.exports = { meta, relink, LISTING, pushMeta, PUSH_KIN, boxPull };
