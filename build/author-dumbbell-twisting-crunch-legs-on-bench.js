// Dumbbell Twisting Crunch Legs on Bench:
// supine on a mat with the calves resting across the end of a flat bench (hips and knees about 90 degrees; ankle
// contacts, legs still), one dumbbell held by its ends in both hands over the chest (attach.with). Curl the head and
// shoulder blades up and rotate the upper trunk so the right shoulder travels toward the left knee, the dumbbell going with
// the chest; squeeze, lower to the centre, then the other side. The pelvis and low back stay down; the rotation comes from
// the thoracic spine. Bilateral, alternating. Lying base and bench from author-overhead-sit-up-with-legs-on-bench.js,
// twisting keys as author-twisting-crunch.js, two-hand hold as author-dumbbell-russian-twist-with-legs-floor-off.js.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const M5 = require('./families/b5-misc');
const G6 = require('./families/b6-06');
const H = require('./families/hips');
const D = require('./families/dumbbell');
const { gmeta, GV } = require('./families/b8-18');
const G = require('./families/gear-g3attach');
const meta = gmeta({
  id: 'dumbbell-twisting-crunch-legs-on-bench', name: 'Dumbbell Twisting Crunch Legs on Bench', url: GV(22699, 'dumbbell-twisting-crunch-legs-on-bench-male'),
  aliases: ['Weighted twisting crunch, calves on a bench', 'Dumbbell cross crunch with legs on a bench', 'Dumbbell oblique crunch, legs up on bench'],
  bodyPart: 'Waist (obliques)', secondary: ['Waist (rectus abdominis)'], equipment: ['Dumbbell', 'Flat bench', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (trunk flexion with rotation)', plane: 'Transverse', side: 'bilateral', cam: 'side',
  camPresets: { threeQuarter: { yaw: -40, pitch: 18, label: '3/4' }, side: { yaw: 0, pitch: 16, label: 'Side' }, front: { yaw: 60, pitch: 20, label: 'Front' } },
  muscles: { target: [...G.both('obliques'), 'core'], synergist: [], stabilizer: [...G.both('hip_flexors', 'pec', 'ant_deltoid', 'forearm_flexors')] },
  notes: { obliques_r: 'Turn the trunk and help curl it; the cross curl-up raised external oblique activity (Konrad 2001).', obliques_l: 'Turn the trunk and help curl it (Konrad 2001).', core: 'Rectus abdominis curls the head and shoulder blades off the mat (Escamilla 2006).', hip_flexors_r: 'Hold the legs on the bench.', hip_flexors_l: 'Hold the legs on the bench.', pec_r: 'Hold the dumbbell to the chest.', pec_l: 'Hold the dumbbell to the chest.', ant_deltoid_r: 'Hold the arms in front.', ant_deltoid_l: 'Hold the arms in front.', forearm_flexors_r: 'Grip the dumbbell ends.', forearm_flexors_l: 'Grip the dumbbell ends.' },
  breathing: { pattern: 'Breathe out as you curl and turn, in as you lower.', cadence: 'About 1 s up, 0.4 s squeeze, 1.4 s down per side' },
  rx: { reps: '8-15 each side', tempo: '1-0.5-1.5-0.5', progression: 'Heavier dumbbell, then a longer squeeze' },
  phases: [
    { id: 'setup', label: 'Calves on the bench', end: 0.6, cue: 'Lie on your back with the calves across the end of a bench, hips and knees about 90 degrees. Hold one dumbbell by its ends over the chest.', w: 0.1 },
    { id: 'twistR', label: 'Curl and turn right', end: 1.6, breath: 'exhale', cue: 'Breathe out, curl up and turn the right shoulder toward the left knee; the dumbbell travels with the chest.', w: 0.9 },
    { id: 'holdR', label: 'Squeeze', end: 2.0, cue: 'Short squeeze; the hips stay on the mat and the legs on the bench.', w: 1 },
    { id: 'lowerR', label: 'Lower', end: 3.4, breath: 'inhale', cue: 'Breathe in and lower slowly back to the centre.', w: 0.15 },
    { id: 'twistL', label: 'Other side', end: 5.3, breath: 'exhale', cue: 'Repeat to the other side: left shoulder toward the right knee.', w: 0.9 },
    { id: 'lowerL', label: 'Lower', end: 6.7, breath: 'inhale', cue: 'Lower under control and rest the head briefly.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 7.2, cue: 'Head and shoulders down; repeat.', w: 0.1 },
  ],
  mistakes: [['Pulling with the arms', 'Keep the dumbbell still against the chest; turn the shoulders, not the hands.'], ['Lifting the hips or pushing the legs into the bench', 'Let the calves rest on the bench; the pelvis stays on the mat.'], ['Twisting only the head', 'Lead with the shoulder toward the opposite knee.'], ['Dropping back down', 'Lower slowly over about 1.5 s.']],
  kin: [['Upper trunk (T12 to C7) from the floor', 'Shoulder blades clear the mat as in a crunch (clinical opinion)', []], ['Trunk rotation', 'Upper trunk turns toward the opposite knee; the cross curl-up raised external oblique activity (Konrad 2001)', ['konrad2001']], ['Thoracic flexion (T12 and T6 segments)', 'Most of the curl happens here (Escamilla 2006 for abdominal exercises)', ['escamilla2006']], ['Hip and knee', 'Calves on the bench, hips and knees about 90 degrees; the pelvis does not move (clinical opinion)', []], ['Dumbbell', 'Held by its ends over the chest, moving with the trunk (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 1.5 s down (clinical opinion)', []]],
  safety: { cautions: ['Hold the dumbbell firmly by both ends over the chest, never over the face.', 'Neck strain: keep the chin a fist from the chest.'], modify: ['Lighter dumbbell, or arms crossed without one.'], regressions: ['Twisting crunch.'], progressions: ['Heavier dumbbell.', 'Longer squeeze at the top.'] },
  act: { obliques_r: [0.1, 0.75], obliques_l: [0.1, 0.75], core: [0.1, 0.7], hip_flexors_r: [0.1, 0.2], hip_flexors_l: [0.1, 0.2], pec_r: [0.1, 0.2], pec_l: [0.1, 0.2], ant_deltoid_r: [0.1, 0.2], ant_deltoid_l: [0.1, 0.2], forearm_flexors_r: [0.15, 0.2], forearm_flexors_l: [0.15, 0.2] },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});
// Lying base, legs up on the bench (as the overhead sit-up with legs on bench)
let lie = M.lie({ kneeFlex: 90, headRest: 'floor' });
for (const s of ['r', 'l']) { lie.ch[`hip_${s}`] = { flex: 84, abd: 0, rot: 0 }; lie.ch[`knee_${s}`] = { flex: 86 }; lie.ch[`ankle_${s}`] = { dorsi: -20 }; }
lie = L.solvePose(lie, ['ch.hip_r.flex', 'ch.knee_r.flex'], [(W) => [(W.knee_r.p[0] - W.hip_r.p[0] - 2) * 2, (W.ankle_r.p[1] - W.knee_r.p[1]) * 2]]).pose; CA.mirrorLeg(lie);
const W0 = L.fk(lie);
const calfBottom = Math.min(CA.bottomOf(W0, 'calf_r'), CA.bottomOf(W0, 'shank_r'));
const BENCH_H = r1(calfBottom - 0.2), BX0 = r1(W0.knee_r.p[0] + 4);
const bench = D.bench({ x: r1(BX0 + 20), seat: 40, back: 80, angle: 0, side: 1, height: BENCH_H });
const contacts = CA.footContacts().map((c) => Object.assign(c, { label: c.label.replace('foot', 'leg (calf on the bench)'), handRot: CA.qArr(W0[`ankle_${c.id.slice(-1)}`].q) }));
const TG = { r: W0.ankle_r.p.map((v) => +v.toFixed(3)), l: W0.ankle_l.p.map((v) => +v.toFixed(3)) };
lie.ik = { leg_r: { target: TG.r, weight: 1 }, leg_l: { target: TG.l, weight: 1 } };
for (const s of ['r', 'l']) { lie = H.fitLeg(lie, s, contacts.find((c) => c.id === `leg_${s}`), TG[s]); delete lie.__cost; }
lie.ik = { leg_r: { target: TG.r, weight: 1 }, leg_l: { target: TG.l, weight: 1 } };
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const SPLIT = { spine_l5: 0.08, spine_t12: 0.46, spine_t6: 0.46 };
const REACH = +(process.env.REACH ?? 27), GAP = 23;
let prev = null;
function hold(pose) {
  const W = L.fk(pose, contacts), fr = W.spine_t6.q, org = W.spine_t6.p;
  const c = V.add(org, Q.rot(fr, [REACH, +(process.env.DY ?? 6), 0])), ax = Q.rot(fr, [0, 0, 1]);
  if (!prev) for (const s of ['r', 'l']) { pose.ch[`shoulder_${s}`] = { plane: 95, elev: 70, axial: 20 }; pose.ch[`elbow_${s}`] = { flex: 80 }; pose.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; }
  const q = G6.twoHands(pose, c, ax, GAP, { up: Q.rot(fr, [0, 1, 0]), wUp: 1, guess: prev, seedArms: [[95, 70, 20, 80, 0], [80, 60, 0, 90, 90], [100, 80, 40, 70, -60]] });
  prev = q; return q;
}
function key(k) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  for (const j of Object.keys(SPLIT)) Object.assign(p.ch[j], { rot: r1(-(k.rot || 0) * SPLIT[j]), latFlex: r1(-(k.lat || 0) * (j === 'spine_l5' ? 0 : 0.5)) });
  CB.neck(p, k.neck == null ? NECK0 : k.neck, -(k.rot || 0) * 0.35);
  p.ch.sc_r = { protract: 8, elevate: 2 }; p.ch.sc_l = { protract: 8, elevate: 2 };
  const q = hold(p); delete q.__cost; delete q.__err; q.ik = clone(lie.ik); return q;
}
const poses = { lie: key({ l5: 0, t12: 0, t6: 0, neck: null }) };
const R1 = key({ l5: 1, t12: 9, t6: 11, rot: 14, neck: 22 });
const R2 = key({ l5: 2, t12: 21, t6: 17, rot: 30, lat: 4, neck: 26 });
const R3 = key({ l5: 2.5, t12: 22, t6: 17.5, rot: 32, lat: 4.5, neck: 26 });
const R4 = key({ l5: 0.5, t12: 5, t6: 6, rot: 10, neck: 18 });
const mir = (q) => { const m = CB.mirror(q); delete m.__cost; m.ik = clone(lie.ik); return m; };
const [L1, L2, L3, L4] = [R1, R2, R3, R4].map(mir);
Object.assign(poses, { upR: R1, twistR: R2, holdR: R3, downR: R4, upL: L1, twistL: L2, holdL: L3, downL: L4 });
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.6, pose: 'lie' }, { t: 1.0, pose: 'upR' }, { t: 1.6, pose: 'twistR' }, { t: 2.0, pose: 'holdR' }, { t: 2.9, pose: 'downR' }, { t: 3.4, pose: 'lie' }, { t: 3.9, pose: 'lie' },
  { t: 4.3, pose: 'upL' }, { t: 4.9, pose: 'twistL' }, { t: 5.3, pose: 'holdL' }, { t: 6.2, pose: 'downL' }, { t: 6.7, pose: 'lie' }, { t: 7.2, pose: 'lie' }];
