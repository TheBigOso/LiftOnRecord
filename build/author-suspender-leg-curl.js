// Suspender Leg Curl: lying on
// the back, heels in suspension foot cradles (one strap per foot from a pull-up bar above the feet; src/gear/g3-bars.js
// 'cradle' at the heel), palms on the floor beside the hips. Lift the hips so the body is straight from the shoulders to
// the heels, then pull the heels in toward the buttocks (knees to about 110 degrees) while the hips stay lifted with a
// slight bend; squeeze, push the feet back out. Each key solves root x / y / pitch and the neck: upper back resting on the
// floor at a fixed spot, head on the mat, both heel cradles on their strap spheres (b7-18.js heelBridge). Bilateral.
// author-ring-straight-hip-leg-curl.js reuses this build with the hips held fully extended.
const L = require('./lib');
const { V, R, r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const ID = process.env.B718_ID || 'suspender-leg-curl';
const STRAIGHT = ID === 'ring-straight-hip-leg-curl';
const meta = require('./families/b7-18-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const HB = K.heelBridge({ hc: ENV('HC', 38), dx: ENV('DX', -14) });
const KNEE = ENV('KNEE', STRAIGHT ? 90 : 110), HIP = ENV('HIP', STRAIGHT ? 0 : 38);
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, costs = [];
let prev = null;
FS.forEach((f, i) => { const q = HB.bridgeKey(HIP * f, KNEE * f, prev, { sc: { protract: 2, elevate: 0 } }); costs.push(+q.__cost.toFixed(3)); delete q.__cost; poses[`p${i}`] = q; prev = q; });
K.wrapAll(poses);
const kf = K.downUp(meta, FS, ['curl', 'squeeze', 'extend']);
const ex = H.module_(meta, HB.contacts, poses, kf.keyframes);
const bar = require('./families/equip').pullupBar({ x: HB.anchors.r[0], height: HB.anchors.r[1] + 1.6, width: 120 });
ex.props = [bar.prop, ...HB.cradles()];
if (STRAIGHT) ex.props.filter((p) => p.kind === 'rings').forEach((p) => { p.params.cradleR = 5.2; });
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), HB.contacts));
const cl = HB.loop(Ws), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const N = FS.length - 1, W0 = L.fk(poses.p0, HB.contacts), Wt = L.fk(poses[`p${N}`], HB.contacts);
const line = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.pelvis.p, W.knee_r.p)));
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (legs straight)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° with the heels pulled in`);
set('Hip', 'setup', `Hips ${r1(W0.pelvis.p[1])} cm up, shoulder-hip-knee within ${line(W0)}° of straight`); set('Hip', 'peak', `Hips ${r1(Wt.pelvis.p[1])} cm up, ${STRAIGHT ? `still within ${line(Wt)}° of straight` : `hip flexion ${HIP}°`}`);
set('Straps', 'setup', `One strap per foot, ${r1(HB.Ls)} cm from anchors ${HB.anchors.r[1]} cm up; heels ${r1(HB.heelPoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `Heels travel ${r1(HB.heelPoint(W0, 'r')[0] - HB.heelPoint(Wt, 'r')[0])} cm toward the hips on the strap arcs; straps at least ${cl.clear.d} cm off the legs and trunk`);
set('Tempo', 'setup', `Bridge ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s in, ${r1(kf.t2 - kf.t1)} s squeeze, ${r1(kf.t3 - kf.t2)} s out`);
K.measureFit(ex, 'kneeFlexion', 6);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`straps change length ${cl.len}`);
if (cl.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, anchors: HB.anchors, Ls: r1(HB.Ls), cl, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, pelvis: [r1(W0.pelvis.p[1]), r1(Wt.pelvis.p[1])], line: [line(W0), line(Wt)], neck: [poses.p0.ch.neck_c7.flex, poses[`p${N}`].ch.neck_c7.flex, poses[`p${N}`].ch.head_c1.flex] })}`);
K.report(ID, fails);
