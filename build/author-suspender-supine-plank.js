// Suspender Supine Plank: lying
// on the back under a pull-up bar, heels in suspension foot cradles (one strap per foot; src/gear/g3-bars.js 'cradle' at
// the heel), legs straight, palms on the floor beside the hips. Press the heels down and lift the hips until shoulders,
// hips and heels form one line, hold, then lower the hips back toward the floor. Each key solves root x / y / pitch and
// the neck: upper back on the floor at a fixed spot, head on the mat, both heel cradles on their strap spheres
// (b7-18.js heelBridge, as in author-suspender-leg-curl.js with the knees straight). Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const ID = 'suspender-supine-plank';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const HB = K.heelBridge({ hc: ENV('HC', 42), dx: ENV('DX', -6) });
const HIP0 = ENV('HIP', 20);
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, costs = [];
let prev = null;
// p0 = hips down (hip flexed HIP0) ... p5 = straight line
const order = FS.map((f) => HIP0 * (1 - f));
order.slice().reverse().forEach((h, j) => { const i = FS.length - 1 - j; const q = HB.bridgeKey(h, 0, prev, { sc: { protract: 2, elevate: 0 } }); costs[i] = +q.__cost.toFixed(3); delete q.__cost; poses[`p${i}`] = q; prev = q; });
K.wrapAll(poses);
const N = FS.length - 1, ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const keyframes = [{ t: 0, pose: 'p0' }, { t: ph('setup').end, pose: 'p0' }];
FS.slice(1).forEach((f, i) => keyframes.push({ t: +(ph('lift').start + (ph('lift').end - ph('lift').start) * K.inv(f)).toFixed(3), pose: `p${i + 1}` }));
keyframes.push({ t: +(ph('hold').start + 2).toFixed(3), pose: `p${N - 1}` }, { t: ph('hold').end, pose: `p${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph('lower').start + (ph('lower').end - ph('lower').start) * K.inv(1 - FS[i])).toFixed(3), pose: `p${i}` });
keyframes.push({ t: meta.timeline.duration, pose: 'p0' });
const ex = H.module_(meta, HB.contacts, poses, keyframes);
const bar = require('./families/equip').pullupBar({ x: HB.anchors.r[0], height: HB.anchors.r[1] + 1.6, width: 120 });
ex.props = [bar.prop, ...HB.cradles()];
const tl = L.R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(L.R.evalPose(L.rig, tl.pose((i / 160) * meta.timeline.duration), HB.contacts));
const cl = HB.loop(Ws), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const W0 = L.fk(poses.p0, HB.contacts), Wt = L.fk(poses[`p${N}`], HB.contacts);
const seat = (W) => Math.min(H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'buttock_l'), H.bottomOf(W, 'pelvis'));
const line = (W) => Math.round(L.V.angle(L.V.sub(W.neck_c7.p, W.pelvis.p), L.V.sub(W.pelvis.p, W.ankle_r.p)));
const set = H.setKin(ex);
set('Body line', 'setup', `Hips down: seat ${r1(seat(W0))} cm off the mat`); set('Body line', 'peak', `Shoulder-hip-ankle within ${line(Wt)}° of straight, hips ${r1(Wt.pelvis.p[1])} cm up`);
set('Hip', 'setup', `≈${HIP0}° flexion`); set('Hip', 'peak', '≈0° (straight)');
set('Straps', 'setup', `One strap per foot, ${r1(HB.Ls)} cm from anchors ${HB.anchors.r[1]} cm up; heels ${r1(HB.heelPoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `Straps at least ${cl.clear.d} cm off the legs and trunk`);
set('Tempo', 'setup', '0.8 s down, 1 s lift'); set('Tempo', 'peak', '3.8 s hold, 1 s lower');
K.measureFit(ex, 'hipFlexion', 5);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`straps change length ${cl.len}`);
if (cl.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, cl, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, seat: r1(seat(W0)), line: [line(W0), line(Wt)] })}`);
K.report(ID, fails);
