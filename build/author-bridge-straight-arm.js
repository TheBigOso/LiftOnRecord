// Bridge (straight arm): sit with
// the legs long and the hands on the mat behind the hips, fingers toward the feet; press through the hands and heels to lift
// the hips into a straight-arm reverse plank (shoulders to heels in one line), hold, lower back to sitting. Bilateral.
// Reverse plank (hands, heels, root) copied from author-reverse-plank-leg-lift.js; the seated start and the path between
// are re-seated keys: pelvis height set, root x and pitch solved so the arms stay long to the planted hands and the legs
// reach the planted heels.
const B = require('./families/b8-53');
const { r1, clone, dg, L, V } = B;
const meta = B.meta('bridge-straight-arm');
const S = B.src('reverse-plank-leg-lift'), C = S.contacts, top = S.poses.hold;
const LMAX = L.UA + L.FA, LEG = L.rig.byId.knee_r.offset ? V.len(L.rig.byId.knee_r.offset) + V.len(L.rig.byId.ankle_r.offset) : 83.5;
const armR = (W, q) => V.len(V.sub(W.shoulder_r.p, q.ik.arm_r.target)), legR = (W, q) => V.len(V.sub(W.hip_r.p, q.ik.leg_r.target));
const R0 = armR(L.fk(top, C), top);
const common = (pitch, reach, w = 0.1) => [(W, q) => [(armR(W, q) - reach) * 3, Math.max(0, legR(W, q) - 0.995 * LEG) * 8, Math.max(0, armR(W, q) - 0.995 * LMAX) * 8], L.obj.reg('root.rot.pitch', pitch, w)];
const sit0 = clone(top); sit0.root.pos = [-6, 12, 0]; sit0.root.rot = { pitch: 28 }; sit0.ch.neck_c7 = { rot: 0, flex: 6 }; sit0.ch.head_c1 = { rot: 0, flex: 6 };
const sit = L.solvePose(sit0, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(B.H.bottomOf(W, 'buttock_r') - 0.4) * 5, Math.min(0, L.shapeMinY(W).y + 0.3) * 5], ...common(28, 0.95 * LMAX)], { contacts: C }).pose;
const RS = armR(L.fk(sit, C), sit);
const at = (f) => { if (f === 0) return sit; if (f === 1) return top; const e = f * f * (3 - 2 * f), p = blendP(sit, top, e);
  return L.solvePose(p, ['root.pos.0', 'root.rot.pitch'], [...common(sit.root.rot.pitch + (top.root.rot.pitch - sit.root.rot.pitch) * e, RS + (R0 - RS) * e), (W) => [Math.min(0, L.shapeMinY(W).y - 0.2) * 5], L.obj.reg('root.pos.0', sit.root.pos[0] + (top.root.pos[0] - sit.root.pos[0]) * e, 0.4)], { contacts: C }).pose; };
function blendP(a, b, e) { return B.blend(a, b, e); }
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = at(f); });
const list = [['k0', 'setup', 0], ['k0', 'setup', 1], ['k1', 'lift', 0.22], ['k2', 'lift', 0.42], ['k3', 'lift', 0.62], ['k4', 'lift', 0.82], ['k5', 'lift', 1],
  ['k5', 'hold', 1], ['k4', 'lower', 0.2], ['k3', 'lower', 0.4], ['k2', 'lower', 0.6], ['k1', 'lower', 0.8], ['k0', 'lower', 1], ['k0', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
const Ws = L.fk(sit, C), Wt = L.fk(top, C);
const line = (W) => B.V.angle(B.V.sub(W.neck_c7.p, W.pelvis.p), B.V.sub(W.pelvis.p, W.ankle_r.p));
const elbow = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
B.finish(ex, { kinRows: {
  'Hip flexion': [`Sitting, trunk ${dg(90 - sit.root.rot.pitch)} up from the floor; hips ${dg(180 - line(Ws))} flexed`, `${dg(line(Wt))} off a straight line at the top`],
  'Body line': [`Pelvis on the mat (buttock ${r1(B.H.bottomOf(Ws, 'buttock_r'))} cm)`, `Shoulders to heels straight, hip joint ${r1(Wt.hip_r.p[1])} cm up`],
  Arms: [`Elbows ${dg(elbow(Ws))}`, `Elbows ${dg(elbow(Wt))} (straight)`],
  Tempo: ['Sitting 0.8 s', '1.2 s up, 2 s hold, 1.2 s down'],
} });
