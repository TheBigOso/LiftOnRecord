// Batch 8, package b8-05 (lever machines, 45-degree sled, neck machine, power sled): shared helpers.
//   meta(spec)          build/meta/<id>.json from the closest existing module's meta (b7-01 metaFrom), with the lever
//                       machine camera, equipment, safety lines and the measure check given here
//   row(meta, o)        seated plate-loaded / selectorized row (prop kind 'lever_machine', type seated_row re-fitted by
//                       gear-g3m arcPress): chest on a pad, both hands on iso-lateral handles that ride the lever arc.
//                       o: { grip: 'neutral' | 'pronated' | 'supinated', dz (handle |z| beyond the shoulder), g0 / g1
//                       ([dx, dy] of the turnaround / start hand position from the shoulder), radius, side, elbow0
//                       (direction of the upper arm at the turnaround), guess0 / guess1, NK, chestPad }
// Units: cm, world axes (+X forward, +Y up, +Z the figure's right).
const L = require('../lib');
const { V, r1, clone } = L;
const C = require('./eq-cable');
const G3 = require('./gear-g3m');
const B7 = require('./b7-01');

const LEVER_CAM = clone(require('../meta/lever-seated-single-arm-row.json').camera);
const SAFE = 'Stop if sharp pain, numbness or tingling occurs.';
const EMG = 'Muscle glow colours and activation curves are illustrative, not measured EMG.';
const gv = (n, slug) => '';

// spec: B7.metaFrom spec plus { equipment, measure, camera (false = keep the base's), bodyPart, cautions, modify,
// regressions, progressions, guides }
function meta(spec) {
  const set = Object.assign({}, spec.set || {});
  if (spec.equipment) set['exercise.equipment'] = spec.equipment;
  if (spec.measure) set['checks.measure'] = spec.measure;
  if (spec.camera !== false) set.camera = spec.camera || LEVER_CAM;
  if (spec.bodyPart) set['exercise.bodyPart'] = spec.bodyPart;
  if (spec.cautions) set['exercise.safety.cautions'] = [SAFE, ...spec.cautions, EMG];
  if (spec.modify) set['exercise.safety.modify'] = spec.modify;
  if (spec.regressions) set['exercise.safety.regressions'] = spec.regressions;
  if (spec.progressions) set['exercise.safety.progressions'] = spec.progressions;
  if (spec.guides) set.guides = spec.guides;
  if (spec.muscles) set['exercise.muscles'] = spec.muscles;
  if (spec.difficulty) set['exercise.difficulty'] = spec.difficulty;
  return B7.metaFrom(Object.assign({}, spec, { set }));
}

const PALM = { neutral: [0, 0, -1], pronated: [0, -1, 0], supinated: [0, 1, 0] };
function row(m, o = {}) {
  const grip = o.grip || 'neutral', palm = PALM[grip];
  const endRot = grip === 'neutral' ? [90, 0, 0] : [0, 0, 0];
  let padX = 0;
  const R = G3.arcPress(m, {
    type: 'seated_row', seq: true, NK: o.NK ?? 12,
    params: Object.assign({ load: 'plates', endRot, seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } }, o.params || {}),
    prep: (b) => { if (o.prep) o.prep(b); const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-24, -14, -6].map((dy) => B7.chestFrontX(W, S0[1] + dy))) + 4.3); },
    arc: (W0, S) => { const z = r1(S[2] + (o.dz ?? 3)); return { G0: [r1(S[0] + o.g0[0]), r1(S[1] + o.g0[1]), z], G1: [r1(S[0] + o.g1[0]), r1(S[1] + o.g1[1]), z], radius: o.radius ?? 110, side: o.side ?? 1 }; },
    extra: (W0, S) => (o.chestPad === false ? {} : { pads: [{ c: [padX, r1(S[1] - (o.padDrop ?? 14)), 0], size: [8, 28, o.padW ?? 30], kind: 'box', post: false }] }),
    range: (A1) => G3.rangeOf(0, A1, 3),
    palm: () => palm, wPalm: o.wPalm ?? 2,
    g0: o.guess0 || { plane: -40, elev: 30, axial: 20, pron: 90, flex: 110 }, g1: o.guess1 || { plane: 80, elev: 80, axial: 0, pron: 90, flex: 10 },
    elbow0: (W0, S) => V.add(S, V.scale(V.norm(o.elbow0 || [-0.6, -0.75, 0.25]), L.UA)),
    elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [-4, -4, 0]), S)), L.UA)),
    partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
    ignoreParts: o.ignoreParts,
  });
  return R;
}
// the standard row kinematics rows
function rowKin(R, { grip, elbow = 'beside the lower ribs' } = {}) {
  const { set, Wt, Wb, M, rep } = R, d = G3.deg;
  const has = (k) => R.ex.exercise.kinematics.some((x) => x.measure.startsWith(k)), put = (k, f, v) => { if (has(k)) set(k, f, v); };
  put('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the arms reaching forward`); put('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} at the end of the row`);
  put('Shoulder extension', 'setup', 'Arms reaching forward'); put('Shoulder extension', 'peak', `Elbows ${r1(R.S[0] - Wb.elbow_r.p[0])} cm behind the shoulders, ${elbow}`);
  put('Grip', 'setup', grip); put('Grip', 'peak', 'Unchanged');
  put('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - R.S[0])} cm ahead of the shoulders`); put('Lever', 'peak', `Levers swing ${Math.abs(R.A1)}°; hands within ${G3.offArcOf(rep)} cm of the arc`);
  put('Trunk', 'setup', 'Upright, chest on the pad'); put('Trunk', 'peak', 'Unchanged');
  put('Tempo', 'setup', 'Pause 0.5 s with the arms long'); put('Tempo', 'peak', '1.3 s back, 0.4 s squeeze, 2 s forward');
  G3.fillDash(R.ex);
}
// the row kinematics table (norms; sources from the base meta)
const ROWKIN = (gripNorm, shoulder = 'Elbows travel from in front of the shoulders to beside or just behind the trunk (clinical opinion)') => [
  ['Elbow flexion', 'From nearly straight to well bent at the end of the row (clinical opinion)'],
  ['Shoulder extension', shoulder],
  ['Grip', gripNorm],
  ['Lever', 'The handles ride an arc about the machine pivot (machine design)'],
  ['Trunk', 'Chest supported: little spinal load compared with bent-over rowing (Fenwick 2009)', ['fenwick2009']],
  ['Tempo', 'About 1.2 s back and 2 s forward (clinical opinion)'],
];

