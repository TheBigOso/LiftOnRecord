// Barbell Zercher Back Extension:
// 45-degree back extension bench (gear pack hyperextension_bench), soles on the foot plate under the heel roller, legs
// straight, thighs on the hip pad just below the hip crease. A light barbell (34 cm plates) is held in the crooks of the
// elbows (Zercher hold): elbows bent and in front of the stomach, forearms up, hands together in front of the chest. The
// trunk hinges down with a flat back to about 70 degrees of hip flexion (a little lumbar rounding at the very bottom) and
// rises back to the leg line, not past it. The arms are fixed in the chest frame; the bar is body-mounted between the two
// elbow joints (the player's two-joint body mount: centred on the elbows, axis elbow to elbow), so it rides in the elbow
// crooks with the arms. Same body and pad fit as g3-benches.js hyper45 / author-hyperextension.js (copied, not changed).
// Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const GB = require('./families/gear-benches');
const EQ = require('./families/equip');
const X5 = require('./families/b5-bbhinge');
const G3 = require('./families/g3-benches');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/barbell-zercher-back-extension.json');

const E = (k, v) => +(process.env[k] ?? v);
const ANGLE = 45, STANCE = 11, KNEE = 4, HIPGAP = 16, PLATE_D = 34, HMAX = E('HMAX', 70), SP = [8, 8];
const hb0 = GB.hyperBench({ x: 0, params: { angle: ANGLE } });
const feet = GB.hyperFeet(hb0, { stance: STANCE });
const contacts = feet.contacts, dL = hb0.points.legDir, n = hb0.points.legNormal, el = hb0.points.elevation;
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const P0 = el - 90;
let base = { root: { pos: [0, 100, 0], rot: { pitch: P0 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: { rot: 0, flex: 2, latFlex: 0 }, neck_c7: { rot: 0, flex: 6 }, head_c1: { rot: 0, flex: 4 },
  sc_r: { protract: 6, elevate: 4 }, sc_l: { protract: 6, elevate: 4 }, hip_r: { flex: 0, abd: 2, rot: 0 }, hip_l: { flex: 0, abd: 2, rot: 0 }, knee_r: { flex: KNEE }, knee_l: { flex: KNEE }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
  shoulder_r: { plane: 0, elev: 10, axial: 0 }, shoulder_l: { plane: 0, elev: 10, axial: 0 }, elbow_r: { flex: 10 }, elbow_l: { flex: 10 }, wrist_r: { pron: 0, flex: 0, dev: 0 }, wrist_l: { pron: 0, flex: 0, dev: 0 } } };
base = L.solvePose(base, ['root.pos.0', 'root.pos.1', 'ch.hip_r.abd', 'ch.hip_l.abd'], [L.obj.at('ankle_r', feet.targets.r, 3), L.obj.at('ankle_l', feet.targets.l, 3)]).pose;
// Zercher arms in the chest frame (t6: x forward out of the chest, y up the spine, z to the right): elbows in front of the
// stomach, hands together in front of the chest (palms facing, fingers up)
const Wb0 = L.fk(base), T6 = (off) => G3.inFrame(Wb0, 'spine_t6', off), Tx = (v) => G3.dirIn(Wb0, 'spine_t6', v);
const chestF = -Math.min(...['pecs_r', 'pecs_l', 'chest', 'ribcage'].map((s) => GB.shapePlane(Wb0, s, { o: Wb0.spine_t6.p, n: Tx([-1, 0, 0]) })));
const EX = E('EX', 12), EY = E('EY', -20), EZ = E('EZ', 16), HXo = E('HXO', 20), HY = E('HY', 4);
const arms = G3.armsAt(base, { g: T6([chestF + HXo, HY, 4.5]), palm: Tx([0, 0, -1]), thumb: Tx([0, 1, 0]), elbow: T6([chestF + EX, EY, EZ]), wElbow: 0.8 },
  { g: T6([chestF + HXo, HY, -4.5]), palm: Tx([0, 0, 1]), thumb: Tx([0, 1, 0]), elbow: T6([chestF + EX, EY, -EZ]), wElbow: 0.8 });
const armErr = arms.__err; delete arms.__err; delete arms.__cost; base = arms;
base.ik = { leg_r: { target: feet.targets.r, weight: 1 }, leg_l: { target: feet.targets.l, weight: 1 } };
const Wb = L.fk(base, contacts), HIP = Wb.hip_r.p.slice();
const Fp = hb0.points.F, alongHip = V.dot(V.sub(HIP, Fp), dL);
const FRONT = -Math.min(...['quad_r', 'quad_l', 'thigh_r', 'thigh_l'].map((s) => GB.shapePlane(Wb, s, { o: Fp, n })));
const hb = GB.hyperBench({ x: 0, params: { angle: ANGLE, padDist: r1(alongHip - HIPGAP), padDrop: r1(FRONT - 0.2) } });
function key(h, spine) {
  const q = clone(base);
  Object.assign(q.ch, { spine_l5: { rot: 0, flex: spine[0], latFlex: 0 }, spine_t12: { rot: 0, flex: spine[1], latFlex: 0 } });
  q.root.rot.pitch = r1(P0 - h);
  q.ch.hip_r.flex = r1(base.ch.hip_r.flex + h); q.ch.hip_l.flex = r1(base.ch.hip_l.flex + h);
  let s = L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('hip_r', HIP, 3)]).pose;
  for (const sd of ['r', 'l']) s = H.fitLeg(s, sd, contacts.find((c) => c.id === `leg_${sd}`), feet.targets[sd], { abd: base.ch[`hip_${sd}`].abd, rot: 0, handRot: feet.footRot });
  for (const sd of ['r', 'l']) G3.copyArm(s, base, sd);
  return s;
}
const KEYS = { top: [0, [0, 0]], d1: [HMAX * 0.3, [SP[0] * 0.2, SP[1] * 0.2]], d2: [HMAX * 0.6, [SP[0] * 0.55, SP[1] * 0.55]], d3: [HMAX * 0.85, [SP[0] * 0.85, SP[1] * 0.85]], bottom: [HMAX, SP], bottomHold: [HMAX - 1, SP] };
const poses = {}; for (const [k, [h, sp]] of Object.entries(KEYS)) poses[k] = key(h, sp);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const t = (pid, f) => +(ph[pid].start + (ph[pid].end - ph[pid].start) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'top' }, { t: t('lower', 0), pose: 'top' }, { t: t('lower', 0.3), pose: 'd1' }, { t: t('lower', 0.58), pose: 'd2' }, { t: t('lower', 0.8), pose: 'd3' }, { t: t('lower', 1), pose: 'bottom' },
  { t: t('bottom', 1), pose: 'bottomHold' }, { t: t('rise', 0.2), pose: 'd3' }, { t: t('rise', 0.45), pose: 'd2' }, { t: t('rise', 0.72), pose: 'd1' }, { t: t('rise', 1), pose: 'top' }, { t: meta.timeline.duration, pose: 'top' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const barProp = { id: 'barbell', kind: 'barbell', size: [220, PLATE_D, PLATE_D], plates: 1, attach: { joint: 'elbow_r', with: 'elbow_l', offset: [0, 0, 0] } };
ex.props = [hb.prop, barProp];
// bar geometry as the player places it: centre midway between the elbow joints, axis elbow_l -> elbow_r
const barAt = (W) => { const r = W.elbow_r.p, l = W.elbow_l.p, d = V.sub(r, l), w = V.len(d); return { c: V.scale(V.add(r, l), 0.5), ax: V.scale(d, 1 / w), width: w, r, l }; };
const pr = { body: { d: 1e9 }, thigh: [1e9, -1e9], hipDrift: 0, low: 1e9, bar: { d: 1e9 }, barLow: 1e9, barBench: 1e9 };
const pad = hb.surfaces.pad;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, tt) => {
  const b = GB.bodyClear(W, hb, { skip: /^(foot_|toe|calf_|shank_|quad_|thigh_|hand_|thumb_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +tt.toFixed(2) });
  const th = Math.min(...['quad_r', 'quad_l'].map((s) => GB.shapePlane(W, s, pad))); pr.thigh = [Math.min(pr.thigh[0], th), Math.max(pr.thigh[1], th)];
  pr.hipDrift = Math.max(pr.hipDrift, V.len(V.sub(W.hip_r.p, HIP)));
  pr.low = Math.min(pr.low, L.shapeMinY(W).y);
  const g = EQ.barGeometry(barAt(W), { plates: 1, plateD: PLATE_D });
  // the shaft between the elbows rides in the elbow crooks: test the plates and sleeves (and the shaft inside the arms) against the trunk / head / legs
  const c = X5.barGeomClear(W, { caps: g.caps.slice(1), discs: g.discs }, /^(hand|thumb|forearm|upperarm|biceps)_/); if (c.d < pr.bar.d) pr.bar = { d: r1(c.d), id: c.id, t: +tt.toFixed(2) };
  const sh = EQ.segmentClear(W, V.add(barAt(W).c, V.scale(barAt(W).ax, -12)), V.add(barAt(W).c, V.scale(barAt(W).ax, 12)), EQ.BAR.shaftR, { skip: /^(hand|thumb|forearm|upperarm|biceps)_/ }); if (sh.d < pr.bar.d) pr.bar = { d: r1(sh.d), id: sh.id, t: +tt.toFixed(2), shaft: true };
  pr.barLow = Math.min(pr.barLow, Math.min(...g.discs.map((dd) => dd.c[1] - dd.r)));
  pr.barBench = Math.min(pr.barBench, GB.segClear(g.discs[0].c, g.discs[1].c, PLATE_D / 2 > 0 ? 1.4 : 1, hb, 30));
} });
const Wt = L.fk(poses.top, contacts), Wbot = L.fk(poses.bottom, contacts), set = H.setKin(ex);
const trunkFromLeg = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), dL);
set('Hip flexion', 'setup', `${K.d(poses.top.ch.hip_r.flex)} (body in one line along the ${ANGLE}° bench)`); set('Hip flexion', 'peak', `${K.d(poses.bottom.ch.hip_r.flex)} at the bottom (lumbar ${K.d(SP[0] + SP[1])} at the very bottom)`);
set('Trunk inclination', 'setup', `${K.d(trunkFromLeg(Wt))} from the leg line`); set('Trunk inclination', 'peak', `${K.d(trunkFromLeg(Wbot))} from the leg line (trunk ${K.d(V.angle(V.sub(Wbot.neck_c7.p, Wbot.pelvis.p), [0, -1, 0]))} from straight down)`);
set('Bar hold', 'setup', `Bar in the elbow crooks, elbows ${r1(barAt(Wt).width)} cm apart, bent ${K.d(180 - V.angle(V.sub(Wt.shoulder_r.p, Wt.elbow_r.p), V.sub(Wt.wrist_r.p, Wt.elbow_r.p)))}; hands together in front of the chest`); set('Bar hold', 'peak', `Fixed to the chest through the rep; plates ${r1(pr.barLow)} cm off the floor at the lowest`);
set('Tempo', 'setup', `Top ${ph.setup.end} s`); set('Tempo', 'peak', `${r1(ph.lower.end - ph.lower.start)} s down, ${r1(ph.bottom.end - ph.bottom.start)} s pause, ${r1(ph.rise.end - ph.rise.start)} s up, ${r1(ph.reset.end - ph.reset.start)} s at the top`);
const pk = M.fitMeasure(ex, 'hipFlexion');
console.log(`Barbell Zercher Back Extension: wrote ${L.write(ex)}\n  ${JSON.stringify({ params: hb.prop.params, armErr, elbow: base.ch.elbow_r.flex, hipDrift: r1(pr.hipDrift), thigh: pr.thigh.map(r1), body: pr.body, low: r1(pr.low), slide: rep.slide, bar: pr.bar, barLow: r1(pr.barLow), barBench: r1(pr.barBench), peak: r1(pk) })}`);
K.fail(meta.exercise.id, [[rep.slide <= 0.05, 'planted feet slide'], [pr.low >= 1, `body near the floor (${r1(pr.low)})`], [pr.body.d >= -1.5, `body into the bench ${JSON.stringify(pr.body)}`],
  [pr.thigh[0] >= -1.2 && pr.thigh[1] <= 1.5, `thighs off the pad ${pr.thigh.map(r1)}`], [pr.hipDrift <= 1, 'hips move'], [armErr < 1.2, `hands off target ${armErr}`],
  [pr.bar.d > -1.0, `bar into the body ${JSON.stringify(pr.bar)}`], [pr.barLow > 0.5, 'plates touch the floor'], [pr.barBench > -0.3, `bar through the bench ${r1(pr.barBench)}`]]);
