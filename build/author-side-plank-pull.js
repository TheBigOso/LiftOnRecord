// Side Plank Pull:
// forearm side plank on the right elbow (authored on the right; the player
// mirrors), feet stacked. The top (left) arm reaches long overhead in line with the body, then the elbow drives down to
// the ribs as in a one-arm pulldown (hand ending beside the shoulder, forearm toward the head), and reaches back up;
// three pulls. Only the top arm moves: the pelvis, trunk and legs hold the side plank (root fixed), so the right forearm
// and both feet stay planted. Side plank frame from author-side-plank.js (family b7-35 sidePlank).
const L = require('./lib');
const { V } = L;
const P = require('./families/prone');
const F = require('./families/b7-35');
const meta = require('./meta/side-plank-pull.json');

const S = F.sidePlank();
const hold = S.hold, contacts = S.contacts;
const W0 = L.fk(hold, contacts), fr = F.bodyFrame(W0), Sh = W0.shoulder_l.p;
const at = (u, s, f) => V.add(Sh, V.add(V.scale(fr.up, u), V.add(V.scale(fr.side, s), V.scale(fr.front, f || 0))));
// overhead: wrist one straight-arm length past the shoulder along the body line, a little toward the ceiling
const REACH = L.reach(6);
const over = F.armTo(hold, 'l', at(REACH * 0.985, REACH * 0.17, 1), { guess: { plane: 10, elev: 165, axial: 0, flex: 6 }, wrist: { pron: 0, flex: 0, dev: 0 } });
const G0 = F.armOf(over, 'l');
// pulled: elbow down by the ribs (out toward the ceiling a little), hand beside the shoulder, forearm toward the head
const pulled = F.armTo(over, 'l', at(4, 23, 3), { guess: { plane: 10, elev: 40, axial: -60, flex: 110 }, elbow: at(-21, 11, 1), elbowW: 1.5, wrist: { pron: 0, flex: 0, dev: 0 } });
const G1 = F.armOf(pulled, 'l');
console.log('  arm cost over/pulled', over.__cost.toFixed(3), pulled.__cost.toFixed(3), JSON.stringify(G0), JSON.stringify(G1));
// in-between keys along a straight elbow path (wrist and elbow targets blended), each solved from the previous key
const E0 = L.fk(over, contacts).elbow_l.p, E1 = L.fk(pulled, contacts).elbow_l.p, H0 = L.fk(over, contacts).wrist_l.p, H1 = L.fk(pulled, contacts).wrist_l.p;
const lerp = (a, b, u) => V.add(a, V.scale(V.sub(b, a), u));
const poses = { over: F.strip(over) }; let prev = G0;
const N = 5;
for (let i = 1; i < N; i++) {
  const u = i / N, e = lerp(E0, E1, u), dir = V.norm(V.sub(e, Sh)), eFix = V.add(Sh, V.scale(dir, L.UA));
  // wrist on an arc: keep the forearm length from the elbow while blending the direction
  const h = lerp(H0, H1, u), wd = V.norm(V.sub(h, eFix)), hFix = V.add(eFix, V.scale(wd, L.FA));
  const q = F.armTo(hold, 'l', hFix, { guess: prev, elbow: eFix, elbowW: 1.5, wrist: { pron: 0, flex: 0, dev: 0 } });
  prev = F.armOf(q, 'l'); poses[`p${i}`] = F.strip(q);
}
poses.pulled = F.strip(pulled);
const keyframes = [[0, 'over'], [0.8, 'over']];
for (const [a, b] of [[0.8, 1.8], [2.8, 3.8], [4.8, 5.8]]) {
  for (let i = 1; i < N; i++) keyframes.push([a + (0.85 * i) / N, `p${i}`]);
  keyframes.push([a + 0.85, 'pulled'], [a + 1.0, 'pulled']);
  for (let i = N - 1; i >= 1; i--) keyframes.push([b + (0.9 * (N - i)) / N, `p${i}`]);
  keyframes.push([b + 0.9, 'over']);
}
keyframes.push([7.2, 'over']);
const ex = F.mod(meta, poses, F.kf(keyframes), contacts);
F.setMeasure(ex, 'trunkFlexion', 1, 1);
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const CA = require('./families/core-a');
let bodyGap = 1e9;
const rep = CA.scan(ex, { handY: (W) => W.wrist_l.p[1] });
const Wp = L.fk(poses.pulled, contacts), Wo = L.fk(poses.over, contacts);
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_l.p, W.elbow_l.p), V.sub(W.wrist_l.p, W.elbow_l.p));
// the pulled elbow must not sink into the trunk: elbow toward the ceiling of the trunk surface
bodyGap = V.dot(V.sub(Wp.elbow_l.p, Wp.spine_t12.p), fr.side);
F.setKin(ex, 'Body line', 'Straight from head to feet, hips up', 'Unchanged (pelvis and trunk held still)');
F.setKin(ex, 'Top arm', `Overhead, in line with the body (elbow ${F.deg(elb(Wo))})`, `Elbow at the ribs, ${F.deg(elb(Wp))} bend, hand beside the shoulder`);
F.setKin(ex, 'Supporting elbow', 'Under the shoulder, forearm pointing forward', 'Unchanged (planted)');
F.setKin(ex, 'Tempo', 'Hold 0.8 s with the arm overhead', 'About 1 s down, 1 s back up, three pulls');
F.report('side-plank-pull', ex, { floor: sw.floor, floorAt: sw.floorAt, slide: sw.slide, still: 0, elbowDrift: sw.drift, limits: rep.limits, bodyGap: +bodyGap.toFixed(1) }, [sw.drift > 0.3 && 'elbow leaves its mat point', bodyGap < 6 && 'pulled elbow inside the trunk']);
