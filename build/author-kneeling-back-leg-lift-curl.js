// Kneeling Back Leg Lift Curl:
// on all fours on a mat (hands under the shoulders, knees under the hips). The right leg lifts back and
// straightens to about level with the trunk; keeping the thigh up there, the knee curls the heel toward the glute (about
// 90-100 degrees) and straightens again, twice; then the leg lowers to the mat. Hands and the left knee stay planted,
// pelvis still. All-fours base and the straight-leg lift as b7-27 straightKickback (prone.js allFours), with a hamstring
// curl added at the top. Authored on the right leg; the player mirrors.
const L = require('./lib');
const { R, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/prone');
const X = require('./families/b6-14');
const S = require('./families/b7-27');
const M = require('./families/b8-54');
const ID = 'kneeling-back-leg-lift-curl';
const meta = M.meta({
  id: ID, name: 'Kneeling Back Leg Lift Curl', url: '',
  aliases: ['Quadruped leg lift with hamstring curl', 'All-fours kickback curl', 'Kneeling leg extension and curl'], bodyPart: 'Hips', secondary: ['Thighs (hamstrings)', 'Waist'], side: 'right',
  difficulty: 'Beginner', mechanics: 'Isolation (hip extension held, knee flexion)', laterality: 'Unilateral (right leg; switch sides)', camera: 'side',
  muscles: { target: ['glute_max_r', 'hamstrings_r'], synergist: ['spinal_extensors*', 'calves_r'], stabilizer: ['core', 'obliques*', 'glute_med*', 'serratus*', 'triceps*'] },
  notes: { glute_max_r: 'Lifts the leg back and holds the thigh up through the curls (quadruped hip extension gives high gluteal activity, Ekstrom 2007).', hamstrings_r: 'Curl the heel toward the glute while also helping hold the hip extended.', spinal_extensors: 'Hold the back flat.', core: 'Keeps the low back from arching as the leg lifts.', obliques: 'Resist the pelvis rotating toward the lifted leg.' },
  breathing: ['Breathe out as the leg lifts and as the heel curls in, breathe in as it straightens.', 'About 1 s per curl'],
  rx: ['2-3', '8-12 per side (two curls per lift)', 'Controlled, 1 s in, 1 s out', '2-3 times a week', 'Ankle weight, or pause each curl'],
  phases: [
    ['setup', 'All fours', 0, 0.8, 'natural', 0.3, 'Hands under the shoulders, knees under the hips, back flat.'],
    ['lift', 'Leg lift', 0.8, 2.0, 'exhale', 0.8, 'Lift the right leg back and straighten it to about level with the back; hips stay square.'],
    ['curl', 'Curl twice', 2.0, 5.2, 'exhale', 1, 'Keep the thigh up and curl the heel toward the glute, then straighten; twice.'],
    ['lower', 'Lower', 5.2, 6.4, 'inhale', 0.4, 'Bring the knee back down under the hip to the mat.'],
    ['reset', 'All fours', 6.4, 7.0, 'natural', 0.3, 'Settle, then repeat.'],
  ],
  mistakes: [['Thigh dropping during the curl', 'Keep the knee at hip height while the heel curls.'], ['Low back arching', 'Brace the abs; lift only as high as the back stays flat.'], ['Hips rotating open', 'Keep both hip bones facing the floor.'], ['Rushing', 'Slow, controlled curls.']],
  kin: [['Hip extension', 'Thigh lifted to about level with the trunk (clinical opinion); quadruped hip extension activates the gluteals (Ekstrom 2007)', ['ekstrom2007']], ['Knee flexion', 'From straight to about 90-100 degrees in the curl (clinical opinion)', []], ['Pelvis and trunk', 'Level and still (clinical opinion)', []], ['Tempo', 'About 1 s in and 1 s out per curl (clinical opinion)', []]],
  sources: ['ekstrom2007'],
  safety: { cautions: ['Knee discomfort on the mat: add padding under the knees.', 'Low back pain: lift the leg less.'], regressions: ['Leg lift only (no curl).', 'Donkey kick (bent knee).'], progressions: ['Ankle weight.', 'Pause 2 s at each curl.'] },
  planted: ['arm_r', 'arm_l', 'leg_l'], still: ['pelvis'], measure: 'kneeFlexion',
});
const { fours, contacts, Wf } = P.allFours();
const h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi;
const LEVEL = (() => { const q = clone(fours); q.ik.leg_r.weight = 0; q.ch.knee_r = { flex: 3 }; let a = -20, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; const W = L.fk(q); if (W.ankle_r.p[1] > W.hip_r.p[1]) a = m; else b = m; } return r1((a + b) / 2); })();
const HIP_TOP = Math.max(-19, LEVEL);
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function kick(f) {
  const q = clone(fours), fh = sm(f / 0.9);
  q.ch.hip_r = { flex: r1(h0.flex + (HIP_TOP - h0.flex) * fh), abd: r1(h0.abd * (1 - fh)), rot: r1(h0.rot * (1 - fh)) };
  q.ch.knee_r = { flex: r1(k0 + (3 - k0) * sm((f - 0.25) / 0.65)) };
  q.ch.ankle_r = { dorsi: r1(a0 + (-35 - a0) * sm(f / 0.6)) };
  q.ik.leg_r.weight = f > 0 ? 0 : 1;
  return q;
}
const CURL = 95;
function curl(c) { const q = kick(1); q.ch.knee_r = { flex: r1(3 + (CURL - 3) * c) }; q.ch.ankle_r = { dorsi: r1(-35 + 20 * c) }; q.ch.hip_r = Object.assign({}, q.ch.hip_r, { flex: r1(HIP_TOP + 3 * c) }); return q; }
const poses = { fours, peel: kick(0.06), k1: kick(0.25), k2: kick(0.5), k3: kick(0.75), top: kick(1), c1: curl(0.35), c2: curl(0.7), cin: curl(1), near: kick(0.03) };
const keyframes = S.kf(meta, [['fours', 'setup', 0], ['fours', 'setup', 1], ['peel', 'lift', 0.12], ['k1', 'lift', 0.38], ['k2', 'lift', 0.6], ['k3', 'lift', 0.8], ['top', 'lift', 1],
  ['c1', 'curl', 0.12], ['c2', 'curl', 0.25], ['cin', 'curl', 0.37], ['c2', 'curl', 0.45], ['top', 'curl', 0.5], ['c1', 'curl', 0.62], ['c2', 'curl', 0.75], ['cin', 'curl', 0.87], ['c2', 'curl', 0.95], ['top', 'curl', 1],
  ['k3', 'lower', 0.25], ['k2', 'lower', 0.5], ['k1', 'lower', 0.75], ['near', 'lower', 0.92], ['fours', 'lower', 1], ['fours', 'end']]);
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes); ex.props = [S.MAT(-5)];
const sw = P.sweep(ex, [{ joint: 'knee_l', p: Wf.knee_l.p }]);
let footMin = 1e9; const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W, pz) => { if (pz.ik.leg_r.weight < 0.999 && pz.ch.hip_r.flex < h0.flex - 5) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r'), pz.ch.hip_r.flex < h0.flex - 15 ? H.bottomOf(W, 'shank_r') : 99); } });
const Wt = L.fk(poses.top, contacts), Wc = L.fk(poses.cin, contacts);
const set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ${S.dg(h0.flex)} flexion (thigh vertical)`); set('Hip extension', 'peak', `Hip ${S.dg(HIP_TOP)} (leg about level)`);
set('Knee flexion', 'setup', `${S.dg(P.kneeAngle(Wt, 'r'))} (leg straight at the top)`); set('Knee flexion', 'peak', `${S.dg(P.kneeAngle(Wc, 'r'))} at the curl`);
set('Pelvis and trunk', 'setup', `Trunk ${S.dg(-fours.root.rot.pitch)} from vertical, neutral spine`); set('Pelvis and trunk', 'peak', 'Unchanged (pelvis fixed)');
set('Tempo', 'setup', '0.8 s on all fours'); set('Tempo', 'peak', '1.2 s lift, two 1.6 s curls, 1.2 s down');
const m = X.fitMeasure(ex, 'kneeFlexion', 4);
const glute = Math.min(...['buttock_r', 'pelvis'].map((id) => 99));
console.log(`${ID}: level ${LEVEL} wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} ${JSON.stringify(rep)} footMin ${r1(footMin)} m ${r1(m)} heelY ${r1(Wc.ankle_r.p[1])} hipY ${r1(Wc.hip_r.p[1])}`);
S.finish(ex, ID, rep, [[sw.slide <= 0.05 && sw.drift <= 0.05, 'planted hand or knee slides'], [footMin > 0.3, `lifted foot scrapes the floor ${r1(footMin)}`]]);
const lim = require('./families/core-a').scan(ex).limits; if (lim.length) { console.error('FAIL limits', lim.slice(0, 3)); process.exitCode = 1; }
