// 45 degrees Arms Plank.
// Hands planted about shoulder width, on the balls of the feet, body in one line; hold
// with a steady brace (two key shapes a few millimetres apart give the breathing settle). Planted hands and feet; every
// key solved with the push-up family (push.js makePush key: hip-ankle and shoulder-wrist distances, straight body line).
const L = require('./lib');
const { R, V, r1 } = L;
const { makePush } = require('./families/push');
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/45-degrees-arms-plank.json');

const P = makePush({ handY: 0, handZ: 22, ankleZ: 9, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const armAng = (p) => { const W = L.fk(p, P.contacts), S = W.shoulder_r.p, Wr = p.ik.arm_r.target; return Math.atan2(S[1] - Wr[1], Wr[0] - S[0]) / R.DEG; };
// hand x that gives a 45-degree arm (bisection; farther forward = flatter arm)
let lo = 46, hi = 110;
for (let i = 0; i < 25; i++) { const m = (lo + hi) / 2; if (armAng(P.key(m, { armD: L.reach(6), u: 0 }).pose) > 45) lo = m; else hi = m; }
const HX = r1((lo + hi) / 2);
const poses = { hold: P.key(HX, { armD: L.reach(6), u: 0 }).pose, settle: P.key(HX, { armD: L.reach(9), u: 0.1 }).pose };
const keyframes = F.byPhases(meta, 'settle', [['set', 'hold'], ['hold', 'hold'], ['ease', 'settle']]);
const ex = C.buildModule(meta, poses, keyframes, P.contacts);
const tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const Wh = L.fk(poses.hold, P.contacts), Ws = L.fk(poses.settle, P.contacts);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tr(Wh), tr(Ws)) - 3), max: Math.ceil(Math.max(tr(Wh), tr(Ws)) + 3) };
const rep = C.scan(ex, { chest: (W) => P.chestMinY(W) });
const st = P.stats(poses.hold), set = F.setKin(ex), d = F.deg;
set('Arm angle', `${d(armAng(poses.hold))} to the floor (hands ${r1(HX - L.fk(poses.hold, P.contacts).shoulder_r.p[0])} cm ahead of the shoulders)`, `${d(armAng(poses.settle))} in the settle`);
set('Body line', `Trunk ${d(st.bodyAng)} above horizontal; trunk-to-leg bend ${st.bend.toFixed(1)}°`, 'Held');
set('Hands', `Wrists ${2 * P.handZ} cm apart, elbows ${d(st.elbow)}`, 'Planted');
set('Tempo', 'Set 1.0 s', '2.6 s hold, 1.0 s settle (loop it for 20-40 s)');
F.finish('45 degrees Arms Plank', ex, rep, [Math.abs(armAng(poses.hold) - 45) > 3 && 'arm angle off 45']);
console.log('  HX', HX, 'arm', armAng(poses.hold).toFixed(1), 'stats', JSON.stringify({ elbow: st.elbow.toFixed(0), body: st.bodyAng.toFixed(1), bend: st.bend.toFixed(1), knee: st.knee.toFixed(0), dorsi: st.dorsi.toFixed(0), chest: st.chestY.toFixed(1) }));
