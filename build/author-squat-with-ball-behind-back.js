// Squat with Ball behind Back: a
// 65 cm stability ball pinned between the low back and a wall, feet planted hip width a little ahead of the hips, arms
// reaching forward at shoulder height. Squat down until the thighs are about parallel (knees about 90 degrees), the back
// staying on the ball, then stand back up. The low back keeps the same distance from the wall (its point midway between the
// L5 and T12 joints is held at a fixed x by bisection on the root), so the ball, mounted on those two joints, stays against
// the wall and travels down it with the back. Bilateral. Standing body from build/families/b7-16.js standBody; gear: the
// rolling stability ball (src/gear/g3attach-balls.js, gear-g3attach rollingBall) and a wall.
const L = require('./lib');
const { V, r1, clone } = L;
const B7 = require('./families/b7-16');
const { H, G } = B7;
const GA = require('./families/gear-attach');
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('squat-with-ball-behind-back');
const ID = meta.exercise.id, BD = 65, RB = BD / 2;

const S = B7.standBody({ half: 14, toe: 8 });
const backPt = (W) => V.scale(V.add(W.spine_l5.p, W.spine_t12.p), 0.5);
const body = (x, y, hinge, f) => { const p = S.body({ x, y, hinge, spine: -2, neck: -2, prot: 8, elev: 4 }); return B7.armsForward(p, 80 + 4 * f, { elbow: 6 }); };
const X0 = +(process.env.X0 || -22);
const W0 = L.fk(body(X0, 89, 0, 0), S.contacts), XB = r1(backPt(W0)[0]);
function solveAt(knee, hinge, f) {
  let y = 89, x = X0;
  for (let it = 0; it < 4; it++) {
    let a = 40, b = 92; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (H.kneeOf(L.fk(body(x, m, hinge, f), S.contacts), 'r') > knee) a = m; else b = m; } y = (a + b) / 2;
    let xa = x - 30, xb = x + 30; for (let i = 0; i < 30; i++) { const m = (xa + xb) / 2; if (backPt(L.fk(body(m, y, hinge, f), S.contacts))[0] > XB) xb = m; else xa = m; } x = (xa + xb) / 2;
  }
  const p = body(r1(x), r1(y), hinge, f); delete p.__cost; return p;
}
const KT = 8, KBOT = +(process.env.KB || 92), N = 6;
const poses = {};
B.fsOf(N).forEach((f, i) => { poses[`k${i}`] = solveAt(KT + (KBOT - KT) * f, 4 + 4 * f, f); });
poses.hold = solveAt(KBOT + 1.5, 8, 1);
const kf = B.raiseFrames(Object.assign({}, meta, { timeline: Object.assign({}, meta.timeline, { phases: meta.timeline.phases.map((p) => Object.assign({}, p, { id: { lower: 'raise', bottom: 'top', rise: 'lower' }[p.id] || p.id })) }) }), N, { hold: 'hold' });
const ex = H.module_(meta, S.contacts, poses, kf);
// ball: behind the low back, touching it (offset found on the standing pose), far side on the wall
const Wt = L.fk(poses.k0, S.contacts), mid = V.scale(V.add(Wt.spine_l5.p, Wt.spine_t12.p), 0.5);
let lo = 0, hi = 40; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; const c = V.add(mid, [-m, 0, 0]); if (GA.ballClear(Wt, { c, r: RB, rx: RB, ry: RB }).d < 0.2) lo = m; else hi = m; }
const C = V.add(mid, [-r1(hi), 0, 0]);
const ballProp = G.rollingBall(Wt, 'spine_l5', 'spine_t12', C, { d: BD, squash: 0.03 });
const WALL = r1(C[0] - RB);
ex.props = [ballProp, { id: 'wall', kind: 'wall', center: [r1(WALL - 5), 0, 0], size: [10, 220, 160] }];
const ballAt = (W) => { const b = G.rollingBallAt(W, ballProp); return { c: b.c, r: RB, rx: RB, ry: RB }; };
let wallGap = [1e9, -1e9], backGap = [1e9, -1e9], low = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { const b = ballAt(W), w = (b.c[0] - RB) - WALL; wallGap = [Math.min(wallGap[0], w), Math.max(wallGap[1], w)];
  const g = GA.ballClear(W, b).d; backGap = [Math.min(backGap[0], g), Math.max(backGap[1], g)]; low = Math.min(low, b.c[1] - RB); } });
const Wb = L.fk(poses[`k${N}`], S.contacts);
B.kin(ex, {
  'Knee flexion': [`≈${Math.round(H.kneeOf(Wt, 'r'))}°`, `≈${Math.round(H.kneeOf(Wb, 'r'))}° (thighs about parallel)`],
  'Hip flexion': [`≈${Math.round(poses.k0.ch.hip_r.flex)}°`, `≈${Math.round(poses[`k${N}`].ch.hip_r.flex)}°`],
  Trunk: [`Upright, ≈${Math.round(B.H ? V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]) : 0)}° from vertical`, `≈${Math.round(V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))}° from vertical, back on the ball`],
  Ball: [`${BD} cm ball, centre ${Math.round(C[1])} cm high, low back to wall`, `Slides ${Math.round(Wt.spine_l5.p[1] - Wb.spine_l5.p[1])} cm down the wall with the back`],
  Tempo: ['Pause 0.6 s at the top', '2 s down, 0.5 s hold, 1.5 s up'],
});
B.fitMeasure(ex);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} wallGap ${wallGap.map((v) => v.toFixed(2))} backGap ${backGap.map((v) => v.toFixed(2))} ballLow ${low.toFixed(1)} XB ${XB}`);
const bad = [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', wallGap[0] < -0.6 && 'ball into the wall', wallGap[1] > 1.5 && 'ball off the wall', backGap[0] < -1.5 && 'ball into the back', backGap[1] > 1.5 && 'ball off the back', ...B.G.limits(ex.poses)].filter(Boolean);
if (bad.length) { console.error('FAIL: ' + bad.join('; ')); process.exitCode = 1; }
