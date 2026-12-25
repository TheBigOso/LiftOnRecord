// Machine Lying T-bar Row: chest-supported T-bar row
// machine: face down on a 40 degree incline pad (body position taken from author-chest-supported-dumbbell-row.js: chest on
// the pad, chin over its top edge, balls of the feet planted behind), hands on the neutral handles of a plate-loaded
// lying T-bar (prop kind 'lever_machine', style 'lying_tbar', drawn by src/gear/g242-lying-tbar.js): ONE beam pivoting on
// a bracket near the floor at the foot end of the bench, running forward under the seat and the pad to a crossbar, posts
// up to the two handles outside the pad edges, and a plate horn at the front end below and in front of the chin. From the
// arms hanging straight the handles are rowed up along the lever arc to beside the lower chest, elbows driving back, and
// lowered under control. Bilateral, right arm solved on the arc (sequential keys) and mirrored (gear-g3m.js arcPress).
// GYM-242: the machine was rebuilt (it had two lever arms on a tall frame in front of the head with the plates by the face).
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const B = require('./families/b3-back');
const P = require('./families/prone');
const DBH = require('./families/dumbbell');
const { makeFamily, BALL_PITCH } = require('./families/lunge');

const G3 = require('./families/gear-g3m');
const C2 = require('./families/eq-cable');
const H = require('./families/hips'), EQ = require('./families/equip'), GL = require('./families/gear-lever');
const meta = require('./meta/lever-lying-t-bar-row.json');
const ANG = 40, PAD = 80, BW = 28, SEAT = 40, BENCH_H = 45;
const S_ALONG = +(process.env.SA ?? 23);                                   // pelvis this far up the pad (cm): the chin clears the top
const CHEST_OFF = +(process.env.CO ?? 0);              // extra gap (cm) between the rig chest shapes and the pad
const FOOT = [+(process.env.FX ?? -50), null, +(process.env.FZ ?? 26)];                          // balls of the feet behind and beside the seat
const bench = DBH.bench({ x: -SEAT / 2, z: 0, seat: SEAT, height: BENCH_H, width: BW, angle: ANG, back: PAD, side: 1 });
const boxes = B.benchBoxes(bench);
const dir = bench.padDir, nrm = [-dir[1], dir[0], 0];
const FAM = makeFamily({ toe: 15, half: 10 });
const fq = (pitch, yaw) => P.qArr(Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch)));
const HEEL = +(process.env.HEEL ?? BALL_PITCH);                // heel-up angle of the feet (on the balls of the feet)
const contacts = [Object.assign(L.legContact('r'), { label: 'Right foot (ball)', pole: [1, 0, 0.7], handRot: fq(HEEL, -15) }),
  Object.assign(L.legContact('l'), { label: 'Left foot (ball)', pole: [1, 0, -0.7], handRot: fq(HEEL, 15) })];
// ankle height that puts the ball of the foot (rig foot shape) on the floor at this heel angle
const footSh = L.rig.shapes.find((s) => s.id === 'foot_r');
const ANK = (() => { let a = 2, b = 30; for (let i = 0; i < 40; i++) { const y = (a + b) / 2, st = L.POSES.standing().pose; st.ik = { leg_r: { target: [0, y, 10], weight: 1 } }; const g = R.shapeWorld(L.fk(st, [contacts[0]]), footSh); const lo = g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); if (lo > 0.15) b = y; else a = y; } return r1((a + b) / 2 + 0.05); })();
const FT = { r: [FOOT[0], ANK, FOOT[2]], l: [FOOT[0], ANK, -FOOT[2]] };
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const PITCH = -(90 - ANG) - 8;   // the rig trunk line (pelvis to C7) sits about 8 degrees behind the pelvis axis
function base(pos) {
  return { root: { pos, rot: { pitch: PITCH } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: +(process.env.NK ?? -14) }, head_c1: { rot: 0, flex: +(process.env.HD ?? -16) },
    sc_r: { protract: 6, elevate: 0 }, sc_l: { protract: 6, elevate: 0 }, hip_r: { flex: 45, abd: 30, rot: -30 }, hip_l: { flex: 45, abd: 30, rot: -30 }, knee_r: { flex: 55 }, knee_l: { flex: 55 }, ankle_r: { dorsi: -8 }, ankle_l: { dorsi: -8 },
    shoulder_r: { plane: 90, elev: 60, axial: 0 }, shoulder_l: { plane: 90, elev: 60, axial: 0 }, elbow_r: { flex: 8 }, elbow_l: { flex: 8 }, wrist_r: { pron: 90, flex: 0, dev: 0 }, wrist_l: { pron: 90, flex: 0, dev: 0 } },
    ik: { leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } } };
}
const TRUNK = L.rig.shapes.filter((s) => /^(chest|pecs_r|pecs_l|ribcage|abdomen)$/.test(s.id));
const frontGap = (W) => { let m = 1e9; for (const s of TRUNK) { const g = R.shapeWorld(W, s); const ext = Math.sqrt(g.axes.reduce((a, ax) => a + V.dot(ax, nrm) ** 2, 0)); m = Math.min(m, V.dot(V.sub(g.c, bench.hinge), nrm) - ext); } return m; };
let pos = V.add(V.add(bench.hinge, V.scale(dir, S_ALONG)), V.scale(nrm, 20));
for (let it = 0; it < 40; it++) { const g = frontGap(L.fk(base(pos))) - CHEST_OFF; pos = V.sub(pos, V.scale(nrm, g)); if (Math.abs(g) < 0.005) break; }
let body = base(pos.map((v) => +v.toFixed(2)));
body = P.fitLeg(body, 'r', contacts, 'leg_r'); body = P.fitLeg(body, 'l', contacts, 'leg_l'); B.wrapPose(body);
const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
const LT = require('../src/gear/g242-lying-tbar.js');
const E = (k, d) => +(process.env[k] ?? d);
const PIVX = E('PIVX', -49);   // pivot x (cm): on the bracket just behind the seat, between the feet; its height follows from the arc
const G1X = E('G1X', 10);      // hands this far ahead of the shoulders with the arms hanging (cm)
const LTB = { rise: E('RISE', 34), ext: E('EXT', 45), horn: E('HORN', 25), hornLen: E('HL', 22), plateR: E('PR', 18), plates: 2,
  seat: { x0: -SEAT, x1: 0, y: BENCH_H, w: BW }, pad: { angle: ANG, len: PAD }, posts: { z: 11, x: [-20, E('STRUT', 15)] } };
