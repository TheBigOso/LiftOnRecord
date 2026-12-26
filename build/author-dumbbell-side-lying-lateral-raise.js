// Dumbbell Side Lying Lateral Raise. Authored on the right:
// lying on the left side on a mat, hips and knees bent and stacked, the bottom (left) hand under the side of the head
// (b6-06 sideLie, as the side-lying rear lateral raise). The right arm lies along the side, the dumbbell just above the
// right hip with the palm toward the thigh (thumb forward). The straight arm (soft, fixed elbow) rises out and up in line
// with the body (abduction in the trunk's frontal plane) until it points at the ceiling; pause; slow lowering to just above
// the hip. Side-lying loads the start of the raise most. The trunk stays stacked; no planted contacts (lying).
const L = require('./lib');
const { V, Q, r1 } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/b6-06');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-side-lying-lateral-raise.json');
const ID = meta.exercise.id;

const SZ = [32, 12], TH1 = +(process.env.TH1 || 92), CLR = +(process.env.CLR || 1.5);
const side = G.sideLie();
const base = side.pose;
const W0 = L.fk(base);
const axis = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
const fwd0 = Q.rot(W0.spine_t6.q, [1, 0, 0]), fr = B.perp(fwd0, axis);
let up = V.norm(V.cross(axis, fr)); if (up[1] < 0) up = V.scale(up, -1);
const armDir = (th) => V.add(V.scale(axis, -Math.cos(th * B.D2R)), V.scale(up, Math.sin(th * B.D2R)));
const keyAt = (th, f) => ({ dir: armDir(th), flex: 10, thumb: fr, wElbow: 0, sc: { protract: 2, elevate: r1(-4 + 10 * f) } });
const G0 = { plane: 0, elev: 20, axial: 0, flex: 10, pron: 90 };
const clrAt = (th) => { const q = B.armKey(base, keyAt(th, 0), G0, []); return K.heldClear(L.fk(q), [{ side: 'r', grip: 'handle', size: SZ }]).d; };
let lo = 0, hi = 60; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (clrAt(m) < CLR) lo = m; else hi = m; }
const TH0 = r1(hi), N = 5;
const keys = B.fsOf(N).map((f, i) => Object.assign({ name: `k${i}` }, keyAt(G.lerp(TH0, TH1, f), f)));
const { poses, err } = B.chain(base, [], keys, { mirror: false, guess: G0 });
const ex = H.module_(meta, [], poses, B.raiseFrames(meta, N));
ex.props = [B.dbProp('r')];
const Wa = L.fk(poses.k0), Wb = L.fk(poses[`k${N}`]);
const fromTrunk = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
B.kin(ex, {
  'Shoulder abduction': [`${B.deg(fromTrunk(Wa))} from the trunk (dumbbell just above the hip)`, `${B.deg(fromTrunk(Wb))} from the trunk (arm ${B.deg(V.angle(V.sub(Wb.wrist_r.p, Wb.shoulder_r.p), [0, 1, 0]))} from vertical)`],
  'Elbow flexion': [B.deg(B.elbowAng(Wa)), B.deg(B.elbowAng(Wb))],
  Grip: ['Palm toward the thigh, thumb forward', 'Thumb forward'],
  'Body position': [`On the left side, hips ${B.deg(base.ch.hip_l.flex)}, knees ${B.deg(base.ch.knee_l.flex)}, left hand under the head`, 'Unchanged (trunk stays stacked)'],
  Tempo: ['Pause 0.6 s', '1.5 s up, 0.4 s at the top, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: SZ }], planted: [], log: { TH0, err } });
