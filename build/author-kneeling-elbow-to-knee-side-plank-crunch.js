// Kneeling Elbow to Knee Side Plank Crunch.
// Kneeling side plank on the right forearm (the player mirrors): elbow under the shoulder, hips flexed
// about 30 degrees and knees about 90 degrees, legs stacked, left fingertips behind the head with the elbow pointing up.
// The hips lift into a straight shoulder-hip-knee line pivoting on the right forearm and the right knee; holding the hips
// up, draw the top (left) knee forward and up while the trunk curls and turns down toward it so the left elbow meets the
// left knee in front of the body; return to the kneeling side plank, repeat, and lower the hips. Built from
// author-side-plank-bent-leg-lift.js (same kneeling side plank and placement solver; the side bend keeps the spine's
// flexion and turn) with the crunch of author-elbow-to-knee-side-plank-crunch.js (core-b cradle for the top hand).
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const HB = require('./families/b8-59');
const CB = require('./families/core-b');
const meta = HB.meta({
  id: 'kneeling-elbow-to-knee-side-plank-crunch', name: 'Kneeling Elbow to Knee Side Plank Crunch', url: '',
  aliases: ['Kneeling side plank crunch', 'Bent-knee side plank elbow-to-knee', 'Modified side plank knee drive'],
  bodyPart: 'Waist (obliques)', secondary: ['Hips (gluteus medius)', 'Shoulder (supporting side)'], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Isometric side plank (kneeling) with dynamic trunk flexion and rotation plus hip flexion', plane: 'Multiplanar', laterality: 'Unilateral (one side at a time)', side: 'right',
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['glute_med_r', 'hip_flexors_l'], stabilizer: ['serratus_r', 'ant_deltoid_r', 'post_deltoid_r', 'lats_r', 'glute_max_r'] },
  notes: { obliques_r: 'The bottom-side obliques hold the hips up as in the side bridge (Escamilla 2016; McGill 1998).', obliques_l: 'The top-side obliques curl and turn the trunk down toward the knee.', glute_med_r: 'The bottom hip abductors hold the pelvis off the mat.', hip_flexors_l: 'Drive the top knee forward and up to the elbow.' },
  breathing: ['Breathe out as the elbow and knee meet, breathe in as you open back out.', 'About 1 s in, 1 s out per rep'],
  rx: ['2-3 per side', '8-12 per side', 'Controlled', '2-3 times a week', 'Full side plank on the feet (elbow to knee side plank crunch)'],
  phases: [['setup', 'Hips on the mat', 0, 0.8, 'natural', 0.1, 'Lie on your right side on the forearm, elbow under the shoulder, knees bent, left fingertips behind the head.'],
    ['lift', 'Hips up', 0.8, 1.8, 'exhale', 0.6, 'Press the forearm and knee into the mat and lift the hips into one straight line.'],
    ['raise', 'Elbow to knee', 1.8, 2.8, 'exhale', 1, 'Holding the hips up, bring the left knee forward and curl the left elbow down to meet it.'],
    ['hold', 'Squeeze', 2.8, 3.2, 'hold', 1, 'Squeeze the side of the waist; hips stay lifted.'],
    ['lower', 'Open out', 3.2, 4.2, 'inhale', 0.6, 'Open back out to the straight kneeling side plank.'],
    ['down', 'Hips down', 4.2, 5.2, 'inhale', 0.3, 'Lower the hips to the mat with control.'],
    ['reset', 'Rest', 5.2, 5.9, 'natural', 0.1, 'Rest briefly; repeat, then switch sides.']],
  mistakes: [['Hips dropping as the knee comes in', 'Keep pressing the bottom knee and forearm down; make the crunch smaller.'], ['Pulling the head with the hand', 'The fingertips only touch the head; the trunk does the curling.'], ['Shoulder sinking toward the ear', 'Push the forearm into the floor throughout.']],
  kin: [['Body line', 'Shoulder, hip and knee in one line in the hold (clinical opinion)', []], ['Elbow position', 'Elbow under the shoulder (clinical opinion)', []], ['Trunk', 'Curls and turns toward the top knee (clinical opinion)', []], ['Top leg', 'Knee drawn forward to meet the elbow (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', ['escamilla2016', 'mcgill1998']]],
  sources: ['escamilla2016', 'mcgill1998'],
  safety: { cautions: ['Shoulder pain on the supporting side: skip or shorten the set.', 'Pad the bottom knee if it is sore.'], modify: ['Smaller crunch.', 'Hips stay down between reps.'], regressions: ['Kneeling side plank hold.'], progressions: ['Elbow to knee side plank crunch on the feet.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 30, pitch: 18, label: '3/4' } },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_l', from: 1.8, to: 2.8, label: 'Top knee to the elbow' }],
  planted: ['arm_r'], measure: 'hipFlexion',
});

