// Suspender Push-up with Knee Tuck:
// feet in suspension foot cradles (one strap per foot from a pull-up bar; src/gear/g3-bars.js 'cradle'), hands
// planted under the shoulders: a high plank with the feet about 50 cm off the floor. One push-up (the chest lowers toward
// the floor, elbows about 45 degrees from the body, then press back), then a knee tuck: both knees drive in under the
// chest as the feet ride forward in the straps, then the legs push back to the plank. Push-up keys solve root x / y /
// pitch for the elbow bend with both cradles on their strap spheres; tuck keys use gear-g3-bars.js ringPlank solveKey
// (straight arms, prescribed hips and knees). Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const FP = require('./families/b4-floorpush');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = 'suspender-push-up-with-knee-tuck';
const meta = require('./families/b7-18-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const RP = X.ringPlank({ hc: ENV('HC', 50), d: ENV('D', 24), armFlex: ENV('AF', 10) });
const ELB = ENV('ELB', 96), HIP = ENV('HIP', 92), KNEE = ENV('KNEE', 105);
// push-up key: elbow bend e (reach), shoulders a little ahead of the wrists, both cradles on their spheres
function pushKey(e, guess) {
  const p = clone(guess); delete p.ik;
  const f = e / ELB; p.ch.sc_r = { protract: r1(6 - 8 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(4 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(4 * f) };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, RP.WR)) - L.reach(Math.max(ENV('AF', 10), e))) * 4], (W) => [(W.shoulder_r.p[0] - RP.WR[0] - 4 * f) * 2], ...['r', 'l'].map((sd) => (W) => [(V.len(V.sub(X.cradlePoint(W, sd), RP.anchors[sd])) - RP.Ls) * 3])], { iters: 600 });
  let q = s.pose; q.ik = { arm_r: { target: RP.WR.slice(), weight: 1 }, arm_l: { target: RP.WL.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) q = FP.matchArm(q, sd, RP.contacts);
  q.__cost = s.cost; return q;
}
const poses = { plank: RP.plank }, costs = {};
const DF = [0.2, 0.4, 0.6, 0.8, 1], TF = [0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
let prev = RP.plank;
DF.forEach((f, i) => { const q = pushKey(ELB * f, prev); poses[`d${i + 1}`] = q; prev = q; });
prev = RP.plank;
TF.forEach((f, i) => { const q = RP.solveKey({ legs: { r: { hip: HIP * f, knee: KNEE * f }, l: { hip: HIP * f, knee: KNEE * f } }, offX: 3 * f, guess: prev, sc: { protract: r1(6 + 6 * f), elevate: 0 }, neck: -4 * f }); poses[`t${i + 1}`] = q; prev = q; });
for (const [k, p] of Object.entries(poses)) { costs[k] = +(p.__cost || 0).toFixed(3); delete p.__cost; }
for (const p of Object.values(poses)) p.ik = { arm_r: { target: RP.WR.slice(), weight: 1 }, arm_l: { target: RP.WL.slice(), weight: 1 } };
K.wrapAll(poses);
const ph = (id) => meta.timeline.phases.find((p) => p.id === id), at = (id, f) => +(ph(id).start + (ph(id).end - ph(id).start) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'plank' }, { t: at('lower', 0), pose: 'plank' }];
DF.forEach((f, i) => keyframes.push({ t: at('lower', K.inv(f)), pose: `d${i + 1}` }));
for (let i = DF.length - 2; i >= 0; i--) keyframes.push({ t: at('press', K.inv(1 - DF[i])), pose: `d${i + 1}` });
keyframes.push({ t: at('press', 1), pose: 'plank' });
TF.forEach((f, i) => keyframes.push({ t: at('tuck', K.inv(f)), pose: `t${i + 1}` }));
for (let i = TF.length - 2; i >= 0; i--) keyframes.push({ t: at('extend', K.inv(1 - TF[i])), pose: `t${i + 1}` });
keyframes.push({ t: at('extend', 1), pose: 'plank' }, { t: meta.timeline.duration, pose: 'plank' });
const ex = H.module_(meta, RP.contacts, poses, keyframes);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, ...RP.cradles()];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 200; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 200) * meta.timeline.duration), RP.contacts));
const cl = X.cradleLoop(Ws, RP.anchors, RP.Ls), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const chestLow = Math.min(...Ws.map((W) => FP.chestMinY(W)));
const W0 = L.fk(poses.plank, RP.contacts), Wd = L.fk(poses[`d${DF.length}`], RP.contacts), Wt = L.fk(poses[`t${TF.length}`], RP.contacts);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(FP.elbowFlexOf(W0))}° in the plank`); set('Elbow flexion', 'peak', `≈${Math.round(FP.elbowFlexOf(Wd))}° at the bottom, chest ${r1(chestLow)} cm off the floor, elbows ${Math.round(FP.elbowFlare(Wd, 'r'))}° from the body`);
set('Knee tuck', 'setup', 'Legs straight in the plank'); set('Knee tuck', 'peak', `Hips ${HIP}°, knees ${KNEE}°; knees ${r1(Wt.pelvis.p[0] - Wt.knee_r.p[0] < 0 ? Wt.knee_r.p[0] - Wt.pelvis.p[0] : Wt.knee_r.p[0] - Wt.pelvis.p[0])} cm ahead of the pelvis`);
set('Straps', 'setup', `One strap per foot, ${r1(RP.Ls)} cm from anchors ${RP.anchors.r[1]} cm up; cradles ${r1(X.cradlePoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `Feet swing ${r1(X.cradlePoint(Wt, 'r')[0] - X.cradlePoint(W0, 'r')[0])} cm forward in the tuck; straps at least ${cl.clear.d} cm off the body`);
set('Tempo', 'setup', `Plank ${ph('setup').end} s`); set('Tempo', 'peak', `${r1(ph('lower').end - ph('lower').start)} s down, ${r1(ph('press').end - ph('press').start)} s up, ${r1(ph('tuck').end - ph('tuck').start)} s tuck, ${r1(ph('extend').end - ph('extend').start)} s out`);
K.measureFit(ex, 'hipFlexion', 6);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`foot straps change length ${r1(cl.len[1] - cl.len[0])}`);
if (cl.clear.d < 0) fails.push(`foot strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5 || chestLow < 1) fails.push(`floor ${rep.floor} chest ${r1(chestLow)}`);
if (Math.max(...Object.values(costs)) > 0.5) fails.push(`keys not solved ${JSON.stringify(costs)}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, anchors: RP.anchors, Ls: r1(RP.Ls), cl, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, chestLow: r1(chestLow), elbow: Math.round(FP.elbowFlexOf(Wd)) })}`);
K.report(ID, fails);
