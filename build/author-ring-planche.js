// Ring Planche: gymnastic rings
// at about hip height (wrists 100 cm) on a frame. Full planche: straight arms, neutral-to-turned-out ring grip, the body
// straight and horizontal with the feet off the floor, shoulders protracted and leaning well ahead of the hands. Set up,
// lean a little further and brace, hold, ease back. Hands planted on the rings (arm contacts at the grips); each key
// solves root x / y with the body pitch set (b7-18.js ringHold). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const meta = require('./families/b7-18-meta').write('ring-planche');

const ID = 'ring-planche', ENV = (k, d) => +(process.env[k] ?? d);
const base = clone(L.POSES.plank().pose); delete base.ik;
Object.assign(base.ch, { spine_l5: { rot: 0, flex: 3, latFlex: 0 }, spine_t12: { rot: 0, flex: 2, latFlex: 0 }, spine_t6: K.zs(), hip_r: { flex: 0, abd: 0, rot: 0 }, hip_l: { flex: 0, abd: 0, rot: 0 }, knee_r: { flex: 0 }, knee_l: { flex: 0 }, ankle_r: { dorsi: -38 }, ankle_l: { dorsi: -38 }, neck_c7: { rot: 0, flex: -8 }, head_c1: { rot: 0, flex: -6 } });
base.root = { pos: [-20, 140, 0], rot: { pitch: -ENV('PITCH', 88) } };
const DX = ENV('DX', 21);
const res = K.ringHold(meta, {
  WR: [0, 100, 21], barY: 240, base, paths: ['root.pos.0', 'root.pos.1'],
  body: (p, f) => { p.ch.sc_r = { protract: r1(16 + 4 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); },
  objs: (f, S) => [S.reachObj(3), S.shoulderX(DX + 4 * f)],
});
const { ex, rg, rep, W0, W1, S } = res;
const horiz = (W) => r1(Math.atan2(W.neck_c7.p[1] - W.ankle_r.p[1], W.neck_c7.p[0] - W.ankle_r.p[0]) * 180 / Math.PI);
const armV = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]));
const set = H.setKin(ex);
set('Body line', 'setup', `Neck-to-ankle line ${horiz(W0)}° from horizontal, feet ${Math.round(Math.min(W0.ankle_r.p[1]))} cm off the floor`); set('Body line', 'peak', `${horiz(W1)}° from horizontal while braced`);
set('Shoulder lean', 'setup', `Shoulders ${r1(W0.shoulder_r.p[0] - S.WR[0])} cm ahead of the wrists, arms ${armV(W0)}° from vertical`); set('Shoulder lean', 'peak', `${r1(W1.shoulder_r.p[0] - S.WR[0])} cm ahead, arms ${armV(W1)}° from vertical`);
set('Rings', 'setup', `Grips ${r1(rg.grip[1])} cm above the floor, ${Math.round(2 * rg.grip[2])} cm apart`); set('Rings', 'peak', `Straps ${r1(rg.anchors.r[1] - rg.grip[1])} cm to the frame; at least ${rg.clear.d} cm off the trunk`);
set('Tempo', 'setup', '0.8 s set-up, 0.8 s lean'); set('Tempo', 'peak', '4 s hold, 0.8 s ease back');
const pk = K.measureFit(ex, 'rootTravel', 2);
console.log(`Ring Planche: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs: res.costs, tilt: rg.tilt, clear: rg.clear, rep, peak: r1(pk), horiz: [horiz(W0), horiz(W1)], sh: ex.poses.k1.ch.shoulder_r, el: ex.poses.k1.ch.elbow_r })}`);
K.report(ID, res.fails);
