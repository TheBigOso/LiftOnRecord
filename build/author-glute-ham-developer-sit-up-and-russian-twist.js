// Glute Ham Developer Sit-up and Russian Twist:
// sitting on the GHD facing up, soles on the foot plate between the ankle rollers (planted, toes up),
// thighs on the round pad with the hips just behind it, knees slightly bent, arms crossed on the chest. Lean back with a
// braced trunk until the body is about level, sit back up, turn the chest right, through the middle to the left, and back
// to the middle. GHD and foot plate from gear-benches (hyperBench variant 'ghd', turned 180 degrees so the athlete faces
// the other way from the glute-ham raise in g3-benches gluteHam); the foot contacts are hyperFeet's as they come for
// this orientation (soles on the plate, toes up). The legs stay put; the trunk turns about the hips (root pitch with the hip
// angle compensating). The round pad is placed by the same search as gluteHam so the thighs rest on it.
const B = require('./families/b8-53');
const { r1, clone, dg, L, R, V, Q } = B;
const GB = require('./families/gear-benches');
const G3 = require('./families/g3-benches');
const meta = B.meta('glute-ham-developer-sit-up-and-russian-twist');
const STANCE = 11, KNEE = 18, LEAN = 82, TW = 36;
const hb0 = GB.hyperBench({ x: 0, rotY: 180, params: { variant: 'ghd', rollerS: 12 } }); // QA: rollers 12 cm off the plate so the upper one rests on the front of the ankle, not in the foot
const feet = GB.hyperFeet(hb0, { stance: STANCE });
// QA: hyperFeet's footRot (Qz 90 for this 180-degree GHD) already puts the soles on the plate with the toes up;
// the earlier extra 180-degree roll about the leg line turned the toes down past the plate (impossible ankle).
const footRot = feet.footRot.map((v) => +v.toFixed(6));
const contacts = feet.contacts.map((c, i) => Object.assign(c, { handRot: footRot, pole: [0, 1, i === 0 ? 0.1 : -0.1] }));
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
let base = { root: { pos: [hb0.points.F[0] - 95, 100, 0], rot: { pitch: 0 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: { rot: 0, flex: 2, latFlex: 0 }, neck_c7: { rot: 0, flex: 4 }, head_c1: { rot: 0, flex: 4 },
  sc_r: { protract: 6, elevate: 2 }, sc_l: { protract: 6, elevate: 2 }, hip_r: { flex: 88, abd: 2, rot: 0 }, hip_l: { flex: 88, abd: 2, rot: 0 }, knee_r: { flex: KNEE }, knee_l: { flex: KNEE }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
  shoulder_r: { plane: 0, elev: 10, axial: 0 }, shoulder_l: { plane: 0, elev: 10, axial: 0 }, elbow_r: { flex: 10 }, elbow_l: { flex: 10 }, wrist_r: { pron: 0, flex: 0, dev: 0 }, wrist_l: { pron: 0, flex: 0, dev: 0 } } };
base = L.solvePose(base, ['root.pos.0', 'root.pos.1', 'ch.hip_r.abd', 'ch.hip_l.abd', 'ch.hip_r.flex', 'ch.hip_l.flex'], [L.obj.at('ankle_r', feet.targets.r, 3), L.obj.at('ankle_l', feet.targets.l, 3), L.obj.reg('ch.hip_r.flex', 88, 0.2), L.obj.reg('ch.hip_l.flex', 88, 0.2)]).pose;
base = G3.crossArms(base); const armErr = base.__err; delete base.__err; delete base.__cost;
base.ik = { leg_r: { target: feet.targets.r, weight: 1 }, leg_l: { target: feet.targets.l, weight: 1 } };
const Wb = L.fk(base, contacts), KN = Wb.knee_r.p.slice(), H0 = base.ch.hip_r.flex;
function key(lean, crunch = 0) {
  const q = clone(base); q.root.rot.pitch = r1(lean);
  for (const s of ['r', 'l']) q.ch[`hip_${s}`].flex = r1(H0 - lean);
  q.ch.spine_t12.flex = r1(crunch * 0.5); q.ch.spine_t6.flex = r1(2 + crunch * 0.5); q.ch.neck_c7.flex = r1(4 + crunch);
  return L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('knee_r', KN, 3)], { contacts }).pose;
}
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = key(LEAN * f, 10 * Math.sin(Math.PI * f) * (f < 1 ? 1 : 0)); });
const top = poses.k0;
Object.assign(poses, { tr5: B.twist(top, TW * 0.5), tr: B.twist(top, TW), tl5: B.twist(top, -TW * 0.5), tl: B.twist(top, -TW) });
// pad search (as gluteHam): round pad under the thighs at the top and through the rep, least sinking
const TH = /^(quad_|thigh_)/, SK = /^(?!quad_|thigh_)/;
const Ws = FS.map((f, i) => L.fk(poses[`k${i}`], contacts)), F = hb0.points.F;
const along = V.dot(V.sub(Wb.hip_r.p, F), hb0.points.legDir);
let best = null;
for (let dd = along - 30; dd <= along - 4; dd += 1) {
  const at = (drop) => GB.hyperBench({ x: 0, rotY: 180, params: { variant: 'ghd', rollerS: 12, padDist: r1(dd), padDrop: r1(drop) } });
  let lo = -30, hi = 40; for (let i = 0; i < 20; i++) { const mm = (lo + hi) / 2; if (GB.bodyClear(Ws[0], at(mm), { skip: SK, parts: /^pad2$/ }).d < 0.2) lo = mm; else hi = mm; }
  const hb = at(hi), sink = Math.min(...Ws.map((W) => GB.bodyClear(W, hb, { skip: SK, parts: /^pad2$/ }).d));
  const score = sink - Math.abs(dd - (along - 14)) * 0.02;
  if (!best || score > best.score) best = { score, hb, sink, dd };
}
const hb = best.hb;
const list = [['k0', 'setup', 0], ['k0', 'setup', 1], ['k1', 'down', 0.3], ['k2', 'down', 0.55], ['k3', 'down', 0.8], ['k4', 'down', 1],
  ['k3', 'up', 0.25], ['k2', 'up', 0.5], ['k1', 'up', 0.75], ['k0', 'up', 1],
  ['tr5', 'twistR', 0.45], ['tr', 'twistR', 1], ['tr5', 'twistL', 0.3], ['tl5', 'twistL', 0.65], ['tl', 'twistL', 1], ['tl5', 'center', 0.5], ['k0', 'center', 1], ['k0', 'end']];