const r3 = (v) => Math.round(v * 1000) / 1000;
const DROP = 0, WRIST_Y = P.PALM, TILT = 0;        // forearm as in the side plank: elbow under the shoulder, palm flat
const HIP_FLEX = +(process.env.HF ?? 30), KNEE = +(process.env.KN ?? 90), OPEN = 0, LIFT_ABD = 34, STACK = +(process.env.STACK ?? 7.5);
// Bottom shin on the mat: knee joint just above the shank capsule radius (5.3) so the calf clears the mat as the leg rolls
// with the hips; ankle raised so the foot lies on its outer edge (rig v2 shapes).
const KNEE_Y = +(process.env.KY ?? 5.5), ANKLE_Y = +(process.env.AY ?? 6.0);
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const base = { root: { pos: [0, 30, 0], rot: { yaw: -90, pitch: 0, roll: 72 } }, ch: {
  spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 },
  hip_r: { flex: HIP_FLEX, abd: 0, rot: 0 }, hip_l: { flex: HIP_FLEX, abd: 0, rot: 0 }, knee_r: { flex: KNEE }, knee_l: { flex: KNEE }, ankle_r: { dorsi: -15 }, ankle_l: { dorsi: -15 },
  sc_r: { protract: 4, elevate: -4 }, sc_l: { protract: 0, elevate: 0 },
  shoulder_l: { plane: 30, elev: 14, axial: 10 }, elbow_l: { flex: 12 }, wrist_l: { pron: 30, flex: 0, dev: 0 } } };
// Hold frame (FK): shoulder at the forearm-plank height, right knee and shin on the mat
const solve = (pose, paths, objs, contacts, iters = 500) => {
  const set = (x) => { const q = clone(pose); paths.forEach((p, i) => L.setPathV(q, p, x[i])); return q; };
  const res = (x) => { const q = set(x), W = L.fk(q, contacts); return objs.flatMap((f) => f(W, q)); };
  const sol = R.solveLM(paths.map((p) => L.getPath(pose, p) ?? 0), res, { iters });
  return { pose: set(sol.x.map(r3)), cost: sol.cost };
};
const hold0 = solve(base, ['root.pos.1', 'root.rot.roll', 'ch.hip_r.rot'], [L.obj.atY('shoulder_r', P.ELBOW_Y + P.UA - DROP, 3), L.obj.atY('knee_r', KNEE_Y, 3), L.obj.atY('ankle_r', ANKLE_Y, 3), L.obj.reg('ch.hip_r.rot', 0, 0.02)]).pose;
hold0.ch.hip_l = clone(hold0.ch.hip_r);
hold0.ch.ankle_r = { dorsi: -10 }; hold0.ch.ankle_l = { dorsi: -10 };
const W0 = L.fk(hold0);
const BACK = Math.sqrt(P.UA ** 2 - (P.UA - DROP) ** 2), S0 = W0.shoulder_r.p;
const E = [r3(S0[0] + BACK), P.ELBOW_Y, r3(S0[2])];
const WT = [E[0], WRIST_Y, r3(E[2] + Math.sqrt(P.FA ** 2 - (WRIST_Y - P.ELBOW_Y) ** 2))];
const K = W0.knee_r.p.map(r3), AT = W0.ankle_r.p.map(r3);
// right foot resting on its outer edge: the hold-frame foot turned about the shin axis until its sole edge sits on the mat
const FOOT_R = (() => { const ax = V.norm(V.sub(W0.ankle_r.p, W0.knee_r.p)); let a = -90, b = 90, q = W0.ankle_r.q;
  const low = (al) => { const Wt = L.fk(hold0); Wt.ankle_r = { p: Wt.ankle_r.p, q: Q.mul(Q.axis(ax, al), W0.ankle_r.q) }; return H.bottomOf(Wt, 'foot_r'); };
  let best = null; for (let al = -90; al <= 90; al += 5) { const y = low(al); if (y >= 0.3 && (!best || Math.abs(al) < Math.abs(best))) best = al; }
  if (best == null) best = 0; else { a = best - 5; b = best; if (low(a) < 0.3) { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (low(m) < 0.3) a = m; else b = m; } best = b; } }
  return { q: Q.mul(Q.axis(ax, best), W0.ankle_r.q), al: best }; })();
