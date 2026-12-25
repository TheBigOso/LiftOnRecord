// EZ bar Incline Pronated Grip Front Raise:
// lying face down on an adjustable bench set to 45 degrees, chest on the pad with the chin just over the top,
// straddling the seat on the balls of the feet (gear-g3-bars proneIncline, as author-ez-barbell-anti-gravity-press.js).
// Both hands hold an EZ curl bar overhand (pronated) on the outer cambers, 44 cm between the grip points, arms hanging
// straight down from the shoulders. With the elbows nearly straight the arms rise forward in front of the head until they
// point a little above level, pause, and lower. Right arm solved onto the grip point on the arc and mirrored (b8-12.js
// ezPath), the bar turning about its axis with the hands. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const X = require('./families/gear-g3-bars');
const G = require('./families/gear-bars');
const F = require('./families/b8-12');
const meta = require('./meta/ez-bar-incline-pronated-grip-front-raise.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const ANG = 45, PI = X.proneIncline({ ang: ANG, along: ENV('ALONG', 21) });
const { body, contacts, bench, boxes } = PI;
const GW = G.EZ.width, TOP = ENV('TOP', 108), ELB = 8;
const reachAt = (() => { const q = clone(body); q.ch.elbow_r = { flex: ELB }; q.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; const W = L.fk(q, contacts); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.5; })();
F.ezPath(meta, {
  body: { pose: body, contacts }, GW, grip: 'outer', props: [bench.prop], boxes, planted: ['leg_r', 'leg_l'],
  FS: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  guesses: [[90, 10, 0, 8, 180], [60, 20, 0, 8, 90], [90, 30, 20, 10, 150]],
  key(f, p) {
    const th = TOP * f * R.DEG, S = L.fk(p, contacts).shoulder_r.p;
    const dz = GW / 2 - S[2], d = Math.sqrt(Math.max(1, reachAt * reachAt - dz * dz));
    const a = [Math.sin(th), -Math.cos(th), 0];
    return { g: [S[0] + a[0] * d, S[1] + a[1] * d, GW / 2], palm0: [-Math.cos(th), -Math.sin(th), 0], sc: { protract: r1(6 - 4 * f), elevate: r1(14 * f * f) }, wDir: 1.5, extra: [(W, qq) => [(qq.ch.elbow_r.flex - ELB) * 0.4]] };
  },
  rows(set, o) {
    const fl = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
    set('Back pad angle', 'setup', `${ANG}° pad, lying face down, chest on the pad, chin over the top`); set('Back pad angle', 'peak', 'Unchanged (the chest stays on the pad)');
    set('Shoulder flexion', 'setup', `Arms hanging straight down (${fl(o.Wb)}° from vertical)`); set('Shoulder flexion', 'peak', `≈${fl(o.Wt)}° from hanging, a little above level in front of the head`);
    set('Elbow flexion', 'setup', `≈${Math.round(o.K.elbowAng(o.Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(o.K.elbowAng(o.Wt))}° (nearly straight)`);
    set('Grip', 'setup', `Overhand on the outer cambers, ${o.GW} cm between the grip points`); set('Grip', 'peak', `Steady within ${r1(o.sw.width[1] - o.sw.width[0])} cm; bar ${o.sw.clear.d} cm or more off the body, ${o.sw.bench.d} cm off the bench`);
    set('Tempo', 'setup', `${o.t0} s set`); set('Tempo', 'peak', `${r1(o.t1 - o.t0)} s up, ${r1(o.t2 - o.t1)} s hold, ${r1(o.t3 - o.t2)} s down`);
  },
});
