// Alternating Under Knee Clap.
// Supine, legs long, arms reaching up over the chest. Raise the straight right leg and
// curl the trunk up, bringing the hands to either side of the right thigh and clapping them together under the knee; lower
// the trunk and the leg; repeat with the left leg (mirror image). Body shapes from the V-up author (b7-39 body).
const L = require('./lib');
const { V, R } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/alternating-under-knee-clap.json');

const REST = { heel: 0.2, knee: 3, dorsi: -20, abd: -2 };
const up = (deg, knee = 10) => ({ r: { deg, knee, dorsi: -15, abd: 2 }, l: REST });
const at = (a) => (p) => F.armsAt(p, a, { out: 0.1, guess: [90, 100, 0] });
// wrists under the right knee: gap = half the distance between the wrists (cm)
const under = (gap) => (p) => {
  const W = L.fk(p), H = W.hip_r.p, Kn = W.knee_r.p, dx = Kn[0] - H[0], dy = Kn[1] - H[1], n = Math.hypot(dx, dy), nrm = [dy / n, -dx / n, 0];
  const c = V.add(V.add(H, V.scale(V.sub(Kn, H), 0.82)), V.scale(nrm, 11));
  return F.armsTo(p, [c[0], c[1], Kn[2] + gap], [c[0], c[1], Kn[2] - gap], { guess: [90, 90, 0], flex: null, wrist: { pron: 70, flex: 0, dev: 0 }, left: { wrist: { pron: 70, flex: 0, dev: 0 } } });
};
const K = {
  lie: { pitch: 0, leg: REST, arms: at(88) },
  up1: { trunk: 14, curl: { l5: 2, t12: 12, t6: 12 }, neck: 28, legs: up(30), arms: at(70) },
  top: { trunk: 32, curl: { l5: 5, t12: 16, t6: 13 }, neck: 26, legs: up(64), arms: under(14) },
  clap: { trunk: 33, curl: { l5: 5.5, t12: 16.5, t6: 13 }, neck: 26, legs: up(65), arms: under(5.5) },
  down1: { trunk: 12, curl: { l5: 2, t12: 10, t6: 10 }, neck: 24, legs: up(28), arms: at(72) },
};
const poses = {};
for (const [n, k] of Object.entries(K)) { poses[n] = F.body(k); if (n !== 'lie') poses[n + 'L'] = F.mirrorPose(poses[n]); }
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['upR', 'top', 'up1'], ['clapR', 'clap'], ['downR', 'lie', 'down1'],
  ['upL', 'topL', 'up1L'], ['clapL', 'clapL'], ['downL', 'lie', 'down1L'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = F.hipMeasure(ex, 5, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
const Wt = L.fk(poses.clap), Wl = L.fk(poses.lie), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Wl))} (lying)`, `${d(C.trunkFromFloor(Wt))} from the floor`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk)} (raised leg ${d(C.legFromFloor(Wt, 'r'))} from the floor)`);
set('Hands', 'Reaching up over the chest', `Clap under the knee (wrists ${Math.round(V.len(V.sub(Wt.wrist_r.p, Wt.wrist_l.p)))} cm apart)`);
set('Tempo', 'Rest 0.5 s', '0.9 s up, 0.3 s clap, 0.9 s down per leg');
const hit = Math.min(F.handToSeg(Wt, 'hip_r', 'knee_r', 'wrist_r'), F.handToSeg(Wt, 'hip_r', 'knee_r', 'wrist_l'));
F.finish('Alternating Under Knee Clap', ex, rep, [hit < 8 && `wrists inside the thigh (${hit.toFixed(1)} cm from its axis)`]);
console.log('  wrist to thigh axis', hit.toFixed(1), 'hand-hand', V.len(V.sub(Wt.handtip_r.p, Wt.handtip_l.p)).toFixed(1));
