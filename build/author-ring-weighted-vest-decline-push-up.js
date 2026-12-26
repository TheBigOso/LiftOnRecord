// Ring Weighted Vest Decline Push-up:
// wearing a weight vest, feet in ring foot cradles (one strap per foot from a pull-up bar; src/gear/g3-bars.js
// 'cradle') about 50 cm off the floor, hands planted under the shoulders: a decline high plank. Lower the chest toward the
// floor, elbows about 45 degrees from the body, then press back to straight arms. Each key solves root x / y / pitch so the
// arms reach the hand targets at the key's elbow bend and both cradles stay on their strap spheres (gear-g3-bars
// ringPlank; push-up keys as author-suspender-push-up-with-knee-tuck.js). The vest is gear-g3-bars vestProp. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const FP = require('./families/b4-floorpush');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const F = require('./families/b7-17');
const ID = 'ring-weighted-vest-decline-push-up', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Ring Weighted Vest Decline Push-up', url: '', refTitle: 'Ring Weighted Vest Decline Push-up',
  aliases: ['Weighted feet-in-rings push-up', 'Suspended decline push-up with vest', 'Weight vest ring decline push-up'], bodyPart: 'Chest', secondary: ['Triceps', 'Front shoulders', 'Core'],
  equipment: ['Gymnastic rings (foot cradles)', 'Pull-up bar (anchor)', 'Weight vest'], mechanics: 'Compound (shoulder and elbow)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Advanced',
  muscles: { target: ['pec*'], synergist: ['triceps*', 'ant_deltoid*'], stabilizer: ['serratus*', 'rectus_abdominis', 'obliques*', 'glute_max*', 'quads*'] },
  notes: { pec: 'Lowers and presses the body; the decline shifts work toward the upper fibres (Calatayud 2015).', triceps: 'Straighten the elbows.', ant_deltoid: 'Helps press, more so with the feet raised.', serratus: 'Spreads the shoulder blades at the top.', rectus_abdominis: 'Stops the hips sagging under the vest.', obliques: 'Keep the body from swaying in the straps.', glute_max: 'Keep the hips in line.', quads: 'Keep the knees straight.' },
  breathing: ['Breathe in on the way down, breathe out as you press.', 'About 2 s down, 1 s up'],
  rx: { sets: '3-4', reps: '6-12', tempo: '2-1-1-0', progression: 'Heavier vest, then higher feet' },
  phases: [
    { id: 'setup', label: 'Decline plank', end: 0.6, cue: 'Vest on, feet in the cradles, hands under the shoulders, body straight.', w: 0.35 },
    { id: 'lower', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Lower the chest toward the floor, elbows about 45 degrees from the body.', w: 0.8 },
    { id: 'bottom', label: 'Bottom', end: 2.9, breath: 'hold', cue: 'Chest just off the floor; body still in one line.', w: 0.95 },
    { id: 'press', label: 'Press', end: 4.0, breath: 'exhale', cue: 'Press back to straight arms without letting the feet swing.', w: 1 },
    { id: 'reset', label: 'Plank', end: 4.6, cue: 'Brace; repeat.', w: 0.35 },
  ],
  mistakes: [['Hips sagging under the vest', 'Brace the abs and squeeze the glutes.'], ['Feet swinging in the straps', 'Move slowly and keep the body rigid.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Half reps', 'Lower until the chest is just off the floor.']],
  kin: [['Elbow flexion', 'About 90 degrees or more at the bottom (standard technique)', []], ['Straps', 'Feet stay on their strap arcs, about 50 cm up (geometry)', []], ['Load', 'A weight vest adds load over the trunk (standard technique)', []], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  sources: ['calatayud2015', 'behm2010'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Add vest load only once 12 or more clean reps are easy (clinical opinion).', 'Shoulder pain at the bottom: shorten the range.'], modify: ['No vest.'], regressions: ['Feet-in-rings push-up without the vest.', 'Floor push-up.'], progressions: ['Heavier vest.', 'Pause at the bottom.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] },
});
const RP = X.ringPlank({ hc: ENV('HC', 52), d: ENV('D', 24), armFlex: ENV('AF', 10) });
const ELB = ENV('ELB', 96);
function pushKey(e, guess) {
  const p = clone(guess); delete p.ik;
  const f = e / ELB; p.ch.sc_r = { protract: r1(6 - 8 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(4 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(4 * f) };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, RP.WR)) - L.reach(Math.max(ENV('AF', 10), e))) * 4], (W) => [(W.shoulder_r.p[0] - RP.WR[0] - 4 * f) * 2], ...['r', 'l'].map((sd) => (W) => [(V.len(V.sub(X.cradlePoint(W, sd), RP.anchors[sd])) - RP.Ls) * 3])], { iters: 600 });
  let q = s.pose; q.ik = { arm_r: { target: RP.WR.slice(), weight: 1 }, arm_l: { target: RP.WL.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) q = FP.matchArm(q, sd, RP.contacts);
  q.__cost = s.cost; return q;
}
const DF = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, costs = {};
let prev = RP.plank;
DF.forEach((f, i) => { const q = i === 0 ? clone(RP.plank) : pushKey(ELB * f, prev); poses[`p${i}`] = q; prev = q; });
for (const [k, p] of Object.entries(poses)) { costs[k] = +(p.__cost || 0).toFixed(3); delete p.__cost; }
for (const p of Object.values(poses)) p.ik = { arm_r: { target: RP.WR.slice(), weight: 1 }, arm_l: { target: RP.WL.slice(), weight: 1 } };
K.wrapAll(poses);
const kf = K.downUp(meta, DF, ['lower', 'bottom', 'press']);
const ex = H.module_(meta, RP.contacts, poses, kf.keyframes);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, ...RP.cradles(), X.vestProp()];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), RP.contacts));
const cl = X.cradleLoop(Ws, RP.anchors, RP.Ls), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const chestLow = Math.min(...Ws.map((W) => FP.chestMinY(W)));
const N = DF.length - 1, W0 = L.fk(poses.p0, RP.contacts), Wd = L.fk(poses[`p${N}`], RP.contacts);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(FP.elbowFlexOf(W0))}° in the plank`); set('Elbow flexion', 'peak', `≈${Math.round(FP.elbowFlexOf(Wd))}° at the bottom, chest ${r1(chestLow)} cm off the floor, elbows ${Math.round(FP.elbowFlare(Wd, 'r'))}° from the body`);
set('Straps', 'setup', `One strap per foot, ${r1(RP.Ls)} cm from anchors ${RP.anchors.r[1]} cm up; cradles ${r1(X.cradlePoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `Feet move ${r1(Math.abs(X.cradlePoint(Wd, 'r')[0] - X.cradlePoint(W0, 'r')[0]))} cm on the strap arcs; straps at least ${cl.clear.d} cm off the body`);
set('Load', 'setup', 'Vest snug over the chest and upper back'); set('Load', 'peak', 'Vest moves with the trunk');
set('Tempo', 'setup', `Plank ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s down, ${r1(kf.t2 - kf.t1)} s pause, ${r1(kf.t3 - kf.t2)} s up`);
K.measureFit(ex, 'rootTravel', 4);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`foot straps change length ${r1(cl.len[1] - cl.len[0])}`);
if (cl.clear.d < 0) fails.push(`foot strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5 || chestLow < 1) fails.push(`floor ${rep.floor} chest ${r1(chestLow)}`);
if (Math.max(...Object.values(costs)) > 0.5) fails.push(`keys not solved ${JSON.stringify(costs)}`);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, cl, chestLow: r1(chestLow), elbow: Math.round(FP.elbowFlexOf(Wd)), rep: { floor: rep.floor, slide: rep.slide } })}`);
K.report(ID, fails);
