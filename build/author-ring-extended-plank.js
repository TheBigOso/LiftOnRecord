// Ring Extended Plank: gymnastic
// rings hang a hand's height above the floor (one strap per ring from a pull-up bar), well in front of the shoulders: a
// long-lever plank with straight arms reaching forward to the rings (neutral grip), balls of the feet on the floor, body
// straight. Brace (shoulder blades pushed forward, shoulders a little ahead of the hands), hold, ease off. Hands planted
// on the rings (arm contacts at the grips); feet planted where the set-up solve puts them; each key solves root x / y /
// pitch (b7-18.js ringHold). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const meta = require('./families/b7-18-meta').write('ring-extended-plank');

const ID = 'ring-extended-plank', ENV = (k, d) => +(process.env[k] ?? d);
const base = clone(L.POSES.plank().pose); delete base.ik;
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) base.ch[j] = K.zs();
Object.assign(base.ch, { hip_r: { flex: 0, abd: 1, rot: 0 }, hip_l: { flex: 0, abd: 1, rot: 0 }, knee_r: { flex: 2 }, knee_l: { flex: 2 }, ankle_r: { dorsi: 12 }, ankle_l: { dorsi: 12 } });
base.root = { pos: [-10, 50, 0], rot: { pitch: -75 } };
const res = K.ringHold(meta, {
  WR: [0, ENV('WY', 21), 22], barY: 225, base, floorFeet: true,
  body: (p, f) => { p.ch.sc_r = { protract: r1(6 + 8 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.spine_l5 = { rot: 0, flex: r1(2 * f), latFlex: 0 }; p.ch.neck_c7 = { rot: 0, flex: 2 }; p.ch.head_c1 = { rot: 0, flex: 2 }; },
  objs: (f, S) => [S.reachObj(4), S.shoulderX(ENV('DX', -24))],
});
const { ex, rg, rep, W0, W1, S } = res;
const line = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.pelvis.p, W.ankle_r.p)));
const tilt = (W) => Math.round(Math.atan2(W.neck_c7.p[1] - W.ankle_r.p[1], W.neck_c7.p[0] - W.ankle_r.p[0]) * 180 / Math.PI);
const set = H.setKin(ex);
set('Body line', 'setup', `Neck-hip-ankle within ${line(W0)}° of straight; body ${tilt(W0)}° above the floor`); set('Body line', 'peak', `Within ${line(W1)}° of straight while braced`);
set('Arm reach', 'setup', `Wrists ${r1(S.WR[0] - W0.shoulder_r.p[0])} cm ahead of the shoulders, arms straight`); set('Arm reach', 'peak', `Unchanged while braced (${r1(S.WR[0] - W1.shoulder_r.p[0])} cm); arms ${Math.round(V.angle(V.sub(W1.wrist_r.p, W1.shoulder_r.p), V.sub(W1.pelvis.p, W1.neck_c7.p)))}° from the trunk`);
set('Rings', 'setup', `Grips ${r1(rg.grip[1])} cm above the floor, ${Math.round(2 * rg.grip[2])} cm apart`); set('Rings', 'peak', `Straps ${r1(rg.anchors.r[1] - rg.grip[1])} cm to the bar; at least ${rg.clear.d} cm off the trunk`);
set('Tempo', 'setup', '0.8 s set-up, 0.8 s brace'); set('Tempo', 'peak', '4 s hold, 0.8 s ease off');
const pk = K.measureFit(ex, 'rootTravel', 2);
console.log(`Ring Extended Plank: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs: res.costs, feet: S.feet.v, tilt: rg.tilt, clear: rg.clear, rep, peak: r1(pk), line: [line(W0), line(W1)] })}`);
K.report(ID, res.fails);
