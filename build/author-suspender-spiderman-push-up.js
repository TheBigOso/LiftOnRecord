// Suspender Spiderman Push-up:
// feet in suspension foot cradles (one strap per foot from a pull-up bar; src/gear/g3-bars.js 'cradle'), hands planted a
// little wider than the shoulders: a high plank with the feet about 50 cm off the floor. Lower into a push-up while the
// right knee swings out and up toward the right elbow (hip flexed and abducted, the foot staying in its cradle and
// swinging forward and out on its strap), then press up and push the leg back to the plank. Each key solves root x / y /
// pitch and the right knee so the arms reach the planted hands at the key's elbow bend and both cradles stay on their
// strap spheres (b8-49.js cradleKey). Authored with the right knee; the player mirrors it.
// With B849_STAR=1 (author-suspender-star-push-up.js): a plain push-up, then both legs open wide into a star and close.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const FP = require('./families/b4-floorpush');
const K = require('./families/b7-18');
const B = require('./families/b8-49');
const STAR = process.env.B849_STAR === '1';
const ID = STAR ? 'suspender-star-push-up' : 'suspender-spiderman-push-up';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const RP = X.ringPlank({ hc: ENV('HC', 50), d: ENV('D', 24), armFlex: 8, handZ: STAR ? 21 : 24 });
const ELB = ENV('ELB', 92), HIP = ENV('HIP', 70), AB = ENV('AB', 38), KN = ENV('KN', 100), LAT = ENV('LAT', 8), SPREAD = ENV('SPREAD', 26);
const paths0 = ['root.pos.0', 'root.pos.1', 'root.rot.pitch'];
function key(f, g, guess) {
  // f: push-up depth 0..1, g: leg action 0..1 (spiderman knee / star spread)
  const p = clone(guess); const e = 8 + (ELB - 8) * f;
  p.ch.sc_r = { protract: r1(6 - 8 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(4 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(4 * f) };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: STAR ? 0 : r1(LAT * g * (j === 'spine_l5' ? 0.3 : 0.35)) };
  let paths = paths0, extra = [];
  if (STAR) {
    for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: r1(SPREAD * g), rot: 0 }; p.ch[`knee_${s}`] = { flex: 0 }; p.ch[`ankle_${s}`] = { dorsi: -28 }; }
  } else {
    p.ch.hip_r = { flex: r1(HIP * g), abd: r1(AB * g), rot: r1(-10 * g) }; p.ch.ankle_r = { dorsi: -28 };
    p.ch.knee_r = { flex: r1(p.ch.knee_r.flex ?? KN * g) };
    p.ch.hip_l = { flex: 0, abd: 0, rot: 0 }; p.ch.knee_l = { flex: 0 }; p.ch.ankle_l = { dorsi: -28 };
    paths = [...paths0, 'ch.knee_r.flex', 'ch.hip_r.flex']; extra = [(W, q) => [(q.ch.knee_r.flex - KN * g) * 0.03, (q.ch.hip_r.flex - HIP * g) * 0.03, Math.min(0, q.ch.knee_r.flex) * 5, Math.max(0, q.ch.knee_r.flex - 135) * 5, Math.max(0, q.ch.hip_r.flex - 130) * 5]];
  }
  const q = B.cradleKey(RP, p, { paths, elbow: e, offX: 4 * f, extra });
  q.ch.knee_r.flex = r1(q.ch.knee_r.flex); q.ch.hip_r.flex = r1(q.ch.hip_r.flex);
  return q;
}
const poses = {}, costs = {};
let prev = RP.plank, keyframes;
const ph = (id) => meta.timeline.phases.find((p) => p.id === id), at = (id, fr) => +(ph(id).start + (ph(id).end - ph(id).start) * fr).toFixed(3);
const DF = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
if (STAR) {
  DF.forEach((f, i) => { const q = key(f, 0, prev); poses[`d${i}`] = q; prev = q; });
  prev = poses.d0;
  const SF = [0.2, 0.4, 0.6, 0.8, 1];
  SF.forEach((g, i) => { const q = key(0, g, prev); poses[`s${i + 1}`] = q; prev = q; });
  keyframes = [{ t: 0, pose: 'd0' }];
  DF.forEach((f, i) => keyframes.push({ t: at('lower', K.inv(f)), pose: `d${i}` }));
  for (let i = DF.length - 2; i >= 0; i--) keyframes.push({ t: at('press', K.inv(1 - DF[i])), pose: `d${i}` });
  SF.forEach((g, i) => keyframes.push({ t: at('open', K.inv(g)), pose: `s${i + 1}` }));
  for (let i = SF.length - 2; i >= 0; i--) keyframes.push({ t: at('close', K.inv(1 - SF[i])), pose: `s${i + 1}` });
  keyframes.push({ t: at('close', 1), pose: 'd0' });
} else {
  DF.forEach((f, i) => { const q = key(f, f, prev); poses[`p${i}`] = q; prev = q; });
  keyframes = K.downUp(meta, DF, ['lower', 'bottom', 'press']).keyframes;
}
for (const [k, p] of Object.entries(poses)) { costs[k] = +p.__cost.toFixed(3); delete p.__cost; }
K.wrapAll(poses);
const out = []; for (const k of keyframes) { if (out.length && Math.abs(k.t - out[out.length - 1].t) < 1e-3) out[out.length - 1] = k; else out.push(k); }
const ex = H.module_(meta, RP.contacts, poses, out);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, ...RP.cradles()];
const C = B.cradleCheck(ex, RP);
const bottom = STAR ? poses.d7 : poses.p7, W0 = L.fk(STAR ? poses.d0 : poses.p0, RP.contacts), Wd = L.fk(bottom, RP.contacts);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(FP.elbowFlexOf(W0))}° in the plank`); set('Elbow flexion', 'peak', `≈${Math.round(FP.elbowFlexOf(Wd))}° at the bottom, chest ${r1(C.chestLow)} cm off the floor, elbows ${Math.round(FP.elbowFlare(Wd, 'r'))}° from the body`);
if (STAR) { const Ws = L.fk(poses.s5, RP.contacts); set('Leg spread', 'setup', 'Legs together'); set('Leg spread', 'peak', `Hips abducted ${SPREAD}°, feet ${r1(X.cradlePoint(Ws, 'r')[2] - X.cradlePoint(Ws, 'l')[2])} cm apart`); }
else { set('Knee drive', 'setup', 'Legs straight in the plank'); set('Knee drive', 'peak', `Right hip ≈${Math.round(bottom.ch.hip_r.flex)}° flexed, ${AB}° abducted, knee ≈${Math.round(bottom.ch.knee_r.flex)}°; knee ${r1(Wd.knee_r.p[2] - Wd.shoulder_r.p[2])} cm outside the shoulder, ${r1(Wd.elbow_r.p[0] - Wd.knee_r.p[0])} cm behind the elbow`); }
set('Straps', 'setup', `One strap per foot, ${r1(RP.Ls)} cm from anchors ${RP.anchors.r[1]} cm up`); set('Straps', 'peak', `Straps at least ${C.cl.clear.d} cm off the body`);
set('Tempo', 'setup', `Plank ${ph('setup').end} s`); set('Tempo', 'peak', STAR ? '1.4 s down, 1 s up, 1 s open, 1 s close' : '1.6 s down, 0.3 s pause, 1.3 s up');
if (STAR) K.measureFit(ex, 'rootTravel', 4); else K.measureFit(ex, 'hipFlexion', 6);
const fails = C.fails.slice();
for (const [k, c] of Object.entries(costs)) if (c > 0.5) fails.push(`key ${k} not solved ${c}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, cl: C.cl, rep: { floor: C.rep.floor, at: C.rep.floorAt, slide: C.rep.slide }, chest: r1(C.chestLow), knee: bottom.ch.knee_r.flex, hip: bottom.ch.hip_r })}`);
K.report(ID, fails);