const ex = CA.buildModule(meta, poses, keyframes, contacts);
ex.props = [meta.props[0], bench.prop, { id: 'db', kind: 'dumbbell', size: [28, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
const kf = CA.kneeOf(W0, 'r');
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kf - 4), max: Math.ceil(kf + 4) };
const legOnBench = (W) => Math.min(CA.bottomOf(W, 'calf_r'), CA.bottomOf(W, 'shank_r'), CA.bottomOf(W, 'foot_r')) - BENCH_H;
const shR = (W) => W.shoulder_r.p[1] - W.shoulder_l.p[1];
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), onBench: legOnBench, shoulderTilt: shR });
let clr = { d: 1e9 }, dbY = 1e9;
{ const tl = R.buildTimeline(ex); for (let i = 0; i <= 400; i++) { const t = (i / 400) * 7.2, W = R.evalPose(rig, tl.pose(t), contacts); const c = M5.twoHandDbClear(W, { len: 28 }); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) }; dbY = Math.min(dbY, c.minY); } }
const Wl = L.fk(poses.lie, contacts), Wt = L.fk(poses.holdR, contacts), pk = poses.holdR, set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const rotOf = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot;
set('Upper trunk', 'setup', d(CA.upperFromFloor(Wl))); set('Upper trunk', 'peak', `${d(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Trunk rotation', 'setup', 'Facing the ceiling'); set('Trunk rotation', 'peak', `${d(Math.abs(rotOf(pk)))} toward the opposite knee; working shoulder ${r1(shR(Wt))} cm higher than the other`);
set('Thoracic flexion', 'setup', `${d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex)} (resting curve)`); set('Thoracic flexion', 'peak', `${d(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex)}`);
set('Hip and knee', 'setup', `Hip ${d(lie.ch.hip_r.flex)}, knee ${d(kf)}, calves on a ${BENCH_H} cm bench`); set('Hip and knee', 'peak', 'Unchanged (pelvis and legs still)');
set('Dumbbell', 'setup', `Held by the ends ${GAP} cm apart over the chest`); set('Dumbbell', 'peak', `Moves with the chest; closest to the body ${clr.d} cm (${clr.what})`);
set('Tempo', 'setup', 'Rest 0.6 s'); set('Tempo', 'peak', '1.0 s up and turn, 0.4 s squeeze, 1.4 s down, 0.5 s rest per side; 7.2 s loop');
console.log(`Dumbbell Twisting Crunch Legs on Bench: wrote ${L.write(ex)} bench ${JSON.stringify(bench.prop)}\n  ${JSON.stringify(Object.assign(rep, { clr, dbY: r1(dbY) }))}`);
M.guard('dumbbell-twisting-crunch-legs-on-bench', ex, rep, [shR(Wt) < 4 && 'working shoulder barely turns up', rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts', rep.onBench[0] < -0.6 && `leg sinks into the bench ${rep.onBench[0]}`, rep.onBench[1] > 1.5 && `leg floats ${rep.onBench[1]}`, clr.d < 0 && `dumbbell in the body ${clr.what}`]);
