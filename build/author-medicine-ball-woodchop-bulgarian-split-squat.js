// Medicine Ball Woodchop Bulgarian Split Squat: the top of the left
// foot rests on a 45 cm flat bench behind, the right foot planted a long step ahead (both planted). Standing tall, a 24 cm
// medicine ball is held in both hands high over the left shoulder with long arms, chest turned a little to the left. As the
// body lowers into the split squat (front thigh about parallel), the ball chops diagonally down across the body to beside
// the outside of the right thigh and knee, the chest turning to the right; driving up, the ball rises back up the same
// diagonal. Authored right leg in front (the player mirrors). Split-squat set-up (rear foot on the pad, root by bisection,
// bench prop) copied from author-dumbbell-goblet-glute-dominant-bulgarian-split-squat.js; trunk twist as b7-16 standBody;
// arms solved onto the ball (b7-16 armsBall, swingC); gear: medicine ball (gear-g3attach medBall).
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const B7 = require('./families/b7-16');
const { G } = B7;
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('medicine-ball-woodchop-bulgarian-split-squat');
const ID = meta.exercise.id, BALL = 24, WIDTH = BALL + 3;

const BENCH_H = 45, TOE = 6;
const REAR_PITCH = +(process.env.REAR_PITCH || 162);   // rear foot pitched over: toes back and a little down, laces on the pad
const FRONT_X = +(process.env.FRONT_X || 52), REAR_X = -42, Z = 9;
// contacts: front foot flat; rear foot laces down on the bench
const footQ = (pitch, yaw) => Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch));
const contacts = [H.legC('r', { rot: footQ(0, -TOE) }), Object.assign(H.legC('l', { rot: footQ(REAR_PITCH, 0), id: 'bench_l', label: 'Left foot (on the bench)', pole: [1, -0.4, -0.1] }))];
const st = L.POSES.standing({ stance: Z, toeOut: TOE }).pose;
// rear ankle height: the lowest point of the pitched foot shape rests on the pad. The skinned foot sits about 0.6-0.8 cm higher
// than the rig ellipsoid in this orientation (measured over the pad with b2/scratch/legs/footmesh.mjs), so it is lowered by that.
const MESH_DORSUM = 0.6;
const REAR = (() => {
  const p = clone(st); p.ik = { bench_l: { target: [REAR_X, 50, -Z], weight: 1 } };
  const lp = H.lowPoint(L.fk(p, contacts), 'foot_l');
  return [REAR_X, r1(50 - (lp[1] - BENCH_H) - MESH_DORSUM), -Z];
})();
const FRONT = [FRONT_X, L.ANKLE_H, Z];
// bench: seat end toward the athlete, its near edge just behind the rear ankle (the front of the ankle overhangs the edge)
const EDGE_X = REAR_X - 3;
const benchProp = { id: 'bench', kind: 'bench', center: [EDGE_X - 20, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 };


function pose(root, pitch, tw) {
  let p = clone(st);
  p.root.pos = root.slice(); p.root.rot = { pitch };
  Object.assign(p.ch, { spine_l5: { rot: r1(-tw * 0.08), flex: -2, latFlex: 0 }, spine_t12: { rot: r1(-tw * 0.46), flex: 0, latFlex: 0 }, spine_t6: { rot: r1(-tw * 0.46), flex: 1, latFlex: 0 } });
  const lean = -pitch - 1; p.ch.neck_c7 = { rot: r1(tw * 0.25), flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: r1(tw * 0.25), flex: r1(-lean * 0.45) };
  p.ik = { leg_r: { target: FRONT.slice(), weight: 1 }, bench_l: { target: REAR.slice(), weight: 1 } };
  p = H.fitLeg(p, 'r', contacts[0], FRONT, { rot: 0 });
  p = H.fitLeg(p, 'l', contacts[1], REAR, { rot: 0 });
  delete p.__cost;
  return p;
}
const W = (p) => L.fk(p, contacts);
const kneeR = (p) => H.kneeOf(W(p), 'r');
function rootFor(x, knee, pitch) {
  let a = 30, b = 105;
  for (let i = 0; i < 40; i++) { const y = (a + b) / 2; if (kneeR(pose([x, y, 0], pitch, 0)) > knee) a = y; else b = y; }
  return r1((a + b) / 2);
}
const PITCH_TOP = -6, PITCH_BOT = +(process.env.PB || -24), KNEE_BOT = 92, SHIN = 6;
const shinFwd = (p) => { const w = W(p); return Math.atan2(w.knee_r.p[0] - w.ankle_r.p[0], w.knee_r.p[1] - w.ankle_r.p[1]) / R.DEG; };
let xa = -20, xb = 40, XB = 0;
for (let i = 0; i < 30; i++) { XB = (xa + xb) / 2; if (shinFwd(pose([XB, rootFor(XB, KNEE_BOT, PITCH_BOT), 0], PITCH_BOT, 0)) > SHIN) xb = XB; else xa = XB; }
XB = r1(XB);
const YB = rootFor(XB, KNEE_BOT, PITCH_BOT), XT = r1(XB - 3), YT = rootFor(XT, 14, PITCH_TOP);
// ball: high over the left shoulder at the top (f = 0), low beside the outside of the right thigh at the bottom (f = 1)
const TW0 = 22, TW1 = -28;
const BT = { ang: 148, reach: 54, az: 38 }, BB = { ang: +(process.env.BA || 35), reach: +(process.env.BR || 54), az: +(process.env.BZ || -75) };
let g = { plane: 80, elev: 130, axial: -80, elbow: 25, pron: -70, flex: 0, dev: 0 }, gl = { plane: 75, elev: 130, axial: -100, elbow: 35, pron: -80, flex: 0, dev: 0 };
function at(f) {
  const e = G.ease(f), tw = TW0 + (TW1 - TW0) * e;
  const b = pose([r1(XT + (XB - XT) * f), r1(YT + (YB - YT) * f), 0], r1(PITCH_TOP + (PITCH_BOT - PITCH_TOP) * f), tw);
  b.ch.sc_r = { protract: 8, elevate: r1(12 - 8 * e) }; b.ch.sc_l = clone(b.ch.sc_r);
  const C = B7.swingC(b, BT.ang + (BB.ang - BT.ang) * e, BT.reach + (BB.reach - BT.reach) * e, BT.az + (BB.az - BT.az) * e);
  const side = Q.rot(Q.axis([0, 1, 0], tw * 0.8), [0, 0, 1]);
  const a = B7.armsBall(b, C, WIDTH, { side, gR: g, gL: gl }); g = B7.gOf(a, 'r'); gl = B7.gOf(a, 'l');
  for (const j in a.ch) for (const c in a.ch[j]) if (typeof a.ch[j][c] === 'number' && c !== 'elev') a.ch[j][c] = r1(L.wrap(a.ch[j][c]));
  return a;
}
const NK = 12, poses = {}; let err = 0;
for (let i = 0; i <= NK; i++) { const q = at(i / NK); err = Math.max(err, q.__err || 0); delete q.__err; delete q.__cost; poses[`d${i}`] = q; }
poses.settle = (() => { const q = at(0.985); delete q.__err; delete q.__cost; return q; })();
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dur = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'd0' }, { t: P.setup.end, pose: 'd0' }];
for (let i = 1; i <= NK; i++) keyframes.push({ t: +(P.lower.start + (P.lower.end - P.lower.start) * i / NK).toFixed(3), pose: `d${i}` });
keyframes.push({ t: +((P.bottom.start + P.bottom.end) / 2).toFixed(3), pose: 'settle' }, { t: P.bottom.end, pose: `d${NK}` });
for (let i = NK - 1; i >= 0; i--) keyframes.push({ t: +(P.rise.start + (P.rise.end - P.rise.start) * (NK - i) / NK).toFixed(3), pose: `d${i}` });
keyframes.push({ t: Dur, pose: 'd0' });
const ex = H.module_(meta, contacts, poses, keyframes);
const ball = G.medBall({ d: BALL });
ex.props = [benchProp, ball];
const bp = B7.ballProbe(ball, BALL);
let shinOverPad = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'bench_l'], probe: (Wx) => {
  bp.probe(Wx);
  for (let k = 0; k <= 10; k++) { const pnt = V.add(Wx.ankle_l.p, V.scale(V.sub(Wx.knee_l.p, Wx.ankle_l.p), k / 10)); if (pnt[0] < EDGE_X) shinOverPad = Math.min(shinOverPad, pnt[1] - (3.2 + 2 * k / 10) - BENCH_H); }
} });
const Wt = W(poses.d0), Wb = W(poses[`d${NK}`]);
const shLine = (Wx) => Math.atan2(-(Wx.shoulder_r.p[0] - Wx.shoulder_l.p[0]), Wx.shoulder_r.p[2] - Wx.shoulder_l.p[2]) * 180 / Math.PI;
B.kin(ex, {
  'Front knee flexion': [`≈${Math.round(H.kneeOf(Wt, 'r'))}°`, `≈${Math.round(H.kneeOf(Wb, 'r'))}°, shin ≈${Math.round(shinFwd(poses[`d${NK}`]))}° forward of vertical`],
  'Trunk rotation': [`Shoulders turned ≈${Math.round(Math.abs(shLine(Wt)))}° toward the rear-leg side`, `≈${Math.round(Math.abs(shLine(Wb)))}° toward the front leg`],
  'Ball path': [`Ball centre ${Math.round(G.medBallAt(Wt, ball).c[1])} cm high over the left shoulder`, `${Math.round(G.medBallAt(Wb, ball).c[1])} cm high beside the right thigh`],
  'Rear foot': [`${BENCH_H} cm flat bench, laces down`, 'Stays on the pad'],
  Tempo: ['Hold 0.7 s', '1.6 s down, 0.3 s pause, 1.4 s up, 0.7 s reset'],
});
B.fitMeasure(ex);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} root top [${XT},${YT}] bottom [${XB},${YB}]\n  ${JSON.stringify(rep)} ${bp.str()} shinOverPad ${r1(shinOverPad)}`);
bp.fail(rep, err);
if (bp.clr < -0.5) { console.error('FAIL: ball into the body'); process.exitCode = 1; }
if (shinOverPad < -0.5) { console.error('FAIL: rear shin into the bench'); process.exitCode = 1; }
const lim = B.G.limits(ex.poses); if (lim.length) { console.error('FAIL: ' + lim.join('; ')); process.exitCode = 1; }
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) { const Wx = W(p), c = G.medBallClear(Wx, ball); console.log(n, 'width', G.medBallAt(Wx, ball).width.toFixed(1), 'clr', c.d.toFixed(1), c.id, 'C', G.medBallAt(Wx, ball).c.map(Math.round)); }
