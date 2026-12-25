// Ring Hip Lift Single Leg Curl:
// lying on the back, the right heel in a ring foot cradle (one strap from a pull-up bar above the foot), the
// left leg held straight up toward the ceiling, palms on the floor beside the hips (planted hands). Lift the hips so the
// body is straight from the shoulders to the right heel, then curl the right heel in toward the buttock (knee to about
// 105 degrees) with the hips staying lifted, squeeze, and push the foot back out. Each key solves root x / y / pitch and
// the neck with the upper back resting on the floor and the heel cradle on its strap sphere (b8-22.js heelBridge1, the
// one-leg form of b7-18.js heelBridge). Authored on the right leg; the player mirrors it.
const L = require('./lib');
const { V, R, r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const B = require('./families/b8-22');
const ID = 'ring-hip-lift-single-leg-curl';
const meta = require('./families/b8-22-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const HB = B.heelBridge1({ hc: ENV('HC', 38), dx: ENV('DX', -14), freeHip: ENV('FH', 80) });
const KNEE = ENV('KNEE', 105), HIP = ENV('HIP', 32);
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, costs = [];
let prev = null;
FS.forEach((f, i) => { const q = HB.bridgeKey(HIP * f, KNEE * f, prev, { sc: { protract: 2, elevate: 0 }, freeHip: ENV('FH', 80) - 8 * f }); costs.push(+q.__cost.toFixed(3)); delete q.__cost; poses[`p${i}`] = q; prev = q; });
K.wrapAll(poses);
const kf = K.downUp(meta, FS, ['curl', 'squeeze', 'extend']);
const ex = H.module_(meta, HB.contacts, poses, kf.keyframes);
const bar = require('./families/equip').pullupBar({ x: HB.anchors.r[0], height: HB.anchors.r[1] + 1.6, width: 120 });
ex.props = [bar.prop, ...HB.cradles()];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), HB.contacts));
const cl = HB.loop(Ws), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const N = FS.length - 1, W0 = L.fk(poses.p0, HB.contacts), Wt = L.fk(poses[`p${N}`], HB.contacts);
const line = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.pelvis.p, W.knee_r.p)));
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (leg straight)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° with the heel pulled in`);
set('Hip', 'setup', `Hips ${r1(W0.pelvis.p[1])} cm up, shoulder-hip-knee within ${line(W0)}° of straight`); set('Hip', 'peak', `Hips ${r1(Wt.pelvis.p[1])} cm up, right hip flexion ${HIP}°`);
set('Strap', 'setup', `One strap, ${r1(HB.Ls)} cm from the anchor ${HB.anchors.r[1]} cm up; heel ${r1(HB.heelPoint(W0, 'r')[1])} cm off the floor`); set('Strap', 'peak', `Heel travels ${r1(HB.heelPoint(W0, 'r')[0] - HB.heelPoint(Wt, 'r')[0])} cm toward the hips; strap ≥${cl.clear.d} cm off the body`);
set('Free leg', 'setup', `Left hip ${poses.p0.ch.hip_l.flex}°, knee straight`); set('Free leg', 'peak', `Left hip ${poses[`p${N}`].ch.hip_l.flex}°`);
set('Tempo', 'setup', `Bridge ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s in, ${r1(kf.t2 - kf.t1)} s squeeze, ${r1(kf.t3 - kf.t2)} s out`);
K.measureFit(ex, 'kneeFlexion', 6);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`strap changes length ${cl.len}`);
if (cl.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, anchor: HB.anchors.r, Ls: r1(HB.Ls), cl, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, pelvis: [r1(W0.pelvis.p[1]), r1(Wt.pelvis.p[1])], line: [line(W0), line(Wt)] })}`);
K.report(ID, fails);
