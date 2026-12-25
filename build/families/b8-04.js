// b8-04 family: a meta deriver
// plus small shared helpers for the b8-04 authors.
// derive(o): o = { id, name, url, model, aliases, bodyPart, equipment, laterality, authoredSide, plane, mechanics,
//   difficulty, muscles, notes, cues, mistakes, breathing, safety, kin: { measure: norm }, extra (deep-merged into the
//   meta), camera }. Writes build/meta/<id>.json and returns it. Every derived text field must be given or is kept from
//   the model only where it still fits (the caller decides).
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');
const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
const LISTING = 'Page could not be read; the movement is taken from the exercise name and standard coaching.';
const clone = (o) => JSON.parse(JSON.stringify(o));
const both = (...m) => m.flatMap((x) => (x === 'core' || x === 'neck' ? [x] : [`${x}_r`, `${x}_l`]));
function titleOf(url) { const m = url.match(/\/(?:videos|animated-gifs)\/(\d+)-(.*)\.html/); return m ? { num: m[1], slug: m[2] } : { num: '', slug: '' }; }
function derive(o) {
  const m = clone(require(path.join(META, `${o.model}.json`))), e = m.exercise, { num } = titleOf(o.url);
  const kindWord = /animated-gifs/.test(o.url) ? 'animated GIF' : 'video';
  e.id = o.id; e.name = o.name; e.aliases = o.aliases || [];
  e.reference = { source: '', productRef: num, title: o.name, url: o.url, listing: LISTING, note: NOTE };
  for (const k of ['bodyPart', 'equipment', 'laterality', 'authoredSide', 'plane', 'mechanics', 'difficulty', 'muscles', 'breathing', 'cues', 'mistakes', 'secondaryBodyParts']) if (o[k] !== undefined) e[k] = o[k];
  if (o.notes) e.muscleNotes = o.notes;
  if (o.safety) e.safety = Object.assign(e.safety, o.safety);
  if (o.prescription) Object.assign(e.prescription, o.prescription);
  e.sources = [{ id: 'movement-reference', title: `${o.name}, ${kindWord} (movement reference only; page not readable here)`, url: o.url }, ...e.sources.filter((s) => s.id !== 'movement-reference')];
  for (const k of e.kinematics) { k.setup = ''; k.peak = ''; if (o.kin && o.kin[k.measure] !== undefined) k.norm = o.kin[k.measure]; }
  if (o.kins) e.kinematics = o.kins.map(([measure, norm, sources = []]) => ({ measure, setup: '', peak: '', norm, sources }));
  if (o.phases) m.timeline = { duration: o.phases[o.phases.length - 1][3], fps: 60, loop: true, interpolation: 'monotoneCubic', phases: o.phases.map(([id, label, start, end, breath, cue]) => ({ id, label, start, end, breath, cue })) };
  if (o.camera) m.camera = o.camera;
  if (o.phaseLabels) m.timeline.phases.forEach((p, i) => { if (o.phaseLabels[i]) p.label = o.phaseLabels[i]; });
  if (o.activation) m.activation = o.activation;
  if (o.guides) m.guides = o.guides;
  if (o.checks) Object.assign(m.checks, o.checks);
  if (o.edit) o.edit(m);
  // muscle notes only for listed muscles
  const listed = new Set(Object.values(e.muscles).flat());
  if (e.muscleNotes) for (const k of Object.keys(e.muscleNotes)) if (!listed.has(k)) delete e.muscleNotes[k];
  if (m.activation) for (const k of Object.keys(m.activation)) if (!listed.has(k)) delete m.activation[k];
  fs.writeFileSync(path.join(META, `${o.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1) + '\n');
  return m;
}
module.exports = { derive, both, clone, titleOf };

/* ---------------- calf raise in a hack squat sled (or a near-vertical linear calf machine) ---------------- */
// The athlete stands with the back on the carriage pad and the shoulders under its pads, hands on the carriage handles,
// the ball of each working foot on the rear edge of a short, flat foot block so the heel hangs free behind it. The legs
// stay nearly straight and the trunk keeps its recline: each foot pivots about a fixed point under its ball (b4-calvesglutes
// ballPivot) and, for every ankle pitch, the hips are moved along the rails so the knee angle stays the same; the carriage
// follows the top of the shoulders (the trunk only translates). opt: { lean (trunk recline from vertical), beta (leg line
// behind vertical), knee, stance, toe, legs: 'both' | 'r' (the left foot then hangs free, knee bent behind), pitchTop,
// pitchLow (stretch, negative), blockD (foot block depth) }. Pitch keys: flat start, rise, top hold, lower to the
// stretch, hold, back to flat (meta phases setup, rise, top, lower, bottom, reset).
function hackCalf(meta, opt = {}) {
  const L = require('../lib'), { R, V, rig, r1 } = L;
  const H = require('./hips'), B = require('./b3-back'), F = require('./b4-calvesglutes'), G = require('./gear-g3lower'), GL = require('./gear-lever'), EQ = require('./equip');
  const { lean = 30, beta = 33, knee = 6, stance = 12, toe = 6, legs = 'both', pitchTop = 28, pitchLow = -15, blockD = 18, PY = 14, freeHip = 18, freeKnee = 75 } = opt;
  const pf = opt.pf ?? beta - 2; // the block is tilted toes-up by pf so the ankle starts near neutral on the reclined leg
  const one = legs === 'r';
  const base = clone(L.POSES.standing({ stance, toeOut: toe }).pose); delete base.ik;
  base.root.rot = { yaw: 0, pitch: lean, roll: 0 };
  base.ch.neck_c7 = { rot: 0, flex: -lean * 0.35 }; base.ch.head_c1 = { rot: 0, flex: -lean * 0.3 };
  if (one) { base.ch.hip_l = { flex: freeHip, abd: 0, rot: 0 }; base.ch.knee_l = { flex: freeKnee }; base.ch.ankle_l = { dorsi: -20 }; }
  const contacts = (one ? ['r'] : ['r', 'l']).map((sd) => H.legC(sd, { pole: [Math.cos(6 * R.DEG), 0.3, (sd === 'r' ? 1 : -1) * Math.sin(6 * R.DEG)], rot: H.footQ(0, sd === 'r' ? -toe : toe) }));
  const W0 = L.fk(base), up = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), dirDeg = Math.atan2(up[1], up[0]) / R.DEG, dDown = [-up[0], -up[1], 0];
  const balls = { r: F.ballPivot([0, PY + L.ANKLE_H, stance], -toe), l: F.ballPivot([0, PY + L.ANKLE_H, -stance], toe) };
  const thigh = V.len(rig.byId.knee_r.offset), shank = V.len(rig.byId.ankle_r.offset);
  const legAt = (k) => Math.sqrt(thigh * thigh + shank * shank + 2 * thigh * shank * Math.cos(k * R.DEG));
  const A0 = balls.r.ankleFor(-pf), H0 = [A0[0] - Math.sin(beta * R.DEG) * legAt(knee), A0[1] + Math.cos(beta * R.DEG) * legAt(knee), 0];
  const hipAt = (sv) => V.add(H0, V.scale(dDown, sv));
  const sFor = (pitch) => { const A = balls.r.ankleFor(pitch - pf), dist = (sv) => Math.hypot(hipAt(sv)[0] - A[0], hipAt(sv)[1] - A[1]); let a = -40, b = 40; const want = legAt(knee); for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (dist(m) > want) a = m; else b = m; } return (a + b) / 2; };
  const poseAt = (pitch) => {
    let p = clone(base); p.root.pos = hipAt(sFor(pitch)).map((v) => +v.toFixed(2));
    p.ik = {};
    for (const sd of one ? ['r'] : ['r', 'l']) {
      p.ik[`leg_${sd}`] = { target: balls[sd].ankleFor(pitch - pf), weight: 1, handRot: balls[sd].rotFor(pitch - pf) };
      p = H.fitLeg(p, sd, contacts.find((c) => c.id === `leg_${sd}`), p.ik[`leg_${sd}`].target, { handRot: p.ik[`leg_${sd}`].handRot });
    }
    for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in p.ch[j]) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
    return p;
  };
  // the sled: carriage follows the top of the shoulders; pad heights fitted to rest on the body (as gear-g3lower hackAuthor)
  const Wt = L.fk(poseAt(0), contacts), sMin = sFor(pitchLow), sMax = sFor(pitchTop);
  const pa = pf * R.DEG, platform = { x: r1(balls.r.B[0] + Math.cos(pa) * (blockD / 2 - 0.5)), y: r1(balls.r.B[1] + Math.sin(pa) * (blockD / 2 - 0.5)), w: 70, d: blockD, angle: r1(pf) };
  const mk = (shift, gap) => G.sled('hack_squat', { dirDeg: r1(dirDeg), o: [0, 0], range: [r1(Math.min(sMin, sMax) - 4 - 10), r1(Math.max(sMin, sMax) + 4 + 10)], follow: { joints: ['shoulder_r'], t: 0, shift: [0, shift, 0] }, pad: { len: 92, w: 40, t: 9, back: 78, gap }, platform });
  const o0 = (S) => { const tg = G.sledTarget(S, Wt); S.P.o = [r1(tg[0]), r1(tg[1])]; S.prop.params.o = S.P.o; return S; };
  const clearOf = (S, pick) => { const parts = G.GS.g3sParts(S.P), o = G.GS.g3sOrigin(S.P, G.sledTravel(S, Wt)); let best = 1e9; for (const part of parts.car.filter(pick)) for (const pt of G.partPts(part, o)) for (const bid of G.BODY) { if (/^(hand|thumb|forearm|upperarm|biceps|deltoid)_/.test(bid)) continue; best = Math.min(best, EQ.pointShape(Wt, pt, bid)); } return best; };
  const isShoulderPad = (part) => part.t === 'box' && part.m === 'pad' && part.s[0] === 16, isBackPad = (part) => part.t === 'box' && part.m === 'pad' && part.s[0] > 50;
  let lo = -4, hi = 20; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (clearOf(o0(mk(m, 30)), isShoulderPad) < 0.3) lo = m; else hi = m; }
  const shift = r1(hi); let g0 = -5, g1 = 30; for (let i = 0; i < 30; i++) { const m = (g0 + g1) / 2; if (clearOf(o0(mk(shift, m)), isBackPad) < 0.3) g0 = m; else g1 = m; }
  const S = o0(mk(shift, r1(g1)));
  const og = G.sledTarget(S, Wt), grip = V.add(og, [10, -8, 26]);
  const armed = G.armTo(poseAt(0), 'r', grip, { axis: [0, 1, 0], palm: [0, 0, -1], contacts, iters: 400, guesses: G.ARM_GUESSES || [[0, 30, 0, 90, 90], [20, 40, 40, 120, 90], [40, 60, 60, 120, 0]] });
  const gErr = armed.__err; delete armed.__err; B.mirrorArm(armed);
  const arms = {}; for (const j of ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) arms[j] = clone(armed.ch[j]);
  const at = (pitch) => { const p = poseAt(pitch); Object.assign(p.ch, clone(arms)); return p; };
  // keys
  const ph = meta.timeline.phases, D = meta.timeline.duration, ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u), N = 5;
  const poses = { flat: at(0), top: at(pitchTop), low: at(pitchLow) }, keyframes = [];
  const run = (t0, t1, p0, p1, tag) => { for (let i = 1; i < N; i++) { const nm = `${tag}${i}`; poses[nm] = at(p0 + (p1 - p0) * ease(i / N)); keyframes.push({ t: +(t0 + (t1 - t0) * i / N).toFixed(3), pose: nm }); } };
  keyframes.push({ t: 0, pose: 'flat' }, { t: ph[0].end, pose: 'flat' }); run(ph[0].end, ph[1].end, 0, pitchTop, 'r');
  keyframes.push({ t: ph[1].end, pose: 'top' }, { t: ph[2].end, pose: 'top' }); run(ph[2].end, ph[3].end, pitchTop, pitchLow, 'd');
  keyframes.push({ t: ph[3].end, pose: 'low' }, { t: ph[4].end, pose: 'low' }); run(ph[4].end, ph[5].end, pitchLow, 0, 'b');
  keyframes.push({ t: D, pose: 'flat' });
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [S.prop, ...GL.handProps()];
  const rep = G.sledTrack(ex, S, { planted: [], skip: { car: /^(hand|thumb|forearm)_/ } });
  const Wtop = L.fk(poses.top, contacts), Wlow = L.fk(poses.low, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
  const heel = (W) => r1(balls.r.heelY(W, 'r'));
  set('Ankle', 'setup', `${d(poses.low.ch.ankle_r.dorsi)} dorsiflexion in the stretch`); set('Ankle', 'peak', `${d(-poses.top.ch.ankle_r.dorsi)} plantarflexion at the top`);
  set('Heel height', 'setup', `Heel ${r1(PY - heel(Wlow))} cm below the ball of the foot in the stretch (block tilted ${r1(pf)}° toes up)`); set('Heel height', 'peak', `${r1(heel(Wtop) - PY)} cm above it at the top`);
  set('Knee', 'setup', `${d(H.kneeOf(Wt, 'r'))}, nearly straight`); set('Knee', 'peak', `Unchanged (${d(H.kneeOf(Wtop, 'r'))})`);
  set('Back angle', 'setup', `Back on the pad, trunk ${d(lean)} back from vertical; rails parallel to it`); set('Back angle', 'peak', 'Unchanged: the carriage rides up and down the rails with the body');
  set('Carriage travel', 'setup', 'Carriage resting on the shoulders'); set('Carriage travel', 'peak', `${r1(rep.sled.travel[1] - rep.sled.travel[0])} cm along the rails`);
  set('Tempo', 'setup', `Flat ${ph[0].end} s`); set('Tempo', 'peak', `${r1(ph[1].end - ph[0].end)} s up, ${r1(ph[2].end - ph[1].end)} s hold, ${r1(ph[3].end - ph[2].end)} s down, ${r1(ph[4].end - ph[3].end)} s stretch`);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  dir ${r1(dirDeg)} shift ${shift} gap ${S.P.pad.gap} gripErr ${gErr.toFixed(2)} knee ${poses.flat.ch.knee_r.flex}/${poses.top.ch.knee_r.flex}/${poses.low.ch.knee_r.flex} dorsi ${poses.top.ch.ankle_r.dorsi}..${poses.low.ch.ankle_r.dorsi} hip ${poses.flat.ch.hip_r.flex}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled })}`);
  G.sledGate(meta.exercise.id, rep, { minCar: -1.0, minFixed: -1.0 });
  if (gErr > 0.5) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
  return { ex, S, rep };
}
module.exports.hackCalf = hackCalf;

/* ---------------- chest-supported arm sweeps on a frontal lever machine (axis 'x', handles) ---------------- */
// The athlete rests the chest on a pad; each hand holds a handle on a lever that turns about a fore-aft axle through its
// shoulder joint (gear-g3m fmachine, src/gear/g3-machines-frontal.js), so the arm sweeps in the vertical frontal plane
// from near the side (or hanging) out to about shoulder height. Arms nearly straight; the handle runs fore-aft (neutral
// grip at the bottom, turning palm-down as the arm rises). Bodies:
//   body 'incline': face down on an incline chest pad, feet on the floor (body set-up of b7-01.js proneRow, the prop a
//     bench at ANG degrees); the arms hang straight down from the shoulders and rise out to the sides (reverse fly).
//   body 'seated': sitting upright on the machine seat, chest against a pad in front of the sternum (lateral raise).
// opt: { body, th0, th1 (arm angle from straight down, deg, start / turnaround), elbow, hubX (axle hub x relative to the
//   shoulder), ANG (incline), N }
function proneBody(opt = {}) {
  const L = require('../lib'), { R, V, Q, r1, clone: cl } = L;
  const B = require('./b3-back'), P = require('./prone'), DBH = require('./dumbbell'), { makeFamily, BALL_PITCH } = require('./lunge');
  const ANG = opt.ANG ?? 40, PAD = opt.PAD ?? 80, BW = 28, SEAT = 40, BENCH_H = opt.BENCH_H ?? 45, S_ALONG = opt.S_ALONG ?? 23, FOOT = [opt.FOOT?.[0] ?? -50, null, opt.FOOT?.[1] ?? 26];
  const bench = DBH.bench({ x: -SEAT / 2, z: 0, seat: SEAT, height: BENCH_H, width: BW, angle: ANG, back: PAD, side: 1 });
  const dir = bench.padDir, nrm = [-dir[1], dir[0], 0];
  makeFamily({ toe: 15, half: 10 });
  const fq = (pitch, yaw) => P.qArr(Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch)));
  const contacts = [Object.assign(L.legContact('r'), { label: 'Right foot (ball)', pole: [1, 0, 0.7], handRot: fq(BALL_PITCH, -15) }), Object.assign(L.legContact('l'), { label: 'Left foot (ball)', pole: [1, 0, -0.7], handRot: fq(BALL_PITCH, 15) })];
  const footSh = L.rig.shapes.find((s) => s.id === 'foot_r');
  const ANK = (() => { let a = 2, b = 30; for (let i = 0; i < 40; i++) { const y = (a + b) / 2, st = L.POSES.standing().pose; st.ik = { leg_r: { target: [0, y, 10], weight: 1 } }; const g = R.shapeWorld(L.fk(st, [contacts[0]]), footSh); const lo = g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); if (lo < 0.3) a = y; else b = y; } return r1((a + b) / 2); })();
  const FT = { r: [FOOT[0], ANK, FOOT[2]], l: [FOOT[0], ANK, -FOOT[2]] };
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 }), PITCH = -(90 - ANG) - 8, hip = 45, knee = 55;
  const base = (pos) => ({ root: { pos, rot: { pitch: PITCH } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: -14 }, head_c1: { rot: 0, flex: -16 },
    sc_r: { protract: 4, elevate: 0 }, sc_l: { protract: 4, elevate: 0 }, hip_r: { flex: hip, abd: 30, rot: -30 }, hip_l: { flex: hip, abd: 30, rot: -30 }, knee_r: { flex: knee }, knee_l: { flex: knee }, ankle_r: { dorsi: -8 }, ankle_l: { dorsi: -8 },
    shoulder_r: { plane: 90, elev: 60, axial: 0 }, shoulder_l: { plane: 90, elev: 60, axial: 0 }, elbow_r: { flex: 8 }, elbow_l: { flex: 8 }, wrist_r: { pron: 90, flex: 0, dev: 0 }, wrist_l: { pron: 90, flex: 0, dev: 0 } },
    ik: { leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } } });
  const TRUNK = L.rig.shapes.filter((s) => /^(chest|pecs_r|pecs_l|ribcage|abdomen)$/.test(s.id));
  const frontGap = (W) => { let m = 1e9; for (const s of TRUNK) { const g = R.shapeWorld(W, s); const ext = Math.sqrt(g.axes.reduce((a, ax) => a + V.dot(ax, nrm) ** 2, 0)); m = Math.min(m, V.dot(V.sub(g.c, bench.hinge), nrm) - ext); } return m; };
  let pos = V.add(V.add(bench.hinge, V.scale(dir, S_ALONG)), V.scale(nrm, 20));
  for (let it = 0; it < 40; it++) { const g = frontGap(L.fk(base(pos))); pos = V.sub(pos, V.scale(nrm, g)); if (Math.abs(g) < 0.005) break; }
  let body = base(pos.map((v) => +v.toFixed(2)));
  body = P.fitLeg(body, 'r', contacts, 'leg_r'); body = P.fitLeg(body, 'l', contacts, 'leg_l'); B.wrapPose(body);
  return { pose: body, contacts, planted: ['leg_r', 'leg_l'], props: [bench.prop], ANG };
}
function frontalSweep(meta, opt = {}) {
  const L = require('../lib'), { V, r1 } = L;
  const H = require('./hips'), C = require('./eq-cable'), CH = require('./b3-chest'), EQ = require('./equip'), GL = require('./gear-lever'), G3 = require('./gear-g3m'), G = require('./gear-g3lower');
  const { body = 'seated', th0 = 12, th1 = 85, elbow = 12, N = 8 } = opt;
  let st, seat = null, pads = [];
  if (body === 'incline') st = proneBody(opt);
  else {
    seat = { x: 0, y: opt.seatY ?? 46, d: 36, w: 40, t: 8 };
    const Mf = { P: { seat, back: null, pads: [] }, toWorld: (q) => q.slice(), toLocal: (q) => q.slice() };
    const s = GL.seated(Mf, { feet: 'floor', knee: 90, stance: 16, footAhead: 6, lean: opt.lean ?? 0 });
    st = { pose: s.pose, contacts: s.contacts, planted: ['leg_r', 'leg_l'], props: [] };
    st.pose.ch.neck_c7 = { rot: 0, flex: 0 }; st.pose.ch.head_c1 = { rot: 0, flex: 2 };
  }
  const base = clone(st.pose), W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
  // reach: shoulder to the handle grip point with the elbow soft (arm posed down the side)
  const tp = clone(base); tp.ch.shoulder_r = { plane: 0, elev: 10, axial: 0 }; tp.ch.elbow_r = { flex: elbow }; tp.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
  const Wr = L.fk(tp, st.contacts), reach = V.len(V.sub(EQ.gripPoint(Wr, 'r', 'handle').p, Wr.shoulder_r.p));
  const dirOf = (th) => [0, -Math.cos(th * Math.PI / 180), Math.sin(th * Math.PI / 180)];
  let prev = null, worst = 0;
  const at = (th) => {
    const d = dirOf(th), g = V.add(S, V.scale(d, reach)), palm = [0, -Math.sin(th * Math.PI / 180), -Math.cos(th * Math.PI / 180)];
    const start = clone(prev || base);
    const q = G.armTo(start, 'r', g, { axis: [1, 0, 0], palm, grip: 'handle', elbow: V.add(S, V.scale(d, L.UA)), elbowW: 1.2, contacts: st.contacts, iters: 300, guesses: prev ? null : [[0, 30, 0, 20, 90], [60, 40, 0, 20, 90], [90, 60, 0, 15, 90], [-20, 20, 0, 20, 90]] });
    worst = Math.max(worst, q.__err); delete q.__err; prev = q; return C.mirrorArm(q);
  };
  // path f = 0 turnaround (arms up) ... 1 start (arms down); solved from the start upward so each key seeds the next
  const ths = []; for (let i = 0; i <= N; i++) ths.push(th0 + (th1 - th0) * (i / N));
  const solved = ths.map((th) => at(th));
  const path = solved.map((p, i) => ({ f: 1 - i / N, pose: p })).reverse();
  if (body === 'seated') { // chest pad in front of the sternum
    let fx = S[0]; const cy = S[1] - 18; for (let x = S[0] - 10; x < S[0] + 40; x += 0.25) { if (['ribcage', 'chest', 'pecs_r', 'pecs_l', 'abdomen'].every((id) => !L.rig.shapes.find((s) => s.id === id) || EQ.pointShape(W0, [x, cy, 0], id) > 0.2)) { fx = x; break; } }
    pads = [{ c: [r1(fx + 4), r1(cy), 0], size: [8, 30, 30], kind: 'box', post: true }];
  }
  const Wp0 = L.fk(path[path.length - 1].pose, st.contacts), end = EQ.gripPoint(Wp0, 'r', 'handle').p.map(r1);
  const hubX = r1(S[0] + (opt.hubX ?? -14));
  const mk = (range) => G3.fmachine({ pivot: [hubX, r1(S[1]), r1(S[2])], end, endKind: 'handles', endSize: [14, 1.6], endRot: [0, 90, 0], follow: { grip: 'handle' }, range, seat, pads, frame: { x: r1(opt.frameX != null ? S[0] + opt.frameX : hubX - 25) } });
  const M1 = mk([-179, 179]), A1 = r1(G3.frAngleOf(M1, L.fk(path[0].pose, st.contacts), 'r'));
  const M = mk(G3.rangeOf(0, A1, 4));
  const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
  const ex = H.module_(meta, st.contacts, poses, keyframes);
  ex.props = [...st.props, M.prop, ...GL.handProps()];
  const rep = G3.frTrack(ex, M, { planted: st.planted, skip: opt.skip || /^(hand|thumb)_/ });
  GL.gate(meta.exercise.id, rep, { maxOffArc: 0.8, minClear: -1.5 });
  C.limits(ex.poses);
  const Wd = L.fk(poses.top, st.contacts), Wu = L.fk(poses.bottom, st.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  reach ${r1(reach)} hand err ${worst.toFixed(2)} pivot ${M.P.pivot} end ${end} A1 ${A1}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
  if (worst > 0.6) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
  return { ex, M, rep, poses, st, S, A1, Wd, Wu, set, d, reach };
}
module.exports.frontalSweep = frontalSweep;
module.exports.proneBody = proneBody;

/* ---------------- seated ab crunch machine (lever_machine type chest_press re-fitted: one lever, seat and back pad) ---------------- */
// Seated on the machine seat, back on the pad, feet flat (planted). The trunk curls forward (lumbar and thoracic flexion,
// chin tucked) with the pelvis staying on the seat; one lever follows the body:
//   mode 'chest': a pad on the upper chest (the lever follows the top of the sternum); hands on handles beside the pad.
//   mode 'hands': a cross bar behind the head with a fore-aft handle each side of the head (the lever follows a point
//     behind the head on the trunk line); the hands hold those handles by the ears, elbows forward.
// The lever pivot is put on the circle through the followed point upright, half-curled and curled; each key's hands are
// solved onto the handle positions the player will show. opt: { mode, curl (scale on the spine flexion), HZ, back }
function seatedCrunch(meta, opt = {}) {
  const L = require('../lib'), { V, r1 } = L;
  const H = require('./hips'), C = require('./eq-cable'), CH = require('./b3-chest'), EQ = require('./equip'), GL = require('./gear-lever'), G3 = require('./gear-g3m');
  const { mode = 'chest', curl = 1, N = 6, PADT = 4 } = opt, HZ = opt.HZ ?? (mode === 'chest' ? 22 : 17);
  const backP = { x: -26, y: 50, h: 62, w: 34, t: 9, angle: opt.backAngle ?? 8 };
  const M0 = GL.machine('chest_press', { back: backP });
  const st = GL.seated(M0, { feet: 'floor', knee: 90, stance: 16, footAhead: 6 }), contacts = st.contacts;
  const up = clone(st.pose); up.ch.neck_c7 = { rot: 0, flex: 2 }; up.ch.head_c1 = { rot: 0, flex: 4 };
  const at = (f) => { const p = clone(up), c = f * curl; p.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r1((p.ch.spine_l5.flex || 0) + 10 * c) }; p.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r1(24 * c) }; p.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(18 * c) }; p.ch.neck_c7 = { rot: 0, flex: r1(2 + 14 * c) }; p.ch.head_c1 = { rot: 0, flex: r1(4 + 10 * c) }; return p; };
  const Wf = L.fk(at(0), contacts), Wm = L.fk(at(0.5), contacts), Wc = L.fk(at(1), contacts);
  const nrm = (W) => { const d = V.norm(V.sub(W.spine_t6.p, W.neck_c7.p)); return [-d[1], d[0], 0]; };
  let t, off;
  if (mode === 'chest') {
    t = 0.36; const sp = V.add(Wf.neck_c7.p, V.scale(V.sub(Wf.spine_t6.p, Wf.neck_c7.p), t));
    const depth = 30 - Math.min(...['chest', 'ribcage', 'pecs_r', 'pecs_l'].map((id) => EQ.pointShape(Wf, V.add(sp, V.scale(nrm(Wf), 30)), id)));
    off = r1(depth + PADT / 2 + (opt.padGap ?? 2.8));
  } else {
    t = -0.75; const sp = V.add(Wf.neck_c7.p, V.scale(V.sub(Wf.spine_t6.p, Wf.neck_c7.p), t));
    const depth = 30 - EQ.pointShape(Wf, V.add(sp, V.scale(nrm(Wf), -30)), 'head');
    off = -r1(depth + 6);
  }
  const follow = { grip: null, joints: ['neck_c7', 'spine_t6'], t, off };
  const padAt = (W) => { const a = W.neck_c7.p, c = W.spine_t6.p, p = V.add(a, V.scale(V.sub(c, a), t)), d = V.norm([c[0] - a[0], c[1] - a[1], 0]); return V.add(p, [-d[1] * off, d[0] * off, 0]); };
  const P0 = padAt(Wc), Pm = padAt(Wm), P1 = padAt(Wf), cc = G3.circle3(P0, Pm, P1);
  const armPads = mode === 'chest' ? [{ c: [r1(P0[0]), r1(P0[1]), 0], size: [10, PADT, 26] }] : [];
  const mk = (range) => GL.machine('chest_press', { arms: 'single', pivot: [r1(cc[0]), r1(cc[1]), 0], end: [r1(P0[0]), r1(P0[1]), 0], armZ: HZ + 8, handleZ: HZ, endKind: 'handles', endSize: [10, 1.6], endRot: [0, 90, 0], follow, range, back: backP, load: 'stack', stack: { x: -75, z: 0, h: 120 }, armPads, columns: [[r1(cc[0]), 34]] });
  const M1 = mk([-179, 179]), A1 = r1(GL.angleOf(M1, Wf, 'arm'));
  const M = mk(G3.rangeOf(0, A1, 4));
  const fs = Array.from({ length: N + 1 }, (_, i) => i / N), bodies = fs.map((f) => at(1 - f)); // path order: f = 0 curled ... 1 upright
  const guess = mode === 'chest' ? { plane: 40, elev: 60, axial: 0, pron: 90, flex: 110 } : { plane: 60, elev: 110, axial: 0, pron: 90, flex: 140 };
  let g = guess;
  const arms = bodies.map((p, i) => { const W = L.fk(p, contacts), a = GL.angleOf(M, W, 'arm'), e = GL.endAt(M, 'arm', a); const q = C.armR(p, contacts, { grip: [e[0], e[1], HZ], axis: [1, 0, 0], palm: [0, 0, -1], wPalm: 0.5, guess: g }); g = C.guessOf ? C.guessOf(q) : g; return { f: fs[i], pose: C.mirrorArm(CH.strip(q)), err: q.__err.grip }; });
  const { poses, keyframes } = CH.repKeys(arms, CH.phaseT(meta), null);
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [M.prop, ...GL.handProps()];
  const rep = GL.track(ex, M, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/, partSkip: { back: /^(hand|thumb|forearm)_/, seat: /^(hand|thumb|forearm)_/ } });
  GL.gate(meta.exercise.id, rep, { maxOffArc: 0.8, minClear: -1.5 });
  C.limits(ex.poses);
  const set = H.setKin(ex), d = G3.deg, tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(Wf.neck_c7.p, Wf.pelvis.p));
  const grip = Math.max(...arms.map((a) => a.err));
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pivot ${M.P.pivot} r ${r1(cc[2])} A1 ${A1} off ${off} grip ${grip.toFixed(2)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
  if (grip > 0.8) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
  return { ex, M, rep, poses, A1, cc, set, d, tf, Wf, Wc, contacts };
}
module.exports.seatedCrunch = seatedCrunch;
