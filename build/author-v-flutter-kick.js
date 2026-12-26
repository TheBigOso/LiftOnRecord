// V Flutter Kick. Bilateral,
// alternating: lying on the back, fold up into a V-sit (balanced on the buttocks, trunk about 50 degrees and straight legs
// about 42 degrees off the floor, arms reaching forward beside the legs), then make small quick alternating up-and-down
// kicks with straight legs and pointed toes while the trunk holds still; lower both ends to the mat. Poses built like
// author-v-up-hold.js (core-a lying base, trunk pitch by bisection, legs set from the floor angle, grounded on the
// lowest point).
const L = require('./lib');
const { R, V, r1, clone } = L;
const C = require('./families/core-a');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const ID = 'v-flutter-kick';
const meta = require('./families/b8-27-meta').write(ID);

const B = C.lie({ kneeFlex: 0 });
const lie = B.pose, P0 = B.P0, NECK0 = B.NECK;
// arms by the sides on the mat (lying), or straight and reaching toward a point on the shins
function armsDown(p) { const q = clone(p); q.ch.shoulder_r = { plane: 20, elev: 12, axial: 0 }; q.ch.elbow_r = { flex: 6 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; return C.mirrorArm(q); }
function armsToShins(p, f, out = 12, guess = [90, 70, 0]) {
  const W = L.fk(p), tgt = V.add(V.add(W.hip_r.p, V.scale(V.sub(W.ankle_r.p, W.hip_r.p), f)), [0, 6, out]);
  return C.mirrorArm(L.armToTarget(p, tgt, { flex: 8, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, guess }));
}
const KICK = { knee: 2, dorsi: -30, abd: -3 };
function body(k) {
  let p = clone(lie);
  C.spine(p, lie, k.curl || {}); C.neck(p, k.neck ?? NECK0);
  const setP = (q, P) => { q.root.rot.pitch = r1(P); return q; };
  if (k.trunk != null) { let lo = 0, hi = P0 + 5; for (let i = 0; i < 50; i++) { const P = (lo + hi) / 2; if (C.trunkFromFloor(L.fk(setP(clone(p), P))) > k.trunk) lo = P; else hi = P; } setP(p, (lo + hi) / 2); }
  p = C.setLeg(p, 'r', Object.assign({ deg: k.legR ?? k.legs }, KICK, k.knee != null ? { knee: k.knee } : {}));
  p = C.setLeg(p, 'l', Object.assign({ deg: k.legL ?? k.legs }, KICK, k.knee != null ? { knee: k.knee } : {}));
  p = k.arms(p);
  p.root.pos[1] = r1(p.root.pos[1] - L.shapeMinY(L.fk(p)).y + 0.15);
  return p;
}
const TOP = { trunk: 50, legs: 42 }, AMP = +(process.env.AMP || 6), CURL = { l5: 6, t12: 8, t6: 6 };
const V_ = (o) => body(Object.assign({ ...TOP, curl: CURL, neck: 18, arms: (p) => armsToShins(p, 0.55) }, o));
const poses = {
  lie: (() => { let q = C.setLegs(clone(lie), { heel: 0.2, knee: 2, dorsi: -20, abd: -3 }); q = armsDown(q); q.root.pos[1] = r1(q.root.pos[1] - L.shapeMinY(L.fk(q)).y + 0.15); return q; })(),
  up1: body({ trunk: 18, legs: 16, curl: { l5: 2, t12: 8, t6: 8 }, neck: 24, arms: (p) => armsToShins(p, 0.7, 14, [60, 40, 0]) }),
  vSit: V_({}),
  rUp: V_({ legR: TOP.legs + AMP, legL: TOP.legs - AMP }),
  lUp: V_({ legR: TOP.legs - AMP, legL: TOP.legs + AMP }),
  down1: body({ trunk: 16, legs: 14, curl: { l5: 2, t12: 7, t6: 7 }, neck: 22, arms: (p) => armsToShins(p, 0.72, 14, [60, 40, 0]) }),
};
// arms keep the vSit arm channels through the kicks (the trunk holds still)
for (const n of ['rUp', 'lUp']) for (const j of ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) poses[n].ch[j] = clone(poses.vSit.ch[j]);
const kl = [['lie', 'setup', 0], ['lie', 'setup', 1], ['up1', 'lift', 0.45], ['vSit', 'lift', 1]];
const ph = meta.timeline.phases.find((p) => p.id === 'kicks'), n = 8, dt = (ph.end - ph.start - 0.3) / n;
for (let i = 0; i < n; i++) kl.push([i % 2 ? 'lUp' : 'rUp', 'kicks', (0.15 + dt * (i + 0.5)) / (ph.end - ph.start)]);
kl.push(['vSit', 'kicks', 1], ['down1', 'lower', 0.6], ['lie', 'lower', 1], ['lie', 'end']);
const ex = C.buildModule(meta, poses, K.kf(meta, kl), []);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }];
const rep = C.scan(ex, { pelvisY: (W) => W.pelvis.p[1], gap: (W) => Math.abs(W.ankle_r.p[1] - W.ankle_l.p[1]) });
const pk = X.fitMeasure(ex, 'hipFlexion');
const Wv = L.fk(poses.vSit), Wr = L.fk(poses.rUp), set = require('./families/hips').setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk', 'setup', 'Lying flat'); set('Trunk', 'peak', `${d(C.trunkFromFloor(Wv))} in the V (held through the kicks)`);
set('Legs', 'setup', 'Resting on the mat'); set('Legs', 'peak', `${d(C.legFromFloor(Wv, 'r'))}, kicking between ${d(TOP.legs - AMP)} and ${d(TOP.legs + AMP)}`);
set('Hip flexion', 'setup', d(poses.lie.ch.hip_r.flex)); set('Hip flexion', 'peak', `${d(poses.vSit.ch.hip_r.flex)} in the V, ${d(poses.lUp.ch.hip_r.flex)} to ${d(poses.rUp.ch.hip_r.flex)} in the kicks`);
set('Kick amplitude', 'setup', '–'); set('Kick amplitude', 'peak', `Feet up to ${Math.round(rep.gap[1])} cm apart vertically`);
set('Arms', 'setup', 'By the sides'); set('Arms', 'peak', 'Straight, reaching forward beside the shins');
set('Tempo', 'setup', 'Lying 0.6 s, 1.2 s into the V'); set('Tempo', 'peak', `${n} kick extremes in ${r1(ph.end - ph.start)} s (about two kicks per second), 1 s to lower`);
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`]]);
console.log(`V Flutter Kick: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} peak ${pk.toFixed(1)} hip v ${poses.vSit.ch.hip_r.flex}`);
