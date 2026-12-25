// Machine Seated Crunch (chest pad): seated ab crunch machine (prop kind
// 'lever_machine', type chest_press re-fitted: one lever, seat and back pad, weight stack behind). Sitting with the back
// on the pad and the feet flat (planted), with a pad on the upper chest (the lever follows the top of the sternum), the hands on handles beside the pad. The trunk curls forward (lumbar and thoracic flexion, chin tucked)
// while the pelvis stays on the seat, then uncurls under control; the lever pivot sits on the circle through the followed
// point upright, half-curled and curled, and the hands are solved onto the handles at every key. Bilateral. Family
// build/families/b8-04.js seatedCrunch.
// GYM-242 review: the lever swung about 70 degrees while the trunk curled, so the pad and handles slid down the drawn body
// from the collarbones to the lower ribs and the hands rode up beside the head with the elbows high. The followed point on
// the rig (neck to T6 line) does not move like the drawn upper sternum, whose skin also follows the lower spine. Here the
// pad follows a point fitted to the drawn upper sternum (STERNUM: the midline skin point 8 cm below the neck in the
// exported model, sampled over the curl and scaled back to rig cm), the pivot is the circle through that point's path, the
// pad is turned to lie flat on the chest, and the hands are solved onto the handles with the elbows down and forward.
// Was build/families/b8-04.js seatedCrunch (mode 'chest'); that family is unchanged for the other seated crunches.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips'), C = require('./families/eq-cable'), CH = require('./families/b3-chest'), GL = require('./families/gear-lever'), G3 = require('./families/gear-g3m');
const meta = require('./meta/lever-seated-crunch-chest-pad.json');
const ENV = (k, d) => +(process.env[k] ?? d);
// [curl 0..1 (at() below), x, y] of the drawn upper sternum (rig cm), sampled from the previous export (same body loop)
const STERNUM = [[0, -12.3, 97.02], [0.054, -11.28, 96.37], [0.231, -8.14, 94.25], [0.385, -5.83, 91.93], [0.538, -3.7, 89.62], [0.692, -2.03, 87.13], [0.847, -0.65, 84.54], [1, 0.37, 81.85], [0.851, -0.65, 84.44], [0.65, -2.4, 87.77], [0.45, -4.9, 91.01], [0.149, -9.53, 95.26]];
const PADT = 4, GAP = ENV('GAP', 1.4), HZ = 22, N = 6;
const backP = { x: -26, y: 50, h: 62, w: 34, t: 9, angle: 8 };
const M0 = GL.machine('chest_press', { back: backP });
const st = GL.seated(M0, { feet: 'floor', knee: 90, stance: 16, footAhead: 6 }), contacts = st.contacts;
const up = clone(st.pose); up.ch.neck_c7 = { rot: 0, flex: 2 }; up.ch.head_c1 = { rot: 0, flex: 4 };
const at = (c) => { const p = clone(up); p.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r1((p.ch.spine_l5.flex || 0) + 10 * c) }; p.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r1(24 * c) }; p.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(18 * c) }; p.ch.neck_c7 = { rot: 0, flex: r1(2 + 14 * c) }; p.ch.head_c1 = { rot: 0, flex: r1(4 + 10 * c) }; return p; };
const Wf = L.fk(at(0), contacts), Wc = L.fk(at(1), contacts);
// chest forward normal (perpendicular to the T6 -> neck line, pointing ahead of the chest)
const fwd = (W) => { const d = V.norm([W.neck_c7.p[0] - W.spine_t6.p[0], W.neck_c7.p[1] - W.spine_t6.p[1], 0]); return [d[1], -d[0], 0]; };
// pad centre targets: the sternum skin point pushed out along the chest normal by half the pad plus a small gap
const samples = STERNUM.map(([c, x, y]) => { const W = L.fk(at(c), contacts), n = fwd(W); return { W, T: [x + n[0] * (PADT / 2 + GAP), y + n[1] * (PADT / 2 + GAP)] }; });
// best rig segment and (t, off) for the follow point: least squares over the samples (linear in t and off)
let fit = null;
for (const [a, b] of [['spine_t12', 'spine_t6'], ['spine_t6', 'neck_c7'], ['spine_l5', 'spine_t12']]) {
  let A11 = 0, A12 = 0, A22 = 0, B1 = 0, B2 = 0;
  const parts = samples.map(({ W, T }) => { const pa = W[a].p, pb = W[b].p, u = [pb[0] - pa[0], pb[1] - pa[1]], dl = Math.hypot(u[0], u[1]), pp = [-u[1] / dl, u[0] / dl], r = [T[0] - pa[0], T[1] - pa[1]]; return { u, pp, r }; });
  for (const { u, pp, r } of parts) { A11 += u[0] * u[0] + u[1] * u[1]; A12 += u[0] * pp[0] + u[1] * pp[1]; A22 += 1; B1 += u[0] * r[0] + u[1] * r[1]; B2 += pp[0] * r[0] + pp[1] * r[1]; }
  const det = A11 * A22 - A12 * A12, t = (B1 * A22 - B2 * A12) / det, off = (A11 * B2 - A12 * B1) / det;
  const res = Math.max(...parts.map(({ u, pp, r }) => Math.hypot(t * u[0] + off * pp[0] - r[0], t * u[1] + off * pp[1] - r[1])));
  if (!fit || res < fit.res) fit = { joints: [a, b], t: +t.toFixed(4), off: +off.toFixed(2), res };
}
const follow = { grip: null, joints: fit.joints, t: fit.t, off: fit.off };
const padAt = (W) => { const a = W[follow.joints[0]].p, c = W[follow.joints[1]].p, d = V.norm([c[0] - a[0], c[1] - a[1], 0]); return V.add(V.add(a, V.scale(V.sub(c, a), follow.t)), [-d[1] * follow.off, d[0] * follow.off, 0]); };
const P0 = padAt(Wc), Pm = padAt(L.fk(at(0.5), contacts)), P1 = padAt(Wf), cc = G3.circle3(P0, Pm, P1);
// pad flat on the chest at lever angle 0 (curled): its thin axis along the curled chest normal
const nC = fwd(Wc), padRot = r1(Math.atan2(-nC[0], nC[1]) * 180 / Math.PI);
const armPads = [{ c: [r1(P0[0]), r1(P0[1]), 0], size: [12, PADT, 26], rot: [0, 0, padRot] }];
const mk = (range) => GL.machine('chest_press', { arms: 'single', pivot: [r1(cc[0]), r1(cc[1]), 0], end: [r1(P0[0]), r1(P0[1]), 0], armZ: HZ + 8, handleZ: HZ, endKind: 'handles', endSize: [10, 1.6], endRot: [0, 90, 0], follow, range, back: backP, load: 'stack', stack: { x: -75, z: 0, h: 120 }, armPads, columns: [[r1(cc[0]), 34]] });
const M1 = mk([-179, 179]), A1 = r1(GL.angleOf(M1, Wf, 'arm'));
const M = mk(G3.rangeOf(0, A1, 4));
// hands on the handles beside the shoulders, elbows down and a little forward of the trunk
const fs = Array.from({ length: N + 1 }, (_, i) => i / N), bodies = fs.map((f) => at(1 - f));
let g = { plane: 40, elev: 30, axial: 0, pron: 90, flex: 120 };
const ELB = [ENV('ELB_F', 0.3), -1];
const arms = bodies.map((p, i) => {
  const W = L.fk(p, contacts), a = GL.angleOf(M, W, 'arm'), e = GL.endAt(M, 'arm', a), S = W.shoulder_r.p, n = fwd(W), dn = V.norm([W.spine_t6.p[0] - W.neck_c7.p[0], W.spine_t6.p[1] - W.neck_c7.p[1], 0]);
  const E = V.add(S, V.scale(V.norm(V.add(V.scale(n, ELB[0]), V.scale(dn, -ELB[1]))), L.UA));
  const q = C.armR(p, contacts, { grip: [e[0], e[1], HZ], axis: [0, 0, 1], palm: [0, 0, -1], wPalm: 0.3, elbow: E, wElbow: ENV('WELB', 0.4), guess: g });
  g = C.guessOf(q); return { f: fs[i], pose: C.mirrorArm(CH.strip(q)), err: q.__err.grip, elbowErr: q.__err.elbow };
});
const { poses, keyframes } = CH.repKeys(arms, CH.phaseT(meta), null);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [M.prop, ...GL.handProps()];
const rep = GL.track(ex, M, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/, partSkip: { back: /^(hand|thumb|forearm)_/, seat: /^(hand|thumb|forearm)_/ } });
GL.gate(meta.exercise.id, rep, { maxOffArc: 0.8, minClear: -1.5 });
C.limits(ex.poses);
const set = H.setKin(ex), d = G3.deg, tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(Wf.neck_c7.p, Wf.pelvis.p));
const grip = Math.max(...arms.map((a) => a.err));
set('Trunk flexion', 'setup', 'Sitting tall, back on the pad'); set('Trunk flexion', 'peak', `Trunk curled ${d(tf(Wc))} forward over the pelvis`);
set('Pelvis', 'setup', 'On the seat, feet flat'); set('Pelvis', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${r1(cc[2])} cm from the pad, beside the trunk (${r1(cc[0])}, ${r1(cc[1])} cm); pad on the upper sternum`); set('Lever', 'peak', `Lever turns ${Math.abs(A1)}°; within ${rep.arms.arm.offArc} cm of the chest`);
set('Tempo', 'setup', 'Pause 0.5 s sitting tall'); set('Tempo', 'peak', '1.3 s down, 0.5 s squeeze, 2 s up');
G3.fillDash(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  follow ${JSON.stringify(follow)} fit ${fit.res.toFixed(2)} cm; pivot ${M.P.pivot} r ${r1(cc[2])} A1 ${A1} padRot ${padRot} grip ${grip.toFixed(2)} elbow ${Math.max(...arms.map((a) => a.elbowErr)).toFixed(1)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
if (grip > 0.8) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
