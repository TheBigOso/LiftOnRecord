// Front Plank Toe Tap: forearm
// plank on a mat (elbows under the shoulders, body in one line, on the balls of the feet). The right foot lifts, steps out
// to the side and taps the mat about a foot-length wide, then returns beside the left; then the left foot. The pelvis
// and trunk stay still and square (root fixed), so the forearms and the supporting foot stay planted. Both sides in one
// loop. Forearm plank frame from b6-18 (author-front-plank.js); a moving leg's contact goes to weight 0 and its channels
// are set by FK (hip abduction, with hip flexion solved for the foot height).
const L = require('./lib');
const { V, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/front-plank-toe-tap.json');

const FP = B.forearmPlank();
const { plank0, contacts, E } = FP;
const W0 = L.fk(plank0, contacts);
const OUT = 24; // extra hip abduction at the tap (deg)
// leg s at abduction fraction f, foot bottom `clr` cm above the mat (hip flexion solved)
function legOut(s, f, clr) {
  const q = clone(plank0), h0 = plank0.ch[`hip_${s}`];
  q.ik[`leg_${s}`].weight = 0;
  q.ch[`hip_${s}`] = { flex: h0.flex, abd: F.r3(h0.abd + OUT * f), rot: h0.rot };
  q.ch[`knee_${s}`] = { flex: F.r3(plank0.ch[`knee_${s}`].flex + 4 * Math.sin(Math.PI * f)) };
  const sol = L.solvePose(q, [`ch.hip_${s}.flex`], [(W) => [(CA.minOf(W, [`foot_${s}`]) - clr) * 3]], { iters: 100 }).pose;
  sol.ch[`hip_${s}`].flex = F.r3(sol.ch[`hip_${s}`].flex);
  return sol;
}
const poses = { plank: plank0 };
for (const s of ['r', 'l']) {
  const off = clone(plank0); off.ik[`leg_${s}`].weight = 0; poses[`${s}Off`] = off;
  poses[`${s}Lift`] = legOut(s, 0.25, 3); poses[`${s}Mid`] = legOut(s, 0.6, 3.5); poses[`${s}Tap`] = legOut(s, 1, 0.3);
}
const keyframes = [[0, 'plank'], [0.8, 'plank']];
let t = 0.8;
for (const s of ['r', 'l', 'r', 'l']) {
  keyframes.push([t + 0.1, `${s}Off`], [t + 0.3, `${s}Lift`], [t + 0.5, `${s}Mid`], [t + 0.7, `${s}Tap`], [t + 0.85, `${s}Tap`], [t + 1.05, `${s}Mid`], [t + 1.25, `${s}Lift`], [t + 1.45, `${s}Off`], [t + 1.55, 'plank']);
  t += 1.75;
}
keyframes.push([8.2, 'plank']);
const ex = F.mod(meta, poses, F.kf(keyframes), contacts);
F.setMeasure(ex, 'trunkFlexion', 1, 1);
const sw = P.sweep(ex, ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s] })));
const rep = CA.scan(ex, {});
const Wt = L.fk(poses.rTap, contacts);
const wide = Wt.ankle_r.p[2] - W0.ankle_r.p[2];
F.setKin(ex, 'Body line', `${F.deg(B.bodyLine(W0))} off straight (shoulder-hip-ankle)`, 'Unchanged on the supporting leg (pelvis fixed)');
F.setKin(ex, 'Foot tap', `Feet ${Math.round(2 * W0.ankle_r.p[2])} cm apart`, `Tapping foot ${Math.round(wide)} cm out to the side (hip abduction ${F.deg(OUT)} more)`);
F.setKin(ex, 'Elbow position', `Under the shoulders, ${Math.round(2 * E.r[2])} cm apart`, 'Unchanged (forearms planted)');
F.setKin(ex, 'Tempo', 'Plank 0.8 s', 'About 0.7 s out, short tap, 0.7 s back per foot, two taps per side');
F.report('front-plank-toe-tap', ex, { floor: Math.min(sw.floor, rep.floor), floorAt: sw.floorAt, slide: Math.max(sw.slide, rep.slide), still: rep.still, elbowDrift: sw.drift, limits: rep.limits, wide: +wide.toFixed(1) }, [sw.drift > 0.3 && 'elbows leave their mat points']);
