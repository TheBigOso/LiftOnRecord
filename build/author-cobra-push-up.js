// Cobra Push-up: a full push-up
// into a cobra. High plank on the balls of the feet (planted), hands planted a little wider than the shoulders. Bend the
// elbows and lower the chest close to the floor, then let the hips sink toward the floor and press the arms straight as
// the chest lifts and the back arches into a cobra (head up, shoulders down, toes still tucked); hold briefly, then press
// the hips back up into the high plank. Each key is solved on the root (x, y, pitch): the hips on a circle of soft-knee
// leg length about the planted ankle points at the key's leg angle, the shoulders one arm length (for the key's elbow
// angle) from the hand points; spine flexion and neck set per key; arm and leg channels fitted to the IK (push.js base,
// b7-37 bodySolve / fitArmLim, as author-kneeling-modified-hindu-push-up.js).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const PU = require('./families/push');
const M8 = require('./families/b8-58');
const ID = 'cobra-push-up', E = (k, d) => +(process.env[k] ?? d);
const meta = M8.fromMeta('kneeling-modified-hindu-push-up', {
  id: ID, name: 'Cobra Push-up', url: '',
  aliases: ['Push-up to cobra', 'Push-up with cobra extension', 'Plank push-up to cobra'],
  ex: { bodyPart: 'Chest', secondaryBodyParts: ['Hips', 'Triceps', 'Shoulders', 'Lower back'], mechanics: 'Compound (push-up plus spinal extension)', difficulty: 'Intermediate',
    breathing: { pattern: 'Breathe in as you lower, breathe out as you press up into the cobra; breathe in at the top and out as you press the hips back up.', cadence: 'About 1.2 s down, 1.2 s into the cobra, 1.1 s back' },
    safety: { cautions: ['Low-back pain in the arch: keep the cobra lower, or do the push-up only.', 'Wrist pain: use push-up handles or fists.', 'Stop if you feel sharp, radiating or nerve-type pain.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Kneeling cobra push-up.'], regressions: ['Push-up, then a separate cobra.'], progressions: ['Hindu (dive-bomber) push-up.'] } },
  phases: [['setup', 'High plank', 0.6], ['lower', 'Lower the chest', 1.8, 'inhale'], ['cobra', 'Into the cobra', 3.0, 'exhale'], ['top', 'Cobra', 3.5, 'hold'], ['back', 'Back to the plank', 4.6, 'inhale']],
  cues: ['High plank: hands a little wider than the shoulders, on the balls of the feet, body in one line.', 'Bend the elbows and lower the chest close to the floor.', 'Let the hips sink and press the arms straight, lifting the chest into a cobra.', 'Chest up, shoulders down away from the ears, gentle arch.', 'Press the hips back up into the high plank.'],
  kin: [['Elbow flexion', 'Arms straight in the plank and the cobra, about 90 degrees or more at the bottom (clinical opinion)'], ['Hip flexion', 'Hips straight in the plank, extended as the hips sink in the cobra (clinical opinion)'], ['Spine', 'Neutral in the plank, extended (arched) in the cobra (clinical opinion)'], ['Tempo', 'About 1.2 s down, 1.2 s into the cobra, 1.1 s back (clinical opinion)']],
  mistakes: [['Shrugging in the cobra', 'Press the shoulders down away from the ears.'], ['Hips sagging in the plank', 'Squeeze the glutes and keep one line.'], ['Cranking the neck back', 'Lift the chest; the head follows the spine.'], ['Dropping into the bottom', 'Lower the chest under control.']],
});

