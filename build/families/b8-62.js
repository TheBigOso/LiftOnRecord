// Batch 8, package b8-62: small helpers shared by the b8-62 authors.
//  - hangCore(meta, keys, seq, opts): b6-16 hanging() (hands planted on a free-standing bar, root solved per key so both
//    arms keep their length, the shoulders stay square and the centre of mass stays under the hands) plus the standard
//    hip-flexion measure and a gate.
const L = require('../lib');
const H = require('./hips');
const HF = require('./b6-16');
const F = require('./b7-22');

function hangCore(ID, meta, keys, seq, { kin = () => {}, measure = 'hipFlexion', pad = 5, barH = 214, gz = 25 } = {}) {
  const r = HF.hanging({ barH, gz, keys, seq, meta });
  const set = H.setKin(r.ex);
  if (measure === 'hipFlexion') F.setMeasure(r.ex, 'hipFlexion', pad);
  else if (measure) measure(r.ex);
  kin(Object.assign({ set }, r));
  console.log(`${meta.exercise.name}: wrote ${L.write(r.ex)}\n  ${JSON.stringify(r.rep)} measure ${JSON.stringify(r.ex.checks.measure)}`);
  F.gate(ID, r.fail);
  return r;
}
const spineSum = (p, c = 'flex') => ['spine_l5', 'spine_t12', 'spine_t6'].reduce((a, j) => a + (p.ch[j][c] || 0), 0);
module.exports = { hangCore, spineSum };

