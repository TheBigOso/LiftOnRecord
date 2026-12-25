// EZ bar Incline Front Raise:
// lying back on an adjustable bench with the back pad inclined (the body of author-incline-dumbbell-front-raise.js:
// buttocks in the seat crease, upper back and head on the pad, feet planted). Both hands hold an EZ curl bar overhand on
// the outer cambers (44 cm between the grip points) with the arms long and the bar just above the thighs. With the
// elbows nearly straight the arms rise forward and up in one arc until they point straight up over the shoulders, pause,
// and lower to just above the thighs. Right arm solved onto the grip point on the arc and mirrored (b8-12.js ezPath).
// Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const G = require('./families/gear-bars');
const F = require('./families/b8-12');
const meta = require('./meta/ez-bar-incline-front-raise.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const src = require('./families/gear-g3lower').fromBase('incline-dumbbell-front-raise'), contacts = src.contacts;
const body = clone(src.poses[src.keyframes[0].pose]);
const GW = G.EZ.width, ELB = 8;
const reachAt = (() => { const q = clone(body); q.ch.elbow_r = { flex: ELB }; q.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; const W = L.fk(q, contacts); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.5; })();
const W0 = L.fk(body, contacts), S0 = W0.shoulder_r.p;
const dz = GW / 2 - S0[2], dd = Math.sqrt(Math.max(1, reachAt * reachAt - dz * dz));
const gAt = (phi, S = S0) => [S[0] + Math.sin(phi * R.DEG) * dd, S[1] - Math.cos(phi * R.DEG) * dd, GW / 2];
// start: the lowest arm angle where the bar shaft clears the thighs by 2 cm
const thighClear = (phi) => require('./families/equip').segmentClear(W0, [gAt(phi)[0], gAt(phi)[1], -GW / 2], gAt(phi), 1.25, { skip: /^(?!(thigh|quad|hip|pelvis|glute|abdomen))/ }).d;
let pa = 20, pb = 120; for (let i = 0; i < 30; i++) { const m = (pa + pb) / 2; if (thighClear(m) < 2) pa = m; else pb = m; }
const PHI0 = r1(pb), PHI1 = ENV('TOP', 178);
F.ezPath(meta, {
  body: { pose: body, contacts }, GW, grip: 'outer', props: src.props.filter((p) => p.kind === 'bench'), planted: ['leg_r', 'leg_l'],
  FS: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  guesses: [[90, 30, 0, 8, 180], [60, 40, 0, 8, 90], [90, 50, 20, 10, 150]],
  key(f, p) {
    const phi = PHI0 + (PHI1 - PHI0) * f, S = L.fk(p, contacts).shoulder_r.p, th = phi * R.DEG;
    return { g: gAt(phi, S), palm0: [-Math.cos(th), -Math.sin(th), 0], sc: { protract: r1(2 + 8 * f), elevate: r1(10 * f * f) }, wDir: 3, extra: [(W, qq) => [(qq.ch.elbow_r.flex - ELB) * 0.4]] };
  },
  rows(set, o) {
    const fl = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
    const tr = Math.round(V.angle(V.sub(o.Wb.neck_c7.p, o.Wb.pelvis.p), [0, 1, 0]));
    set('Back pad angle', 'setup', `Trunk ${tr}° back from vertical on the pad, feet planted`); set('Back pad angle', 'peak', 'Unchanged (back and head on the pad)');
    set('Shoulder flexion', 'setup', `≈${fl(o.Wb)}° from hanging, bar just above the thighs`); set('Shoulder flexion', 'peak', `≈${fl(o.Wt)}° from hanging (arms straight up over the shoulders)`);
    set('Elbow flexion', 'setup', `≈${Math.round(o.K.elbowAng(o.Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(o.K.elbowAng(o.Wt))}° (nearly straight)`);
    set('Grip', 'setup', `Overhand on the outer cambers, ${o.GW} cm between the grip points`); set('Grip', 'peak', `Steady within ${r1(o.sw.width[1] - o.sw.width[0])} cm; bar ${o.sw.clear.d} cm or more off the body`);
    set('Tempo', 'setup', `${o.t0} s set`); set('Tempo', 'peak', `${r1(o.t1 - o.t0)} s up, ${r1(o.t2 - o.t1)} s hold, ${r1(o.t3 - o.t2)} s down`);
  },
});
