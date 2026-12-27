// Hawaiian Squat: figure-4
// single-leg squat. Balance on the right foot, cross the left ankle over the right thigh just above the knee (left knee
// turned out to the side, a figure 4) and reach the arms forward; sit the hips back and down on the right leg to about 80
// degrees of knee flexion with the chest leaning over the crossed shin, pause, and stand tall. The left ankle stays on the
// right thigh throughout. Authored on the right (stance) leg; the player mirrors it. Family single.js (makeSingle
// balance: centre of mass over the stance foot); the left foot target is re-placed on the right thigh at every key.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F7 = require('./families/b7-22');
const { makeSingle, com, dorsiOf } = require('./families/single');

const ID = 'hawaian-squat';
const meta = F7.meta({
  id: ID, name: 'Hawaiian Squat', url: '',
  aliases: ['Figure-4 squat', 'Figure four single-leg squat', 'Crossed-leg single-leg squat'], bodyPart: 'Thighs (quadriceps) and glutes', secondary: ['Glutes', 'Hamstrings and adductors', 'Calves and ankle stabilisers', 'Hip of the crossed leg (stretch)'],
  equipment: ['Body weight'], difficulty: 'Advanced', mechanics: 'Compound (single-leg knee and hip flexion and extension)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l'], lengthened: ['glute_max_l', 'glute_med_l'] },
  notes: { quads_r: 'Control the deep single-leg knee bend (Boren 2011: single-leg squats load the hip and thigh).', glute_max_r: 'Extends the hip out of the bottom (Boren 2011).', hamstrings_r: 'Help extend the hip (clinical opinion).', adductors_r: 'Help the hip out of deep flexion (clinical opinion).', calves_r: 'Balance over the foot (clinical opinion).', glute_med_r: 'Keeps the pelvis level and the knee over the foot (Boren 2011).', core: 'Holds the trunk steady over one foot (clinical opinion).', spinal_extensors_r: 'Hold the forward-leaning back straight (clinical opinion).', spinal_extensors_l: 'Hold the forward-leaning back straight (clinical opinion).', ant_deltoid_r: 'Hold the arms forward as a counterweight (clinical opinion).', ant_deltoid_l: 'Hold the arms forward as a counterweight (clinical opinion).', glute_max_l: 'Stretched by the figure-4 position (clinical opinion).', glute_med_l: 'Stretched by the figure-4 position (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you stand.', cadence: 'About 2 s down, 1.5 s up' },
  rx: { sets: '2-3', reps: '5-8 per leg', tempo: '2-1-2-0', rest: '60-90 s', load: 'Bodyweight', progression: 'Deeper squat, then hold a light weight at the chest' },
  phases: [
    { id: 'set', label: 'Figure 4', end: 0.8, cue: 'Stand on the right foot, left ankle crossed over the right thigh, arms forward.', w: 0.3 },
    { id: 'down', label: 'Squat', end: 2.8, breath: 'inhale', cue: 'Sit the hips back and down; chest leans over the crossed shin.', w: 1 },
    { id: 'pause', label: 'Pause', end: 3.1, breath: 'hold', cue: 'Knee over the middle of the foot, heel down.', w: 1 },
    { id: 'up', label: 'Stand', end: 4.4, breath: 'exhale', cue: 'Drive through the whole foot to stand tall.', w: 0.6 },
    { id: 'reset', label: 'Reset', end: 5.4, cue: 'Find your balance before the next rep.', w: 0.3 },
  ],
  mistakes: [['Knee collapsing inward', 'Push the stance knee out over the middle toes.'], ['Heel lifting', 'Sit back and keep the whole foot down.'], ['Ankle sliding off the thigh', 'Flex the crossed foot and keep it just above the knee.'], ['Rounding the back', 'Hinge with a long spine.']],
  kin: [['Stance knee', 'Near straight to about 70-90 degrees (clinical opinion)', []], ['Stance hip', 'Deep flexion with the trunk leaning forward (clinical opinion)', []], ['Trunk inclination', 'Leans well forward over the crossed shin (clinical opinion)', []], ['Crossed leg', 'Left ankle on the right thigh above the knee, left knee turned out (clinical opinion)', []], ['Tempo', 'About 2 s down, 1.5 s up (clinical opinion)', []]],
  safety: { cautions: ['Knee pain: squat less deep (clinical opinion).', 'Never rest the ankle on the kneecap itself.', 'Balance first: stand near a wall or hold a support.'], modify: ['Hold a support with one hand.', 'Sit back to a box.'], regressions: ['Figure-4 stretch standing.', 'Bodyweight single leg squat.'], progressions: ['Deeper range.', 'Goblet figure-4 squat.'] },
  act: { quads_r: [0.1, 0.8], glute_max_r: [0.1, 0.7], hamstrings_r: [0.05, 0.35], adductors_r: [0.05, 0.35], calves_r: [0.2, 0.35], glute_med_r: [0.3, 0.6], core: [0.2, 0.4], spinal_extensors_r: [0.1, 0.4], spinal_extensors_l: [0.1, 0.4], ant_deltoid_r: [0.15, 0.2], ant_deltoid_l: [0.15, 0.2] },
  cite: ['boren2011'],
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.8, label: 'Hips sit back and down' }],
  checks: { plantedContacts: ['leg_r'], stillJoints: [] },
});
const F = makeSingle({ toe: 6, half: 9 });
const FOOT = { c: 'flat', x: 0, z: 9 };
const CX = 4, CZ = 9;
const KNEE_TOP = 5, KNEE_BOTTOM = 70;
const legL = F.contacts.find((c) => c.id === 'leg_l'); legL.pole = [0.4, 0.2, -1];
// left ankle on the front / top of the right thigh, ALONG cm above the knee, OFF cm out from the thigh axis
const ALONG = 5, OFF = 9.5;
function crossAt(W) { const K = W.knee_r.p, u = V.norm(V.sub(W.hip_r.p, K)), n = V.norm([u[1], -u[0], 0]); return V.add(K, V.add(V.scale(u, ALONG), V.scale(n, OFF))); }
const spec = (g, foot) => ({ root: [r1(-18 * g), 85, 9], pitch: r1(-6 - 14 * g), spine: { l5: r1(-3 * g), t12: r1(-2 * g), t6: r1(2 * g) },
  feet: { r: FOOT, l: { c: 'flat', x: r1(foot[0]), z: r1(foot[2]), lift: r1(foot[1] - F.ANK_FLAT), w: 0, pitch: 10 } }, arms: F.armsForward });
