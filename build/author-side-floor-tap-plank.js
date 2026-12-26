// Side Floor Tap Plank:
// forearm side plank on the right elbow (authored on the right; the player mirrors), feet stacked,
// top hand on the hip. Lower the bottom hip until it lightly taps the mat (trunk side-bending toward the ceiling), then
// lift it back to the straight side plank; three taps. Right forearm and both feet stay planted. Every key comes from the
// side plank family's between(u) path (hips on the mat -> hold), solved so the elbow keeps its mat point.
const L = require('./lib');
const { V } = L;
const P = require('./families/prone');
const F = require('./families/b7-35');
const meta = require('./meta/side-floor-tap-plank.json');

const S = F.sidePlank({ topArm: { shoulder_l: { plane: 20, elev: 12, axial: 10 }, elbow_l: { flex: 60 }, wrist_l: { pron: 30, flex: 0, dev: 0 } } });
const contacts = S.contacts;
const W0 = L.fk(S.hold, contacts), fr = F.bodyFrame(W0);
const hipTgt = V.add(W0.hip_l.p, V.add(V.scale(fr.side, 9), V.add(V.scale(fr.up, 10), V.scale(fr.front, 2))));
const ARM = F.armOf(F.armTo(S.hold, 'l', hipTgt, { guess: { plane: 20, elev: 20, axial: 10, flex: 70 }, wrist: { pron: 20, flex: 10, dev: 0 } }), 'l');
const arm = (p) => { p.ch.shoulder_l = { plane: ARM.plane, elev: ARM.elev, axial: ARM.axial }; p.ch.elbow_l = { flex: ARM.flex }; p.ch.wrist_l = { pron: 20, flex: 10, dev: 0 }; return p; };
// tap depth: the lowest hip point about 0.6 cm above the mat
let lo = 0, hi = 0.6;
for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, h = S.lowHip(L.fk(S.between(m), contacts)); if (h < 0.6) lo = m; else hi = m; }
const U_TAP = F.r3(hi);
const at = (u) => arm(S.between(u));
const N = 9;
const poses = { hold: arm(S.hold) };
for (let i = 1; i < N; i++) poses[`d${i}`] = at(U_TAP + (1 - U_TAP) * (1 - F.ease(i / N)));
poses.tap = at(U_TAP);
const keyframes = [[0, 'hold'], [0.8, 'hold']];
for (const t0 of [0.8, 2.8, 4.8]) {
  for (let i = 1; i < N; i++) keyframes.push([t0 + (0.95 * i) / N, `d${i}`]);
  keyframes.push([t0 + 0.95, 'tap'], [t0 + 1.05, 'tap']);
  for (let i = N - 1; i >= 1; i--) keyframes.push([t0 + 1.05 + (0.95 * (N - i)) / N, `d${i}`]);
  keyframes.push([t0 + 2.0, 'hold']);
}
keyframes.push([7.2, 'hold']);
const ex = F.mod(meta, poses, F.kf(keyframes), contacts);
F.setMeasure(ex, 'trunkFlexion', 2, 2);
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const lim = require('./families/core-a').scan(ex).limits;
const Wt = L.fk(poses.tap, contacts), Wh = L.fk(poses.hold, contacts);
const lat = (p) => ['spine_l5', 'spine_t12', 'spine_t6'].reduce((s, j) => s + p.ch[j].latFlex, 0);
F.setKin(ex, 'Pelvis height', `${Math.round(S.lowHip(Wh))} cm off the mat (straight side plank)`, `${S.lowHip(Wt).toFixed(1)} cm: a light tap`);
F.setKin(ex, 'Trunk lateral bend', 'Straight', `${F.deg(Math.abs(lat(poses.tap)))} toward the ceiling at the tap`);
F.setKin(ex, 'Supporting elbow', 'Under the shoulder', 'Unchanged (planted)');
F.setKin(ex, 'Tempo', 'Hold 0.8 s', 'About 1 s down, 1 s up, three taps');
F.report('side-floor-tap-plank', ex, { floor: sw.floor, floorAt: sw.floorAt, slide: sw.slide, still: 0, elbowDrift: sw.drift, limits: lim, uTap: U_TAP, tapY: +S.lowHip(Wt).toFixed(2) }, [sw.drift > 0.3 && "elbow leaves its mat point"]);