const ex = B.build(meta, { contacts, poses, list, props: [hb.prop] });
const pr = { body: { d: 1e9 }, legs: { d: 1e9 } };
const probe = (W, pz, t) => { const b = GB.bodyClear(W, hb, { skip: /^(foot_|toe|calf_|shank_|quad_|thigh_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +t.toFixed(2) });
  const lg = GB.bodyClear(W, hb, { skip: SK, parts: /^pad2$/ }); if (lg.d < pr.legs.d) pr.legs = Object.assign(lg, { t: +t.toFixed(2) }); };
const W4 = L.fk(poses.k4, contacts);
const line = Math.atan2(W4.neck_c7.p[1] - W4.pelvis.p[1], Math.abs(W4.neck_c7.p[0] - W4.pelvis.p[0])) / R.DEG;
B.finish(ex, { probe, kinRows: {
  'Hip flexion': [`≈${Math.round(H0)}° sitting up, knees ${dg(KNEE)}`, `≈${Math.round(poses.k4.ch.hip_r.flex)}° at the bottom (trunk ${dg(line)} from level)`],
  'Trunk rotation': ['None', `Thoracic rotation ${dg(TW)} to each side at the top`],
  Tempo: ['Sitting 0.8 s', '1.6 s back, 1.4 s up, 0.8 s right, 1 s left, 0.6 s centre'],
}, extra: [[armErr < 1.5, `arms ${armErr}`], [pr.body.d >= -1.5, `body into the GHD ${JSON.stringify(pr.body)}`], [pr.legs.d >= -1.5, `thighs into the pad ${JSON.stringify(pr.legs)}`]] });
console.log('  pad', JSON.stringify(hb.prop.params), 'body', JSON.stringify(pr.body), 'legs', JSON.stringify(pr.legs), 'armErr', armErr);