/* ---------------- push-ups (b6-14 pushAuthor over b4-floorpush makePushG; kneeling: b6-14 makeKneePush) ---------------- */
const X = require('./b6-14');
const MAT = { id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] };
const PUSH = {
  muscles: { target: F.both('pec'), synergist: F.both('ant_deltoid', 'triceps'), stabilizer: ['core', ...F.both('serratus', 'obliques', 'quads', 'glute_max')], lengthened: [] },
  notes: F.notes2({ pec: 'Prime mover of the press (Kim 2016).', ant_deltoid: 'Helps press the body up (clinical opinion).', triceps: 'Straighten the elbows (Marcolin 2015).', core: 'Holds the body in one line (clinical opinion).', serratus: 'Holds the shoulder blades against the ribs (clinical opinion).', obliques: 'Stop the hips sagging or twisting (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', glute_max: 'Keeps the hips in line (clinical opinion).' }),
  act: F.act2({ pec: [0.25, 0.8], ant_deltoid: [0.2, 0.6], triceps: [0.2, 0.6], core: [0.25, 0.4], serratus: [0.2, 0.4], obliques: [0.15, 0.3], quads: [0.1, 0.2], glute_max: [0.1, 0.2] }),
  kin: (handNorm) => [['Hand width', handNorm, []], ['Elbow flexion', 'Straight at the top to about 90 degrees or more at the bottom (clinical opinion)', []], ['Elbow tuck (upper arm from the trunk)', 'Depends on the hand position (clinical opinion)', []], ['Body line', 'Straight line from the head to the heels (clinical opinion)', []], ['Wrist extension', 'About 80-90 degrees with the palms flat (clinical opinion)', []], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  phases: ({ top = 'High plank, body in one straight line.', down, bottom = 'Chest just above the floor.', up = 'Press the floor away back to straight arms.', T = [0.8, 2.6, 2.9, 4.0, 5.0], hold = false } = {}) => [
    { id: 'setup', label: 'Top', end: T[0], cue: top, w: 0.3 },
    { id: 'lower', label: 'Lower', end: T[1], breath: 'inhale', cue: down, w: 0.8 },
    { id: 'bottom', label: hold ? 'Hold' : 'Bottom', end: T[2], breath: hold ? 'natural' : 'hold', cue: bottom, w: 1 },
    { id: 'press', label: 'Press', end: T[3], breath: 'exhale', cue: up, w: 0.8 },
    { id: 'top', label: 'Top', end: T[4], cue: 'Brief pause at the top.', w: 0.3 },
  ],
};
// ID, spec (b7-22 meta spec), { handX, handZ, botChest, yaw, handY, props, sweepProps, flarePole, kin(set, top, bot) }
function pushRun(ID, spec, o) {
  const meta = F.meta(Object.assign({ cite: ['kim2016', 'marcolin2015'] }, spec));
  const B4 = require('./b4-floorpush');
  const Fp = B4.makePushG({ handY: o.handY || 0, handZ: o.handZ, ankleZ: 8, footTilt: o.handY ? 0 : -8, flarePole: o.flarePole || [-1, 0.25, 0.75] });
  if (o.yaw != null) { Fp.contacts[0].handRot = X.handYaw('r', o.yaw); Fp.contacts[1].handRot = X.handYaw('l', o.yaw); }
  const T = X.T5(meta);
  const out = X.pushAuthor(meta, Fp, { handX: o.handX, botChest: o.botChest, T, props: o.props, sweepProps: o.sweepProps, kin: (set, top, bot) => {
    X.pushKin(set, top, bot, { T, botNote: o.botNote, handNote: (s) => `Wrists ${2 * o.handZ} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * o.handZ) / s.shW)}% of shoulder width${o.handExtra ? '; ' + o.handExtra : ''}` });
    if (o.kin) o.kin(set, top, bot, T);
  } });
  return out;
}
module.exports.PUSH = PUSH; module.exports.MAT = MAT; module.exports.pushRun = pushRun; module.exports.X = X;

// b7-23 meta() (g3-meta build) for an id outside its REF table: spec.url gives the movement reference number and link
function metaG3(spec) {
  const G3M = require('./g3-meta'), fs = require('fs');
  const num = (spec.url.match(/\/(\d+)-/) || [])[1];
  const s = Object.assign({ difficulty: 'Beginner', equipment: ['Body weight'], camera: 'threeQuarter' }, spec, { ref: [String(num), spec.url, spec.name, false] });
  delete s.url;
  const m = G3M.write(s);

  if (spec.props) m.props = spec.props;
  fs.writeFileSync(require('path').join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
module.exports.metaG3 = metaG3;

// b7-27 hyper45x (copied, unchanged except the bench angle is a parameter: opt.angle 90 = legs horizontal)
function hyperXAngle(meta, opt = {}) {
  const { kf, finish, dg } = require('./b7-27'), X = require('./b6-14'), { r1, clone, V } = L;
  const GB = require('./gear-benches'), G3 = require('./g3-benches');
  const { inFrame, dirIn, copyArm, armsAt } = G3;
  const id = meta.exercise.id, ANGLE = opt.angle ?? 45, STANCE = opt.oneLeg ? 9 : 11, KNEE = 4, HIPGAP = 16, ONE = !!opt.oneLeg;
  const hb0 = GB.hyperBench({ x: 0, params: { angle: ANGLE } });
  const feet = GB.hyperFeet(hb0, { stance: STANCE });
  const contacts = ONE ? feet.contacts.filter((c) => c.id === 'leg_r') : feet.contacts, d = hb0.points.legDir, n = hb0.points.legNormal, e = hb0.points.elevation;
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
  const P0 = e - 90;
  let base = { root: { pos: [0, 100, 0], rot: { pitch: P0 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: { rot: 0, flex: 2, latFlex: 0 }, neck_c7: { rot: 0, flex: 6 }, head_c1: { rot: 0, flex: 4 },
    sc_r: { protract: 6, elevate: 2 }, sc_l: { protract: 6, elevate: 2 }, hip_r: { flex: 0, abd: 2, rot: 0 }, hip_l: { flex: 0, abd: 2, rot: 0 }, knee_r: { flex: KNEE }, knee_l: { flex: KNEE }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
    shoulder_r: { plane: 0, elev: 10, axial: 0 }, shoulder_l: { plane: 0, elev: 10, axial: 0 }, elbow_r: { flex: 10 }, elbow_l: { flex: 10 }, wrist_r: { pron: 0, flex: 0, dev: 0 }, wrist_l: { pron: 0, flex: 0, dev: 0 } } };
  base = L.solvePose(base, ['root.pos.0', 'root.pos.1', 'ch.hip_r.abd', 'ch.hip_l.abd'], [L.obj.at('ankle_r', feet.targets.r, 3), L.obj.at('ankle_l', feet.targets.l, 3)]).pose;
  const Wb0 = L.fk(base), T6 = (off) => inFrame(Wb0, 'spine_t6', off), Tx = (v) => dirIn(Wb0, 'spine_t6', v);
  const chestF = -Math.min(...['pecs_r', 'pecs_l', 'chest', 'ribcage'].map((sh) => GB.shapePlane(Wb0, sh, { o: Wb0.spine_t6.p, n: Tx([-1, 0, 0]) })));
  const gR = T6([chestF + 4.5, 4, -13]), gL = T6([chestF + 2.5, -2, 13]);
  const arms = armsAt(base, { g: gR, palm: Tx([-1, 0, 0]), elbow: T6([chestF + 14, -8, 20]), wElbow: 0.4 }, { g: gL, palm: Tx([-1, 0, 0]), elbow: T6([chestF + 10, -12, -20]), wElbow: 0.4 });
  base = arms; const armErr = arms.__err; delete base.__err; delete base.__cost;
  base.ik = ONE ? { leg_r: { target: feet.targets.r, weight: 1 } } : { leg_r: { target: feet.targets.r, weight: 1 }, leg_l: { target: feet.targets.l, weight: 1 } };
  const Wb = L.fk(base, contacts), HIP = Wb.hip_r.p.slice();
  const F = hb0.points.F, alongHip = V.dot(V.sub(HIP, F), d);
  const FRONT = -Math.min(...['quad_r', 'quad_l', 'thigh_r', 'thigh_l'].map((sh) => GB.shapePlane(Wb, sh, { o: F, n })));
  const hb = GB.hyperBench({ x: 0, params: { angle: ANGLE, padDist: r1(alongHip - HIPGAP), padDrop: r1(FRONT - 0.2) } });
  const FREE = opt.freeLift ?? 15;   // free leg: hip extended this much past the working leg, knee soft, toes pointed
  function key(h, spine, rot = 0) {
    const q = clone(base);
    Object.assign(q.ch, { spine_l5: { rot: r1(rot * 0.15), flex: spine[0], latFlex: 0 }, spine_t12: { rot: r1(rot * 0.45), flex: spine[1], latFlex: 0 }, spine_t6: { rot: r1(rot * 0.4), flex: 2, latFlex: 0 } });
    q.ch.neck_c7 = { rot: r1(rot * 0.3), flex: 6 };
    q.root.rot.pitch = r1(P0 - h);
    q.ch.hip_r.flex = r1(base.ch.hip_r.flex + h); q.ch.hip_l.flex = r1(base.ch.hip_l.flex + h);
    let sl = L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('hip_r', HIP, 3)]).pose;
    for (const sd of ONE ? ['r'] : ['r', 'l']) sl = H.fitLeg(sl, sd, contacts.find((c) => c.id === `leg_${sd}`), feet.targets[sd], { abd: base.ch[`hip_${sd}`].abd, rot: 0, handRot: feet.footRot });
    if (ONE) { sl.ch.hip_l = { flex: r1(sl.ch.hip_r.flex - FREE), abd: 0, rot: 0 }; sl.ch.knee_l = { flex: 8 }; sl.ch.ankle_l = { dorsi: -25 }; }
    for (const sd of ['r', 'l']) copyArm(sl, base, sd);
    return sl;
  }
  const HMAX = opt.hmax ?? 72, SP = [10, 10], TW = opt.twist || 0;
  const KEYS = { top: [0, [0, 0]], d1: [HMAX * 0.3, [SP[0] * 0.2, SP[1] * 0.2]], d2: [HMAX * 0.6, [SP[0] * 0.55, SP[1] * 0.55]], d3: [HMAX * 0.85, [SP[0] * 0.85, SP[1] * 0.85]], bottom: [HMAX, SP], bottomHold: [HMAX - 1, SP] };
  const poses = {}; for (const [k, [h, sp]] of Object.entries(KEYS)) poses[k] = key(h, sp);
  let list;
  if (TW) {
    for (const [sg, nm] of [[1, 'R'], [-1, 'L']]) { poses[`a${nm}`] = key(HMAX * 0.3, [SP[0] * 0.2, SP[1] * 0.2], sg * TW * 0.45); poses[`t${nm}`] = key(0, [0, 0], sg * TW); poses[`h${nm}`] = key(0, [0, 0], sg * TW * 1.03); poses[`b${nm}`] = key(HMAX * 0.3, [SP[0] * 0.2, SP[1] * 0.2], sg * TW * 0.5); }
    list = [['top', 'setup', 0], ['top', 'setup', 1], ['d1', 'lower', 0.3], ['d2', 'lower', 0.58], ['d3', 'lower', 0.8], ['bottom', 'lower', 1], ['bottomHold', 'bottom', 1], ['d3', 'raiseR', 0.2], ['d2', 'raiseR', 0.42], ['aR', 'raiseR', 0.7], ['tR', 'raiseR', 1],
      ['hR', 'lower2', 0.12], ['bR', 'lower2', 0.4], ['d2', 'lower2', 0.65], ['d3', 'lower2', 0.82], ['bottom', 'lower2', 1], ['bottomHold', 'bottom2', 1], ['d3', 'raiseL', 0.2], ['d2', 'raiseL', 0.42], ['aL', 'raiseL', 0.7], ['tL', 'raiseL', 1], ['hL', 'top', 0.25], ['top', 'top', 0.85], ['top', 'end']];
  } else list = [['top', 'setup', 0], ['top', 'lower', 0], ['d1', 'lower', 0.3], ['d2', 'lower', 0.58], ['d3', 'lower', 0.8], ['bottom', 'lower', 1], ['bottomHold', 'bottom', 1], ['d3', 'raise', 0.2], ['d2', 'raise', 0.45], ['d1', 'raise', 0.72], ['top', 'raise', 1], ['top', 'end']];
  const keyframes = kf(meta, list).filter((k, i, a) => i === 0 || k.t > a[i - 1].t);
  X.wrapPoses(poses);
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [hb.prop];
  const pr = { body: { d: 1e9 }, thigh: [1e9, -1e9], hipDrift: 0, low: 1e9, free: 1e9 };
  const pad = hb.surfaces.pad;
  const rep = H.loopReport(ex, { planted: ONE ? ['leg_r'] : ['leg_r', 'leg_l'], probe: (W, pz, tt) => {
    const b = GB.bodyClear(W, hb, { skip: /^(foot_|toe|calf_|shank_|quad_|thigh_|hand_|thumb_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +tt.toFixed(2) });
    const th = Math.min(...(ONE ? ['quad_r'] : ['quad_r', 'quad_l']).map((sh) => GB.shapePlane(W, sh, pad))); pr.thigh = [Math.min(pr.thigh[0], th), Math.max(pr.thigh[1], th)];
    if (ONE) { pr.free = Math.min(pr.free, GB.shapePlane(W, 'quad_l', pad)); const fb = GB.bodyClear(W, hb, { skip: /^(?!(foot_l|calf_l|shank_l))/ }); if (fb.d < (pr.freeGear ?? 1e9)) { pr.freeGear = fb.d; pr.freePart = fb.part + '/' + fb.shape; } }
    pr.hipDrift = Math.max(pr.hipDrift, V.len(V.sub(W.hip_r.p, HIP)));
    pr.low = Math.min(pr.low, L.shapeMinY(W).y);
  } });
  const Wt = L.fk(poses.top, contacts), Wbot = L.fk(poses.bottom, contacts);
  const trunkFromLeg = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), d);
  const set = H.setKin(ex);
  set('Hip flexion', 'setup', `${dg(poses.top.ch.hip_r.flex)} (body in one line along the bench (legs ${90 - ANGLE}° from level))`); set('Hip flexion', 'peak', `${dg(poses.bottom.ch.hip_r.flex)} at the bottom`);
  set('Trunk to the leg line', 'setup', dg(trunkFromLeg(Wt))); set('Trunk to the leg line', 'peak', `${dg(trunkFromLeg(Wbot))} at the bottom`);
  set('Hip pad', 'setup', `Pad top edge ${HIPGAP} cm below the hip joints along the leg line`); set('Hip pad', 'peak', `Hip joints move ≤${r1(pr.hipDrift)} cm; thigh-to-pad gap ${r1(pr.thigh[0])} to ${r1(pr.thigh[1])} cm`);
  set('Arms', 'setup', 'Crossed on the chest'); set('Arms', 'peak', 'Fixed to the chest through the rep');
  if (ONE) { set('Free leg', 'setup', `Left hip ${FREE}° behind the working leg, knee soft`); set('Free leg', 'peak', `Held through the rep (thigh ${r1(pr.free)} cm or more off the pad)`); }
  if (TW) { set('Trunk rotation', 'setup', '0° (square to the bench)'); set('Trunk rotation', 'peak', `About ${TW}° each way at the top (lumbar ${r1(TW * 0.15)}°, lower thoracic ${r1(TW * 0.45)}°, upper thoracic ${r1(TW * 0.4)}°)`); }
  ex.checks.measure = { name: 'hipFlexion', min: Math.floor(HMAX - 3), max: Math.ceil(HMAX + 3) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ params: hb.prop.params, armErr, hipDrift: r1(pr.hipDrift), thigh: pr.thigh.map(r1), body: pr.body, low: r1(pr.low), slide: rep.slide, free: r1(pr.free), freeGear: pr.freeGear && r1(pr.freeGear), fp: pr.freePart })}`);
  finish(ex, id, rep, [[pr.low >= 1, `body near the floor (${r1(pr.low)})`], [pr.body.d >= -1.5, `body into the bench ${JSON.stringify(pr.body)}`],
    [pr.thigh[0] >= -1.2 && pr.thigh[1] <= 1.5, `thighs off the pad ${pr.thigh.map(r1)}`], [pr.hipDrift <= 1, 'hips move'], [armErr < 1, `hands off target ${armErr}`], [!ONE || pr.free > -1.2, `free thigh into the pad ${r1(pr.free)}`], [!ONE || pr.freeGear > 1, `free foot on the bench ${r1(pr.freeGear)}`]]);
  return ex;
}
module.exports.hyperXAngle = hyperXAngle;

// leg channels fitted to an ankle target and a world foot orientation, inside the joint limits, near the seed channels
function fitLegLim(p, s, target, hq) {
  const { V, Q, r1, clone } = L;
  const lim = (q, paths) => paths.map((pth) => { const [, j, c] = pth.split('.'), l = L.rig.byId[j].limits && L.rig.byId[j].limits[c], v = L.getPath(q, pth) ?? 0; return l ? (Math.max(0, l[0] + 1 - v) + Math.max(0, v - l[1] + 1)) * 20 : 0; });
  const P1 = [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`], P2 = [`ch.ankle_${s}.dorsi`];
  const q0 = clone(p); delete q0.ik;
  let best = null;
  for (const g of [null, { flex: 20, knee: 20 }, { flex: 60, knee: 40 }]) {
    const q = clone(q0); if (g) { q.ch[`hip_${s}`].flex = g.flex; q.ch[`knee_${s}`].flex = g.knee; }
    const seed = P1.map((pth) => L.getPath(q, pth));
    const r = L.solvePose(q, P1, [(W) => V.sub(W[`ankle_${s}`].p, target).map((v) => v * 3), (W, qq) => lim(qq, P1), (W, qq) => P1.map((pth, i) => (L.getPath(qq, pth) - seed[i]) * 0.02)], { iters: 300 });
    if (!best || r.cost < best.cost) best = r;
  }
  const fwd = (W) => Q.rot(W[`ankle_${s}`].q, [1, 0, 0]), want = Q.rot(hq, [1, 0, 0]);
  const r2 = L.solvePose(best.pose, P2, [(W) => V.sub(fwd(W), want).map((v) => v * 10), (W, qq) => lim(qq, P2)], { iters: 200 });
  const out = clone(p); for (const pth of [...P1, ...P2]) { const [, j, c] = pth.split('.'); out.ch[j][c] = r1(L.getPath(r2.pose, pth)); }
  return out;
}

