// Side Lying Internal Rotation: authored on the right. Lying on
// the right side on a mat (the working arm underneath), hips and knees bent and stacked, the top (left) arm resting along
// the side. The right upper arm lies on the mat a little in front of the trunk, angled toward the feet, elbow bent 90
// degrees; the forearm starts on the mat pointing forward (neutral rotation) and turns up toward the belly about the
// upper arm (humeral internal rotation only: shoulder plane / elevation and the elbow are constant, so the elbow stays put),
// against gravity; slow lowering. Bodyweight. Body: b6-06 sideLie (left side down) mirrored to the right side, with the
// root re-settled on the pelvis and ribs once the bottom arm leaves the pillow position. Keys: b6-06 rotKeys.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const B = require('./families/b7-31');
const CA = require('./families/core-a');
const G = B.G;
const meta = require('./families/b7-31-meta').write('side-lying-internal-rotation');
const ID = meta.exercise.id;

function mirror(p) {
  const q = clone(p); q.ch = {};
  for (const j in p.ch) { const m = j.endsWith('_r') ? j.slice(0, -2) + '_l' : j.endsWith('_l') ? j.slice(0, -2) + '_r' : j; q.ch[m] = clone(p.ch[j]); if (!/_[rl]$/.test(j)) for (const c of ['rot', 'latFlex']) if (q.ch[m][c] != null) q.ch[m][c] = -q.ch[m][c]; }
  q.root.pos = [p.root.pos[0], p.root.pos[1], -p.root.pos[2]];
  const r = p.root.rot || {}; q.root.rot = { yaw: -(r.yaw || 0), pitch: r.pitch || 0, roll: -(r.roll || 0) };
  return q;
}
const bo = (W, ids) => Math.min(...ids.map((id) => CA.bottomOf(W, id)));
let base = mirror(G.sideLie({ neck: 0 }).pose);
base.ch.shoulder_l = { plane: 0, elev: 8, axial: 0 }; base.ch.elbow_l = { flex: 15 }; base.ch.wrist_l = { pron: 0, flex: 0, dev: 0 }; base.ch.sc_l = { protract: 2, elevate: 0 };
base.ch.sc_r = { protract: 6, elevate: 4 };
base.ch.shoulder_r = { plane: 40, elev: 30, axial: 0 }; base.ch.elbow_r = { flex: 90 }; base.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
// re-settle on the right hip and the right side of the ribs / shoulder
for (let it = 0; it < 3; it++) {
  base = L.solvePose(base, ['root.pos.1', 'root.rot.roll'], [(W) => [bo(W, ['pelvis', 'buttock_r', 'thigh_r', 'quad_r']) * 4, bo(W, ['ribcage', 'chest', 'pecs_r', 'deltoid_r']) * 4]], { iters: 200 }).pose;
  base = L.solvePose(base, ['ch.hip_r.abd', 'ch.hip_l.abd'], [(W) => [(bo(W, ['shank_r', 'calf_r', 'foot_r']) - 0.2) * 3, (W.knee_l.p[1] - W.knee_r.p[1] - 11) * 2], L.obj.reg('ch.hip_r.abd', 0, 0.05), L.obj.reg('ch.hip_l.abd', -6, 0.05)], { iters: 150 }).pose;
}
for (const j of ['hip_r', 'hip_l']) base.ch[j].abd = r1(base.ch[j].abd);
base.root.pos = base.root.pos.map(r1); base.root.rot.roll = r1(base.root.rot.roll);
const W0 = L.fk(base), S = W0.shoulder_r.p;
const feet = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p)), fwd = V.norm(V.sub(Q.rot(W0.spine_t6.q, [1, 0, 0]), V.scale(feet, V.dot(Q.rot(W0.spine_t6.q, [1, 0, 0]), feet))));
const AH = 38; // upper arm: this many degrees forward of the trunk line (toward the feet), then dropped to rest on the mat
const uaAt = (dy) => V.norm(V.add(V.add(V.scale(feet, Math.cos(AH * B.D2R)), V.scale(fwd, Math.sin(AH * B.D2R))), [0, dy, 0]));
const ARM = ['upperarm_r', 'biceps_r'];
const armLow = (dy) => { const p = clone(base), ua = G.upperArm(p, 'r', uaAt(dy), fwd, [[40, 30, 0], [60, 40, 40], [20, 25, -40]]); p.ch.shoulder_r = ua.ch; p.ch.elbow_r = { flex: 90 }; return bo(L.fk(p), ARM); };
let lo = -1.2, hi = 0.2; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (armLow(m) < 0.3) lo = m; else hi = m; }
const uaDir = uaAt(hi), E = V.add(S, V.scale(uaDir, L.UA - 0.05));
const f0 = V.norm(V.sub(fwd, V.scale(uaDir, V.dot(fwd, uaDir))));           // forearm forward (neutral rotation, on the mat)
let s0 = V.norm(V.cross(uaDir, f0)); if (s0[1] < 0) s0 = V.scale(s0, -1);   // forearm up
const d = (ph) => V.add(V.scale(f0, Math.cos(ph * B.D2R)), V.scale(s0, Math.sin(ph * B.D2R)));
const palm = (ph) => V.add(V.scale(s0, Math.cos(ph * B.D2R)), V.scale(f0, -Math.sin(ph * B.D2R)));
const make = (phis) => G.rotKeys(base, E, d, palm, 30, phis, { guess: { plane: 40, elev: 30, axial: 0, flex: 90, pron: 90 } });
const HAND = ['hand_r', 'thumb_r', 'forearm_r'];
const handLow = (ph) => bo(L.fk(make([ph]).poses.r0), HAND);
let a = -30, b = 40; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (handLow(m) < 0.5) a = m; else b = m; }
const PHI0 = r1(b);
const bodyGap = (ph) => { const W = L.fk(make([ph]).poses.r0); let m = 1e9; for (const id of ['abdomen', 'ribcage', 'chest', 'pecs_r', 'pelvis', 'thigh_r', 'quad_r']) for (const h of ['hand_r', 'thumb_r']) m = Math.min(m, B.EQ.pointShape(W, W[h === 'hand_r' ? 'handtip_r' : 'wrist_r'].p, id)); return m; };
let c1 = PHI0 + 20, c2 = PHI0 + 120; for (let i = 0; i < 20; i++) { const m = (c1 + c2) / 2; if (bodyGap(m) > 3 && m - PHI0 <= 95) c1 = m; else c2 = m; }
const PHI1 = r1(c1);
const FS = [0, 0.25, 0.5, 0.75, 1];
const rk = make(FS.map((f) => G.lerp(PHI0, PHI1, f)));
const poses = rk.poses;
const P = Object.fromEntries(meta.timeline.phases.map((x) => [x.id, x]));
const up = G.easeTimes([0.25, 0.5, 0.75, 1], P.raise.start, P.raise.end), dn = G.easeTimes([0.25, 0.5, 0.75, 1], P.lower.start, P.lower.end);
const keyframes = [{ t: 0, pose: 'r0' }, { t: P.raise.start, pose: 'r0' }, ...up.map((t, i) => ({ t, pose: `r${i + 1}` })), { t: P.lower.start, pose: 'r4' }, ...dn.map((t, i) => ({ t, pose: `r${3 - i}` })), { t: meta.timeline.duration, pose: 'r0' }];
const ex = B.H.module_(meta, [], poses, keyframes);
const HL = bo(W0, ['head', 'hair', 'ear_r']), HC = W0.head_c1.p;
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 80] }, { id: 'pillow', kind: 'box', center: [r1(HC[0] - 2), 0, r1(HC[2])], size: [26, r1(HL - 0.4), 22], color: '#5b6f8a' }];
const Wa = L.fk(poses.r0), Wb = L.fk(poses.r4);
B.kin(ex, {
  'Internal rotation': [`Forearm ${B.deg(rk.phiOf(Wa))} from horizontal, on the mat pointing forward`, `Forearm ${B.deg(rk.phiOf(Wb))} up, hand in front of the belly (${B.deg(rk.phiOf(Wb) - rk.phiOf(Wa))} of rotation); elbow fixed`],
  'Elbow position': [`Elbow ${B.deg(B.elbowAng(Wa))}, upper arm ${AH}° forward of the trunk line, resting on the mat`, 'Unchanged (shoulder plane, elevation and elbow constant)'],
  'Body position': [`On the right side, hips ${B.deg(base.ch.hip_r.flex)}, knees ${B.deg(base.ch.knee_r.flex)}, head on a pillow (${r1(HL - 0.4)} cm)`, 'Unchanged'],
  Tempo: ['Pause 0.6 s', '2.0 s up, 0.5 s at the top, 2.5 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { planted: [], extra: [rk.err.wrist > 1 && `arm solve ${JSON.stringify(rk.err)}`], log: { info: { feet: r1(bo(W0, ['foot_r', 'shank_r', 'calf_r'])), rib: r1(bo(W0, ['ribcage', 'chest', 'pecs_r', 'deltoid_r'])), head: r1(bo(W0, ['head', 'hair'])), handLow0: r1(handLow(PHI0)) }, PHI0, PHI1, dy: r1(hi * 100) / 100, err: rk.err, sign: rk.sign, root: base.root, neck: base.ch.neck_c7 } });
