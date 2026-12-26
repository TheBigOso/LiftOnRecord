// Kneeling Half Triceps Extension:
// the floor "skull crusher" under body weight from the knees (the half-body-weight version of
// author-bodyweight-triceps-extension-from-plank-position.js). Knee plank on a mat (knees behind the hips, shins down,
// body straight from the knees to the head), palms flat and close together, a forearm length ahead of where the elbows
// will land; bend the elbows straight back until the forearms reach the floor (a kneeling forearm plank with the upper
// arms about vertical), then press through the palms back to straight arms. The body turns about the knees (b6-14
// makeKneePush: knees kept on their mat points, feet planted); palms planted (arm contacts).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const BF = require('./families/b4-floorpush');
const B = require('./families/b7-34');
const meta = require('./meta/kneeling-half-triceps-extension.json');
const ID = 'kneeling-half-triceps-extension', HZ = 10;
const F = X.makeKneePush({ handZ: HZ });
const legC = F.contacts.filter((c) => c.id.startsWith('leg_'));
const contacts = [Object.assign(L.handContact('r'), { pole: [-1, -0.4, 0.15] }), Object.assign(L.handContact('l'), { pole: [-1, -0.4, -0.15] }), ...legC];
const HX0 = 60; // only used for the (unused) hand targets inside F.body
const bodyAtChest = (c) => F.body(HX0, { chestY: c, u: 0.3 }).pose;
const shY = (c) => L.fk(bodyAtChest(c), legC).shoulder_r.p[1];
const FARM = 4.6, yBot = r1(FARM + L.UA);
let lo = 2, hi = 40; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (shY(m) < yBot) lo = m; else hi = m; }
const cBot = r1((lo + hi) / 2), Sb = L.fk(bodyAtChest(cBot), legC).shoulder_r.p;
const HAND = { r: [r1(Sb[0] + L.FA), 2.6, HZ], l: [r1(Sb[0] + L.FA), 2.6, -HZ] };
const reachTop = L.reach(8);
lo = cBot; hi = 70; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, S = L.fk(bodyAtChest(m), legC).shoulder_r.p; if (V.len(V.sub(S, HAND.r)) < reachTop) lo = m; else hi = m; }
const cTop = r1(lo);
const GUESS = [{ shoulder_r: { plane: 90, elev: 60, axial: 0 }, elbow_r: { flex: 20 }, wrist_r: { pron: 90, flex: -40, dev: 0 } }, { shoulder_r: { plane: 90, elev: 30, axial: 0 }, elbow_r: { flex: 90 }, wrist_r: { pron: 90, flex: 0, dev: 0 } }];
const mir = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k.replace(/_r$/, '_l'), v]));
const key = (f) => {
  let q = bodyAtChest(r1(cTop + (cBot - cTop) * f));
  q.ik = { leg_r: clone(F.ikOf(HX0).leg_r), leg_l: clone(F.ikOf(HX0).leg_l) };
  for (const s of ['r', 'l']) q = BF.matchLeg(q, s, contacts);
  for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], s === 'r' ? GUESS : GUESS.map(mir)); delete q.__cost; }
  q.ik = { arm_r: { target: HAND.r, weight: 1 }, arm_l: { target: HAND.l, weight: 1 }, leg_r: clone(F.ikOf(HX0).leg_r), leg_l: clone(F.ikOf(HX0).leg_l) };
  for (const j in q.ch) for (const c in q.ch[j]) if (typeof q.ch[j][c] === 'number') q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  return q;
};
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = key(f); });
const ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const t0 = ph('lower').start, t1 = ph('lower').end, t2 = ph('bottom').end, t3 = ph('press').end, D = meta.timeline.duration, N = FS.length - 1;
const ease = (x) => x * x * (3 - 2 * x), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const keyframes = [{ t: 0, pose: 'k0' }];
FS.forEach((f, i) => keyframes.push({ t: +(t0 + (t1 - t0) * inv(f)).toFixed(3), pose: `k${i}` }));
keyframes.push({ t: t2, pose: `k${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(t2 + (t3 - t2) * inv(1 - FS[i])).toFixed(3), pose: `k${i}` });
keyframes.push({ t: D, pose: 'k0' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }];
const tl = L.R.buildTimeline(ex);
let floor = { y: 1e9 }, slide = 0, knee = 0, el = [999, 0];
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const KP = F.K;
for (let i = 0; i <= 600; i++) {
  const t = (i / 600) * D, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, contacts), f = L.shapeMinY(W);
  if (f.y < floor.y) floor = { y: r1(f.y), id: f.id, t: r1(t) };
  for (const c of contacts) slide = Math.max(slide, V.len(V.sub(W[c.chain[2]].p, pz.ik[c.id].target)));
  knee = Math.max(knee, V.len(V.sub(W.knee_r.p, KP.r)), V.len(V.sub(W.knee_l.p, KP.l)));
  const e = elb(W); el = [Math.min(el[0], e), Math.max(el[1], e)];
}
const Wt = L.fk(poses.k0, contacts), Wb = L.fk(poses[`k${N}`], contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hand width', 'setup', `Wrists ${2 * HZ} cm apart, palms flat, a forearm length (${r1(L.FA)} cm) ahead of the elbows' landing spot`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Elbow flexion', 'setup', `${d(elb(Wt))} (arms long)`); set('Elbow flexion', 'peak', `${d(elb(Wb))} with the forearms on the floor`);
set('Elbow tuck', 'setup', 'Elbows point back toward the knees'); set('Elbow tuck', 'peak', `Upper arms about vertical at the bottom (shoulders ${Math.round(Wb.shoulder_r.p[1])} cm up, from ${Math.round(Wt.shoulder_r.p[1])} cm)`);
set('Body line', 'setup', 'Straight from the knees to the head'); set('Body line', 'peak', `Unchanged; the body turns about the knees (knees move ≤${r1(knee)} cm)`);
set('Wrist extension', 'setup', `${d(-poses.k0.ch.wrist_r.flex)} at the top`); set('Wrist extension', 'peak', `${d(-poses[`k${N}`].ch.wrist_r.flex)} at the bottom (palms flat)`);
set('Tempo', 'setup', `Knee plank ${t0} s`); set('Tempo', 'peak', `${r1(t1 - t0)} s down, ${r1(t2 - t1)} s at the bottom, ${r1(t3 - t2)} s press`);
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ cTop, cBot, HAND, floor, knee: r1(knee), slide: +slide.toFixed(3), el: el.map(Math.round), pk })}`);
B.fail(ID, [floor.y < -0.5 && `below the floor ${JSON.stringify(floor)}`, slide > 0.05 && 'contacts slide', knee > 0.8 && `knees slide ${r1(knee)} cm`, ...B.limits(ex)]);
X.finishChecks(ex, ID, { slide, floor: floor.y });