/* ---------------- wall walk (prone plank with the feet at a wall -> chest-to-wall handstand) ---------------- */
// Frame: plank with the head toward +X; the wall face is the plane x = WX behind the feet. Stance S(th): body straight at
// th degrees from level (root pitch P0 - th), arms hanging vertically under the shoulders (wrists on the floor), the toes /
// balls of the feet touching the wall face (th 0: on the floor at the wall). The planted targets (wrists, ankles, foot
// orientations) are read from each stance. Between stances the limbs step one at a time (right hand, left hand, right
// foot, left foot): each step is a lifted key (that limb released, weight 0, fitted to a mid-air point) and a placed key;
// the root of every step key is solved so each planted limb stays within its reach. Returns poses / keyframes builders.
function wallWalk({ WX = -100, HZ = 22, FZ = 8, ankle0 = 10, ankleK = -0.55, hip = 0, knee = 9, elbow = 8, PITCH_W = 0.4 } = {}) {
  const { R, V, Q, rig, r1, clone } = L;
  const PL = L.POSES.plank(), PALM = 2.6;
  const handQ = (s) => (s === 'r' ? L.handRotR : Q.mirrorZ(L.handRotR)).map((v) => +v.toFixed(6));
  const contacts = [Object.assign(L.handContact('r'), { pole: [-1, 0.2, 0.6], handRot: handQ('r') }), Object.assign(L.handContact('l'), { pole: [-1, 0.2, -0.6], handRot: handQ('l') }),
    Object.assign(L.legContact('r'), { pole: [0.4, -1, 0.1] }), Object.assign(L.legContact('l'), { pole: [0.4, -1, -0.1] })];
  const cOf = (id) => contacts.find((c) => c.id === id);
  const P0 = PL.pose.root.rot.pitch;
  const shapeIds = rig.shapes.flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id]));
  const shapeOf = (id) => { const sh = rig.shapes.find((s) => s.id === id) || rig.shapes.find((s) => s.bilateral && id.startsWith(s.id + '_')); return Object.assign({}, sh, { id }); };
  const minXOf = (W, id) => { const g = R.shapeWorld(W, shapeOf(id)); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); };
  const bodyMinX = (W, re = /./) => Math.min(...shapeIds.filter((id) => re.test(id)).map((id) => { try { return minXOf(W, id); } catch (e) { return 1e9; } }));
  const ARM = L.reach(elbow);
  const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
  const legReach = (kn) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(kn * Math.PI / 180));
  const LEG = legReach(knee);
  // arms straight down from the shoulders (channels fitted, no contact): FK target below each shoulder
  function armsDown(p) {
    let q = clone(p);
    for (const s of ['r', 'l']) {
      const W = L.fk(q), S = W[`shoulder_${s}`].p, T = [S[0] + 1, S[1] - ARM, s === 'r' ? HZ : -HZ];
      q = H.fitArm(q, s, cOf(`arm_${s}`), T, [{ [`shoulder_${s}`]: { plane: 90, elev: 90, axial: 0 }, [`elbow_${s}`]: { flex: elbow } }, { [`shoulder_${s}`]: { plane: 70, elev: 150, axial: 0 }, [`elbow_${s}`]: { flex: elbow } }]); delete q.__cost;
    }
    return q;
  }
  const stanceCache = {};
  function stance(th) {
    if (stanceCache[th]) return clone(stanceCache[th]);
    let p = clone(PL.pose); delete p.ik;
    p.root.rot = { pitch: r1(P0 - th), yaw: 0, roll: 0 };
    for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: hip, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi: r1(ankle0 + ankleK * th) }; }
    p.ch.neck_c7 = { rot: 0, flex: r1(4 - th * 0.15) }; p.ch.head_c1 = { rot: 0, flex: r1(4 - th * 0.15) };
    p.ch.sc_r = { protract: r1(6 - th * 0.05), elevate: r1(th * 0.25) }; p.ch.sc_l = clone(p.ch.sc_r);
    p = armsDown(p);
    // root: wrists on the floor (palm), toes on the wall face (x = WX); a few passes (arms refitted)
    for (let i = 0; i < 3; i++) {
      const W = L.fk(p), dy = PALM - (W.wrist_r.p[1] + W.wrist_l.p[1]) / 2, dx = WX - bodyMinX(W, /^(foot|toe)_/);
      p.root.pos = [r1(p.root.pos[0] + dx), r1(p.root.pos[1] + dy), 0];
      p = armsDown(p);
    }
    const W = L.fk(p);
    p.ik = { arm_r: { target: W.wrist_r.p.map(r1), weight: 1 }, arm_l: { target: W.wrist_l.p.map(r1), weight: 1 },
      leg_r: { target: W.ankle_r.p.map(r1), weight: 1, handRot: W.ankle_r.q.map((v) => +v.toFixed(6)) }, leg_l: { target: W.ankle_l.p.map(r1), weight: 1, handRot: W.ankle_l.q.map((v) => +v.toFixed(6)) } };
    for (const s of ['r', 'l']) { p = H.fitArm(p, s, cOf(`arm_${s}`), p.ik[`arm_${s}`].target, [{ [`shoulder_${s}`]: clone(p.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(p.ch[`elbow_${s}`]) }]); delete p.__cost; }
    for (const j of Object.keys(p.ch)) for (const c in p.ch[j]) p.ch[j][c] = r1(p.ch[j][c]);
    stanceCache[th] = p;
    return clone(p);
  }
  const lerp = (a, b, f) => a + (b - a) * f;
  // step pose between stances A and B: `moved` limbs are on their B targets, `moving` is released (or null), f the body
  // fraction (root and channels blended), then the root re-solved for the planted limbs' reach and the limbs refitted
  function stepPose(A, B, moved, moving, f, lift = 6) {
    const p = clone(A);
    p.root.pos = A.root.pos.map((v, i) => r1(lerp(v, B.root.pos[i], f))); p.root.rot = { pitch: r1(lerp(A.root.rot.pitch, B.root.rot.pitch, f)), yaw: 0, roll: 0 };
    for (const j of Object.keys(A.ch)) for (const c in A.ch[j]) if (B.ch[j] && B.ch[j][c] != null) p.ch[j][c] = r1(lerp(A.ch[j][c], B.ch[j][c], f));
    p.ik = {};
    for (const id of ['arm_r', 'arm_l', 'leg_r', 'leg_l']) { const src = moved.includes(id) ? B : A; p.ik[id] = clone(src.ik[id]); if (id === moving) p.ik[id].weight = 0; }
    const planted = ['arm_r', 'arm_l', 'leg_r', 'leg_l'].filter((id) => id !== moving);
    const r0 = clone(p.root);
    const sol = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch', 'root.rot.roll', 'root.rot.yaw'], [(W) => planted.map((id) => {
      const s = id.slice(-1), isArm = id.startsWith('arm'), J = W[isArm ? `shoulder_${s}` : `hip_${s}`].p, d = V.len(V.sub(J, p.ik[id].target)), mx = isArm ? ARM : LEG;
      return Math.max(0, d - mx + (isArm ? 1.5 : 2.5)) * 20 + Math.max(0, (isArm ? L.reach(45) : legReach(40)) - d) * 2;
    }), (W, q) => [(q.root.pos[0] - r0.pos[0]) * 0.06, (q.root.pos[1] - r0.pos[1]) * 0.06, q.root.pos[2] * 0.1, (q.root.rot.pitch - r0.rot.pitch) * PITCH_W, (q.root.rot.roll || 0) * 0.3, (q.root.rot.yaw || 0) * 0.3]], { iters: 400 });
    let q = sol.pose; delete q.__cost;
    q.root.pos = q.root.pos.map(r1); q.root.rot = { pitch: r1(q.root.rot.pitch), yaw: r1(q.root.rot.yaw || 0), roll: r1(q.root.rot.roll || 0) };
    // planted hands must stay reachable: if the solve left a planted arm past its reach, shift the root toward the hand
    for (let it = 0; it < 4; it++) {
      const W = L.fk(Object.assign(clone(q), { ik: {} })); let sh = [0, 0, 0];
      for (const id of planted.filter((x) => x.startsWith('arm'))) { const s = id.slice(-1), d = V.sub(q.ik[id].target, W[`shoulder_${s}`].p), n = V.len(d), ex = n - (ARM - 0.3); if (ex > 0) sh = V.add(sh, V.scale(d, (ex + 0.05) / n)); }
      if (V.len(sh) < 1e-3) break;
      q.root.pos = q.root.pos.map((v, i) => +(v + sh[i]).toFixed(2));
    }
    for (const id of planted) {
      const s = id.slice(-1);
      if (id.startsWith('arm')) { q = H.fitArm(q, s, cOf(id), q.ik[id].target, [{ [`shoulder_${s}`]: clone(q.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(q.ch[`elbow_${s}`]) }]); delete q.__cost; }
      else q = fitLegLim(q, s, q.ik[id].target, q.ik[id].handRot);
    }
    if (moving) {
      const s = moving.slice(-1), a = A.ik[moving].target, b = B.ik[moving].target;
      if (moving.startsWith('arm')) { const mid = [r1((a[0] + b[0]) / 2), r1(a[1] + lift), a[2]]; q = H.fitArm(q, s, cOf(moving), mid, [{ [`shoulder_${s}`]: clone(q.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(q.ch[`elbow_${s}`]) }]); delete q.__cost; }
      else { const mid = [r1((a[0] + b[0]) / 2 + lift * 1.7), r1((a[1] + b[1]) / 2), a[2]]; const hq = Q.norm(Q.slerp ? Q.slerp(A.ik[moving].handRot, B.ik[moving].handRot, 0.5) : B.ik[moving].handRot); q = fitLegLim(q, s, mid, hq); }
      q.ik[moving].weight = 0;
    }
    for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
    return q;
  }
  // walk up through the stance angles: returns [name, pose] in order and the step list; per transition 8 keys
  function walk(ths, prefix = 'w') {
    const { clone } = L;
    const out = [];
    const S = ths.map((th) => stance(th));
    out.push([`${prefix}s0`, S[0]]);
    const ORDER = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
    for (let i = 1; i < S.length; i++) {
      const A = S[i - 1], B = S[i], moved = [];
      ORDER.forEach((id, k) => {
        const uq = stepPose(A, B, moved.slice(), id, (k + 0.5) / 4, 9), ub = clone(uq); ub.ik[id] = Object.assign(clone(B.ik[id]), { weight: 0 });
        out.push([`${prefix}${i}${k}u`, uq], [`${prefix}${i}${k}v`, ub]);
        moved.push(id);
        const pp = k === 3 ? B : stepPose(A, B, moved.slice(), null, (k + 1) / 4);
        // approach: the placed pose with the stepping limb hovering just off its new spot (released)
        let nq = clone(pp); const sd = id.slice(-1), T0 = B.ik[id].target;
        if (id.startsWith('arm')) { nq = H.fitArm(nq, sd, cOf(id), [T0[0], T0[1] + 3, T0[2]], [{ [`shoulder_${sd}`]: clone(nq.ch[`shoulder_${sd}`]), [`elbow_${sd}`]: clone(nq.ch[`elbow_${sd}`]) }]); delete nq.__cost; }
        else nq = fitLegLim(nq, sd, [T0[0] + 3, T0[1], T0[2]], B.ik[id].handRot);
        nq.ik[id] = Object.assign(clone(B.ik[id]), { weight: 0 });
        out.push([`${prefix}${i}${k}n`, nq], [`${prefix}${i}${k}p`, pp]);
      });
    }
    return { list: out, S };
  }
  return { contacts, stance, stepPose, walk, bodyMinX, WX, PALM, ARM, LEG, legReach, cOf, armsDown };
}
module.exports.wallWalk = wallWalk;

