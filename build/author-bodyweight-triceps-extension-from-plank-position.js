// Bodyweight Triceps Extension from Plank Position:
// a floor "skull crusher" under body weight. High plank on the balls of the feet with the palms flat, hands close
// (wrists 20 cm apart) and a forearm length ahead of where the elbows will land; bend the elbows straight back toward the
// feet until the forearms reach the floor (a forearm-plank position with the upper arms vertical), then press through the
// palms back to straight arms. The body stays straight and turns about the toes; the palms stay planted (arm contacts,
// palm down, fingers forward). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-34');
const meta = require('./meta/bodyweight-triceps-extension-from-plank-position.json');
const ID = 'bodyweight-triceps-extension-from-plank-position', HZ = 10;
const P = L.POSES.plank();
const base = clone(P.pose); delete base.ik;
const W0 = L.fk(base), TOE = V.add(W0.toe_r.p, [0, r1(0.3 - L.shapeMinY(W0).y), 0]);
const contacts = [Object.assign(L.handContact('r'), { pole: [-1, -0.4, 0.15] }), Object.assign(L.handContact('l'), { pole: [-1, -0.4, -0.15] })];
// body turned about the toe tip so the right shoulder sits at height y (and, for the hands, x given by the body line)
const bodyAt = (y, prot) => {
  const p = clone(base); p.ch.sc_r = { protract: prot, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [L.obj.at('toe_r', TOE, 4), L.obj.atY('shoulder_r', y, 3), L.obj.reg('root.rot.pitch', base.root.rot.pitch, 0.01)], { iters: 300 }).pose;
  // the feet keep their angle to the floor (ankles follow the body's turn), toes on their spot
  const dp = q.root.rot.pitch - base.root.rot.pitch;
  for (const s of ['r', 'l']) q.ch[`ankle_${s}`] = { dorsi: r1(base.ch[`ankle_${s}`].dorsi - dp) };
  return L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('toe_r', TOE, 4)], { iters: 100 }).pose;
};
// bottom: forearms flat, elbows straight under the shoulders: elbow joint FARM cm above the floor
const FARM = +(process.env.FARM || 4.6);
const yBot = r1(FARM + L.UA), bot0 = bodyAt(yBot, 2), Sb = L.fk(bot0).shoulder_r.p;
const HAND = { r: [r1(Sb[0] + L.FA), 2.6, HZ], l: [r1(Sb[0] + L.FA), 2.6, -HZ] };
// top: arms nearly straight (elbow 6 degrees): shoulder height by bisection on the shoulder-wrist distance
const reachTop = L.reach(8);
let lo = yBot, hi = 70;
for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, S = L.fk(bodyAt(m, 8)).shoulder_r.p; if (V.len(V.sub(S, HAND.r)) < reachTop) lo = m; else hi = m; }
const yTop = r1(lo);
const GUESS = [{ shoulder_r: { plane: 90, elev: 60, axial: 0 }, elbow_r: { flex: 20 }, wrist_r: { pron: 90, flex: -40, dev: 0 } }, { shoulder_r: { plane: 90, elev: 30, axial: 0 }, elbow_r: { flex: 90 }, wrist_r: { pron: 90, flex: 0, dev: 0 } }];
const mir = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k.replace(/_r$/, '_l'), v]));
const key = (f) => {
  let q = bodyAt(r1(yTop + (yBot - yTop) * f), r1(8 - 6 * f));
  for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], s === 'r' ? GUESS : GUESS.map(mir)); delete q.__cost; }
  q.ik = { arm_r: { target: HAND.r, weight: 1 }, arm_l: { target: HAND.l, weight: 1 } };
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
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 1, 70] }].filter(() => false);
ex.checks = Object.assign({}, ex.checks, { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] });
// whole loop: floor, hands planted, toe drift, elbow angle
const tl = L.R.buildTimeline(ex);
let floor = { y: 1e9 }, toe = 0, slide = 0, el = [999, 0];
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
for (let i = 0; i <= 600; i++) {
  const t = (i / 600) * D, W = L.R.evalPose(L.rig, tl.pose(t), contacts), f = L.shapeMinY(W);
  if (f.y < floor.y) floor = { y: r1(f.y), id: f.id, t: r1(t) };
  toe = Math.max(toe, V.len(V.sub(W.toe_r.p, TOE))); slide = Math.max(slide, V.len(V.sub(W.wrist_r.p, HAND.r)));
  const e = elb(W); el = [Math.min(el[0], e), Math.max(el[1], e)];
}
const Wt = L.fk(poses.k0, contacts), Wb = L.fk(poses[`k${N}`], contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hand width', 'setup', `Wrists ${2 * HZ} cm apart, palms flat, a forearm length (${r1(L.FA)} cm) ahead of the elbows' landing spot`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Elbow flexion', 'setup', `${d(elb(Wt))} (arms long)`); set('Elbow flexion', 'peak', `${d(elb(Wb))} with the forearms on the floor`);
set('Elbow tuck', 'setup', 'Elbows point back toward the feet'); set('Elbow tuck', 'peak', `Upper arms about vertical at the bottom (shoulders ${Math.round(yBot)} cm up, from ${Math.round(yTop)} cm)`);
set('Body line', 'setup', 'Straight from heels to head, on the balls of the feet'); set('Body line', 'peak', 'Unchanged; the body turns about the toes');
set('Wrist extension', 'setup', `${d(-poses.k0.ch.wrist_r.flex)} at the top`); set('Wrist extension', 'peak', `${d(-poses[`k${N}`].ch.wrist_r.flex)} at the bottom (palms flat)`);
set('Tempo', 'setup', `Plank ${t0} s`); set('Tempo', 'peak', `${r1(t1 - t0)} s down, ${r1(t2 - t1)} s at the bottom, ${r1(t3 - t2)} s press`);
const pk = B.peak(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ yTop, yBot, HAND, floor, toe: r1(toe), slide: +slide.toFixed(3), el: el.map(Math.round), pk })}`);
B.fail(ID, [floor.y < -0.5 && 'below the floor', slide > 0.05 && 'hands slide', toe > 1 && `toes slide ${r1(toe)} cm`, (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, ...B.limits(ex)]);