const params = { arms: 'split', endRot: [-90, 70, 0], endSize: [12, 1.6], pads: [], seat: null, back: null, load: 'plates', style: 'lying_tbar', ltb: LTB };
const RR = G3.arcPress(meta, {
  type: 'seated_row', seq: true, NK: 10, ease: (f) => f, keepHead: true, params,
  base: () => ({ pose: body, contacts, planted: ['leg_r', 'leg_l'], props: [] }),
  arc: (W0, S, Fr) => { // the pivot on the bisector of the two grip points, at x = PIVX
    const A = along(S, Fr, -17, 0, 3), B = [r1(S[0] + G1X), r1(S[1] - 50), r1(S[2] + 3)];
    const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], dd = [B[0] - A[0], B[1] - A[1]], n = [dd[1], -dd[0]].map((v) => v / Math.hypot(...dd));
    const t = (PIVX - m[0]) / n[0];
    return { G0: A, G1: B, pivot: [PIVX, r1(m[1] + n[1] * t), 0] };
  },
  palm: () => [0, 0, -1], wPalm: 1, g0: { plane: 40, elev: 30, axial: 30, pron: 90, flex: 100 }, g1: { plane: 80, elev: 60, axial: 0, pron: 90, flex: 8 },
  elbow0: (W0, S, Fr) => V.add(S, V.scale(V.norm(V.add(V.scale(Fr.u, -0.55), V.add(V.scale(Fr.v, -0.75), V.scale(Fr.w, 0.35)))), L.UA)),
  elbow1: (W0, S) => V.add(S, V.scale([0.05, -1, 0.06], L.UA)),
  partSkip: {},
});
const { set, Wt, Wb, M, rep } = RR, d = G3.deg;
// footprint for the framing box: from behind the pivot to the plates
{ const G = LT.ltbParts(M.P), xs = [G.piv[0] - 10, G.plateC[0] + 25]; M.prop.size = [r1(2 * Math.max(...xs.map(Math.abs)) + 10), r1(Math.max(G.C[1], BENCH_H + Math.sin(ANG * Math.PI / 180) * PAD) + 10), 70]; }
// the lying T-bar's parts at a lever angle, in world cm (the geometry of src/gear/g242-lying-tbar.js): clearance from the
// body across the whole clip (the hands skipped only for the handles and posts), from the seat and pad, and from the floor
{
  const G = LT.ltbParts(M.P), rot = (p, deg) => M.toWorld(GL.G.leverRotate(M.P, M.arms[0], p, deg));
  const segs = (deg) => G.mv.filter((it) => it.t === 'tube' || it.t === 'handle').map((it) => {
    if (it.t === 'handle') { const [rx, ry] = it.rot.map((v) => (v * Math.PI) / 180), ax = [Math.sin(ry), -Math.cos(ry) * Math.sin(rx), Math.cos(ry) * Math.cos(rx)], c = it.c, q = V.scale(ax, it.len / 2); return { id: it.id, a: rot(V.sub(c, q), deg), b: rot(V.add(c, q), deg), r: it.r }; }
    return { id: it.id, a: rot(it.a, deg), b: rot(it.b, deg), r: it.r, disc: it.disc };
  });
  // static boxes (seat, pad) as oriented boxes: signed distance of a point
  const boxes = G.st.filter((it) => it.t === 'box' && /seat|pad/.test(it.id)).map((it) => { const a = ((it.rotZ || 0) * Math.PI) / 180; return { id: it.id, c: M.toWorld(it.c), ax: [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]], h: it.s.map((v) => v / 2) }; });
  const boxD = (p, b) => { const q = b.ax.map((ax, i) => Math.abs(V.dot(V.sub(p, b.c), ax)) - b.h[i]); const o = Math.hypot(...q.map((v) => Math.max(v, 0))); return o > 0 ? o : Math.max(...q); };
  const staticTubes = G.st.filter((it) => it.t === 'tube').map((it) => ({ id: it.id, a: M.toWorld(it.a), b: M.toWorld(it.b), r: it.r }));
  const worst = {}, keep = (k, c, t) => { if (!worst[k] || c.d < worst[k].d) worst[k] = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; };
  let i = 0, low = 1e9, plateTop = -1e9;
  H.loopReport(RR.ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
    if (i++ % 8) return;
    const deg = GL.angleOf(M, W, M.arms[0]);
    for (const sg of segs(deg)) {
      if (sg.disc) { // plate: rim points against the body, the boxes and the floor
        const ax = V.norm(V.sub(sg.b, sg.a)), w1 = V.norm(V.cross(ax, [0, 0, 1])), w2 = V.cross(ax, w1), c = V.scale(V.add(sg.a, sg.b), 0.5);
        for (let k = 0; k < 16; k++) { const ang = (k / 16) * 2 * Math.PI, p = V.add(c, V.add(V.scale(w1, sg.r * Math.cos(ang)), V.scale(w2, sg.r * Math.sin(ang)))); low = Math.min(low, p[1]); plateTop = Math.max(plateTop, p[1]);
          keep(sg.id, EQ.segmentClear(W, p, c, 0, { skip: /^$^/, n: 4 }), t); for (const b of boxes) keep(`${sg.id}/${b.id}`, { d: boxD(p, b), id: b.id }, t); }
        continue;
      }
      keep(sg.id, EQ.segmentClear(W, sg.a, sg.b, sg.r, { skip: /^(post|handle)/.test(sg.id) ? /^(hand|thumb)_/ : /^$^/, n: 24 }), t);
      for (let k = 0; k <= 16; k++) { const p = V.add(sg.a, V.scale(V.sub(sg.b, sg.a), k / 16)); low = Math.min(low, p[1] - sg.r); for (const b of boxes) keep(`${sg.id}/${b.id}`, { d: boxD(p, b) - sg.r, id: b.id }, t); }
    }
    for (const sg of staticTubes) keep(sg.id, EQ.segmentClear(W, sg.a, sg.b, sg.r, { skip: /^$^/, n: 16 }), t);
  } });
  console.log('Lying T-bar clearance', JSON.stringify(worst), 'lowest part', r1(low), 'plate top', r1(plateTop));
  const bad = Object.entries(worst).filter(([, c]) => c.d < 0.5).map(([k, c]) => `${k} into the ${c.id} (${c.d} cm at ${c.t}s)`);
  if (low < 1) bad.push(`lever ${r1(low)} cm above the floor`);
  if (bad.length) { console.error(`FAIL ${meta.exercise.id}: ${bad.join('; ')}`); process.exitCode = 1; }
  RR.plateTop = plateTop;
}
set('Elbow flexion', 'setup', `${d(C2.elbowAng(Wt))} with the arms hanging`); set('Elbow flexion', 'peak', `${d(C2.elbowAng(Wb))} at the top of the row`);
set('Shoulder extension', 'setup', 'Arms hanging below the shoulders'); set('Shoulder extension', 'peak', `Elbows ${r1(V.len(V.sub(Wb.elbow_r.p, RR.S)))} cm from the shoulders, beside the trunk`);
set('Grip', 'setup', `Neutral handles ${r1(2 * RR.arc.G0[2])} cm apart`); set('Grip', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high, ${r1(RR.S[0] - M.P.pivot[0])} cm behind the shoulders; one beam under the pad`); set('Lever', 'peak', `Lever swings ${Math.abs(RR.A1)}°; hands within ${G3.offArcOf(rep)} cm of the arc`);
set('Trunk', 'setup', `Chest on the ${ANG}° pad, feet planted`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the arms hanging'); set('Tempo', 'peak', '1.3 s up, 0.4 s squeeze, 2 s down');
G3.fillDash(RR.ex);
console.log(G3.summary('Machine Lying T-bar Row', RR));