// Top of the wall walk: free-arm pose (released arm moved by channels to a world point, no hand orientation), and the
// chest-to-wall handstand push-up key (legs released, toes kept on the wall face, root solved for the arm reach).
function freeArm(p, s, T, guess, minX = null) {
  const { V, r1, clone } = L;
  const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`];
  const lim = (q) => paths.map((pth) => { const [, j, c] = pth.split('.'), l = L.rig.byId[j].limits && L.rig.byId[j].limits[c], v = L.getPath(q, pth) ?? 0; return l ? (Math.max(0, l[0] + 1 - v) + Math.max(0, v - l[1] + 1)) * 10 : 0; });
  let sol = null;
  const seeds = [guess, ...[[0, 30, 120], [60, 60, 130], [90, 100, 140], [120, 60, 140], [30, 150, 120], [-30, 90, 130]].map(([pl, el, fl]) => ({ [`shoulder_${s}`]: { plane: pl, elev: el, axial: 0 }, [`elbow_${s}`]: { flex: fl } }))].filter(Boolean);
  for (const g of seeds) { const q0 = clone(p); Object.assign(q0.ch, clone(g)); const r = L.solvePose(q0, paths, [(W) => V.sub(W[`wrist_${s}`].p, T).map((v) => v * 2), lim, (W, q) => [(q.ch[`shoulder_${s}`].axial || 0) * 0.005], (W) => [minX == null ? 0 : Math.max(0, minX - W[`elbow_${s}`].p[0]) * 3]], { iters: 300 }); if (!sol || r.cost < sol.cost) sol = r; }
  const q = sol.pose; delete q.__cost;
  for (const pth of paths) { const [, j, c] = pth.split('.'); q.ch[j][c] = r1(q.ch[j][c]); }
  q.__err = V.len(V.sub(L.fk(q)[`wrist_${s}`].p, T));
  return q;
}
module.exports.freeArm = freeArm;

// Wall walk module: walk up (stances THS), a top movement ('hspu' | 'taps'), walk back down (the walk keys in reverse).
// Timing: START s plank, STEP s per limb step (lifted key at half), the top block TOP s.
const WW_THS = [0, 20, 40, 58, 74, 88, 102], WW_START = 0.5, WW_STEP = 0.28, WW_END = 0.5;
function wallWalkTimes(top) {
  const up = (WW_THS.length - 1) * 4 * WW_STEP, t1 = WW_START + up, t2 = t1 + top, t3 = t2 + up, D = t3 + WW_END;
  return { t0: WW_START, t1: +t1.toFixed(2), t2: +t2.toFixed(2), t3: +t3.toFixed(2), D: +D.toFixed(2), up };
}
function wallWalkModule(ID, meta, { top = 'hspu', TOP = 3.0, WX = -100 } = {}) {
  const { R, V, rig, r1, clone } = L;
  const WW = wallWalk({ WX });
  const T = wallWalkTimes(TOP);
  const { list, S } = WW.walk(WW_THS, 'w');
  const Sf = S[S.length - 1];
  const poses = {}, keyframes = [];
  for (const [n, p] of list) poses[n] = p;
  const kf = (t, n) => keyframes.push({ t: +t.toFixed(3), pose: n });
  kf(0, 'ws0'); kf(T.t0, 'ws0');
  const steps = list.slice(1);
  const OFF = [0.35, 0.45, 0.8, 1]; steps.forEach(([n], i) => kf(T.t0 + WW_STEP * (Math.floor(i / 4) + OFF[i % 4]), n));
  const last = steps[steps.length - 1][0];
  const topInfo = {};
  const WR = Sf.ik.arm_r.target, WL = Sf.ik.arm_l.target;
  const fitArms = (p) => { let q = clone(p); for (const s of ['r', 'l']) { const c = WW.cOf(`arm_${s}`); q = H.fitArm(q, s, c, q.ik[`arm_${s}`].target, [{ [`shoulder_${s}`]: clone(q.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(q.ch[`elbow_${s}`]) }]); delete q.__cost; } return q; };
  const toeX = (W) => WW.bodyMinX(W, /^(foot|toe)_/);
  const headLow = (W) => Math.min(H.bottomOf(W, 'hair'), H.bottomOf(W, 'head'));
  if (top === 'hspu') {
    // chest-to-wall handstand push-up: legs released (toes kept on the wall face), root solved for the arm reach
    const key = (e) => {
      const p = clone(Sf); p.ik.leg_r.weight = 0; p.ik.leg_l.weight = 0;
      const sol = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(e)) * 4, (V.len(V.sub(W.shoulder_l.p, WL)) - L.reach(e)) * 4, (toeX(W) - WX - 0.3) * 2], (W, q) => [(q.root.rot.pitch - Sf.root.rot.pitch) * 0.05]], { iters: 500 });
      const q = sol.pose; delete q.__cost; q.root.pos = q.root.pos.map(r1); q.root.rot.pitch = r1(q.root.rot.pitch);
      for (const s of ['r', 'l']) q.ch[`elbow_${s}`] = { flex: e };
      const out = fitArms(q); for (const j of Object.keys(out.ch)) for (const c in out.ch[j]) out.ch[j][c] = r1(L.wrap(out.ch[j][c]));
      // feet slide down the wall: leg targets follow the FK feet (weight 1, so the legs never blend between FK and IK)
      const Wf = L.fk(Object.assign(clone(out), { ik: {} }));
      for (const s of ['r', 'l']) out.ik[`leg_${s}`] = { target: Wf[`ankle_${s}`].p.map(r1), weight: 1, handRot: Wf[`ankle_${s}`].q.map((v) => +v.toFixed(6)) };
      return out;
    };
    // deepest elbow with the crown at least 2.5 cm off the floor
    let a = 30, b = 130; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; const Wm = L.fk(key(m), WW.contacts); if (headLow(Wm) > 2.5 && WW.bodyMinX(Wm, /^(?!(foot|toe|calf|shank)_)/) > WX + 0.3) a = m; else b = m; }
    const EB = r1(a); topInfo.elbowBottom = EB;
    const ease = (x) => x * x * (3 - 2 * x);
    const tops = [0.25, 0.5, 0.75, 1].map((u) => key(8 + (EB - 8) * u));
    poses.h1 = tops[0]; poses.h2 = tops[1]; poses.h3 = tops[2]; poses.hb = tops[3];
    const t = T.t1, D = TOP;
    // 0.3 s settle, 1.1 s down, 0.2 s pause, 0.8 s up, rest settle
    kf(t + 0.3, last); kf(t + 0.3 + 1.1 * ease(0.33), 'h1'); kf(t + 0.3 + 1.1 * ease(0.66), 'h2'); kf(t + 0.3 + 1.1 * 0.85, 'h3'); kf(t + 1.4, 'hb'); kf(t + 1.6, 'hb'); kf(t + 1.6 + 0.8 * 0.3, 'h3'); kf(t + 1.6 + 0.8 * 0.6, 'h2'); kf(t + 1.6 + 0.8 * 0.85, 'h1'); kf(t + 2.4, last); kf(t + D, last);
    topInfo.headBottom = headLow(L.fk(poses.hb, WW.contacts)); topInfo.headTop = headLow(L.fk(Sf, WW.contacts));
  } else {
    // shoulder taps: one hand released and moved to the front of the opposite shoulder (toward the wall), root solved
    // for the three planted limbs; right then left, twice
    const prevArm = {}, TAPX = +(process.env.TAPX ?? 6);
    const tap = (s, f) => {
      let q = WW.stepPose(Sf, Sf, [], `arm_${s}`, 0, 3);
      const W = L.fk(q, WW.contacts), o = s === 'r' ? 'l' : 'r', S = W[`shoulder_${o}`].p, mid = V.scale(V.add(W[`shoulder_${s}`].p, W[`wrist_${s}`].p), 0.5);
      const Tt = V.add(S, [TAPX, -6, s === 'r' ? 3 : -3]), T2 = V.add(V.scale(q.ik[`arm_${s}`].target, 1 - f), V.scale(Tt, f));
      const tgt = f >= 1 ? Tt : V.add(T2, [-6 * Math.sin(Math.PI * f), 0, 0]);
      const c0 = Object.assign({}, WW.cOf(`arm_${s}`), { handRot: null, pole: [TAPX > 0 ? -1 : 1, 0.3, s === 'r' ? 0.6 : -0.6] });
      q = H.fitArm(q, s, c0, tgt, [prevArm[s] || { [`shoulder_${s}`]: clone(q.ch[`shoulder_${s}`]), [`elbow_${s}`]: { flex: 60 } }]); delete q.__cost;
      prevArm[s] = { [`shoulder_${s}`]: clone(q.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(q.ch[`elbow_${s}`]), [`wrist_${s}`]: clone(q.ch[`wrist_${s}`]) };
      topInfo[`tapErr${s}`] = Math.max(topInfo[`tapErr${s}`] || 0, V.len(V.sub(L.fk(Object.assign(clone(q), { ik: {} }))[`wrist_${s}`].p, tgt)));
      q.ik[`arm_${s}`].weight = 0; void mid;
      return q;
    };
    poses.rT1 = tap('r', 0.5); poses.rT = tap('r', 1); poses.lT1 = tap('l', 0.5); poses.lT = tap('l', 1);
    const t = T.t1, D = TOP, c = (D - 0.4) / 4;
    kf(t + 0.2, last);
    for (let k = 0; k < 2; k++) { const b = t + 0.2 + k * 2 * c; kf(b + c * 0.35, 'rT1'); kf(b + c * 0.6, 'rT'); kf(b + c * 0.75, 'rT'); kf(b + c, last); kf(b + c * 1.35, 'lT1'); kf(b + c * 1.6, 'lT'); kf(b + c * 1.75, 'lT'); kf(b + 2 * c, last); }
    kf(t + D, last);
  }
  // walk down: the walk keys in reverse
  const rev = steps.slice().reverse(); // last placed (= Sf) first
  const OFFR = [0.2, 0.55, 0.65, 1]; rev.slice(1).forEach(([n], i) => kf(T.t2 + WW_STEP * (Math.floor(i / 4) + OFFR[i % 4]), n));
  kf(T.t3, 'ws0'); kf(T.D, 'ws0');
  // dedupe identical times (keep the first)
  const kfs = []; for (const k of keyframes) if (!kfs.length || k.t > kfs[kfs.length - 1].t + 1e-6) kfs.push(k);
  for (const p of Object.values(poses)) { p.root.rot = { pitch: p.root.rot.pitch, yaw: p.root.rot.yaw || 0, roll: p.root.rot.roll || 0 }; }
  const ex = H.module_(meta, WW.contacts, poses, kfs);
  ex.props = [{ id: 'wall', kind: 'wall', center: [WX - 5, 0, 0], size: [10, 240, 160] }, { id: 'mat', kind: 'mat', center: [WX + 80, 0, 0], size: [160, 0.6, 62] }];
  // loop: planted contacts, floor, wall penetration, joint limits
  let wallPen = -1e9, wallAt = null;
  const rep = H.loopReport(ex, { planted: top === 'hspu' ? ['arm_r', 'arm_l'] : ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W, pz, tt) => { const m = WX - WW.bodyMinX(W); if (m > wallPen) { wallPen = m; wallAt = +tt.toFixed(2); } } });
  return { ex, WW, S, Sf, T, rep, wallPen, wallAt, topInfo, poses };
}
module.exports.wallWalkModule = wallWalkModule; module.exports.wallWalkTimes = wallWalkTimes; module.exports.WW_THS = WW_THS;
