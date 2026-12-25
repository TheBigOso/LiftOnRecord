// Weighted Stone Standing Power Overhead Press: a push press with
// a light round stone. Standing, feet hip width (planted), the stone held at the chest in both hands, palms on its sides,
// elbows down in front. Brace, dip a short way by bending the knees (trunk upright), drive up hard through the legs and
// press the stone straight up to locked arms overhead, hold, then lower it to the chest absorbing with the knees.
// Bilateral. The stone is drawn as a stone-coloured ball between the hands (src/gear/g3attach-balls.js medicine ball,
// params.shape 'ball', seams off); arms solved onto its sides with gear-g3attach armsOnBall (grip points a constant width
// apart). The ball centre path goes forward around the face and back over the head.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const GA = require('./families/gear-g3attach');
const meta = require('./families/b7-31-meta').write('weighted-stone-standing-power-overhead-press');
const ID = meta.exercise.id;

const D = 30, WIDTH = D + 3;
const stone = Object.assign(GA.medBall({ d: D, id: 'stone', color: '#8a867c' }), { params: { shape: 'ball', seams: false } });
const bodyAt = (knee) => B.F.standing({ stance: 13, knee });
const ref = bodyAt(6), contacts = ref.contacts, W0 = L.fk(ref.pose, contacts);
const S0 = W0.shoulder_r.p, FACE = Math.max(B.H.frontOf(W0, 'nose'), B.H.frontOf(W0, 'jaw'));
// ball centre relative to the shoulder line at knee 6 (dy follows the body down in the dip)
const C = {
  chest: [S0[0] + 21, S0[1] - 14], chin: [S0[0] + 22, S0[1] + 4], face: [FACE + D / 2 + 2, S0[1] + 22], high: [S0[0] + 17, S0[1] + 42], top: [S0[0] + 8, S0[1] + 54],
};
let g = { plane: 80, elev: 40, axial: 0, elbow: 120, pron: 0, flex: 0, dev: 0 };
const poses = {}, info = {};
function key(name, knee, c, sc) {
  const b = bodyAt(knee), p = clone(b.pose);
  p.ch.sc_r = sc; p.ch.sc_l = clone(sc);
  const dy = L.fk(p, contacts).shoulder_r.p[1] - S0[1];
  const q = GA.armsOnBall(p, [c[0], c[1] + dy, 0], WIDTH, { guess: g, cont: 0.004 });
  info[name] = +q.__err.toFixed(2); delete q.__err;
  g = { plane: q.ch.shoulder_r.plane, elev: q.ch.shoulder_r.elev, axial: q.ch.shoulder_r.axial, elbow: q.ch.elbow_r.flex, pron: q.ch.wrist_r.pron, flex: q.ch.wrist_r.flex, dev: q.ch.wrist_r.dev };
  poses[name] = q; return q;
}
const FRONT = Math.max(...['ribcage', 'chest', 'pecs_r', 'abdomen'].map((id) => B.H.frontOf(W0, id)));
C.chest = [r1(FRONT + D / 2 + 1.5), S0[1] - 16]; C.chin = [r1(Math.max(FRONT, FACE) + D / 2 + 1.5), S0[1] + 4];
// top: the highest centre over the shoulders the straight arms reach (solve error under 0.1 cm)
{ let a = S0[1] + 30, b = S0[1] + 70; for (let i = 0; i < 14; i++) { const m = (a + b) / 2, sv = g; key('probe', 6, [C.top[0], m], { protract: 4, elevate: 22 }); g = sv; if (info.probe < 0.1) a = m; else b = m; }
  C.top[1] = r1(a - 1); C.high[1] = r1(C.top[1] - 14); delete poses.probe; delete info.probe; }
const lerp2 = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
key('chest', 6, C.chest, { protract: 4, elevate: 2 });
key('dip', 22, C.chest, { protract: 4, elevate: 2 });
// drive: chest -> chin -> in front of the face -> over the head -> top, knees straightening over the first half
const PATH = [C.chest, C.chin, C.face, C.high, C.top], NS = 10, drive = [];
for (let i = 1; i <= NS; i++) {
  const u = (i / NS) * (PATH.length - 1), k = Math.min(PATH.length - 2, Math.floor(u)), c = lerp2(PATH[k], PATH[k + 1], u - k), f = i / NS;
  key(`d${i}`, r1(22 - 16 * Math.min(1, f * 2)), c, { protract: 4, elevate: r1(2 + 20 * f) }); drive.push(`d${i}`);
}
poses.hold = clone(poses[`d${NS}`]);
// lowering: back down the same path with the knees softening at the end (catch)
const lower = [];
for (let i = NS - 1; i >= 1; i--) { const nm = `u${i}`; poses[nm] = clone(poses[`d${i}`]); const kb = bodyAt(r1(6 + 6 * Math.max(0, 1 - i / 4))).pose; for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) poses[nm].ch[j] = clone(kb.ch[j]); poses[nm].root = clone(kb.root); lower.push(nm); }
const kf = B.seqFrames(meta, [['setup', []], ['dip', ['dip']], ['drive', drive], ['lockout', ['hold']], ['lower', [...lower, 'chest']]], 'chest');
const ex = B.H.module_(meta, contacts, poses, kf);
ex.props = [stone];
const Wc = L.fk(poses.chest, contacts), Wd = L.fk(poses.dip, contacts), Wt = L.fk(poses[`d${NS}`], contacts);
B.kin(ex, {
  'Knee flexion': ['Soft, about 6 degrees', `Dip to ${B.deg(B.H.kneeOf(Wd, 'r'))}, then drive straight`],
  'Shoulder flexion': [`${B.deg(B.humElev(Wc))} (stone at the chest)`, `${B.deg(B.humElev(Wt))} overhead`],
  'Elbow flexion': [B.deg(B.elbowAng(Wc)), `${B.deg(B.elbowAng(Wt))} (locked out)`],
  Trunk: ['Upright', 'Upright; the stone passes in front of the face and finishes over the head'],
  Tempo: ['Stone at the chest 0.6 s', '0.5 s dip, 0.8 s drive and press, 0.5 s lockout, 1.6 s lower'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { gate: (rep) => [rep.ballClr < -0.3 && `stone into the body ${rep.ballClr} at ${rep.ballAt}`, Math.max(...Object.values(info)) > 1 && `arm solve ${JSON.stringify(info)}`],
  probe: (W, pz, t, out) => { const c = GA.medBallClear(W, stone); if (out.ballClr == null || c.d < out.ballClr) { out.ballClr = +c.d.toFixed(2); out.ballAt = [c.id, +t.toFixed(2)]; } }, log: { info, C } });
