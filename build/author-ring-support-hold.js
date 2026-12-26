// Ring Support Hold: gymnastic
// rings at about hip height of the supported body (grips 105 cm up, straps from a 260 cm bar). Support on straight arms
// between the rings: rings beside the hips, palms facing in, shoulders pushed down, body hanging straight with the legs
// together and slightly in front, feet off the floor. Set up, brace (shoulders depressed, rings squeezed in), hold with a
// small settle, ease off. Hands planted on the rings (arm contacts at the grips); each key solves root x / y / pitch
// (b7-18.js ringHold). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const meta = require('./families/b8-49-meta').write('ring-support-hold');

const ID = 'ring-support-hold', ENV = (k, d) => +(process.env[k] ?? d);
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { spine_l5: { rot: 0, flex: 4, latFlex: 0 }, spine_t12: { rot: 0, flex: 3, latFlex: 0 }, spine_t6: K.zs(), hip_r: { flex: 12, abd: 1, rot: 0 }, hip_l: { flex: 12, abd: 1, rot: 0 }, knee_r: { flex: 4 }, knee_l: { flex: 4 }, ankle_r: { dorsi: -30 }, ankle_l: { dorsi: -30 }, neck_c7: { rot: 0, flex: 4 }, head_c1: { rot: 0, flex: 2 } });
base.root = { pos: [0, 150, 0], rot: { pitch: 0 } };
const res = K.ringHold(meta, {
  WR: [0, ENV('WY', 105), 23], barY: 260, out: 6, base,
  pole: { r: [-1, 0, 0.6], l: [-1, 0, -0.6] },
  body: (p, f) => { p.ch.sc_r = { protract: r1(2 + 2 * f), elevate: r1(6 - 12 * f) }; p.ch.sc_l = clone(p.ch.sc_r); const h = r1(10 + 6 * f); p.ch.hip_r.flex = h; p.ch.hip_l.flex = h; },
  objs: (f, S) => [S.reachObj(2), S.shoulderX(ENV('SX', -2)), (W) => [(W.pelvis.p[0] - S.WR[0] - ENV('PX', -4)) * 0.5]],
});
const { ex, rg, rep, W0, W1, S } = res;
const fails = res.fails.slice();
const toeLow = (W) => Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l'));
const set = H.setKin(ex);
set('Shoulder position', 'setup', `Shoulders ${r1(W0.shoulder_r.p[1] - S.WR[1])} cm above the wrists`); set('Shoulder position', 'peak', `Pushed down: shoulders ${r1(W1.shoulder_r.p[1] - S.WR[1])} cm above the wrists, feet ${r1(toeLow(W1))} cm off the floor`);
set('Elbow flexion', 'setup', `≈${Math.round(ex.poses.k0.ch.elbow_r.flex)}°`); set('Elbow flexion', 'peak', `≈${Math.round(ex.poses.k1.ch.elbow_r.flex)}° (locked)`);
set('Rings', 'setup', `Grips ${r1(rg.grip[1])} cm above the floor, ${Math.round(2 * rg.grip[2])} cm apart`); set('Rings', 'peak', `Straps ${r1(rg.anchors.r[1] - rg.grip[1])} cm to the bar; at least ${rg.clear.d} cm off the body`);
set('Tempo', 'setup', '0.8 s set-up, 0.8 s brace'); set('Tempo', 'peak', '4 s hold, 0.8 s ease off');
const pk = K.measureFit(ex, 'rootTravel', 2);
if (toeLow(W0) < 3 || toeLow(W1) < 3) fails.push(`feet touch the floor ${r1(toeLow(W0))}`);
console.log(`Ring Support Hold: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs: res.costs, tilt: rg.tilt, clear: rg.clear, rep, peak: r1(pk), toe: [r1(toeLow(W0)), r1(toeLow(W1))], elbow: ex.poses.k1.ch.elbow_r.flex, pitch: ex.poses.k1.root.rot })}`);
K.report(ID, fails);
