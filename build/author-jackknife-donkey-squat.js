// Jackknife (Donkey) Squat: a
// calisthenic squat from the pike. Start in a jackknife: on the balls of the feet, hip width, hands flat on the floor well in front of the
// feet, arms and legs straight, hips high (inverted V). Keeping the hands planted and the arms straight, bend the knees
// and sit the hips down and back toward the heels into a deep squat with the trunk leaning forward over the thighs, then
// drive back up into the pike. Hands and feet planted (arm and leg contacts, constant targets); each key solves the root
// position and pitch so the arms keep their length to the hands, at a given pelvis height (legs straight in the pike).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const BP = require('./families/b6-18');
const P = require('./families/prone');
const K = require('./families/b7-37');
const M = require('./families/b8-26');
const meta = M.metaFrom('pistol-squat-to-box', {
  id: 'jackknife-donkey-squat', name: 'Jackknife (Donkey) Squat', url: '',
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.4, label: 'Hips sit down toward the heels' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', label: 'Knee flexion' }],
  breathing: { pattern: 'Breathe in as you squat down, breathe out as you drive back up into the pike.', cadence: 'About 1.6 s down, 1.4 s up' },
  rx: { sets: '2-3', reps: '8-12', tempo: '2-0-1-0', progression: 'Slower lowering, then a pause in the squat' },
  aliases: ['Pike squat with hands down', 'Donkey squat', 'Jackknife squat'],
  bodyPart: 'Hips (glutes) and thighs', secondary: ['Thighs (quadriceps, hamstrings)', 'Shoulders', 'Core'], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Compound (squat with the hands supported)', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'adductors_r', 'adductors_l', 'calves_r', 'calves_l'], stabilizer: ['core', 'ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l'], lengthened: ['hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'] },
  notes: { quads_r: 'Straighten the knees on the way back up.', quads_l: 'Straighten the knees on the way back up.', glute_max_r: 'Extend the hips as the legs straighten.', glute_max_l: 'Extend the hips as the legs straighten.', hamstrings_r: 'Lengthen in the pike.', hamstrings_l: 'Lengthen in the pike.', ant_deltoid_r: 'Hold the body weight on the straight arms.', ant_deltoid_l: 'Hold the body weight on the straight arms.' },
  phases: [
    { id: 'setup', label: 'Jackknife', end: 0.8, w: 0.3, cue: 'Hands flat on the floor in front of the feet, arms and legs straight, hips high.' },
    { id: 'lower', label: 'Squat down', end: 2.4, breath: 'inhale', w: 0.7, cue: 'Bend the knees and sit the hips down and back toward the heels; hands stay down, heels stay up.' },
    { id: 'bottom', label: 'Deep squat', end: 2.8, breath: 'hold', w: 0.8, cue: 'Chest over the thighs, weight spread between hands and feet.' },
    { id: 'rise', label: 'Back to the pike', end: 4.2, breath: 'exhale', w: 0.9, cue: 'Drive through the feet and straighten the legs, hips back up to the jackknife.' },
    { id: 'reset', label: 'Jackknife', end: 4.8, w: 0.3, cue: 'Hold the pike briefly, then repeat.' },
  ],
  mistakes: [['Heels dropping and the weight sinking back', 'Stay on the balls of the feet with the weight shared by the hands.'], ['Bending the arms', 'Arms stay straight; the legs do the work.'], ['Rounding hard in the pike', 'Push the hips up and back with a long spine.'], ['Knees caving in', 'Knees track over the toes.']],
  kin: { 'Box height': ['Pelvis height', 'From the high pike to a deep squat (clinical opinion)'], 'Stance knee': ['Knee flexion', 'Nearly straight in the pike to about 110 degrees or more at the bottom (clinical opinion)'], 'Stance hip': ['Hip flexion', 'Deep hip flexion throughout (clinical opinion)'], 'Free leg': ['Hands', 'Flat on the floor in front of the feet, arms straight (clinical opinion)'] },
  safety: { cautions: ['Stop if sharp pain, numbness or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Wrist pain: make fists or use push-up handles.', 'Knee pain in the deep squat: shorten the range.'], regressions: ['Hands on a low step.', 'Smaller range.'], progressions: ['Slower lowering.', 'Pause in the bottom.'] },
  props: [{ id: 'mat', kind: 'mat', center: [20, 0, 0], size: [180, 0.6, 70] }],
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'kneeFlexion', min: 0, max: 0 } },
});