// left leg channels fitted so the ankle lands on the target, inside the joint limits (hip rotation is the limit: the
// rest of the figure 4 comes from abduction and flexion)
const LIM = { 'hip_l.flex': [-20, 136], 'hip_l.abd': [-25, 44], 'hip_l.rot': [-39, 39], 'knee_l.flex': [0, 140] };
function crossLeg(p, T) {
  const paths = ['ch.hip_l.flex', 'ch.hip_l.abd', 'ch.hip_l.rot', 'ch.knee_l.flex'];
  const q0 = L.clone(p); q0.ik.leg_l = Object.assign({}, q0.ik.leg_l, { weight: 0 }); if (q0.ik.ball_l) q0.ik.ball_l.weight = 0; delete q0.ik.__fit;
  q0.ch.ankle_l = { dorsi: 5 };
  const pen = (q) => Object.entries(LIM).map(([k, [a, b]]) => { const [j, c] = k.split('.'); const v = q.ch[j][c]; return (v < a ? a - v : v > b ? v - b : 0) * 20; });
  let best = null;
  for (const g of [[70, 30, 39, 110], [70, 30, -39, 110], [90, 40, 30, 120], [90, 40, -30, 120]]) {
    const q = L.clone(q0); [q.ch.hip_l.flex, q.ch.hip_l.abd, q.ch.hip_l.rot, q.ch.knee_l.flex] = g;
    const sol = L.solvePose(q, paths, [(W) => V.sub(W.ankle_l.p, T).map((v) => v * 3), (W, qq) => pen(qq), (W, qq) => [(qq.ch.hip_l.abd - 35) * 0.08]], { iters: 400 });
    if (!best || sol.cost < best.cost) best = sol;
  }
  const out = best.pose; delete out.__cost;
  for (const k of Object.keys(LIM)) { const [j, c] = k.split('.'); out.ch[j][c] = r1(out.ch[j][c]); }
  out.__err = V.len(V.sub(L.fk(out, F.contacts).ankle_l.p, T));
  return out;
}
const at = (g) => {
  const knee = KNEE_TOP + (KNEE_BOTTOM - KNEE_TOP) * g;
  let foot = [20, 45, 4], s, cx = CX, cz = CZ, out;
  for (let i = 0; i < 5; i++) {
    s = knee < 20 ? F.balanceTall(spec(g, foot), { knee, cx, cz }) : F.balance(spec(g, foot), { knee, cx, cz });
    const p0 = F.pose(s); foot = crossAt(F.fk(p0)); out = crossLeg(p0, foot);
    const c0 = com(F.fk(p0)), c1 = com(L.fk(out, F.contacts)); cx = CX - (c1[0] - c0[0]); cz = CZ - (c1[2] - c0[2]);
  }
  ERR = Math.max(ERR, out.__err); if (process.env.DBG) console.log(g, out.__err.toFixed(2), JSON.stringify(out.ch.hip_l), out.ch.knee_l.flex); delete out.__err;
  return out;
};
let ERR = 0;
const poses = { stand: at(0), d25: at(0.3), d50: at(0.55), d75: at(0.8), bottom: at(1), r50: at(0.55), r85: at(0.15) };
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.35, pose: 'd25' }, { t: 1.85, pose: 'd50' }, { t: 2.35, pose: 'd75' }, { t: 2.8, pose: 'bottom' },
  { t: 3.1, pose: 'bottom' }, { t: 3.65, pose: 'r50' }, { t: 4.1, pose: 'r85' }, { t: 4.4, pose: 'stand' }, { t: 5.4, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wt = F.fk(poses.stand), Wb = F.fk(poses.bottom);
// crossed ankle stays on the thigh: distance from the left ankle to the right thigh axis, and shank / torso clearance
const segDist = (P, A, B) => { const ab = V.sub(B, A), t = Math.max(0, Math.min(1, V.dot(V.sub(P, A), ab) / V.dot(ab, ab))); return V.len(V.sub(P, V.add(A, V.scale(ab, t)))); };
let onThigh = [1e9, -1e9];
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), ex.contacts); const d = segDist(W.ankle_l.p, W.knee_r.p, W.hip_r.p); onThigh = [Math.min(onThigh[0], d), Math.max(onThigh[1], d)]; } }
const set = H.setKin(ex);
set('Stance knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Stance hip', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Stance hip', 'peak', `≈${Math.round(poses.bottom.ch.hip_r.flex)}°`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward`);
set('Crossed leg', 'setup', `Left ankle ${onThigh[0].toFixed(0)}-${onThigh[1].toFixed(0)} cm from the right thigh axis, ${ALONG} cm above the knee; left knee ≈${Math.round(F.kneeOf(Wt, 'l'))}°, hip abduction ${Math.round(poses.stand.ch.hip_l.abd)}°`); set('Crossed leg', 'peak', 'Ankle stays on the thigh through the squat');
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.3 s up, 1.0 s reset');
F7.setMeasure(ex, 'hipFlexion', 4);
const c1 = com(Wb);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ankle fit err ${ERR.toFixed(2)} ${JSON.stringify(rep)} com bottom ${c1.map(r1)} dorsi ${r1(dorsiOf(Wb, 'r'))} onThigh ${onThigh.map(r1)} hipL ${JSON.stringify(poses.bottom.ch.hip_l)} kneeL ${poses.bottom.ch.knee_l.flex} measure ${JSON.stringify(ex.checks.measure)}`);
F7.gate(ID, [rep.slide > 0.05 && 'planted foot slides', rep.floor < -0.5 && 'below the floor', (onThigh[0] < 7 || onThigh[1] > 13) && `ankle off the thigh ${onThigh}`, F7.limits(ex.poses).length && `limits ${F7.limits(ex.poses).join(',')}`]);
