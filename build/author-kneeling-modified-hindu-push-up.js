// Kneeling Modified Hindu Push-up:
// the Hindu (dive-bomber) push-up from the knees. Knees and shins on a mat (insteps down, planted), hands
// planted well ahead of the shoulders. Start in a kneeling pike (hips up over the knees, arms in line with the trunk,
// head between the arms); bend the elbows and swoop the chest down and forward close to the mat between the hands, then
// press the arms straight as the hips lower and the chest lifts into an arched top position (chest up, head up); push
// the hips back up to the pike. Each key is solved on the root: the hips sit on a sphere of thigh length about the
// planted knee point (so the knees never leave the mat), the shoulders one arm length (for the key's elbow angle) from
// the hand points; thigh angle, spine flexion and neck are set per key. Kneeling frame from prone.allFours.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/kneeling-modified-hindu-push-up.json');

const AF = P.allFours({ ELBOW: 8 });
const contacts = AF.contacts;
const FWD = +(process.env.FWD || 26);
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
const KEYS = {
  pike: { a: 98, sp: 6, elb: 6, neck: 14 },
  dive1: { a: 82, sp: 2, elb: 55, neck: 0 },
  dive2: { a: 64, sp: -4, elb: 108, neck: -12 },
  through: { a: 50, sp: -16, elb: 55, neck: -20 },
  top: { a: 40, sp: -30, elb: 8, neck: -24 },
  topH: { a: 39, sp: -31, elb: 7, neck: -25 },
  back1: { a: 70, sp: -6, elb: 8, neck: 0 },
};
// path through the keys (times from the phases), densified: in-between keys interpolate the key parameters and are
// solved too, so the knees and hands stay on their points between keys
const T = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q]));
const path = [['pike', T.dive.start], ['dive1', (T.dive.start + T.dive.end) / 2], ['dive2', T.dive.end], ['through', (T.through.start + T.through.end) / 2], ['top', T.through.end], ['topH', T.top.end], ['back1', (T.back.start + T.back.end) / 2], ['pike', T.back.end]];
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
kl.splice(1, 0, ['pike', T.dive.start]);
const keyframes = K.keysFrom(kl);
const ex = C.buildModule(meta, poses, keyframes, contacts);
const chestLow = (W) => C.minOf(W, ['chest', 'ribcage', 'pecs_r', 'pecs_l', 'head', 'jaw', 'nose'].filter((x) => L.rig.shapes.some((y) => y.id === x)));
K.finish('kneeling-modified-hindu-push-up', ex, { lo: 4, hi: 4, fns: { chest: chestLow, elbow: (W) => P.elbowAngle(W, 'r'), knee: (W) => W.knee_r.p[1] },
  extra: (rep) => [Object.values(costs).some((c) => c > 0.5) && `key solve residual ${JSON.stringify(costs)}`, rep.chest[0] < 0.5 && 'chest or head touches the mat'] });
const sw = P.sweep(ex, ['r', 'l'].map((s) => ({ joint: `knee_${s}`, p: KP[s] })));
console.log('  costs', JSON.stringify(costs), 'knee drift', sw.drift, 'hips', Object.keys(KEYS).map((n) => poses[n].ch.hip_r.flex).join('/'));
if (sw.drift > 1) { console.error('FAIL knees drift', sw.drift); process.exitCode = 1; }
