// Suspender Mountain Climber Push-up:
// feet in suspension foot cradles (one strap per foot from a pull-up bar), hands planted under the shoulders:
// a high plank with the feet about 50 cm off the floor. One push-up (chest toward the floor, elbows about 45 degrees from
// the body, press back), then mountain climbers: the right knee drives in toward the chest with its foot riding forward in
// the strap and returns, then the left. Push-up keys from author-suspender-push-up-with-knee-tuck.js (root solve with
// both cradles on their strap spheres); knee drives from gear-g3-bars.js ringPlank solveLeg (as
// author-ring-mountain-climber.js). Alternating legs; both sides authored in one loop.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const FP = require('./families/b4-floorpush');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = 'suspender-mountain-climber-push-up';
const meta = require('./families/b8-22-meta').write(ID);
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
const DX = ENV('DX', 50), LF = [0.35, 0.7, 1];
for (const sd of ['r', 'l']) { prev = RP.plank; LF.forEach((f, i) => { const q = RP.solveLeg(prev, sd, { dx: DX * f, hip0: 55 * f + 45 * f * f, knee0: 60 * f + 50 * f * f }); poses[`${sd}${i + 1}`] = q; prev = q; }); }
for (const [k, p] of Object.entries(poses)) { costs[k] = +(p.__cost || 0).toFixed(3); delete p.__cost; }
for (const p of Object.values(poses)) p.ik = { arm_r: { target: RP.WR.slice(), weight: 1 }, arm_l: { target: RP.WL.slice(), weight: 1 } };
K.wrapAll(poses);
const ph = (id) => meta.timeline.phases.find((p) => p.id === id), at = (id, f) => +(ph(id).start + (ph(id).end - ph(id).start) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'plank' }, { t: at('lower', 0), pose: 'plank' }];
DF.forEach((f, i) => keyframes.push({ t: at('lower', K.inv(f)), pose: `d${i + 1}` }));
for (let i = DF.length - 2; i >= 0; i--) keyframes.push({ t: at('press', K.inv(1 - DF[i])), pose: `d${i + 1}` });
keyframes.push({ t: at('press', 1), pose: 'plank' });
const seg = (id, sd) => { const out = []; LF.forEach((f, i) => out.push({ t: at(id, 0.5 * K.inv(f)), pose: `${sd}${i + 1}` })); for (let i = LF.length - 2; i >= 0; i--) out.push({ t: at(id, 0.5 + 0.5 * K.inv(1 - LF[i])), pose: `${sd}${i + 1}` }); out.push({ t: at(id, 1), pose: 'plank' }); return out; };
keyframes.push(...seg('right', 'r'), ...seg('left', 'l'), { t: meta.timeline.duration, pose: 'plank' });
const ex = H.module_(meta, RP.contacts, poses, keyframes);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, ...RP.cradles()];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 200; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 200) * meta.timeline.duration), RP.contacts));
const cl = X.cradleLoop(Ws, RP.anchors, RP.Ls), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const chestLow = Math.min(...Ws.map((W) => FP.chestMinY(W)));
const W0 = L.fk(poses.plank, RP.contacts), Wd = L.fk(poses[`d${DF.length}`], RP.contacts), Wt = L.fk(poses[`r${LF.length}`], RP.contacts);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(FP.elbowFlexOf(W0))}° in the plank`); set('Elbow flexion', 'peak', `≈${Math.round(FP.elbowFlexOf(Wd))}° at the bottom, chest ${r1(chestLow)} cm off the floor, elbows ${Math.round(FP.elbowFlare(Wd, 'r'))}° from the body`);
set('Hip flexion', 'setup', 'Legs straight in the plank'); set('Hip flexion', 'peak', `Driving hip ≈${Math.round(poses[`r${LF.length}`].ch.hip_r.flex)}°, knee ≈${Math.round(poses[`r${LF.length}`].ch.knee_r.flex)}°`);
set('Straps', 'setup', `One strap per foot, ${r1(RP.Ls)} cm from anchors ${RP.anchors.r[1]} cm up; cradles ${r1(X.cradlePoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `The driving foot swings ${r1(X.cradlePoint(Wt, 'r')[0] - X.cradlePoint(W0, 'r')[0])} cm forward; straps at least ${cl.clear.d} cm off the body`);
set('Tempo', 'setup', `Plank ${ph('setup').end} s`); set('Tempo', 'peak', `${r1(ph('lower').end - ph('lower').start)} s down, ${r1(ph('press').end - ph('press').start)} s up, ${r1(ph('right').end - ph('right').start)} s per knee drive`);
K.measureFit(ex, 'hipFlexion', 6);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`foot straps change length ${r1(cl.len[1] - cl.len[0])}`);
if (cl.clear.d < 0) fails.push(`foot strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5 || chestLow < 1) fails.push(`floor ${rep.floor} chest ${r1(chestLow)}`);
// knee-drive keys carry a soft knee-per-hip regulariser in their cost; their strap fit is checked by cl.len above
if (Math.max(...Object.entries(costs).filter(([k]) => !/^[rl]\d/.test(k)).map(([, v]) => v)) > 0.5) fails.push(`keys not solved ${JSON.stringify(costs)}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, anchors: RP.anchors, Ls: r1(RP.Ls), cl, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, chestLow: r1(chestLow), elbow: Math.round(FP.elbowFlexOf(Wd)) })}`);
K.report(ID, fails);
