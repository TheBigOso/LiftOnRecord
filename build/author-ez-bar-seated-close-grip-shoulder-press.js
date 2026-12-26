// EZ bar Seated Close grip Shoulder Press:
// seated tall on a flat bench, feet planted (the body of author-barbell-seated-front-raise.js). Both hands hold
// an EZ curl bar overhand on the inner cambers (close grip, 30 cm between the grip points), elbows forward and under the
// bar. From the arms nearly straight overhead the bar is lowered in front of the face to the upper chest, just under the
// chin, then pressed back up. The bar path is a line from the upper chest to above the forehead, pushed forward wherever
// it would come within 3.5 cm of the face. Right arm solved onto the grip point and mirrored (b8-12.js ezPath). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const EQ = require('./families/equip');
const F = require('./families/b8-12');
const meta = require('./meta/ez-bar-seated-close-grip-shoulder-press.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const src = require('./families/gear-g3lower').fromBase('barbell-seated-front-raise'), contacts = src.contacts;
const body = clone(src.poses[src.keyframes[0].pose]);
body.ch.neck_c7 = { rot: 0, flex: -4 }; body.ch.head_c1 = { rot: 0, flex: -6 };
const GW = ENV('GW', 30);
const W0 = L.fk(body, contacts), S0 = W0.shoulder_r.p;
const FACE = /^(?!(head|jaw|nose|neck|hair|brow_r|brow_l|chest|pecs_r|pecs_l|ribcage)$)/;
const clearAt = (x, y) => EQ.segmentClear(W0, [x, y, -GW / 2 + 5], [x, y, GW / 2 - 5], 1.25, { skip: FACE }).d;
const xClear = (y, x0) => { let x = x0; for (let i = 0; i < 80 && clearAt(x, y) < 3.5; i++) x += 0.5; return x; };
const R8 = (() => { const q = clone(body); q.ch.elbow_r = { flex: 10 }; q.ch.shoulder_r = { plane: 90, elev: 170, axial: 0 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q, contacts); return V.len(V.sub(require('./families/gear-bars').handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.5; })();
F.ezPath(meta, {
  body: { pose: body, contacts }, GW, grip: 'inner', camberSign: +(process.env.CS ?? -1), props: src.props.filter((p) => p.kind === 'bench'), planted: ['leg_r', 'leg_l'],
  FS: [0, 0.05, 0.1, 0.15, 0.2, 0.26, 0.32, 0.38, 0.45, 0.52, 0.6, 0.68, 0.76, 0.84, 0.92, 1],
  guesses: [[-3, 141, -90, 8, 81, 4, 2], [20, 150, -100, 10, 90, 0, 0]],
  key(f, p) { // f = 0 top ... 1 bottom (the lowering phase comes first)
    const S = L.fk(p, contacts).shoulder_r.p, dz = GW / 2 - S[2], XT = S[0] + ENV('XT', 3);
    const YT = S[1] + Math.sqrt(Math.max(1, R8 * R8 - dz * dz - (XT - S[0]) ** 2)), YB = S[1] + ENV('YB', -6), XB = S[0] + ENV('XB', 19);
    const y = YT + (YB - YT) * f, x = xClear(y, XT + (XB - XT) * f);
    const E = V.add(S, [ENV('EX', 8), -14 - 8 * f, 2]);
    return { g: [x, y, GW / 2], palm0: V.norm([0.3 + 0.3 * f, 1, 0]), E: f > 0.3 ? E : null, wE: 0.3 * f, sc: { protract: r1(8 - 6 * f), elevate: r1(18 * (1 - f) * (1 - f)) }, wDir: 3 };
  },
  rows(set, o) {
    const el = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
    set('Grip width', 'setup', `Close: overhand on the inner cambers, ${o.GW} cm between the grip points`); set('Grip width', 'peak', `Constant within ${r1(o.sw.width[1] - o.sw.width[0])} cm`);
    set('Shoulder elevation', 'setup', `≈${el(o.Wb)}° at the top`); set('Shoulder elevation', 'peak', `≈${el(o.Wt)}° at the bottom, elbows forward under the bar`);
    set('Elbow flexion', 'setup', `≈${Math.round(o.K.elbowAng(o.Wb))}° at the top`); set('Elbow flexion', 'peak', `≈${Math.round(o.K.elbowAng(o.Wt))}° at the bottom`);
    set('Bar path', 'setup', 'From overhead, arms nearly straight'); set('Bar path', 'peak', `Down in front of the face to the upper chest, at least ${o.sw.clear.d} cm off the face and chest`);
    set('Tempo', 'setup', `Top ${o.t0} s`); set('Tempo', 'peak', `${r1(o.t1 - o.t0)} s down, ${r1(o.t2 - o.t1)} s at the chest, ${r1(o.t3 - o.t2)} s up`);
  },
});
