// Dumbbell Powell Raise. Authored on the right: lying on the
// left side along a flat bench (b6-06 sideLie raised onto the bench top, hips and knees slightly bent and stacked, the
// bottom (left) arm under the head). The right arm, long with a soft fixed elbow and a neutral grip (thumb toward the
// head), starts hanging in front of the chest below the bench top and sweeps up and back in the trunk's transverse plane
// (horizontal abduction) until it points at the ceiling; pause; slow lowering. The bench lets the arm start lower than the
// floor version (dumbbell-lying-one-arm-rear-lateral-raise). No planted contacts (lying on the bench).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/b6-06');
const B3 = require('./families/b3-back');
const DBF = require('./families/dumbbell');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-powell-raise.json');
const ID = meta.exercise.id;

const SZ = [28, 10], BH = 45, TH1 = +(process.env.TH1 || 176), CLR = +(process.env.CLR || 3);
const side = G.sideLie({ hip: 25, knee: 45 });
const base = clone(side.pose); base.root.pos[1] = r1(base.root.pos[1] + BH);
// flat bench under the body: 170 cm long (head-arm end to the feet), 30 cm wide, centred under the supported shapes
const BZ = -6, X1 = 95, LEN = 170, SEAT = 50;
const bench = DBF.bench({ x: X1 - SEAT / 2, z: BZ, seat: SEAT, height: BH, width: 30, angle: 0, back: LEN - SEAT, side: -1 });
const box = { center: [X1 - LEN / 2, 0, BZ], size: [LEN, BH, 30] };
const bx = { id: 'bench', c: [X1 - LEN / 2, BH / 2, BZ], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [LEN / 2, BH / 2, 15] };
const W0 = L.fk(base);
const axis = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
const fr = B.perp(Q.rot(W0.spine_t6.q, [1, 0, 0]), axis);
let dn = V.norm(V.cross(axis, fr)); if (dn[1] > 0) dn = V.scale(dn, -1);
const armDir = (th) => V.add(V.scale(dn, Math.cos(th * B.D2R)), V.scale(fr, Math.sin(th * B.D2R)));
const keyAt = (th, f) => ({ dir: armDir(th), flex: 12, thumb: axis, hint: V.cross(armDir(th), axis), sc: { protract: r1(10 - 18 * f), elevate: 0 } });
const G0 = { plane: 90, elev: 60, axial: 0, flex: 12, pron: 90 };
const armBox = (W) => { let m = 1e9; for (const [a, b, r0, r1_] of [['shoulder_r', 'elbow_r', 4.8, 3.6], ['elbow_r', 'wrist_r', 3.9, 2.5]]) for (let k = 0; k <= 8; k++) { const u = k / 8, p = V.lerp(W[a].p, W[b].p, u); m = Math.min(m, B3.boxDist(p, bx) - (r0 + (r1_ - r0) * u)); } return m; };
const clrAt = (th) => { const W = L.fk(B.armKey(base, keyAt(th, 0), G0, [])); return Math.min(DBF.dumbbellBoxClearance(W, 'r', box, 'handle', { length: SZ[0], diameter: SZ[1] }), armBox(W), K.heldClear(W, [{ side: 'r', grip: 'handle', size: SZ }]).d, Math.min(...K.platePoints(W, 'r', 'handle', null, SZ).map((p) => p[1]))); };
let lo = 0, hi = 120; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (clrAt(m) < CLR) lo = m; else hi = m; }
const TH0 = r1(hi), N = 6;
const keys = B.fsOf(N).map((f, i) => Object.assign({ name: `k${i}` }, keyAt(G.lerp(TH0, TH1, f), f)));
const { poses, err } = B.chain(base, [], keys, { mirror: false, guess: G0 });
const ex = H.module_(meta, [], poses, B.raiseFrames(meta, N));
ex.props = [bench.prop, B.dbProp('r', [SZ[0], SZ[1], SZ[1]])];
const Wa = L.fk(poses.k0), Wb = L.fk(poses[`k${N}`]);
const fromDown = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]);
// support: the lowest point of the trunk, hips and bottom arm sits on the bench top
const sup = Math.min(...['pelvis', 'buttock_l', 'ribcage', 'thigh_l', 'deltoid_l', 'upperarm_l', 'calf_l'].map((id) => H.bottomOf(Wa, id))) - BH;
let armMin = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) armMin = Math.min(armMin, armBox(L.R.evalPose(L.rig, tl.pose((i / 200) * tl.duration), []))); }
B.kin(ex, {
  'Horizontal abduction': [`Arm ${B.deg(fromDown(Wa))} from hanging straight down, in front of the chest; dumbbell ${r1(Math.min(...K.platePoints(Wa, 'r', 'handle', null, SZ).map((p) => p[1])) - BH)} cm relative to the bench top`, `Arm ${B.deg(180 - fromDown(Wb))} from vertical (${B.deg(fromDown(Wb) - fromDown(Wa))} of sweep)`],
  'Elbow flexion': [B.deg(B.elbowAng(Wa)), B.deg(B.elbowAng(Wb))],
  'Body position': [`On the left side along a flat bench (${BH} cm), hips ${B.deg(base.ch.hip_l.flex)}, knees ${B.deg(base.ch.knee_l.flex)}`, 'Unchanged (stacked)'],
  Grip: ['Neutral, thumb toward the head', 'Unchanged'],
  Tempo: ['Pause 0.6 s', '1.5 s up, 0.5 s at the top, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: SZ }], planted: [], boxes: [box], extra: [Math.abs(sup) > 1 && `body not resting on the bench (${r1(sup)})`, armMin < -0.3 && `arm through the bench ${r1(armMin)}`], log: { TH0, sup: r1(sup), armMin: r1(armMin), err } });
