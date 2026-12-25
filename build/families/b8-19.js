// Batch 8 package b8-19 helpers. Meta comes from a compact spec through build/families/g3-meta.js (via the b7-15
// wrapper pattern; sources are copied by id from metas already in the repo). The outside reference is a movement reference only:
// the pages could not be read here, so movements follow the exercise names and standard coaching.
const L = require('../lib');
const { r1, clone } = L;
const H = require('./b7-15');
const G = require('./g3-meta');
const COMMON = ['Stop if sharp pain, numbness or giving-way occurs.', 'Choose a dumbbell load you can control for every rep; the load is user-chosen.'];
function meta(spec) {
  const s = Object.assign({}, spec);
  const num = (s.url.match(/(?:videos|animated-gifs)\/(\d+)-/) || [])[1];
  s.ref = [num, s.url, s.name, false];
  s.safety = Object.assign({}, s.safety || {});
  s.safety.cautions = [...(s.safety.cautions || []), ...COMMON.filter((c) => !(s.safety.cautions || []).includes(c))];
  const m = G.build(s);

  return m;
}
// ease keyframe times: f in [0,1] -> t between t0 and t1 with a smoothstep profile
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const easeT = (t0, t1, f) => +(t0 + (t1 - t0) * inv(f)).toFixed(3);
module.exports = { meta, ease, inv, easeT, H, COMMON };