const S = BP.standing({ stance: 11, toeOut: 8, knee: 3 });
const BF = require('./families/b4-floorpush');
const HEEL = +(process.env.HEEL || 50);
const fq = (sd) => H.footQ(HEEL, sd === 'r' ? -8 : 8);
const legs = ['r', 'l'].map((sd) => H.legC(sd, { rot: fq(sd), pole: [1, 0, sd === 'r' ? 0.12 : -0.12] }));
const FT = {}; for (const sd of ['r', 'l']) { const A = [0, 20, sd === 'r' ? 11 : -11]; FT[sd] = [0, +(20 - BF.footMin(A, fq(sd), sd) + 0.05).toFixed(2), A[2]]; }
const HX = +(process.env.HX || 52), HZ = 22;
const HT = { r: [HX, P.PALM, HZ], l: [HX, P.PALM, -HZ] };
const contacts = [Object.assign(H.handC('r', [-1, 0.3, 0.4]), { handRot: P.qArr(L.handRotR) }), Object.assign(H.handC('l', [-1, 0.3, -0.4]), { handRot: P.qArr(Q.mirrorZ(L.handRotR)) }), ...legs];
const W0 = L.fk(S.pose, legs);
const LEG = V.len(V.sub(W0.hip_r.p, W0.ankle_r.p));
const ARM = L.reach(12);
const start = clone(S.pose);
start.root.rot = { yaw: 0, pitch: -95, roll: 0 }; start.root.pos = [10, 70, 0];
Object.assign(start.ch, { spine_l5: { rot: 0, flex: 6, latFlex: 0 }, spine_t12: { rot: 0, flex: 6, latFlex: 0 }, spine_t6: { rot: 0, flex: 4, latFlex: 0 }, neck_c7: { rot: 0, flex: -10 }, head_c1: { rot: 0, flex: -8 }, sc_r: { protract: 6, elevate: 8 }, sc_l: { protract: 6, elevate: 8 } });
for (const sd of ['r', 'l']) { start.ch[`shoulder_${sd}`] = { plane: 90, elev: 150, axial: 0 }; start.ch[`elbow_${sd}`] = { flex: 6 }; start.ch[`wrist_${sd}`] = { pron: 0, flex: -60, dev: 0 }; }
start.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: FT.r.slice(), weight: 1 }, leg_l: { target: FT.l.slice(), weight: 1 } };
const arms = (W) => ['r', 'l'].map((s) => { const d = V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - ARM; return d > 0 ? d * 10 : d * 1.5; });
// pike: legs straight (hip-ankle at full leg length less 0.5 cm), arms at length
const pike = BP.solve(start, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [arms, (W) => ['r', 'l'].map((s) => (V.len(V.sub(W[`hip_${s}`].p, FT[s])) - LEG + 0.5) * 5), (W) => [Math.max(0, H.dorsiOf(W, 'r') - 10) * 2], (W, q) => [(q.root.rot.pitch + 110) * 0.02]], contacts, 600);
const PY0 = L.fk(pike.pose, contacts).pelvis.p[1], HX0 = L.fk(pike.pose, contacts).hip_r.p[0], HX1 = +(process.env.HX1 || -6);
const PY1 = +(process.env.PY1 || 58);
function at(f, prev) {
  const py = PY0 + (PY1 - PY0) * f;
  const s = BP.solve(clone(prev || pike.pose), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [arms, (W) => [(W.pelvis.p[1] - py) * 3, (W.hip_r.p[0] - (HX0 + (HX1 - HX0) * f)) * 0.2], (W) => ['r', 'l'].map((sd) => Math.max(0, V.len(V.sub(W[`hip_${sd}`].p, FT[sd])) - LEG + 0.5) * 5), (W) => [Math.max(0, H.dorsiOf(W, 'r') - 33) * 2, Math.max(0, 180 - V.angle(V.sub(W.knee_r.p, W.hip_r.p), V.sub(W.neck_c7.p, W.pelvis.p)) - 124) * 2]], contacts, 600);
  let q = s.pose;
  q.ch.neck_c7 = { rot: 0, flex: r1(-10 - 14 * f) }; q.ch.head_c1 = { rot: 0, flex: r1(-8 - 8 * f) };
  for (const sd of ['r', 'l']) q = H.fitLeg(q, sd, legs.find((c) => c.id === `leg_${sd}`), FT[sd], { rot: 8 * (sd === 'r' ? 1 : -1), abd: 4, handRot: legs.find((c) => c.id === `leg_${sd}`).handRot });
  q = P.fitAll(q, contacts); q = K.fitArmLim(K.fitArmLim(q, 'r', contacts), 'l', contacts); delete q.__fitCost; delete q.__cost;
  q.__solve = s.cost;
  return q;
}
const ease = (x) => x * x * (3 - 2 * x);
const FS = [0, 0.2, 0.45, 0.7, 0.9, 1];
const poses = {}; let prev = null;
FS.forEach((f, i) => { prev = at(f, prev); poses[`k${i}`] = prev; });
poses.hold = at(1.02, prev);
const solveCost = Math.max(...Object.values(poses).map((p) => p.__solve)); for (const p of Object.values(poses)) delete p.__solve;
const G3 = require('./families/g3-benches');
const names = FS.map((_, i) => `k${i}`);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const tAt = (pid, u) => +(ph[pid].start + (ph[pid].end - ph[pid].start) * u).toFixed(3);
const kf = [['k0', 0], ['k0', ph.setup.end]];
for (let i = 1; i < names.length; i++) kf.push([names[i], tAt('lower', i / (names.length - 1))]);
kf.push(['hold', tAt('bottom', 0.5)], [names[names.length - 1], ph.bottom.end]);
for (let i = names.length - 2; i >= 0; i--) kf.push([names[i], tAt('rise', (names.length - 1 - i) / (names.length - 1))]);
kf.push(['k0', ph.reset.end]);
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, kf.map(([pose, t]) => ({ t, pose })));
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
const Wp = L.fk(poses.k0, contacts), Wb = L.fk(poses[names[names.length - 1]], contacts), set = H.setKin(ex), dg = (v) => `≈${Math.round(v)}°`;
set('Pelvis height', 'setup', `Pelvis ${Math.round(Wp.pelvis.p[1])} cm up (pike)`); set('Pelvis height', 'peak', `${Math.round(Wb.pelvis.p[1])} cm at the bottom`);
set('Knee flexion', 'setup', dg(H.kneeOf(Wp, 'r'))); set('Knee flexion', 'peak', dg(H.kneeOf(Wb, 'r')));
set('Hip flexion', 'setup', dg(poses.k0.ch.hip_r.flex)); set('Hip flexion', 'peak', dg(poses[names[names.length - 1]].ch.hip_r.flex));
set('Trunk inclination', 'setup', `${dg(V.angle(V.sub(Wp.neck_c7.p, Wp.pelvis.p), [0, -1, 0]))} from straight down`); set('Trunk inclination', 'peak', `${dg(V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))} from vertical`);
set('Hands', 'setup', `Flat, ${HX} cm in front of the ankles, ${2 * HZ} cm apart`); set('Hands', 'peak', 'Unchanged (planted)');
set('Tempo', 'setup', '0.8 s pike'); set('Tempo', 'peak', '1.6 s down, 0.4 s pause, 1.4 s up');

X.fitMeasure(ex, 'kneeFlexion', 4);
console.log(`Jackknife (Donkey) Squat: wrote ${L.write(ex)}\n  pike cost ${pike.cost.toFixed(4)} solve ${solveCost.toFixed(4)} PY0 ${r1(PY0)} ${JSON.stringify({ slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt, knee: rep.kneeR, hip: rep.hipFlexR })} dorsi ${r1(H.dorsiOf(Wb, 'r'))}`);
X.finishChecks(ex, 'jackknife-donkey-squat', { slide: rep.slide, floor: rep.floor });