module.exports = { meta, row, rowKin, ROWKIN, gv, LEVER_CAM, SAFE, EMG, PALM };

/* ---------------- one-leg knee machines (seated leg extension / seated leg curl) ---------------- */
// Right leg works on its own short roller (iso-lateral arm 'arm_r' only, pivot on the right knee axis); the left leg stays
// where it is (extension: knee bent at the start angle; curl: leg long on its own resting roller, i.e. its lever on the stop).
// o: { kind: 'ext' | 'curl', plates (plate-loaded horn instead of the stack), k0, k1 (knee flexion at the start / turn) }
const H = require('./hips');
const EQ = require('./equip');
const GL = require('./gear-lever');
function phaseKeys(m) { const ph = m.timeline.phases, D = m.timeline.duration; return [0, ph[0].end, ph[1].end, ph[2].end, ph[3].end, D]; }
function oneLeg(m, o) {
  const ext = o.kind === 'ext', type = ext ? 'leg_extension' : 'leg_curl_seated', ROLLER_T = ext ? 0.8 : 0.82, ROLLER_R = 5;
  const K0 = o.k0, K1 = o.k1;
  const M0 = GL.machine(type);
  const st = GL.seated(M0, { knee: K0, dorsi: ext ? 2 : 4, thighRise: ext ? 2 : 4 });
  const base = clone(st.pose);
  base.ch.neck_c7 = { rot: 0, flex: 2 }; base.ch.head_c1 = { rot: 0, flex: 4 };
  base.ch.hip_r = Object.assign({}, base.ch.hip_r, { abd: 0, rot: 0 }); // the working shank swings in a sagittal plane (one lever, no midpoint)
  const hs = G3.handsOnSide(base, [], { top: GL.seatTop(M0) });
  const armed = hs.pose, Wa = L.fk(armed), grip = hs.grip;
  const knee = GL.kneeAxis(Wa), a = Wa.knee_r.p, b = Wa.ankle_r.p, sp = V.add(a, V.scale(V.sub(b, a), ROLLER_T));
  const off = ext ? r1(EQ.pointShape(Wa, sp, 'shank_r') * -1 + ROLLER_R + 0.3) : r1(-EQ.pointShape(Wa, V.add(sp, [0, -30, 0]), 'shank_r') + 30 + ROLLER_R + 0.3);
  const d = V.norm([b[0] - a[0], b[1] - a[1], 0]);
  const tgt0 = ext ? V.add(sp, [-d[1] * off, d[0] * off, 0]) : V.add(sp, [d[1] * off, -d[0] * off, 0]);
  const follow = { joints: ['knee_r', 'ankle_r'], t: ROLLER_T, off: ext ? off : -off };
  const pads = [...G3.sideBars(grip)];
  if (!ext) { const holdX = r1(Wa.knee_r.p[0] + (Wa.hip_r.p[0] - Wa.knee_r.p[0]) * 0.22), holdY = r1(Math.max(Wa.knee_r.p[1], Wa.hip_r.p[1]) + 9 + 6); pads.unshift({ c: [holdX, holdY, 0], size: [40, 12], kind: 'roller', post: false }); }
  const M = GL.machine(type, Object.assign({
    pivot: [r1(knee[0]), r1(knee[1]), 0], end: [r1(tgt0[0]), r1(tgt0[1]), r1(Wa.ankle_r.p[2])], arms: 'split', only: 'r', armZ: r1(Wa.ankle_r.p[2] + 14), endSize: [18, ROLLER_R], follow,
    range: ext ? [-5, 100] : [-100, 5], pads,
  }, o.plates ? { load: 'plates', stack: null, plateAt: 0.55 } : {}));
  const at = (k, dorsi) => { const p = clone(armed); p.ch.knee_r = { flex: k }; p.ch.ankle_r = { dorsi }; return p; };
  const poses = { start: at(K0, ext ? 2 : 4), turn: at(K1, ext ? 8 : 0) };
  const T = phaseKeys(m), nm = ['start', 'start', 'turn', 'turn', 'start', 'start'];
  const keyframes = T.map((t, i) => ({ t, pose: nm[i] }));
  const ex = H.module_(m, [], poses, keyframes);
  ex.props = [M.prop, ...GL.handProps()];
  const rep = GL.track(ex, M, { partSkip: { seat: /^(hand|thumb|forearm)_/, back: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm)_/ } });
  G3.gateArms(m.exercise.id, rep, { maxOffArc: 0.6, ignore: ['arm_l'], ignoreParts: [/^arm_l:/] });
  C.limits(ex.poses);
  const W0 = L.fk(poses.start), W1 = L.fk(poses.turn), set = H.setKin(ex), dg = G3.deg;
  const put = (k, f, v) => { if (ex.exercise.kinematics.some((x) => x.measure.startsWith(k))) set(k, f, v); };
  put('Knee flexion', 'setup', `${dg(H.kneeOf(W0, 'r'))} at the start`); put('Knee flexion', 'peak', `${dg(H.kneeOf(W1, 'r'))} at the turnaround (right leg)`);
  put('Knee axis', 'setup', `Lever pivot on the right knee (${M.P.pivot[0]}, ${M.P.pivot[1]} cm)`); put('Knee axis', 'peak', `Roller within ${rep.arms.arm_r.offArc} cm of its arc`);
  put('Roller', 'setup', `${ext ? 'On the front' : 'Behind the back'} of the right shin, ${Math.round(ROLLER_T * 100)}% of the way from knee to ankle`); put('Roller', 'peak', `Lever ${Math.abs(rep.arms.arm_r.range[ext ? 1 : 0])}° ${ext ? 'up' : 'down'}`);
  put('Hip', 'setup', `Seated, back on the ${M.P.back.angle}° pad, hips ${dg(armed.ch.hip_r.flex)}`); put('Hip', 'peak', ext ? 'Unchanged; the left leg rests bent' : 'Unchanged; the left leg rests long');
  put('Tempo', 'setup', 'Pause 0.5 s at the start'); put('Tempo', 'peak', `${r1(T[2] - T[1])} s ${ext ? 'up' : 'down'}, ${r1(T[3] - T[2])} s squeeze, ${r1(T[4] - T[3])} s back`);
  G3.fillDash(ex);
  console.log(`${m.exercise.name}: wrote ${L.write(ex)}\n  pivot ${M.P.pivot} end ${M.P.end} off ${off}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
  return { ex, M, rep };
}
module.exports.oneLeg = oneLeg;
module.exports.phaseKeys = phaseKeys;

// drop activation curves (and muscle notes) of muscles a derived module no longer lists; rewrites the meta file
function dropAct(m, ids) {
  const fs = require('fs'), path = require('path');
  for (const k of ids) { delete m.activation[k]; if (m.exercise.muscleNotes) delete m.exercise.muscleNotes[k]; }
  fs.writeFileSync(path.join(__dirname, '../meta', `${m.exercise.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
module.exports.dropAct = dropAct;

/* ---------------- seated scapular retraction on a row machine (arms straight) ---------------- */
// The arms keep their angles; only the shoulder blades move (sc protract p1 -> p0), so the hands travel a few cm on the
// handles. The lever pivot is put through the hands' start and end points (radius, side). o: { reach, dy, dz, p0
// (retracted), p1 (protracted), radius, side, N }
function scapRow(m, o = {}) {
  const CH = require('./b3-chest');
  const M0 = GL.machine('seated_row', { load: 'plates', endRot: [0, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } });
  const s = GL.seated(M0, { feet: 'floor', knee: 90, stance: 16, footAhead: 6 });
  const contacts = s.contacts, base = clone(s.pose);
  base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 6 };
  const P0 = o.p0 ?? -20, P1 = o.p1 ?? 22;
  base.ch.sc_r = { protract: P1, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
  const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
  const G = [r1(S[0] + (o.reach ?? 52)), r1(S[1] + (o.dy ?? -6)), r1(S[2] + (o.dz ?? 8))];
  const armed = C.armR(base, contacts, { grip: G, axis: [0, 0, 1], palm: [0, -1, 0], wPalm: 2, guess: { plane: 85, elev: 80, axial: 0, pron: 0, flex: 10 } });
  const gErr = armed.__err ? armed.__err.grip : 0; C.mirrorArm(armed);
  // the clavicle turns the whole arm with it, so each key's arm is re-solved: the hand keeps its offset from the shoulder
  const off = V.sub(EQ.gripPoint(L.fk(armed, contacts), 'r', 'handle').p, S), memo = {};
  const at = (f) => {
    const k = f.toFixed(4); if (memo[k]) return clone(memo[k]);
    const p = clone(armed); p.ch.sc_r = { protract: r1(P0 + (P1 - P0) * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
    const Sf = L.fk(p, contacts).shoulder_r.p;
    const q = C.armR(p, contacts, { grip: [r1(Sf[0] + off[0]), r1(Sf[1] + off[1]), r1(S[2] + off[2])], // handle z fixed (the lever swings in a sagittal plane)
      axis: [0, 0, 1], palm: [0, -1, 0], wPalm: 2, guess: C.guessOf(armed) });
    C.mirrorArm(q); memo[k] = q; return clone(q);
  };
  const gp = (f) => EQ.gripPoint(L.fk(at(f), contacts), 'r', 'handle').p;
  const Gr = gp(0), Gp = gp(1);
  const pv = GL.pivotThrough(M0, Gr, Gp, o.radius ?? 110, o.side ?? 1);
  const padX = r1(Math.max(...[-24, -14, -6].map((dy) => B7.chestFrontX(L.fk(at(0), contacts), S[1] + dy))) + 4.3);
  const common = { load: 'plates', endRot: [0, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 }, pivot: pv.pivot, end: pv.end, pads: [{ c: [padX, r1(S[1] - 14), 0], size: [8, 28, 30], kind: 'box', post: false }] };
  const M1 = GL.machine('seated_row', Object.assign({}, common, { range: [-179, 179] }));
  const A1 = r1(GL.G.leverAngle(M1.P, M1.arms[0], M1.toLocal(Gp)));
  const M = GL.machine('seated_row', Object.assign({}, common, { range: G3.rangeOf(0, A1, 3) }));
  const N = o.N ?? 6, path = []; for (let i = 0; i <= N; i++) path.push({ f: i / N, pose: at(i / N) });
  const { poses, keyframes } = CH.repKeys(path, CH.phaseT(m), null);
  const ex = H.module_(m, contacts, poses, keyframes);
  ex.props = [M.prop, ...GL.handProps(['r', 'l'])];
  const rep = GL.track(ex, M, { planted: ['leg_r', 'leg_l'], partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ } });
  G3.gateArms(m.exercise.id, rep, { maxOffArc: 0.8 });
  C.limits(ex.poses);
  if (gErr > 1) { console.error(`FAIL ${m.exercise.id}: hands ${gErr} cm off the handles`); process.exitCode = 1; }
  return { ex, M, rep, poses, A1, travel: r1(V.len(V.sub(Gp, Gr))), S, set: H.setKin(ex), P0, P1, gErr };
}
module.exports.scapRow = scapRow;

/* ---------------- forward sled drag: walking forward, the sled behind on straps ---------------- */
// gear-g3lower sledWalk (b4-power gait) walking forward, with the power sled in 'drag' style turned round (prop rotY 180:
// the sled sits behind the athlete, the strap handle bar at the hands' midpoint). The hands hold the handle bar behind the
// hips at a constant height (arms long, a little behind the trunk, palms back), so the straps run back and down to the
// sled's ring. o: { step, period, pitch, knee, back (hands behind the shoulders, cm), handY, out (hand z inward from the
// shoulder, negative = toward the midline) }
function sledDragForward(id, o = {}) {
  const P = require('./b4-power'), GLo = require('./gear-g3lower'), GS = GLo.GS;
  const m = require(`../meta/${id}.json`);
  const F = P.makeFamily({ toe: 6, half: 10 });
  const { keys: gk, travel } = P.gait(F, { step: o.step ?? 40, period: o.period ?? 0.62, knee: o.knee ?? 20, pitch: o.pitch ?? -10, sc: { protract: -6, elevate: -2 }, lift: o.lift ?? 6 });
  const HY = o.handY ?? 96, BACK = o.back ?? 30, OUT = o.out ?? -6;
  const arm = { w: (W) => [W.shoulder_r.p[0] - BACK, HY, W.shoulder_r.p[2] + OUT], elbow: (W) => V.add(W.shoulder_r.p, V.scale(V.norm([-BACK, HY - W.shoulder_r.p[1], 2]), L.UA)), thumb: [0, 0, -1], elbowW: 0.4 };
  const keys = gk.map((k) => Object.assign(k, { arm }));
  keys.splice(1, 0, { same: 'stand', t: 0.6 });
  keys.push({ same: 'end', t: +(keys[keys.length - 1].t + 0.6).toFixed(3) });
  const { poses, keyframes } = P.chain(F, keys);
  const D = keyframes[keyframes.length - 1].t;
  for (const k in poses) delete poses[k].__spec;
  const ex = H.module_(m, F.contacts, poses, keyframes);
  const walkStart = 0.6, walkEnd = keys[keys.length - 2].t;
  ex.timeline = Object.assign({}, ex.timeline, { duration: D, phases: [Object.assign({}, m.timeline.phases[0], { start: 0, end: walkStart }), Object.assign({}, m.timeline.phases[1], { start: walkStart, end: walkEnd }), Object.assign({}, m.timeline.phases[2], { start: walkEnd, end: D })] });
  const sc = (lv) => lv.map(([t, v]) => [+(t * D / m.timeline.duration).toFixed(3), v]);
  ex.activation = Object.fromEntries(Object.entries(m.activation).map(([k, c]) => [k, sc(c)]));
  // the sled turned round: prop-local +X points backward (world -X), so the drag sled sits behind the hands
  const W0 = L.fk(poses[keyframes[0].pose], F.contacts), g0 = V.scale(V.add(EQ.gripPoint(W0, 'r', 'handle').p, EQ.gripPoint(W0, 'l', 'handle').p), 0.5);
  const toLocal = (p) => [-p[0], p[1], -p[2]], toWorld = toLocal;
  const prop = { id: 'sled', kind: 'sled', center: [0, 0, 0], rotY: 180, params: { type: 'power_sled', o: [r1(-g0[0]), r1(g0[1])], range: [-400, 400], sled: { style: 'drag' }, follow: { grip: 'handle', side: 'both' }, dirDeg: 0 } };
  const S = { prop, P: GS.g3sParams(prop), toLocal, toWorld };
  prop.size = [r1(2 * (Math.abs(g0[0]) + 230)), 90, 90];
  ex.props = [prop, ...GL.handProps()];
  const rep = GLo.sledTrack(ex, S, { planted: ['leg_r', 'leg_l'], skip: { car: /^(hand|thumb|forearm)_/ } });
  const lr = F.report(ex), set = H.setKin(ex), Wm = L.fk(poses[keyframes[Math.floor(keyframes.length / 2)].pose], F.contacts), d = (v) => `≈${Math.round(v)}°`;
  set('Step length', 'setup', 'Feet together'); set('Step length', 'peak', `${o.step ?? 40} cm steps, ${travel} cm per loop`);
  set('Cadence', 'setup', `${o.period ?? 0.62} s per step`); set('Cadence', 'peak', `≈${Math.round(60 / (o.period ?? 0.62))} steps per minute`);
  set('Body lean', 'setup', `${d(P.trunkLean(W0))} from vertical`); set('Body lean', 'peak', `${d(P.trunkLean(Wm))} mid-step; knees ${d(H.kneeOf(Wm, 'r'))}`);
  set('Sled', 'setup', `Hands ${r1(g0[1])} cm high, ${BACK} cm behind the shoulders`); set('Sled', 'peak', `Sled travels ${r1(rep.sled.travel[1] - rep.sled.travel[0])} cm; hands within ${rep.sled.offLine} cm of the handle line`);
  G3.fillDash(ex);
  console.log(`${m.exercise.name}: wrote ${L.write(ex)} (${keyframes.length} keys, ${D} s)\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled, lr })}`);
  GLo.sledGate(id, rep, { maxOff: 1.0, minCar: -1.0 });
  if (lr.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
  return { ex, S, rep };
}
module.exports.sledDragForward = sledDragForward;