const HAND0 = Q.fromBasis([0, -1, 0], [0, 0, -1], [1, 0, 0]), hand = Q.mul(Q.axis([0, 0, 1], TILT), HAND0);
// knee pole: from the hip-ankle midpoint toward the knee in the hold frame
const poleR = V.norm(V.sub(K, V.scale(V.add(W0.hip_r.p, AT), 0.5))).map(r3);
const contacts = [
  Object.assign(L.handContact('r'), { label: 'Right forearm', pole: [0.15, -1, 0], handRot: P.qArr(hand) }),
];
const TH = V.len(rig.byId.knee_r.offset);
// left ankle stacked on top of the right one (FK target)
const AL = V.add(AT, V.scale(V.norm(V.sub(W0.hip_l.p, W0.hip_r.p)), STACK)).map(r3);
const lowHip = (W) => Math.min(P.bottomOf(W, 'pelvis'), P.bottomOf(W, 'buttock_r'));
const setSag = (p, s) => { for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: (p.ch[j] && p.ch[j].rot) || 0, flex: (p.ch[j] && p.ch[j].flex) || 0, latFlex: r3(s * (j === 'spine_t6' ? 0.6 : 1)) }; return p; };
// Place the body: elbow IK point on E, knee IK point on K, pelvis at height hipY; free root x/y/z/roll/pitch, sc_r, side bend
function place(start, hipY, sagRef, elbowRef) {
  const sc0 = base.ch.sc_r;
  const set = (x) => { const q = clone(start); q.root = { pos: [x[0], x[1], x[2]], rot: { yaw: -90, pitch: x[3], roll: x[4] } }; q.ch.sc_r = { protract: x[5], elevate: x[6] }; setSag(q, x[7]); return q; };
  const res = (x) => { const W = L.fk(set(x), contacts); return [...V.sub(W.elbow_r.p, E).map((v) => v * 20), (V.len(V.sub(W.hip_r.p, K)) - TH) * 20, (lowHip(W) - hipY) * 3, Math.min(0, P.bottomOf(W, 'thigh_r') - 0.05) * 15,
    x[3] * 2, (x[4] - start.root.rot.roll) * +(process.env.RW ?? 0.3), (x[5] - sc0.protract) * 0.05, (x[6] - sc0.elevate) * 0.05, (x[7] - sagRef) * +(process.env.SW ?? 0.15), (x[2] - start.root.pos[2]) * +(process.env.ZW ?? 0.3), Math.max(0, x[7] + 0.5 * (sagRef < -1)) * 3, Math.min(0, x[6] + 9.5) * 3, Math.max(0, Math.abs(x[7]) - 14.5) * 5].concat(elbowRef == null ? [] : [(P.elbowAngle(W, 'r') - elbowRef) * 0.5]); };
  const r = start.root, x0 = [r.pos[0], r.pos[1], r.pos[2], r.rot.pitch || 0, r.rot.roll, start.ch.sc_r.protract, start.ch.sc_r.elevate, start.ch.spine_l5.latFlex || 0];
  const sol = R.solveLM(x0, res, { iters: 800 });
  const q = set(sol.x.map(r3)); q.__err = { elbow: V.len(V.sub(L.fk(q, contacts).elbow_r.p, E)), hipK: Math.abs(V.len(V.sub(L.fk(q, contacts).hip_r.p, K)) - TH) };
  return q;
}
// Top leg: ankle on AL; closed = knee resting on the bottom knee, open = rotated about the hip-ankle axis by `open` degrees
function topLeg(q, open) {
  const W = L.fk(q, contacts);
  const closedKnee = V.add(W.knee_r.p, V.scale(V.norm(V.sub(W.hip_l.p, W.hip_r.p)), STACK + 1));
  let p = F.legTo(q, 'l', { ankle: AL, knee: closedKnee, kneeFlex: undefined });
  if (open > 0.01) {
    const Wc = L.fk(p, contacts), ax = V.norm(V.sub(AL, Wc.hip_l.p)), kq = Q.axis(ax, -open);
    const kn = V.add(Wc.hip_l.p, Q.rot(kq, V.sub(Wc.knee_l.p, Wc.hip_l.p)));
    const up = L.fk(p, contacts).knee_l.p[1];
    p = F.legTo(p, 'l', { ankle: AL, knee: kn });
    p.__up = L.fk(p, contacts).knee_l.p[1] - up;
  }
  delete p.__cost;
  return p;
}
hold0.ik = { arm_r: { target: WT, weight: 1 } };
const W1 = L.fk(hold0, contacts), HIP_TOP = lowHip(W1);
const HIP_LOW = +(process.env.HIPLOW ?? 1.5), SAG_LOW = -10;
function key(f, open, start, elbowRef, fkTop = null) { // f: 0 = hips down, 1 = top
  const s = start || hold0;
  let q = place(s, HIP_LOW + (HIP_TOP - HIP_LOW) * f, SAG_LOW * (1 - f), elbowRef);
  const err = q.__err; delete q.__err;
  q = P.fitAll(q, contacts);
  q = F.legTo(q, 'r', { knee: K, ankle: AT, wRot: 0.0005 }); const c = q.__cost; delete q.__cost;   // bottom leg: FK, knee and ankle held on their mat points
  if (fkTop) Object.assign(q.ch, clone(fkTop)); else q = topLeg(q, open);
  err.leg = c;
  // the bottom foot lies on its outer edge: ankle angle (closest to -10) that keeps the sole edge on or just above the mat
  { let best = null; for (let d = -60; d <= 30; d += 1) { q.ch.ankle_r = { dorsi: d }; const y = H.bottomOf(L.fk(q, contacts), 'foot_r'); if (y >= 0.1 && y < 3 && (!best || Math.abs(d + 10) < Math.abs(best + 10))) best = d; }
    if (best == null) { let by = -1e9; for (let d = -60; d <= 30; d += 1) { q.ch.ankle_r = { dorsi: d }; const y = H.bottomOf(L.fk(q, contacts), 'foot_r'); if (y > by) { by = y; best = d; } } }
    q.ch.ankle_r = { dorsi: best }; }
  q.__err = err;
  return q;
}
const poses = {}, errs = {};
const add = (n, f, open, start, elbowRef) => { const q = key(f, open, start, elbowRef); errs[n] = q.__err; delete q.__err; delete q.__up; poses[n] = q; return q; };
add('top', 1, 0);
const NL = +(process.env.NL ?? 32);   // dense keys: the solved elbow and bottom knee stay on their mat points between keys
// lowering chain solved from the top down, each key started from the one above (continuation keeps one smooth branch)
for (let i = NL - 1; i >= 1; i--) add(`l${i}`, F.easeIO(i / NL), 0, poses[i === NL - 1 ? 'top' : `l${i + 1}`]);
add('setup', 0, 0, poses.l1);
// crunch u (0 = kneeling side plank, 1 = elbow to knee): spine flexion and a turn toward the floor, top leg drawn
// forward (hip and knee flexion); the body is re-placed so the forearm and bottom knee stay on their points
const stackL = { hip: clone(poses.top.ch.hip_l), knee: poses.top.ch.knee_l.flex, ankle: poses.top.ch.ankle_l.dorsi };
const SPLF = { spine_l5: 0.2, spine_t12: 0.42, spine_t6: 0.38 }, SPLR = { spine_l5: 0.12, spine_t12: 0.46, spine_t6: 0.42 };
const CFLEX = 50, CROT = 30, CHIP = 100, CKNEE = 112;
function crunch(u, start) {
  const s = clone(start); const lerp = (x, y) => r3(x + (y - x) * u);
  for (const j in SPLF) s.ch[j] = { rot: r3(CROT * u * SPLR[j]), flex: r3(CFLEX * u * SPLF[j]), latFlex: s.ch[j].latFlex || 0 };
  s.ch.neck_c7 = { rot: 0, flex: r3(10 * u) }; s.ch.head_c1 = { rot: 0, flex: r3(8 * u) };
  const top = { hip_l: { flex: lerp(stackL.hip.flex, CHIP), abd: lerp(stackL.hip.abd, 6), rot: lerp(stackL.hip.rot, 0) }, knee_l: { flex: lerp(stackL.knee, CKNEE) }, ankle_l: { dorsi: lerp(stackL.ankle, -15) } };
  return key(1, 0, s, null, top);
}
const CU = [0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
CU.forEach((u, i) => { const n = `c${i + 1}`; const q = crunch(u, i ? poses[`c${i}`] : poses.top); errs[n] = q.__err; delete q.__err; poses[n] = q; });
{ const q = crunch(1.04, poses.c8); errs.cHold = q.__err; delete q.__err; poses.cHold = q; }
// top hand behind the head in every key (core-b cradle on the left), seeded key to key
let seed = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) { const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } }; const q = CB.cradle(clone(poses.top), { side: 'l', guess: g }); if (!seed || q.__cost < seed.__cost) seed = q; }
let ARML = CB.armOf(seed, 'l');
for (const n of ['top', ...CU.map((u, i) => `c${i + 1}`), 'cHold']) { const q = CB.cradle(poses[n], { side: 'l', guess: ARML, ref: ARML, elbowAnt: 30, elbowOut: 16, floor: 1.0 }); delete q.__cost; poses[n] = q; ARML = CB.armOf(q, 'l'); }
ARML = CB.armOf(poses.top, 'l');
for (let i = NL - 1; i >= 1; i--) { const n = `l${i}`; const q = CB.cradle(poses[n], { side: 'l', guess: ARML, ref: ARML, elbowAnt: 30, elbowOut: 16, floor: 1.0 }); delete q.__cost; poses[n] = q; ARML = CB.armOf(q, 'l'); }
{ const q = CB.cradle(poses.setup, { side: 'l', guess: ARML, ref: ARML, elbowAnt: 30, elbowOut: 16, floor: 1.0 }); delete q.__cost; poses.setup = q; }
const ph = Object.fromEntries(meta.timeline.phases.map((x) => [x.id, x.end]));
const keyframes = [{ t: 0, pose: 'setup' }, { t: ph.setup, pose: 'setup' }];
for (let i = 1; i < NL; i++) keyframes.push({ t: +(ph.setup + (ph.lift - ph.setup) * i / NL).toFixed(3), pose: `l${i}` });
keyframes.push({ t: ph.lift, pose: 'top' });
CU.forEach((u, i) => keyframes.push({ t: +(ph.lift + (ph.raise - ph.lift) * u).toFixed(3), pose: `c${i + 1}` }));
keyframes.push({ t: +((ph.raise + ph.hold) / 2).toFixed(3), pose: 'cHold' }, { t: ph.hold, pose: 'c8' });
for (let i = CU.length - 2; i >= 0; i--) keyframes.push({ t: +(ph.hold + (ph.lower - ph.hold) * (1 - CU[i])).toFixed(3), pose: `c${i + 1}` });
keyframes.push({ t: ph.lower, pose: 'top' });
for (let i = NL - 1; i >= 1; i--) keyframes.push({ t: +(ph.lower + (ph.down - ph.lower) * (NL - i) / NL).toFixed(3), pose: `l${i}` });
keyframes.push({ t: ph.down, pose: 'setup' }, { t: ph.reset, pose: 'setup' });
F.wrapAll(poses);
const ex = HB.assemble(meta, { contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }] });
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: E }]), swK = P.sweep(ex, [{ joint: 'knee_r', p: K }, { joint: 'ankle_r', p: AT }]);
let anklL = 0; H.loopReport(ex, { probe: (W) => { anklL = Math.max(anklL, V.len(V.sub(W.ankle_l.p, AL))); } });
const meas = (n) => { const W = L.fk(poses[n], contacts), mid = (a, b) => V.scale(V.add(W[a].p, W[b].p), 0.5);
  const trunk = V.sub(mid('shoulder_r', 'shoulder_l'), W.pelvis.p), thigh = V.sub(W.knee_r.p, W.hip_r.p);
  return { W, line: V.angle(V.sub(W.shoulder_r.p, W.hip_r.p), V.sub(W.hip_r.p, W.knee_r.p)), pelvisY: lowHip(W), kneeGap: V.len(V.sub(W.knee_l.p, W.knee_r.p)), elbow: P.elbowAngle(W, 'r') }; };
