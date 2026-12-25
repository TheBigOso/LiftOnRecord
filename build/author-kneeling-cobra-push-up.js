// Kneeling Cobra Push-up: knee
// push-up into a cobra. Knees and shins on a mat (insteps down, planted), hands planted a little wider than the shoulders.
// From a knee plank (body straight from the knees to the head) bend the elbows and lower the chest close to the mat, then
// let the hips sink toward the mat and press the arms straight as the chest lifts and the back arches into a cobra (head
// up, shoulders down); hold briefly, then press the hips back up into the knee plank. Each key is solved on the root as in
// author-kneeling-modified-hindu-push-up.js: the hips on a sphere of thigh length about the planted knee point, the
// shoulders one arm length (for the key's elbow angle) from the hand points; thigh angle, spine flexion and neck per key.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const M = require('./families/b8-58');
const ID = 'kneeling-cobra-push-up';
const meta = M.fromMeta('kneeling-modified-hindu-push-up', {
  id: ID, name: 'Kneeling Cobra Push-up', url: '',
  aliases: ['Knee push-up to cobra', 'Kneeling push-up with cobra', 'Modified cobra push-up'],
  ex: { bodyPart: 'Chest', secondaryBodyParts: ['Hips', 'Triceps', 'Shoulders', 'Lower back'], mechanics: 'Compound (knee push-up plus spinal extension)', difficulty: 'Beginner',
    breathing: { pattern: 'Breathe in as you lower, breathe out as you press up into the cobra; breathe in at the top and out as you press the hips back up.', cadence: 'About 1.2 s down, 1.2 s into the cobra, 1.1 s back' } },
  phases: [['setup', 'Knee plank', 0.6], ['lower', 'Lower the chest', 1.8, 'inhale'], ['cobra', 'Into the cobra', 3.0, 'exhale'], ['top', 'Cobra', 3.5, 'hold'], ['back', 'Back to the knee plank', 4.6, 'inhale']],
  cues: ['Knees on the mat, hands a little wider than the shoulders, body straight from the knees to the head.', 'Bend the elbows and lower the chest close to the mat.', 'Let the hips sink and press the arms straight, lifting the chest into a cobra.', 'Chest up, shoulders down away from the ears, gentle arch.', 'Press the hips back up into the knee plank.'],
  kin: [['Elbow flexion', 'Arms straight in the plank and the cobra, about 90 degrees or more at the bottom (clinical opinion)'], ['Hip flexion', 'Hips straight in the plank, extended as the hips sink in the cobra (clinical opinion)'], ['Spine', 'Neutral in the plank, extended (arched) in the cobra (clinical opinion)'], ['Tempo', 'About 1.2 s down, 1.2 s into the cobra, 1.1 s back (clinical opinion)']],
  mistakes: [['Shrugging in the cobra', 'Press the shoulders down away from the ears.'], ['Hips piking in the plank', 'Keep a straight line from the knees to the head.'], ['Cranking the neck back', 'Lift the chest; the head follows the spine.'], ['Dropping into the bottom', 'Lower the chest under control.']],
});
const AF = P.allFours({ ELBOW: 8 });
const contacts = AF.contacts;
const FWD = +(process.env.FWD || 40);
const HT = { r: [r1(AF.HT.r[0] + FWD), AF.HT.r[1], AF.HT.r[2]], l: [r1(AF.HT.l[0] + FWD), AF.HT.l[1], AF.HT.l[2]] };
const Wf = AF.Wf, KP = { r: Wf.knee_r.p.slice(), l: Wf.knee_l.p.slice() }, TH = V.len(V.sub(Wf.hip_r.p, KP.r));
const seed0 = clone(AF.fours); seed0.ik.arm_r.target = HT.r.slice(); seed0.ik.arm_l.target = HT.l.slice();
// key: a = thigh angle at the knee from the floor (90 = thigh vertical, smaller = hips toward the hands), sp = spine
// flexion added (+ round, - arch), elb = elbow angle, neck = neck/head flexion
function key({ a, sp, elb, neck }, seed) {
  const p = clone(seed || seed0);
  const share = { spine_l5: 0.4, spine_t12: 0.35, spine_t6: 0.25 };
  for (const j in share) { const lim = L.rig.byId[j].limits.flex; p.ch[j] = { rot: 0, latFlex: 0, flex: r1(Math.max(lim[0] + 0.5, Math.min(lim[1] - 0.5, (AF.fours.ch[j].flex || 0) + sp * share[j]))) }; }
  P.head(p, neck);
  const hipT = (s) => [KP[s][0] + TH * Math.cos(a * Math.PI / 180), KP[s][1] + TH * Math.sin(a * Math.PI / 180)];
  const R = L.reach(elb);
  const s = K.bodySolve(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => ['r', 'l'].flatMap((sd) => { const h = hipT(sd); return [(W[`hip_${sd}`].p[0] - h[0]) * 3, (W[`hip_${sd}`].p[1] - h[1]) * 3]; }),
    (W) => ['r', 'l'].map((sd) => (V.len(V.sub(W[`shoulder_${sd}`].p, HT[sd])) - R) * 3)], contacts, 800);
  const o = K.fitArmLim(K.fitArmLim(s.pose, 'r', contacts), 'l', contacts); o.__cost = s.cost; delete o.__fitCost;
  return o;
}
const E = (k, d) => +(process.env[k] ?? d);
const KEYS = {
  pike: { a: E('A0', 34), sp: 0, elb: 8, neck: 4 },
  dive1: { a: E('A0', 34) - 3, sp: 0, elb: 50, neck: 2 },
  dive2: { a: E('A0', 34) - 8, sp: -2, elb: E('EB', 120), neck: -2 },
  through: { a: E('AC', 18) + 4, sp: -18, elb: 55, neck: -10 },
  top: { a: E('AC', 18), sp: E('SP', -36), elb: 10, neck: -16 },
  topH: { a: E('AC', 18) - 0.5, sp: E('SP', -36) - 1, elb: 9, neck: -17 },
  back1: { a: E('A0', 34) - 6, sp: -12, elb: 9, neck: -4 },
};
// path through the keys (times from the phases), densified: in-between keys interpolate the key parameters and are
// solved too, so the knees and hands stay on their points between keys
const T = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q]));
const path = [['pike', T.lower.start], ['dive1', (T.lower.start + T.lower.end) / 2], ['dive2', T.lower.end], ['through', (T.cobra.start + T.cobra.end) / 2], ['top', T.cobra.end], ['topH', T.top.end], ['back1', (T.back.start + T.back.end) / 2], ['pike', T.back.end]];
const poses = {}; let prev = null; const costs = {}; const kl = [['pike', 0]];
const lerpK = (a, b, u) => Object.fromEntries(Object.keys(a).map((c) => [c, a[c] + (b[c] - a[c]) * u]));
const solveAs = (n, k) => { const q = key(k, prev); costs[n] = +q.__cost.toFixed(4); delete q.__cost; poses[n] = q; prev = q; };
solveAs('pike', KEYS.pike);
for (let i = 1; i < path.length; i++) {
  const [na, ta] = path[i - 1], [nb, tb] = path[i], N = 3;
  for (let j = 1; j < N; j++) { const nm = `${na}_${nb}_${j}`; solveAs(nm, lerpK(KEYS[na], KEYS[nb], j / N)); kl.push([nm, ta + (tb - ta) * j / N]); }
  if (!poses[nb]) solveAs(nb, KEYS[nb]);
  kl.push([nb, tb]);
}
kl.splice(1, 0, ['pike', T.lower.start]);
const keyframes = K.keysFrom(kl);
const ex = C.buildModule(meta, poses, keyframes, contacts);
const chestLow = (W) => C.minOf(W, ['chest', 'ribcage', 'pecs_r', 'pecs_l', 'head', 'jaw', 'nose'].filter((x) => L.rig.shapes.some((y) => y.id === x)));
const Wp = L.fk(poses.pike, contacts), Wb = L.fk(poses.dive2, contacts), Wc = L.fk(poses.top, contacts);
const setK = (m, a, b) => { const k = ex.exercise.kinematics.find((x) => x.measure === m); k.setup = a; k.peak = b; };
setK('Elbow flexion', `≈${Math.round(P.elbowAngle(Wp, 'r'))}° in the knee plank`, `≈${Math.round(P.elbowAngle(Wb, 'r'))}° at the bottom, ≈${Math.round(P.elbowAngle(Wc, 'r'))}° in the cobra`);
setK('Hip flexion', `${poses.pike.ch.hip_r.flex}° in the knee plank`, `${poses.top.ch.hip_r.flex}° in the cobra (hips sunk toward the mat)`);
setK('Spine', 'Neutral', `Arched ${-KEYS.top.sp}° (lumbar and thoracic extension) in the cobra`);
setK('Tempo', 'Knee plank 0.6 s', '1.2 s down, 1.2 s into the cobra, 0.5 s hold, 1.1 s back');
const pelvisLow = (W) => C.minOf(W, ['pelvis', 'abdomen', 'thigh_r', 'thigh_l']);
K.finish(ID, ex, { lo: 4, hi: 4, fns: { pelvis: pelvisLow, chest: chestLow, elbow: (W) => P.elbowAngle(W, 'r'), knee: (W) => W.knee_r.p[1] },
  extra: (rep) => [Object.values(costs).some((c) => c > 0.5) && `key solve residual ${JSON.stringify(costs)}`, rep.chest[0] < 0.5 && 'chest or head touches the mat'] });
const sw = P.sweep(ex, ['r', 'l'].map((s) => ({ joint: `knee_${s}`, p: KP[s] })));
console.log('  costs', JSON.stringify(costs), 'knee drift', sw.drift, 'hips', Object.keys(KEYS).map((n) => poses[n].ch.hip_r.flex).join('/'));
if (sw.drift > 1.5) { console.error('FAIL knees drift', sw.drift); process.exitCode = 1; }
