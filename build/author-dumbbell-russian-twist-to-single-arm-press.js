// Dumbbell Russian Twist to Single Arm Press.
// Seated on the mat, trunk leaned back about 45 degrees with a long spine, knees bent, heels resting on
// the floor. One dumbbell in the right hand at the right shoulder, palm forward; the left arm reaches forward over the
// knees for balance. Turn the trunk to the right and back (Russian twist), then press the dumbbell straight up to a
// straight arm and lower it back to the shoulder. Authored right; the player mirrors. Copied from the military press
// Russian twist author (core-b lean, b3-chest press solves) with one dumbbell, heels down and a right turn only.
const B8 = require('./families/b8-44');
const meta = B8.meta({
  id: 'dumbbell-russian-twist-to-single-arm-press', name: 'Dumbbell Russian Twist to Single Arm Press', url: '',
  aliases: ['Seated twist and one-arm press', 'Russian twist with single-arm dumbbell press', 'V-sit twist to one-arm press'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: ['Shoulders (front deltoid)', 'Triceps', 'Hip flexors'], equipment: ['Dumbbell', 'Exercise mat (optional)'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk rotation and shoulder press)', plane: 'Multiplanar',
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['ant_deltoid_r', 'triceps_r', 'hip_flexors_r', 'hip_flexors_l'], stabilizer: ['lat_deltoid_r', 'upper_traps_r', 'serratus_r', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r'] },
  notes: { obliques_r: 'Turn the trunk toward the dumbbell side and hold the lean against the one-sided load.', obliques_l: 'Turn the trunk with the other side and control the return.', core: 'Holds the trunk leaned back with a long spine (the abdominals work hard in the V-sit hold).', ant_deltoid_r: 'Raises the arm in the press.', triceps_r: 'Straightens the elbow to finish the press.', hip_flexors_r: 'Hold the trunk back against gravity.', lat_deltoid_r: 'Helps raise the arm.', upper_traps_r: 'Rotate the shoulder blade up as the arm rises.', serratus_r: 'Rotates the shoulder blade up round the rib cage.', spinal_extensors_r: 'Keep the back long.', forearm_flexors_r: 'Grip the dumbbell.' },
  breathing: ['Breathe out as you turn and as you press, breathe in on the way back.', 'About 1.8 s per turn, 1.1 s press, 1.3 s down'],
  rx: ['2-3 each side', '8-12', 'Turn 1.8 s, press 1.1 s, lower 1.3 s', '1-2 times a week', 'Lift the heels off the floor, then a heavier dumbbell'],
  phases: [['setup', 'Lean back, dumbbell at the shoulder', 0, 0.6, 'natural', 0.4, 'Sit on the mat, knees bent, heels on the floor. Lean back about 45 degrees with a long back. Hold one dumbbell at the right shoulder, palm forward; reach the left arm forward over the knees.'],
    ['twistR', 'Twist to the right', 0.6, 2.4, 'exhale', 0.9, 'Breathe out and turn the chest to the right, the dumbbell riding at the shoulder; keep the lean, then turn back to the middle.'],
    ['press1', 'Press up', 2.4, 3.5, 'exhale', 1, 'Press the dumbbell straight up until the arm is straight over the shoulder.'],
    ['top1', 'Top', 3.5, 3.8, 'hold', 0.9, 'Arm straight, trunk still leaned back.'],
    ['lower1', 'Lower to the shoulder', 3.8, 5.1, 'inhale', 0.6, 'Breathe in and lower the dumbbell back to the shoulder.'],
    ['reset', 'Reset', 5.1, 5.5, 'natural', 0.4, 'Hold the lean; finish the set, then switch sides.']],
  mistakes: [['Rounding the back as you lean', 'Lean from the hips with a long spine; sit taller if it rounds.'], ['Turning only the arms', 'Turn the chest and shoulders; the dumbbell moves with the trunk.'], ['Rocking back as you press', 'Hold the 45-degree lean still while the arm presses.']],
  kin: [['Trunk lean', 'About 45 degrees back from vertical, held (clinical opinion)'], ['Legs', 'Knees bent about 90 degrees, heels on the floor (clinical opinion)'], ['Press', 'From the shoulder to a straight arm (clinical opinion)'], ['Trunk rotation', 'About 30-40 degrees to the dumbbell side (clinical opinion)'], ['Tempo', 'Controlled turns and press (clinical opinion)']],
  sources: ['escamilla2006'],
  safety: { cautions: ['Low back pain: lean back less, or skip the twist.', 'The dumbbell load is user-chosen: pick a weight you can control for every rep with good form.'], modify: ['Sit more upright to make it easier.'], regressions: ['Russian twist with no weight.', 'Seated one-arm press only.'], progressions: ['Heels off the floor.', 'Heavier dumbbell.'] },
  camera: 'threeQuarter', planted: [], still: ['pelvis'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 2.4, to: 3.5, label: 'Press up over the shoulder' }],
});
meta.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }, { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }];
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const CB = require('./families/core-b');
const C = require('./families/b3-chest');
const H = require('./families/hips');
const S3 = require('./families/b3-shoulders');
const F6 = require('./families/b6-04');

