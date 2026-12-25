// Seated Pull up (low bar position):
// sitting on the floor under a low bar set just within reach, legs straight in front with the heels on the
// floor, hands overhand a little wider than the shoulders, arms straight up to the bar. Pull the chest up toward the bar:
// the hips lift off the floor and the body pivots on the heels (legs straight), trunk leaning back slightly at the top;
// lower under control until you sit back down. Bilateral. Each key solves the root (x, y, pitch) for the shoulder height
// and position under the bar with the hip-to-heel distance of a straight leg (heels planted, leg IK), then fits the arms
// to the bar (b5-barkb overhandGrip).
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const EQ = require('./families/equip');
const HB = require('./families/b5-barkb');
const B4 = require('./families/b4-floorpush');
const S2 = require('./families/b4-shoulders2');
const E = (k, v) => +(process.env[k] ?? v);

const meta = F.meta({
  id: 'seated-pull-up-low-bar-position', name: 'Seated Pull up (low bar position)', url: '',
  aliases: ['Low bar seated pull-up', 'Floor-seated pull-up', 'Heels-down low bar pull-up'],
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Upper back', 'Core'], equipment: ['Low bar (Smith or rack bar at about 115 cm)', 'Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (shoulder adduction and extension, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'lower_traps*', 'rear_deltoid*'], stabilizer: ['forearm_flexors*', 'core', 'glute_max*', 'hamstrings*'] },
  notes: { 'lats*': 'Pull the upper arms down and back; the main mover of any pull-up (Youdas 2010).', 'biceps*': 'Bend the elbows (Youdas 2010).', 'rhomboids_midtrap*': 'Draw the shoulder blades together at the top.', 'lower_traps*': 'Pull the shoulder blades down.', 'rear_deltoid*': 'Help extend the shoulders.', 'forearm_flexors*': 'Grip the bar.', core: 'Holds the trunk firm as the hips leave the floor.', 'glute_max*': 'Lift the hips with the pull.', 'hamstrings*': 'Hold the straight legs as the body pivots on the heels.' },
  breathing: ['Breathe out as you pull up, breathe in as you lower.', 'About 1.5 s up, short pause, 2 s down'],
  rx: ['3', '8-15', '1.5-0.5-2', '2 times a week', 'Lower bar or slower lowering, then band-assisted pull-ups'],
  phases: [['setup', 'Seated hang', 0, 0.6, 'natural', 0.3, 'Sit under the bar, legs straight, heels down; hands overhand a little wider than the shoulders, arms straight.'],
    ['pull', 'Pull', 0.6, 2.1, 'exhale', 1, 'Pull the shoulder blades down, then the chest up toward the bar; the hips lift and the body pivots on the heels.'],
    ['top', 'Top', 2.1, 2.5, 'hold', 1, 'Chest near the bar, elbows down and back.'],
    ['lower', 'Lower', 2.5, 4.5, 'inhale', 0.6, 'Lower slowly until you sit back down with straight arms.'],
    ['reset', 'Reset', 4.5, 5.0, 'natural', 0.3, 'Sit tall and repeat.']],
  mistakes: [['Kicking off the heels', 'Keep the heels as a pivot and pull with the arms.'], ['Shrugging at the top', 'Pull the shoulder blades down first.'], ['Dropping back to the floor', 'Lower slowly under control.']],
  kin: [['Elbow flexion', 'From straight to about 100-120 degrees at the top (clinical opinion)'], ['Shoulder travel', 'Shoulders rise toward the bar; chest close to it at the top (clinical opinion)'], ['Hips', 'Lift off the floor as the body pivots on the heels (clinical opinion)'], ['Tempo', 'About 1.5 s up and 2 s down (clinical opinion)']],
  sources: ['youdas2010'],
  safety: { cautions: ['Lock the bar in the rack or Smith hooks so it cannot move.', 'Shoulder pain overhead: use a neutral grip or shorten the range.'], modify: ['Bend the knees to help with the legs.'], regressions: ['Band lat pulldown.', 'Inverted row with bent knees.'], progressions: ['Lower bar.', 'Band-assisted pull-up.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 12, label: '3/4' } }, planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], props: [],
});

const S = S2.longSit({ hipFlex: 88, knee: 4 });
const legC = S.contacts, ANK = { r: S.pose.ik.leg_r.target, l: S.pose.ik.leg_l.target };
const LEGD = B4.legLen(5);
const W0 = L.fk(S.pose, legC);
const shB = W0.shoulder_r.p[1], AHEAD = E('AHEAD', 12), BX = r1(W0.shoulder_r.p[0] + AHEAD), GZ = 28;
// bar height: wrists reach the bar with near-straight arms in the seated start
const gripAt = (bh) => HB.overhandGrip({ bar: { c: [BX, bh, 0], ax: [0, 0, 1], r: 1.6 }, barH: bh, gz: GZ, tilt: 6 });
let lo = shB + 20, hi = shB + 80;
for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (V.len(V.sub(gripAt(m).WT.r, W0.shoulder_r.p)) < L.reach(6)) lo = m; else hi = m; }
const BH = r1(lo), G = gripAt(BH), PB = EQ.pullupBar({ x: BX, height: BH, width: 130, id: 'low_bar' });
const contacts = legC.concat(G.contacts);
const TOP_BELOW = E('TB', 22), LEAN_TOP = E('LEAN', 15);
// key f: shoulders from the seated height up to TOP_BELOW cm under the bar, AHEAD cm behind it; hips at a straight-leg
// distance from the planted heels
function key(f) {
  const p = clone(S.pose);
  const shY = shB + (BH - TOP_BELOW - shB) * f, shX = BX - AHEAD - 2 * f;
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
    (W) => [(W.shoulder_r.p[1] - shY) * 3, (W.shoulder_r.p[0] - shX) * 3],
    (W) => (f > 0.02 ? [(V.len(V.sub(W.hip_r.p, ANK.r)) - LEGD) * 3] : [(W.pelvis.p[1] - W0.pelvis.p[1]) * 3]),
    (W, q) => [(q.root.rot.pitch - LEAN_TOP * f) * 0.05],
  ], { iters: 400 });
  let q = s.pose;
  q.ik = { leg_r: { target: ANK.r.slice(), weight: 1 }, leg_l: { target: ANK.l.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) q = B4.matchLeg(q, sd, legC);
  q = G.fitArms(q, r1(6 + 110 * f));
  q.ik = { leg_r: { target: ANK.r.slice(), weight: 1 }, leg_l: { target: ANK.l.slice(), weight: 1 }, arm_r: { target: G.WT.r.slice(), weight: 1 }, arm_l: { target: G.WT.l.slice(), weight: 1 } };
  q.__cost = s.cost;
  return q;
}
const ease = (x) => x * x * (3 - 2 * x);
const poses = { sit: key(0), u1: key(ease(0.25)), u2: key(ease(0.5)), u3: key(ease(0.75)), top: key(1), topHold: key(0.985) };
const costs = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, +p.__cost.toFixed(3)])); Object.values(poses).forEach((p) => delete p.__cost);
const keyframes = F.keys([['sit', 0], ['sit', 0.6], ['u1', 0.98], ['u2', 1.35], ['u3', 1.72], ['top', 2.1], ['topHold', 2.3], ['top', 2.5], ['u3', 3.0], ['u2', 3.5], ['u1', 4.0], ['sit', 4.5], ['sit', 5.0]]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [PB.prop];
const BAR_A = [BX, BH, -65], BAR_B = [BX, BH, 65];
const rep = F.CA.scan(ex, { bar: (W) => EQ.segmentClear(W, BAR_A, BAR_B, 1.6, { skip: /^(hand|thumb|forearm)_/, n: 26 }).d, grip: (W) => Math.max(...['r', 'l'].map((s) => V.len(V.sub(EQ.gripPoint(W, s).p, G.grip[s])))) });
const Wb = L.fk(poses.sit, contacts), Wt = L.fk(poses.top, contacts);
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const hipY = (W) => Math.min(H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'pelvis'));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(elb(Wb))} (arms straight up to the bar)`); set('Elbow flexion', 'peak', `${d(elb(Wt))} at the top`);
set('Shoulder travel', 'setup', `Shoulders ${Math.round(BH - Wb.shoulder_r.p[1])} cm under the ${BH} cm bar`); set('Shoulder travel', 'peak', `${Math.round(Wt.shoulder_r.p[1] - Wb.shoulder_r.p[1])} cm up, ${Math.round(BH - Wt.shoulder_r.p[1])} cm under the bar; trunk leaning back ${Math.round(poses.top.root.rot.pitch)}°`);
set('Hips', 'setup', `Sitting on the floor (${r1(hipY(Wb))} cm)`); set('Hips', 'peak', `${Math.round(hipY(Wt))} cm off the floor; knees ${d(H.kneeOf(Wt, 'r'))}, heels planted`);
set('Tempo', 'setup', 'Seated 0.6 s'); set('Tempo', 'peak', '1.5 s up, 0.4 s pause, 2 s down');
F.finish(ex, rep, { measure: 'rootTravel', extra: [rep.bar[0] < 0.5 && `body into the bar ${rep.bar[0]}`, rep.grip[1] > 0.8 && `hands off the bar ${rep.grip[1]}`] });
console.log('  BH', BH, 'BX', BX, 'costs', JSON.stringify(costs), 'elbow', r1(elb(Wb)), r1(elb(Wt)), 'top root', JSON.stringify(poses.top.root));
