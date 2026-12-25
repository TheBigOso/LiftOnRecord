// Suspender Hip Lift Knee Tuck:
// lying on the back, heels in suspension foot cradles (one strap per foot from a pull-up bar above the feet), legs
// straight, hips resting on the floor, palms on the floor beside the hips (planted hands). Lift the hips until the body is
// straight from the shoulders to the heels (hip lift), then pull the knees in and the heels toward the buttocks while the
// hips stay up (knee tuck), push the feet back out to the straight bridge and lower the hips to the floor. Unlike the
// suspender leg curl (bridge held between reps) the hips go down every rep. Each key solves root x / y / pitch and the
// neck: upper back on the floor, both heel cradles on their strap spheres (b7-18.js heelBridge). Bilateral.
const L = require('./lib');
const { V, R, r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const B = require('./families/b8-22');
const ID = 'suspender-hip-lift-knee-tuck';
const meta = require('./families/b8-22-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const HB = K.heelBridge({ hc: ENV('HC', 38), dx: ENV('DX', -14) });
const KNEE = ENV('KNEE', 108), HIP = ENV('HIP', 38);
const sitLow = (W) => Math.min(H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'buttock_l'), H.bottomOf(W, 'pelvis'));
// hips down: the hip flexion that brings the buttocks to the floor with straight legs
let ha = 0, hb = 60, down = null;
for (let i = 0; i < 20; i++) { const m = (ha + hb) / 2, q = HB.bridgeKey(m, 0, HB.start.pose, { sc: { protract: 2, elevate: 0 } }); if (sitLow(L.fk(q, HB.contacts)) > +(process.env.SL ?? 0.6)) ha = m; else hb = m; }
const HD = r1(ha);
const poses = {}, costs = [];
const key = (name, hip, knee, prev) => { const q = HB.bridgeKey(hip, knee, prev, { sc: { protract: 2, elevate: 0 } }); costs.push(+q.__cost.toFixed(3)); delete q.__cost; poses[name] = q; return q; };
let prev = key('down', HD, 0, HB.start.pose);
const LF = [0.17, 0.33, 0.5, 0.67, 0.83, 1], LN = LF.map((f, i) => `l${i}`), LT = LN[LN.length - 1];
for (const [i, f] of LF.entries()) prev = key(`l${i}`, HD * (1 - f), 0, prev);
const TF = [0.08, 0.17, 0.28, 0.4, 0.53, 0.66, 0.78, 0.89, 1];
for (const [i, f] of TF.entries()) prev = key(`t${i}`, HIP * f, KNEE * f, prev);
K.wrapAll(poses);
const P = B.ph(meta);
const span = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * (i + 1)) / names.length).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'down' }, { t: P.lift.start, pose: 'down' }, ...span(P.lift.start, P.lift.end, LN), ...span(P.tuck.start, P.tuck.end, TF.map((f, i) => `t${i}`)),
  ...span(P.extend.start, P.extend.end, [...TF.map((f, i) => `t${i}`).reverse().slice(1), LT]), ...span(P.lower.start, P.lower.end, [...LN.slice(0, -1).reverse(), 'down'])];
const ex = H.module_(meta, HB.contacts, poses, keyframes);
const bar = require('./families/equip').pullupBar({ x: HB.anchors.r[0], height: HB.anchors.r[1] + 1.6, width: 120 });
ex.props = [bar.prop, ...HB.cradles()];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 200; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), HB.contacts));
const cl = HB.loop(Ws), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const Wd = L.fk(poses.down, HB.contacts), Wl = L.fk(poses[LT], HB.contacts), Wt = L.fk(poses[`t${TF.length - 1}`], HB.contacts);
const line = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.pelvis.p, W.knee_r.p)));
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}° in the bridge`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° in the tuck`);
set('Hip', 'setup', `Buttocks on the floor (hip flexion ${HD}°)`); set('Hip', 'peak', `Bridge: hips ${r1(Wl.pelvis.p[1])} cm up, within ${line(Wl)}° of straight; tuck: hip flexion ${HIP}°`);
set('Straps', 'setup', `One strap per foot, ${r1(HB.Ls)} cm from anchors ${HB.anchors.r[1]} cm up`); set('Straps', 'peak', `Heels travel ${r1(HB.heelPoint(Wl, 'r')[0] - HB.heelPoint(Wt, 'r')[0])} cm toward the hips; straps ≥${cl.clear.d} cm off the body`);
set('Tempo', 'setup', 'Hips down 0.6 s'); set('Tempo', 'peak', '1.0 s lift, 1.2 s tuck, 1.2 s extend, 1.0 s lower');
K.measureFit(ex, 'kneeFlexion', 6);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`straps change length ${cl.len}`);
if (cl.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ HD, costs, cl, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, pelvis: [r1(Wd.pelvis.p[1]), r1(Wl.pelvis.p[1]), r1(Wt.pelvis.p[1])] })}`);
K.report(ID, fails);
if (process.env.DBG) { for (const [n, q] of Object.entries(poses)) { const W = L.fk(q, HB.contacts); console.log(n, ['r', 'l'].map((s) => r1(V.len(V.sub(HB.heelPoint(W, s), HB.anchors[s])))).join('/')); } Ws.forEach((W, i) => { const l = V.len(V.sub(HB.heelPoint(W, 'r'), HB.anchors.r)); if (Math.abs(l - HB.Ls) > 0.7) console.log('frame', i, r1(l)); }); }