const LEAN = 45, KNEE = 90, FOOT_Y = +(process.env.FOOTY ?? 0.3), REACH = +(process.env.REACH ?? 60), TURN = +(process.env.TURN ?? 34);
const sitBottom = (W) => Math.min(CB.bottomOf(W, 'pelvis'), CB.bottomOf(W, 'buttock_r'), CB.bottomOf(W, 'buttock_l'));
let base = CB.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
Object.assign(base.ch, { spine_l5: { rot: 0, latFlex: 0, flex: 10 }, spine_t12: { rot: 0, latFlex: 0, flex: 6 }, spine_t6: { rot: 0, latFlex: 0, flex: 2 } });
CB.neck(base, 6);
const setPitch = (p, P) => { p.root.rot = { pitch: r1(P) }; return p; };
{ let lo = 0, hi = 90; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, a = CB.trunkFromVertical(L.fk(setPitch(clone(base), m))); if (a < LEAN) lo = m; else hi = m; } setPitch(base, (lo + hi) / 2); }
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 100, abd: 4, rot: 0 }; base.ch[`knee_${s}`] = { flex: KNEE }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);
// legs: raise the thighs until the lowest point of the feet is FOOT_Y cm off the floor (knees held at KNEE)
const footLow = (W) => Math.min(CB.bottomOf(W, 'foot_r'), CB.bottomOf(W, 'foot_l'));
{ let lo = 60, hi = 130; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, q = clone(base); q.ch.hip_r.flex = q.ch.hip_l.flex = m; if (footLow(L.fk(q)) < FOOT_Y) lo = m; else hi = m; } base.ch.hip_r.flex = base.ch.hip_l.flex = r1((lo + hi) / 2); }
base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);
base.ch.sc_r = { protract: 4, elevate: 2 }; base.ch.sc_l = { protract: 4, elevate: 2 };
delete base.ik;
const contacts = [];
// press keys (right arm): f = 0 dumbbell at the shoulder (palm forward, forearm along the trunk), f = 1 arm straight up over the
// shoulder, angled forward of the trunk line toward vertical
const W0 = L.fk(base), F = C.trunkFrame(W0);
const RACK = JSON.parse(process.env.RACK || '[4, 15, 19]'); // [out of the chest, up the trunk, out to the side] from the shoulder joint
const S = W0.shoulder_r.p, cb = V.add(S, V.add(V.add(V.scale(F.v, RACK[0]), V.scale(F.u, RACK[1])), V.scale(F.w, RACK[2])));
const dTop = V.norm(V.add(F.u, V.scale(F.v, +(process.env.FWD ?? 0.55)))), ct = V.add(S, V.scale(dTop, REACH)), ax = V.scale(F.w, -1);
const EL0 = V.add(S, V.scale(V.norm(V.add(V.add(V.scale(F.u, -0.35), V.scale(F.w, 0.85)), V.scale(F.v, 0.35))), L.UA)); // rack: elbow out to the side, a little forward and below the shoulder
const GRID = [];
for (const plane of [10, 30, 50, 70]) for (const elev of [60, 80, 100]) for (const axial of [-90, -45, 0, 45]) for (const pron of [0, 90, 170]) GRID.push({ shoulder_r: { plane, elev, axial }, elbow_r: { flex: 120 }, wrist_r: { pron, flex: 0, dev: 0 } });
const ease = (f) => f * f * (3 - 2 * f);
// free left arm: reaching forward over the knees for balance (constant channels)
const FREE_L = (q) => { q.ch.sc_l = { protract: 6, elevate: 2 }; q.ch.shoulder_l = { plane: 80, elev: +(process.env.LEL ?? 55), axial: -10 }; q.ch.elbow_l = { flex: 15 }; q.ch.wrist_l = { pron: 90, flex: 0, dev: 0 }; return q; };
let prev = null; const raw = [];
for (let i = 0; i <= 6; i++) {
  const f = i / 6, e = ease(f), c = V.add(V.scale(cb, 1 - e), V.scale(ct, e)), pc = prev && clone(prev.ch);
  const p = clone(base); p.ch.sc_r = { protract: r1(4 + 4 * e), elevate: r1(2 + 8 * e) };
  const q = C.solveArmDB(p, { c, ax, seeds: prev ? [{ shoulder_r: pc.shoulder_r, elbow_r: pc.elbow_r, wrist_r: pc.wrist_r }] : GRID, wristW: 0.1,
    extra: (W, qq) => (prev ? [(qq.ch.wrist_r.pron - pc.wrist_r.pron) * 0.005, (qq.ch.shoulder_r.axial - pc.shoulder_r.axial) * 0.005] : [...V.sub(W.elbow_r.p, EL0).map((v) => v * 0.5)]).concat([Math.min(0, qq.ch.shoulder_r.plane + 10) * 0.5]) });
  const W = L.fk(q), d = C.dbAt(W, 'r');
  raw.push({ f, pose: FREE_L(C.strip(q)), err: +V.len(V.sub(d.c, c)).toFixed(2), axErr: +V.angle(d.ax, ax).toFixed(1) });
  prev = q;
}
const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
function turn(theta) { const p = clone(raw[0].pose); for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(theta * SPLIT[j]) }); CB.neck(p, 6, theta * 0.4); return p; }
const poses = { rack: raw[0].pose, top: raw[6].pose, R: turn(TURN), Rhold: turn(TURN + 2) };
for (let i = 1; i <= 5; i++) poses[`p${i}`] = raw[i].pose;
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = r1(Math.max(0, poses.top.ch.elbow_r.flex - 2));
const ph = meta.timeline.phases, D = meta.timeline.duration, kf = [{ t: 0, pose: 'rack' }];
for (const P of ph) {
  const a = P.start, b = P.end, m = (a + b) / 2;
  if (P.id.startsWith('press')) { for (let i = 1; i <= 5; i++) kf.push({ t: a + ((b - a) * i) / 6, pose: `p${i}` }); kf.push({ t: b, pose: 'top' }); }
  else if (P.id.startsWith('top')) kf.push({ t: m, pose: 'topHold' }, { t: b, pose: 'top' });
  else if (P.id.startsWith('lower')) { for (let i = 5; i >= 1; i--) kf.push({ t: a + ((b - a) * (6 - i)) / 6, pose: `p${i}` }); kf.push({ t: b, pose: 'rack' }); }
  else if (P.id.startsWith('twist')) { const s = P.id.slice(-1); kf.push({ t: a + (b - a) * 0.4, pose: s }, { t: a + (b - a) * 0.55, pose: `${s}hold` }, { t: b, pose: 'rack' }); }
  else kf.push({ t: b, pose: 'rack' });
}
const keyframes = [...new Map(kf.map((k) => [+k.t.toFixed(3), { t: +k.t.toFixed(3), pose: k.pose }])).values()].sort((a, b) => a.t - b.t);
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = require('./families/b4-shoulders2').scan(ex, { planted: [], sides: ['r'] });
S3.gate(meta.exercise.id, rep);
let pelvisDrift = 0, feetLow = 1e9;
const tl = R.buildTimeline(ex), Wp = L.fk(poses.rack);
for (let i = 0; i <= 400; i++) { const W = R.evalPose(rig, tl.pose((i / 400) * D), contacts); pelvisDrift = Math.max(pelvisDrift, V.len(V.sub(W.pelvis.p, Wp.pelvis.p))); feetLow = Math.min(feetLow, footLow(W)); }
const Wt = L.fk(poses.top), Wr = L.fk(poses.Rhold), rh = poses.Rhold.ch, rot = rh.spine_l5.rot + rh.spine_t12.rot + rh.spine_t6.rot, d = F6.d0;
const set = H.setKin(ex);
set('Trunk lean', 'setup', `${d(CB.trunkFromVertical(Wp))} back from vertical (pelvis to C7)`); set('Trunk lean', 'peak', 'Held through the presses and turns');
set('Legs', 'setup', `Knees ${d(CB.kneeOf(Wp, 'r'))}, hips ${d(base.ch.hip_r.flex)}, feet ${r1(footLow(Wp))} cm off the floor`); set('Legs', 'peak', `Heels resting on the floor (lowest ${r1(feetLow)} cm)`);
set('Press', 'setup', `Dumbbell at the right shoulder, elbows ${d(C.elbowFlexOf(Wp))}, palms forward`); set('Press', 'peak', `Arms straight (elbows ${d(C.elbowFlexOf(Wt))}), ${d(V.angle(V.sub(Wt.wrist_r.p, Wt.shoulder_r.p), [0, 1, 0]))} from vertical`);
set('Trunk rotation', 'setup', 'Facing the knees'); set('Trunk rotation', 'peak', `${d(rot)} to the right, dumbbell riding at the shoulders`);
set('Tempo', 'setup', `Hold ${ph[0].end} s`); set('Tempo', 'peak', `Press ${r1(ph[2].end - ph[2].start)} s up, ${r1(ph[4].end - ph[4].start)} s down; turn ${r1(ph[1].end - ph[1].start)} s`);
const tfMax = CB.trunkFromVertical(Wp); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tfMax - 3), max: Math.ceil(tfMax + 3) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  errs ${raw.map((k) => k.err)} axErr ${raw.map((k) => k.axErr)} hip ${base.ch.hip_r.flex} lean ${CB.trunkFromVertical(Wp).toFixed(1)} elbow ${C.elbowFlexOf(Wp).toFixed(0)}->${C.elbowFlexOf(Wt).toFixed(0)} turn ${r1(rot)} pelvisDrift ${pelvisDrift.toFixed(3)} feetLow ${r1(feetLow)}\n  ${JSON.stringify({ floor: rep.floor, dbFloor: rep.dbFloor, clear: rep.clear, jump: rep.jump, elev: rep.elev, elbow: rep.elbow })}`);
if (Math.max(...raw.map((k) => k.err)) > 1 || Math.max(...raw.map((k) => k.axErr)) > 10) { console.error('FAIL: press key not solved'); process.exitCode = 1; }
if (pelvisDrift > 0.05 || feetLow < -0.5) { console.error('FAIL: pelvis moves or feet touch the floor'); process.exitCode = 1; }