const ms = meas('setup'), mt = meas('top'), mc = meas('cHold');
const ek = V.len(V.sub(mc.W.elbow_l.p, mc.W.knee_l.p));
HB.kin(ex, {
  'Body line': [`Hips on the mat (pelvis ${ms.pelvisY.toFixed(1)} cm)`, `Shoulder-hip-knee ≈${Math.round(mt.line)}° off straight; pelvis ${Math.round(mt.pelvisY)} cm up, held at ${Math.round(mc.pelvisY)} cm in the crunch`],
  'Elbow position': ['On the mat under the shoulder', 'Unchanged (forearm planted)'],
  Trunk: ['Neutral', `≈${CFLEX}° spinal flexion with ≈${CROT}° turn toward the floor`],
  'Top leg': ['Bent, stacked on the bottom leg', `Hip ${Math.round(poses.cHold.ch.hip_l.flex)}°, knee ${Math.round(poses.cHold.ch.knee_l.flex)}°; elbow ${Math.round(ek)} cm from the knee`],
  Tempo: ['0.8 s resting', '1 s hip lift, 1 s in, 0.4 s squeeze, 1 s out, 1 s lower, 0.7 s rest'],
});
HB.finish(ex, meta, { pad: 4, extra: { sw, swK: { drift: swK.drift, at: swK.driftAt }, ek: +ek.toFixed(1), errC: errs.c8 }, fails: [(sw.slide > 0.05 || sw.drift > 0.2) && 'planted forearm slides', swK.drift > 0.1 && 'bottom knee or ankle moves on the mat'].filter(Boolean) });