/* ---------------- chest-supported incline front raise (b7-14 prone45 set-up) ---------------- */
// Arms hang under the shoulders beside the 45-degree pad, palms back; the straight arms (soft elbows) rise forward in the
// line of the trunk until they point along the pad line past the head (in line with the trunk), palms toward the floor.
// sides: ['r','l'] both arms together, ['r'] one arm (the left hangs still).
function inclineFrontRaise(m, { sides = ['r', 'l'], out = 14, lift = 0.0 } = {}) {
  const V = L.V, B = require('./b7-14'), HP = require('./hips');
  const P = B.prone45();
  const { t, nb, side } = P;
  const OUT = out * B.D2R;
  const DOWN = V.norm([0.05, -1, 0.1]), TOP = V.norm(V.add(V.add(V.scale(t, Math.cos(OUT)), V.scale(side, Math.sin(OUT))), V.scale(nb, lift)));
  const N = 5;
  const keys = B.fsOf(N).map((f, i) => ({ name: `k${i}`, dir: B.slerp(DOWN, TOP, f), flex: 8, palm: B.slerp([-1, 0, 0], V.scale(nb, -1), f), wElbow: 0, sc: { protract: r1(6 + 4 * f), elevate: r1(8 * f * f) } }));
  const { poses, err } = B.chain(P.body, P.contacts, keys, { mirror: sides.length === 2, guess: { plane: 90, elev: 50, axial: 0, flex: 6, pron: 90 } });
  if (sides.length === 1) { // left arm hangs like k0 (mirrored once from the bottom pose)
    const k0 = require('./b3-shoulders').mirrorArm(clone(poses.k0));
    for (const n of Object.keys(poses)) for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) poses[n].ch[`${j}_l`] = clone(k0.ch[`${j}_l`]);
  }
  poses.hold = clone(poses[`k${N}`]); poses.hold.ch.elbow_r.flex = r1(poses.hold.ch.elbow_r.flex + 1); if (sides.length === 2) poses.hold.ch.elbow_l.flex = poses.hold.ch.elbow_r.flex;
  const ex = HP.module_(m, P.contacts, poses, B.raiseFrames(m, N, { hold: 'hold' }));
  ex.props = [P.bench.prop, B.dbProp('r'), B.dbProp('l')];
  const W0 = L.fk(poses.k0, P.contacts), W1 = L.fk(poses[`k${N}`], P.contacts);
  const inLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
  B.kin(ex, {
    'Shoulder elevation': [`Arms hanging (${B.deg(B.humElev(W0))} from the trunk)`, `${B.deg(B.humElev(W1))} from the trunk; arm ${B.deg(inLine(W1))} from the trunk line (in line with the body)`],
    'Grip': ['Palms facing back (pronated), dumbbells hanging beside the pad', 'Palms toward the floor at the top'],
    'Bench angle': ['45° back pad (80 cm), seat 45 cm', 'Unchanged; chest stays on the pad'],
    Tempo: ['Arms hanging 0.6 s', '1.6 s up, 0.5 s hold, 2.0 s down'],
  });
  m.checks.measure = { name: 'trunkFlexion', min: 0, max: 180 }; ex.checks = clone(m.checks);
  B.fitMeasure(ex);
  require('fs').writeFileSync(require('path').join(__dirname, `../meta/${m.exercise.id}.json`), JSON.stringify(require('../clean-meta')(Object.assign(m, { checks: clone(ex.checks) })), null, 1));
  return B.proneFinish(m.exercise.id, ex, P, { held: ['r', 'l'].map((s) => ({ side: s, grip: 'handle', size: { length: 32, diameter: 12 } })), log: { err } });
}
const FRONT_RAISE = (o) => ({
  bodyPart: 'Shoulders (front deltoid)', secondary: ['Upper back', 'Chest (upper)'], equipment: o.one ? ['Dumbbell (one)', 'Adjustable bench (45 degrees)'] : ['Dumbbell (two)', 'Adjustable bench (45 degrees)'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder flexion)', plane: 'Sagittal', laterality: o.one ? 'Unilateral (one arm at a time)' : 'Bilateral, symmetric', side: o.one ? 'right' : 'bilateral',
  muscles: o.one ? { target: ['ant_deltoid_r'], synergist: ['pec_r', 'serratus_r', 'lat_deltoid_r', 'upper_traps_r'], stabilizer: ['infraspinatus_r', 'forearm_flexors_r', 'core'] }
    : { target: ['ant_deltoid*'], synergist: ['pec*', 'serratus*', 'lat_deltoid*', 'upper_traps*'], stabilizer: ['infraspinatus*', 'forearm_flexors*', 'core'] },
  notes: { ant_deltoid: 'Main shoulder flexor that lifts the arm forward (Coratella 2020).', pec: 'Clavicular head helps flex the shoulder (clinical opinion).', serratus: 'Upwardly rotates the shoulder blade as the arm rises past shoulder height.', lat_deltoid: 'Assists the raise (Coratella 2020).', upper_traps: 'Help rotate the shoulder blade up near the top.', infraspinatus: 'Centres the humeral head.', forearm_flexors: 'Grip the handle.', core: 'Keeps the chest on the pad.' },
  breathing: ['Breathe out as you raise, in as you lower.', 'About 1.6 s up, 0.5 s hold, 2 s down'],
  rx: ['2-4', o.one ? '10-15 per arm' : '10-15', '2-0.5-2-0', '2 times a week', 'Light dumbbells; add reps, then a small step in load.'],
  phases: [['setup', 'Chest on the pad, arms hanging', 0, 0.6, 'natural', 0.15, o.one ? 'Set the bench to about 45 degrees and lie chest-down on it, chin past the top, feet planted behind. Hold a dumbbell in the right hand, arm hanging straight, palm back; the left arm hangs relaxed.' : 'Set the bench to about 45 degrees and lie chest-down on it, chin past the top, feet planted behind. A dumbbell in each hand, arms hanging straight, palms back.'],
    ['raise', o.one ? 'Raise the arm forward' : 'Raise both arms forward', 0.6, 2.2, 'exhale', 0.85, o.one ? 'Breathe out and raise the straight arm forward and up until it is in line with your body, palm down.' : 'Breathe out and raise both straight arms forward and up until they are in line with your body, palms down.'],
    ['top', 'Hold', 2.2, 2.7, 'hold', 0.9, 'Pause briefly; chest stays on the pad, shoulders away from the ears.'],
    ['lower', 'Lower slowly', 2.7, 4.7, 'inhale', 0.45, 'Lower slowly back to hanging.'],
    ['reset', 'Reset', 4.7, 5.2, 'natural', 0.15, 'Arms hanging, reset and repeat.']],
  mistakes: [['Lifting the chest off the pad to swing the weight', 'Keep the chest heavy on the pad; use a lighter dumbbell.'], ['Bending the elbows into a row', 'Keep the elbows only softly bent; the arm moves as one lever.'], ['Shrugging up to the ears', 'Shoulders down and back as you raise.'], ['Dropping the weight on the way down', 'Lower in about 2 s.']],
  kin: [['Shoulder elevation', 'From hanging to in line with the trunk; the chest support removes the body swing of the standing raise (clinical opinion)', []], ['Grip', 'Pronated grip as in the standard front raise (Coratella 2020 used a standing pronated raise)', ['coratella2020']], ['Bench angle', 'Incline about 45 degrees (clinical opinion)', []], ['Tempo', 'About 2 s up, short pause, 2 s down (Coratella 2020 used 2-0.5-2)', ['coratella2020']]],
  sources: ['coratella2020', 'campos2020'],
  safety: { cautions: ['Shoulder pain overhead: stop at shoulder height.'], modify: ['Raise only to shoulder height.'], regressions: ['Lighter dumbbells or no weight.', o.one ? 'Support the free hand on the bench.' : 'One arm at a time.'], progressions: ['Slower lowering (3 s).', 'Longer hold at the top.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 20, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Straight arm rises forward' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'trunkFlexion',
});
Object.assign(module.exports, { inclineFrontRaise, FRONT_RAISE });

/* ---------------- bent-over two-arm dumbbell rows (b3-back hinge + rowArm, as author-dumbbell-bent-over-row.js) ---------------- */
// opts: pitch, knee, feet (lunge-family feet spec), ROW (rowArm config), hand(f, ROW) to set palm/thumb per f, toe/half.
function bentRowPoses({ pitch = -58, knee = 20, feet, ROW, hand, toe = 6, half = 10, spine = { l5: -3, t12: 0, t6: 1 }, midfoot = 5, FS = [0, 0.2, 0.4, 0.6, 0.8, 1] }) {
  const { makeFamily } = require('./lunge');
  const B = require('./b3-back');
  const F = makeFamily({ toe, half });
  const DSZ = { length: 32, diameter: 12 };
  feet = feet || { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
  const state = {};
  const h = (f) => { if (hand) hand(f, ROW); };
  const base = B.hinge(F, { pitch, knee, feet, spine, sc: ROW.sc[0], size: DSZ, kg: 12, midfoot, arms: (p) => { h(0); return B.mirrorArm(B.rowArm(p, 0, ROW, {})); } }).pose;
  const at = (f) => { h(f); const q = B.rowArm(base, f, ROW, state); B.mirrorArm(q); return B.wrapPose(q); };
  const poses = {}; FS.forEach((f, i) => { poses[`r${i}`] = at(f); });
  return { F, B, base, poses, state, N: FS.length - 1, FS, DSZ };
}
// row keyframes r0..rN over [T0,T1] up, hold to T2, down to T3, loop end D (as the bent-over row author)
function rowFrames(FS, { T0 = 0.8, T1 = 1.9, T2 = 2.3, T3 = 4.3, D = 5.5, prefix = 'r' } = {}) {
  const N = FS.length - 1, kf = [{ t: 0, pose: `${prefix}0` }];
  FS.forEach((f, i) => kf.push({ t: easeT(T0, T1, f), pose: `${prefix}${i}` }));
  kf.push({ t: T2, pose: `${prefix}${N}` });
  for (let i = N - 1; i >= 0; i--) kf.push({ t: easeT(T2, T3, 1 - FS[i]), pose: `${prefix}${i}` });
  if (D > T3 + 1e-6) kf.push({ t: D, pose: `${prefix}0` });
  return kf;
}
// finish a row-type module: sweep (held dumbbells, fixed joints), kinematics via fn, write meta + module
function rowFinish(m, ex, F, B, { fixed = ['ankle_r', 'ankle_l', 'pelvis'], extraFails = [], kinRows = {}, pad = 6, boxes, bodySkip } = {}) {
  const DSZ = { length: 32, diameter: 12 };
  const rep = B.sweep(ex, { held: ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ })), fixed, boxes, bodySkip });
  H.kin(ex, kinRows);
  const fails = [...extraFails];
  if (rep.dbFloor < 0 || rep.dbBody < -0.5) fails.push(`dumbbell clearance body ${rep.dbBody} ${JSON.stringify(rep.dbBodyAt)} floor ${rep.dbFloor}`);
  if (rep.drift > 0.05) fails.push(`drift ${rep.drift}`);
  if (boxes && rep.dbBox < 0) fails.push(`dumbbell in box ${rep.dbBox}`);
  H.finish(ex, m, { pad, extra: { dbBody: rep.dbBody, dbBodyAt: rep.dbBodyAt, dbFloor: rep.dbFloor, elbowR: rep.elbowR, kneeR: rep.kneeR, kneeL: rep.kneeL }, fails });
  return rep;
}
const ROW_SPEC = (o) => ({
  bodyPart: o.bodyPart || 'Back (lats, mid back)', secondary: o.secondary || ['Upper arms (biceps)', 'Shoulders (rear deltoid)', 'Lower back'], equipment: ['Dumbbell (two)'], difficulty: o.difficulty || 'Intermediate',
  mechanics: o.mechanics || 'Compound (pull)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: o.muscles || { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_extensors*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'forearm_flexors*', 'core'] },
  notes: Object.assign({ lats: 'Pull the upper arm back toward the hip (Fenwick 2009 measured rows).', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Fenwick 2009).', biceps: 'Flex the elbow.', post_deltoid: 'Extend the shoulder with the lats.', forearm_extensors: 'Brachioradialis helps flex the elbow.', spinal_extensors: 'Hold the hinged spine neutral (Fenwick 2009 noted high lumbar load in the standing bent-over row).', hamstrings: 'Hold the hip hinge.', glute_max: 'Hold the hip hinge.', forearm_flexors: 'Grip the handles.', core: 'Braces the trunk.' }, o.notes || {}),
  breathing: o.breathing || ['Breathe out as you row, in as you lower.', 'About 1.1 s up, 0.4 s squeeze, 2 s down'],
  rx: o.rx || ['3-4', '8-12', '1-0-2-1', '2 times a week', 'Pick a load you can row with a flat back; add reps, then weight.'],
  mistakes: o.mistakes, kin: o.kin, sources: ['fenwick2009', 'lehman2004', ...(o.sources || [])],
  safety: o.safety, phases: o.phases, camera: o.camera || 'threeQuarter', cameraOver: o.cameraOver || { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: o.guides || [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.9, label: 'Dumbbells row to the ribs' }],
  planted: ['leg_r', 'leg_l'], still: o.still || ['ankle_r', 'ankle_l', 'pelvis'], measure: o.measure || 'trunkFlexion',
});
Object.assign(module.exports, { bentRowPoses, rowFrames, rowFinish, ROW_SPEC });

/* ---------------- hinge-to-row combos (b3-back hinge; arms beside the legs via hangToLegs 'side', row via rowArm) ---------------- */
// hingeKeys: [[name, pitch, knee, spine]] -> poses with arms hanging beside the legs; row frames solved on the pose `rowOn`.
function hingeRow({ hingeKeys, rowOn, ROW, FS = [0.2, 0.4, 0.6, 0.8, 1], toe = 8, half = 11, feet }) {
  const { makeFamily } = require('./lunge');
  const B = require('./b3-back');
  const F = makeFamily({ toe, half });
  const DSZ = { length: 32, diameter: 12 };
  feet = feet || { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
  const hangArms = (p) => { const q = B.hangToLegs(p, F, { mode: 'side', size: DSZ, clear: 2.5 }); delete q.__handle; B.mirrorArm(q); q.ch.sc_l = clone(q.ch.sc_r); return q; };
  const at = (pitch, knee, spine, arms, sc = { protract: 0, elevate: -2 }) => B.hinge(F, { pitch, knee, feet, spine, sc, size: DSZ, kg: 10, midfoot: 5, arms }).pose;
  const poses = {};
  for (const [name, pitch, knee, spine] of hingeKeys) poses[name] = at(pitch, knee, spine, hangArms);
  // row on the bottom hinge pose itself (same root and legs)
  const rb = clone(poses[rowOn]); rb.ch.sc_r = clone(ROW.sc[0]); rb.ch.sc_l = clone(ROW.sc[0]);
  // (rowArm settles on its own humeral-rotation branch; with the elbow straight the axial and pron changes cancel, so the
  // hanging hand keeps its world orientation from the hinge pose to r0)
  const state = {};
  poses.r0 = B.wrapPose(B.mirrorArm(B.rowArm(rb, 0, ROW, state)));
  FS.forEach((f, i) => { const q = B.rowArm(rb, f, ROW, state); B.mirrorArm(q); poses[`r${i + 1}`] = B.wrapPose(q); });
  return { F, B, poses, state, DSZ };
}
Object.assign(module.exports, { hingeRow });

/* ---------------- curls added onto any standing/lunging base (arm states as in the standing dumbbell curl) ---------------- */
// base: a pose with the arms hanging at the sides (b3-legs armsHang, palms in). Returns curl poses keyed with `pre`:
// rot (arms a little wider, turning), cbot (palms forward), c35, c70, ctop, csq (squeeze), d60, d25, dbot.
// pron: forearm rotation during the curl (0 = palms up/forward; 170 = overhand / reverse curl).
function curlPoses(base, { pre = 'c', pron = null, top = { plane: 85, elev: 16, flex: 135 }, bot = { plane: 20, elev: 20, flex: 10 }, sides = ['r', 'l'], rotUp = 8 } = {}) {
  const C = require('./b3-curls');
  const pr = (dflt) => (pron == null ? dflt : pron);
  const at = (f, p0) => { const p = clone(base); for (const s of sides) { const a = C.mixArm(bot, top, f); C.setArm(p, s, { ...a, axial: -a.plane, pron: p0 }); } return p; };
  const out = { [`${pre}bot`]: at(0, pr(6)), [`${pre}35`]: at(0.35, pr(4)), [`${pre}70`]: at(0.7, pr(8)), [`${pre}top`]: at(1, pr(0)), [`${pre}d60`]: at(0.6, pr(10)), [`${pre}d25`]: at(0.25, pr(4)) };
  const sq = at(1, pr(0)); for (const s of sides) sq.ch[`elbow_${s}`].flex = top.flex + 2; out[`${pre}sq`] = sq;
  const rot = clone(base); // halfway between the hang and the curl start, arms floated a little wider
  for (const s of sides) { for (const j of ['shoulder', 'elbow', 'wrist']) { const x = base.ch[`${j}_${s}`], y = out[`${pre}bot`].ch[`${j}_${s}`]; rot.ch[`${j}_${s}`] = Object.fromEntries(Object.keys(x).map((c) => [c, r1((x[c] + (y[c] ?? 0)) / 2)])); } rot.ch[`shoulder_${s}`].elev = r1(rot.ch[`shoulder_${s}`].elev + rotUp); }
  out[`${pre}rot`] = rot;
  return out;
}
// curl keyframes starting at t0 from the hanging base pose `baseName` (2.5 s: 1 s up, 0.2 s squeeze, 1.05 s down)
function curlFrames(t0, baseName, pre = 'c') {
  const k = [[0.1, 'rot'], [0.2, 'bot'], [0.5, '35'], [0.8, '70'], [1.0, 'top'], [1.2, 'sq'], [1.6, 'd60'], [2.0, 'd25'], [2.25, 'bot'], [2.38, 'rot']];
  return [...k.map(([dt, n]) => ({ t: +(t0 + dt).toFixed(3), pose: `${pre}${n}` })), { t: +(t0 + 2.5).toFixed(3), pose: baseName }];
}
Object.assign(module.exports, { curlPoses, curlFrames });

const CURL_KIN_SOURCES = ['marcolin2018', 'coratella2023'];
Object.assign(module.exports, { CURL_KIN_SOURCES });

/* ---------------- curl to shoulder press (curl keys, then b4-shoulders2 pressKeys on the same base) ---------------- */
// curl: { names: [c0..cN] poses (bottom -> top) }; base: trunk/legs pose (arms ignored); returns poses and keyframes for
// setup 0-0.6, curl 0.6-1.8, turn 1.8-2.3, press 2.3-3.5, hold 3.5-3.8, lower 3.8-5.0, turn back 5.0-5.5, lower curl 5.5-7.5, reset -8.0
function curlPressSeq(base, curl, { pressOpt = {}, contacts } = {}) {
  const S2 = require('./b4-shoulders2');
  const keys = S2.pressKeys(base, { pb: 0, p25: 0.25, p50: 0.5, p75: 0.75, ptop: 1 }, Object.assign({ plane: 30, elev0: 82 }, pressOpt));
  const poses = Object.assign({}, curl.poses, keys.poses);
  poses.phold = clone(poses.ptop); poses.phold.ch.elbow_r.flex = poses.phold.ch.elbow_l.flex = r1(poses.ptop.ch.elbow_r.flex + 2);
  const top = curl.poses[curl.names[curl.names.length - 1]];
  // turn: halfway between the curl top and the press bottom, the elbows a little higher and wider so the plates clear the face
  const tr = clone(top);
  for (const s of ['r', 'l']) for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) { const a = top.ch[`${j}_${s}`], b = keys.poses.pb.ch[`${j}_${s}`]; if (!a || !b) continue; tr.ch[`${j}_${s}`] = Object.fromEntries(Object.keys(a).map((c) => [c, r1((a[c] + b[c]) / 2)])); }
  for (const s of ['r', 'l']) tr.ch[`shoulder_${s}`].plane = r1(tr.ch[`shoulder_${s}`].plane - 6);
  poses.tr = tr;
  const n = curl.names, N = n.length - 1;
  const up = n.slice(1).map((nm, i) => ({ t: easeT(0.6, 1.8, (i + 1) / N), pose: nm }));
  const dn = n.slice(0, N).reverse().map((nm, i) => ({ t: easeT(5.5, 7.5, (i + 1) / N), pose: nm }));
  const keyframes = [{ t: 0, pose: n[0] }, { t: 0.6, pose: n[0] }, ...up, { t: 1.9, pose: n[N] }, { t: 2.1, pose: 'tr' }, { t: 2.3, pose: 'pb' },
    { t: 2.65, pose: 'p25' }, { t: 2.95, pose: 'p50' }, { t: 3.25, pose: 'p75' }, { t: 3.5, pose: 'ptop' }, { t: 3.8, pose: 'phold' },
    { t: 4.15, pose: 'p75' }, { t: 4.45, pose: 'p50' }, { t: 4.75, pose: 'p25' }, { t: 5.0, pose: 'pb' }, { t: 5.25, pose: 'tr' }, { t: 5.5, pose: n[N] }, ...dn, { t: 8.0, pose: n[0] }];
  return { poses, keyframes, err: keys.err };
}
const CURL_PRESS_SPEC = (o) => ({
  bodyPart: 'Shoulders (deltoids), upper arms (biceps)', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)', 'Forearms'], equipment: o.seated ? ['Dumbbell (two)', 'Flat bench'] : ['Dumbbell (two)'], difficulty: 'Beginner',
  mechanics: 'Compound (curl plus overhead press)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*', 'ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'forearm_extensors*'], stabilizer: ['forearm_flexors*', 'core', 'infraspinatus*'] },
  notes: { biceps: 'Curls the dumbbells to the shoulders (Coratella 2023).', ant_deltoid: 'Main pressing muscle with the lateral deltoid (Saeterbakken 2013 compared seated and standing presses).', lat_deltoid: 'Lifts the arm overhead.', triceps: 'Straightens the elbows in the press.', upper_traps: 'Rotate the shoulder blades up overhead.', serratus: 'Rotates the shoulder blades up overhead.', forearm_extensors: 'Brachioradialis helps flex the elbow (Marcolin 2018).', forearm_flexors: 'Grip.', core: o.seated ? 'Keeps the trunk tall on the bench.' : 'Keeps the ribs down so the low back does not arch (standing).', infraspinatus: 'Centres the shoulder overhead.' },
  breathing: ['Breathe out as you curl, in at the shoulders, out as you press, in as you lower.', 'Curl 1.2 s, turn 0.5 s, press 1.2 s, lower 1.2 s, lower curl 2 s'],
  rx: ['3', '8-12', 'Curl 1-0-2, press 1-0-1', '2 times a week', 'Pick a load you can press; the curl part limits it less. Add reps, then weight.'],
  phases: [['setup', o.seated ? 'Seated, arms hanging' : 'Stand, arms hanging', 0, 0.6, 'natural', 0.15, o.seated ? 'Sit tall on the end of a flat bench, feet flat, a dumbbell in each hand hanging beside the bench, palms forward.' : 'Stand tall, feet hip width, a dumbbell in each hand at your sides, palms forward.'],
    ['curl', 'Curl up', 0.6, 1.9, 'exhale', 0.8, 'Curl both dumbbells up to the shoulders, elbows by your sides.'],
    ['turn', 'Turn to the press position', 1.9, 2.3, 'inhale', 0.5, 'Lift the elbows out and turn the palms forward, dumbbells just above the shoulders.'],
    ['press', 'Press overhead', 2.3, 3.5, 'exhale', 0.9, 'Press both dumbbells straight up until the arms are nearly straight over the shoulders.'],
    ['top', 'Top', 3.5, 3.8, 'hold', 0.85, o.seated ? 'Brief pause; trunk tall, ribs down.' : 'Brief pause; ribs down, glutes tight, no arch.'],
    ['lowerPress', 'Lower to the shoulders', 3.8, 5.0, 'inhale', 0.55, 'Lower the dumbbells to the shoulders.'],
    ['turnBack', 'Turn back', 5.0, 5.5, 'natural', 0.4, 'Bring the elbows back down in front, palms toward the shoulders.'],
    ['lower', 'Lower the curl', 5.5, 7.5, 'inhale', 0.45, 'Lower slowly to straight arms.'],
    ['reset', 'Reset', 7.5, 8.0, 'natural', 0.15, 'Arms long, repeat.']],
  mistakes: [['Arching the low back to press', o.seated ? 'Sit tall and brace; lighten the load.' : 'Brace the abs and squeeze the glutes; lighten the load.'], ['Swinging the curl', 'Elbows by the sides, no body swing.'], ['Pressing forward instead of up', 'Finish with the dumbbells over the shoulders.'], ['Rushing the lowering', 'Control both the press and the curl down.']],
  kin: [['Elbow flexion', 'Curl from nearly straight to about 130 degrees (Marcolin 2018)', ['marcolin2018']], ['Shoulder elevation', 'Press from upper arm about level to nearly overhead (clinical opinion; Saeterbakken 2013)', ['saeterbakken2013']], ['Grip', 'Supinated through the curl, pronated (palms forward) in the press (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 1-2 s down for each part (clinical opinion)', []]],
  sources: ['marcolin2018', 'coratella2023', 'saeterbakken2013'],
  safety: { cautions: ['Shoulder pain overhead: press with the palms facing in or shorten the range.'], modify: ['Neutral-grip press (palms in).'], regressions: ['Do the curl and the press as separate sets.', 'Lighter dumbbells.'], progressions: ['Heavier dumbbells.', o.seated ? 'Standing curl to press.' : 'Single-arm version for more core work.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 3.5, label: 'Curl up, then press overhead' }],
  planted: ['leg_r', 'leg_l'], still: o.seated ? ['pelvis'] : [], measure: o.seated ? 'trunkFlexion' : 'kneeFlexion',
});
Object.assign(module.exports, { curlPressSeq, CURL_PRESS_SPEC });
