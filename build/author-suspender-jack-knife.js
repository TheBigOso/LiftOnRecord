// Suspender Jack knife: feet in
// suspension foot cradles (one strap per foot from a pull-up bar; src/gear/g3-bars.js 'cradle'), hands planted under the
// shoulders: a high plank with the feet about 50 cm off the floor. Pull both knees in under the chest as the feet ride
// forward in the straps and the hips rise a little, squeeze, then push the legs back to the straight plank. Each key
// solves root x / y / pitch with straight arms onto the planted hands and both cradles on their strap spheres
// (gear-g3-bars.js ringPlank, b8-49.js cradleKey). Bilateral. With B849_TWIST=1 (author-suspender-twisting-jack-knife.js)
// the knees swing toward the right elbow: hips abduct / adduct and the trunk side-bends.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const B = require('./families/b8-49');
const TWIST = process.env.B849_TWIST === '1';
const ID = TWIST ? 'suspender-twisting-jack-knife' : 'suspender-jack-knife';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const RP = X.ringPlank({ hc: ENV('HC', 50), d: ENV('D', 24), armFlex: 6 });
const HIP = ENV('HIP', 92), KNEE = ENV('KNEE', 108), AB = ENV('AB', TWIST ? 18 : 0), LAT = ENV('LAT', TWIST ? 12 : 0);
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, costs = [];
let prev = RP.plank;
FS.forEach((f, i) => {
  const p = clone(prev);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(HIP * f), abd: r1((s === 'r' ? AB : -AB) * f), rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(KNEE * f) }; p.ch[`ankle_${s}`] = { dorsi: -28 }; }
  p.ch.sc_r = { protract: r1(6 + 6 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-2 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(-2 * f) };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: r1((j === 'spine_l5' ? 10 : 6) * f), latFlex: r1((j === 'spine_l5' ? 0.3 : 0.35) * LAT * f * (j === 'spine_l5' ? 1 : 1)) };
  const paths = ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.knee_r.flex', 'ch.knee_l.flex'];
  const q = B.cradleKey(RP, p, { paths, offX: 3 * f, extra: [(W, qq) => [(qq.ch.knee_r.flex - KNEE * f) * 0.05, (qq.ch.knee_l.flex - KNEE * f) * 0.05]] });
  for (const s of ['r', 'l']) q.ch[`knee_${s}`].flex = r1(q.ch[`knee_${s}`].flex);
  costs.push(+q.__cost.toFixed(3)); delete q.__cost; poses[`p${i}`] = q; prev = q;
});
K.wrapAll(poses);
const kf = K.downUp(meta, FS, ['tuck', 'squeeze', 'extend']);
const ex = H.module_(meta, RP.contacts, poses, kf.keyframes);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, ...RP.cradles()];
const C = B.cradleCheck(ex, RP);
const N = FS.length - 1, W0 = L.fk(poses.p0, RP.contacts), Wt = L.fk(poses[`p${N}`], RP.contacts);
const set = H.setKin(ex);
set('Knee tuck', 'setup', 'Legs straight in the plank'); set('Knee tuck', 'peak', `Hips ${HIP}°, knees ≈${Math.round(poses[`p${N}`].ch.knee_r.flex)}°; knees ${r1(Wt.knee_r.p[0] - Wt.pelvis.p[0])} cm ahead of the pelvis${TWIST ? `, ${r1(Wt.knee_r.p[2] - Wt.pelvis.p[2])} cm to the right` : ''}`);
if (TWIST) { set('Trunk', 'setup', 'Square plank'); set('Trunk', 'peak', `Side-bent ${LAT}° toward the right, hips ${AB}° abducted / adducted`); } else { set('Shoulder position', 'setup', 'Shoulders over the wrists, arms straight'); set('Shoulder position', 'peak', `Shoulders ${r1(Wt.shoulder_r.p[0] - RP.WR[0])} cm ahead of the wrists`); }
set('Straps', 'setup', `One strap per foot, ${r1(RP.Ls)} cm from anchors ${RP.anchors.r[1]} cm up; cradles ${r1(X.cradlePoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `Feet swing ${r1(X.cradlePoint(Wt, 'r')[0] - X.cradlePoint(W0, 'r')[0])} cm forward; straps at least ${C.cl.clear.d} cm off the body`);
set('Tempo', 'setup', `Plank ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s in, ${r1(kf.t2 - kf.t1)} s squeeze, ${r1(kf.t3 - kf.t2)} s out`);
K.measureFit(ex, 'hipFlexion', 6);
const fails = C.fails.slice();
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, cl: C.cl, rep: { floor: C.rep.floor, at: C.rep.floorAt, slide: C.rep.slide }, chest: r1(C.chestLow), knees: [poses[`p${N}`].ch.knee_r.flex, poses[`p${N}`].ch.knee_l.flex] })}`);
K.report(ID, fails);