const PM = PU.makePush({ handY: 0, handZ: 24, ankleZ: 9, footTilt: -8, flarePole: [-1, 0.3, 0.6] });
const contacts = PM.contacts, W0 = L.fk(PM.base);
const HX = r1(W0.shoulder_r.p[0] + E('HX', 2));
const HT = { r: [HX, PM.PALM, 24], l: [HX, PM.PALM, -24] }, AT = { r: PM.AR, l: PM.AL }, LEG = PM.LEG_D - 0.5;
const seed0 = clone(PM.base); seed0.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1, handRot: PM.footQ.r }, leg_l: { target: AT.l, weight: 1, handRot: PM.footQ.l } };
// a = leg line angle (ankle to hip) from the floor, sp = spine flexion added (- arch), elb = elbow angle, neck
function key({ a, sp, elb, neck }, seed) {
  const p = clone(seed || seed0);
  const share = { spine_l5: 0.4, spine_t12: 0.35, spine_t6: 0.25 };
  for (const j in share) { const lim = L.rig.byId[j].limits.flex; p.ch[j] = { rot: 0, latFlex: 0, flex: r1(Math.max(lim[0] + 0.5, Math.min(lim[1] - 0.5, sp * share[j]))) }; }
  P.head(p, neck);
  const hipT = (s) => [AT[s][0] + LEG * Math.cos(a * Math.PI / 180), AT[s][1] + LEG * Math.sin(a * Math.PI / 180)];
  const R = L.reach(elb);
  const s = K.bodySolve(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => ['r', 'l'].flatMap((sd) => { const h = hipT(sd); return [(W[`hip_${sd}`].p[0] - h[0]) * 3, (W[`hip_${sd}`].p[1] - h[1]) * 3]; }),
    (W) => ['r', 'l'].map((sd) => (V.len(V.sub(W[`shoulder_${sd}`].p, HT[sd])) - R) * 3)], contacts, 800);
  const o = K.fitArmLim(K.fitArmLim(s.pose, 'r', contacts), 'l', contacts); o.__cost = s.cost; delete o.__fitCost;
  return o;
}
const A0 = E('A0', 17), AC = E('AC', -1), SP = E('SP', -55);
const KEYS = {
  pike: { a: A0, sp: 0, elb: 8, neck: 4 },
  dive1: { a: A0 - 3, sp: 0, elb: 50, neck: 2 },
  dive2: { a: A0 - 8, sp: -2, elb: E('EB', 120), neck: -2 },
  through: { a: AC + 3, sp: SP * 0.5, elb: 55, neck: -10 },
  top: { a: AC, sp: SP, elb: 10, neck: -16 },
  topH: { a: AC - 0.3, sp: SP - 1, elb: 9, neck: -17 },
  back1: { a: A0 - 6, sp: -12, elb: 9, neck: -4 },
};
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
ex.props = [];
const chestLow = (W) => C.minOf(W, ['chest', 'ribcage', 'head', 'jaw', 'nose'].filter((x) => L.rig.shapes.some((y) => y.id === x)));
const Wp = L.fk(poses.pike, contacts), Wb = L.fk(poses.dive2, contacts), Wc = L.fk(poses.top, contacts);
const setK = (m, a, b) => { const k = ex.exercise.kinematics.find((x) => x.measure === m); k.setup = a; k.peak = b; };
setK('Elbow flexion', `≈${Math.round(P.elbowAngle(Wp, 'r'))}° in the plank`, `≈${Math.round(P.elbowAngle(Wb, 'r'))}° at the bottom, ≈${Math.round(P.elbowAngle(Wc, 'r'))}° in the cobra`);
setK('Hip flexion', `${poses.pike.ch.hip_r.flex}° in the plank`, `${poses.top.ch.hip_r.flex}° in the cobra (hips sunk toward the floor)`);
setK('Spine', 'Neutral', `Arched ${-SP}° (lumbar and thoracic extension) in the cobra`);
setK('Tempo', 'Plank 0.6 s', '1.2 s down, 1.2 s into the cobra, 0.5 s hold, 1.1 s back');
const pelvisLow = (W) => C.minOf(W, ['pelvis', 'abdomen', 'thigh_r', 'thigh_l']);
K.finish(ID, ex, { lo: 4, hi: 4, fns: { pelvis: pelvisLow, chest: chestLow, elbow: (W) => P.elbowAngle(W, 'r') },
  extra: (rep) => [Object.values(costs).some((c) => c > 0.5) && `key solve residual ${JSON.stringify(costs)}`, rep.chest[0] < 0.5 && 'chest or head touches the floor'] });
console.log('  hips', Object.keys(KEYS).map((n) => poses[n].ch.hip_r.flex).join('/'), 'knees', Object.keys(KEYS).map((n) => Math.round(C.kneeOf(L.fk(poses[n], contacts), 'r'))).join('/'), 'maxcost', Math.max(...Object.values(costs)));
