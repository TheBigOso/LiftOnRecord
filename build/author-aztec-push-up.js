// Aztec Push-up.
// High plank; lower into a push-up, then push off explosively so the hands and feet leave the floor,
// snap the hips up into a pike in the air reaching the hands toward the shins, open back out and land softly on the hands
// and the balls of the feet. Plank and push-up keys solved with the push-up family (push.js makePush); for the flight
// every contact is released (weight 0) with channels fitted to the planted solve first (as author-plank-jack.js), the
// airborne pike is set by channels (hip flexion, trunk pitch, arms solved toward the shins) and lifted clear of the floor.
const L = require('./lib');
const { R, V, r1, clone } = L;
const { makePush } = require('./families/push');
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/aztec-push-up.json');

const HAND_X = 46;
const P = makePush({ handY: 0, handZ: 24, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const fit = (p) => { let q = p; for (const s of ['r', 'l']) q = F.matchArm(q, s, P.contacts); return q; };
const top = fit(P.key(HAND_X, { armD: L.reach(8), u: 0 }).pose);
const cTop = P.chestMinY(L.fk(top, P.contacts)), BOT = 9;
const down = (f) => fit(P.key(HAND_X, { chestY: cTop + (BOT - cTop) * f, u: f }).pose);
const off = (p, dy = 0, dp = 0) => { const q = clone(p); for (const k in q.ik) q.ik[k].weight = 0; q.root.pos[1] = r1(q.root.pos[1] + dy); q.root.rot.pitch = r1(q.root.rot.pitch + dp); return q; };
const trunkAng = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[1], d[0]) / R.DEG; };
// airborne pike: hips flexed `hip`, trunk pointing `ang` degrees below horizontal, arms to the shins, lowest point `clr` up
function pike(hip, ang, clr, reachF = 0.55) {
  let q = off(top);
  for (const s of ['r', 'l']) { q.ch[`hip_${s}`] = { flex: hip, abd: 2, rot: 0 }; q.ch[`knee_${s}`] = { flex: 4 }; q.ch[`ankle_${s}`] = { dorsi: -30 }; }
  let lo = -200, hi = -60;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; q.root.rot.pitch = m; if (trunkAng(L.fk(q)) > -ang) hi = m; else lo = m; }
  q.root.rot.pitch = r1((lo + hi) / 2);
  const W = L.fk(q);
  q.root.pos[0] = r1(q.root.pos[0] + (L.fk(top, P.contacts).pelvis.p[0] - W.pelvis.p[0]));
  q.ch.neck_c7 = { rot: 0, flex: 14 }; q.ch.head_c1 = { rot: 0, flex: 10 };
  for (const s of ['r', 'l']) {
    const W2 = L.fk(q), t = V.add(F.ptOn(W2, `knee_${s}`, `ankle_${s}`, reachF), [3, 0, s === 'r' ? 8 : -8]);
    q = F.armTo(q, s, t, { seeds: [[90, 120, 0, 10], [90, 90, 0, 10]], clr: -50 }); delete q.__cost;
  }
  q.root.pos[1] = r1(q.root.pos[1] - L.shapeMinY(L.fk(q)).y + clr);
  return q;
}
const poses = {
  top, d1: down(0.35), d2: down(0.7), bottom: down(1),
  push: null, d2off: null, rise: (() => { const q = off(top, 18, -10); for (const s of ['r', 'l']) q.ch[`hip_${s}`].flex = r1(q.ch[`hip_${s}`].flex + 40); q.root.pos[1] = r1(q.root.pos[1] - Math.min(0, L.shapeMinY(L.fk(q)).y - 6)); return q; })(), pike: pike(105, 45, 18), pikeH: pike(108, 46, 19),
  open: (() => { const q = off(top, 12, 0); for (const s of ['r', 'l']) q.ch[`hip_${s}`].flex = r1(q.ch[`hip_${s}`].flex + 6); return q; })(), landOff: off(top, 1.5, 0),
};
poses.d2off = off(poses.d2); poses.push = off(poses.d2, 7, -2);
const ph = F.phaseT(meta), tt = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = F.seq([['top', 0], ['top', ph.top[1]], ['d1', tt('down', 0.35)], ['d2', tt('down', 0.7)], ['bottom', ph.down[1]], ['d2', tt('launch', 0.4)], ['d2off', tt('launch', 0.47)], ['push', tt('launch', 0.75)], ['rise', ph.launch[1]],
  ['pike', tt('pike', 0.6)], ['pikeH', ph.pike[1]], ['open', tt('land', 0.5)], ['landOff', tt('land', 0.92)], ['top', ph.land[1]], ['top', ph.reset[1]]]);
// d2 after the bottom is planted (the push starts from the floor); 'push' is the take-off (released)
const ex = C.buildModule(meta, poses, keyframes, P.contacts);
const tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
F.hipMeasure(ex, 6, 6);
const rep = C.scan(ex, { pelvisY: (W) => W.pelvis.p[1], hands: (W) => Math.min(W.wrist_r.p[1], W.wrist_l.p[1]) });
const Wp = L.fk(poses.pikeH), Wb = L.fk(poses.bottom, P.contacts), set = F.setKin(ex), d = F.deg;
set('Push-up depth', `Plank, elbows ${d(P.stats(top).elbow)}`, `Chest ${BOT} cm above the floor, elbows ${d(P.stats(poses.bottom).elbow)}`);
set('Pike', 'Body in one line', `Hips ${d(poses.pikeH.ch.hip_r.flex)} in the air, fingertips ${Math.round(F.handToSeg(Wp, 'knee_r', 'ankle_r', 'handtip_r'))} cm from the shins`);
set('Flight', 'Hands and feet planted', `Lowest point ${r1(L.shapeMinY(Wp).y)} cm above the floor at the pike, pelvis up to ${Math.round(rep.pelvisY[1])} cm`);
set('Tempo', 'Plank 0.5 s', '0.9 s down, 0.35 s launch, 0.4 s pike, 0.45 s landing, 0.6 s reset');
F.finish('Aztec Push-up', ex, rep, []);
console.log('  pike pitch', poses.pikeH.root.rot.pitch, 'trunk', trunkAng(Wp).toFixed(1), 'hipY', r1(Wp.pelvis.p[1]), 'chest bottom', r1(P.chestMinY(Wb)));
