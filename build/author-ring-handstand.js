// Ring Handstand: gymnastic
// rings low on a high frame (wrists 50 cm, straps from a 290 cm beam). Handstand on the rings: straight arms, neutral grip
// pressed in toward the body, body vertical and straight, legs together, toes pointed, eyes on the floor between the
// hands. Set up, push tall (shoulders elevated) and brace, hold with a small balance correction, ease off. Hands planted
// on the rings (arm contacts at the grips); each key solves root x / y with the body pitch set (b7-18.js ringHold).
// Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const meta = require('./families/b7-18-meta').write('ring-handstand');

const ID = 'ring-handstand', ENV = (k, d) => +(process.env[k] ?? d);
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: K.zs(), spine_t6: K.zs(), hip_r: { flex: 0, abd: 1, rot: 0 }, hip_l: { flex: 0, abd: 1, rot: 0 }, knee_r: { flex: 0 }, knee_l: { flex: 0 }, ankle_r: { dorsi: -38 }, ankle_l: { dorsi: -38 }, neck_c7: { rot: 0, flex: -6 }, head_c1: { rot: 0, flex: -6 } });
base.root = { pos: [0, 140, 0], rot: { pitch: 180 } };
const res = K.ringHold(meta, {
  WR: [0, ENV('WY', 50), 21], barY: 290, out: 12, base, paths: ['root.pos.0', 'root.pos.1'],
  pole: { r: [1, 0, 0.5], l: [1, 0, -0.5] },
  body: (p, f) => { p.ch.sc_r = { protract: 4, elevate: r1(14 + 8 * f) }; p.ch.sc_l = clone(p.ch.sc_r); p.root.rot = { pitch: r1(180 - 1.5 * f) }; },
  objs: (f, S) => [S.reachObj(2), S.shoulderX(-1.5 * f)],
});
const { ex, rg, rep, W0, W1, S } = res;
const vert = (W) => r1(V.angle(V.sub(W.ankle_r.p, W.shoulder_r.p), [0, 1, 0]));
const set = H.setKin(ex);
set('Body line', 'setup', `Shoulder-to-ankle line ${vert(W0)}° from vertical, toes ${Math.round(W0.toe_r.p[1])} cm up`); set('Body line', 'peak', `${vert(W1)}° from vertical during the correction`);
set('Shoulder position', 'setup', `Shoulders ${r1(W0.shoulder_r.p[1] - S.WR[1])} cm above the wrists, arms straight overhead`); set('Shoulder position', 'peak', `Pushing tall: shoulders ${r1(W1.shoulder_r.p[1] - S.WR[1])} cm above the wrists`);
set('Rings', 'setup', `Grips ${r1(rg.grip[1])} cm above the floor, ${Math.round(2 * rg.grip[2])} cm apart`); set('Rings', 'peak', `Straps ${r1(rg.anchors.r[1] - rg.grip[1])} cm to the beam; at least ${rg.clear.d} cm off the body`);
set('Tempo', 'setup', '0.8 s set-up, 0.8 s push tall'); set('Tempo', 'peak', '4 s hold, 0.8 s ease off');
const pk = K.measureFit(ex, 'rootTravel', 2);
console.log(`Ring Handstand: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs: res.costs, tilt: rg.tilt, clear: rg.clear, rep, peak: r1(pk), vert: [vert(W0), vert(W1)], sh: ex.poses.k1.ch.shoulder_r, toe: W0.toe_r.p.map(r1) })}`);
K.report(ID, res.fails);
