// Ring Tuck Planche: gymnastic rings at about hip height (grips
// 100 cm) on a frame. Straight arms, shoulders protracted and leaning ahead of the hands, hips and knees fully bent with the
// knees tucked to the chest, feet off the floor, back rounded and roughly level. Set up, lean a little further and brace,
// hold, ease back. Hands planted on the rings (arm contacts at the grips); each key solves root x / y with the body pitch
// set (b7-18.js ringHold, as author-ring-planche.js). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-18');
const B = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('ring-tuck-planche');
const ID = meta.exercise.id, ENV = (k, d) => +(process.env[k] ?? d);

const base = clone(L.POSES.plank().pose); delete base.ik;
Object.assign(base.ch, { spine_l5: { rot: 0, flex: 14, latFlex: 0 }, spine_t12: { rot: 0, flex: 12, latFlex: 0 }, spine_t6: { rot: 0, flex: 6, latFlex: 0 },
  hip_r: { flex: ENV('HIP', 128), abd: 4, rot: 0 }, hip_l: { flex: ENV('HIP', 128), abd: 4, rot: 0 }, knee_r: { flex: 135 }, knee_l: { flex: 135 }, ankle_r: { dorsi: -35 }, ankle_l: { dorsi: -35 },
  neck_c7: { rot: 0, flex: -6 }, head_c1: { rot: 0, flex: -4 } });
base.root = { pos: [-20, 120, 0], rot: { pitch: -ENV('PITCH', 80) } };
const DX = ENV('DX', 12);
const res = K.ringHold(meta, {
  WR: [0, 100, 21], barY: 240, base, paths: ['root.pos.0', 'root.pos.1'],
  body: (p, f) => { p.ch.sc_r = { protract: r1(16 + 4 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); },
  objs: (f, S) => [S.reachObj(3), S.shoulderX(DX + 3 * f)],
});
const { ex, rg, rep, W0, W1, S } = res;
const armV = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]));
const footLow = (W) => Math.min(...['foot_r', 'foot_l'].map((id) => B.H.bottomOf(W, id)));
B.kin(ex, {
  Tuck: [`Hips ${base.ch.hip_r.flex}°, knees ${base.ch.knee_r.flex}°, feet ${Math.round(footLow(W0))} cm off the floor`, `Hips ${r1(W1.pelvis.p[1] - W1.shoulder_r.p[1])} cm relative to the shoulders while braced`],
  'Shoulder lean': [`Shoulders ${r1(W0.shoulder_r.p[0] - S.WR[0])} cm ahead of the wrists, arms ${armV(W0)}° from vertical`, `${r1(W1.shoulder_r.p[0] - S.WR[0])} cm ahead, arms ${armV(W1)}° from vertical`],
  Rings: [`Grips ${r1(rg.grip[1])} cm above the floor, ${Math.round(2 * rg.grip[2])} cm apart`, `Straps ${r1(rg.anchors.r[1] - rg.grip[1])} cm to the frame; at least ${rg.clear.d} cm off the trunk`],
  Tempo: ['0.8 s set-up, 0.8 s lean', '4 s hold, 0.8 s ease back'],
});
const pk = K.measureFit(ex, 'rootTravel', 2);
let fl = 1e9; for (const p of Object.values(ex.poses)) fl = Math.min(fl, footLow(L.fk(p, ex.contacts)));
const lim = B.G.limits(ex.poses);
console.log(`Ring Tuck Planche: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs: res.costs, clear: rg.clear, rep, peak: r1(pk), footLow: r1(fl), sh: ex.poses.k1.ch.shoulder_r })}`);
K.report(ID, [...res.fails, ...(fl < 3 ? [`feet near the floor ${r1(fl)}`] : []), ...lim]);
