// EZ Bar Incline Lying Rear Delt Raise:
// lying face down on an adjustable bench set to 45 degrees, chest on the pad with the chin just over the top,
// straddling the seat on the balls of the feet (gear-g3-bars proneIncline). Both hands hold an EZ curl bar overhand on the
// outer cambers (grip points 50 cm apart, set on the bar's params), arms hanging straight down. The elbows lift out wide to
// the sides until the upper arms are about level with the shoulders and square to the trunk, the forearms hanging about
// vertical and the bar rising toward the front edge of the pad; the shoulder blades squeeze together; pause, lower. Right
// arm solved onto the grip point with a soft elbow target out to the side, mirrored (b8-12.js ezPath). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b8-12');
const meta = require('./meta/ez-bar-incline-lying-rear-delt-raise.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const ANG = 45, PI = X.proneIncline({ ang: ANG, along: ENV('ALONG', 21) });
const { body, contacts, bench, boxes, nrm } = PI;
const GW = ENV('GW', 50);
const W0 = L.fk(body, contacts), S0 = W0.shoulder_r.p;
const hang = (() => { const q = clone(body); q.ch.shoulder_r = { plane: 90, elev: 60, axial: 0 }; q.ch.elbow_r = { flex: 8 }; return q; })();
const G0 = [S0[0] + ENV('G0X', 2), S0[1] - ENV('G0D', 54), GW / 2];                     // hanging below the shoulder
const G1 = [S0[0] + ENV('G1X', 9), S0[1] - ENV('G1D', 31), GW / 2];                     // forearm hanging under the raised elbow
void hang; void nrm;
F.ezPath(meta, {
  body: { pose: body, contacts }, GW, grip: 'outer', props: [bench.prop], boxes, planted: ['leg_r', 'leg_l'],
  FS: [0, 0.05, 0.1, 0.16, 0.23, 0.3, 0.38, 0.46, 0.55, 0.64, 0.73, 0.82, 0.91, 1],
  guesses: [[90, 10, 0, 8, 180], [90, 20, 0, 10, 150], [80, 30, 20, 10, 160]],
  key(f, p) {
    const S = L.fk(p, contacts).shoulder_r.p, dS = V.sub(S, S0);
    const g = V.add(V.add(G0, V.scale(V.sub(G1, G0), f)), [dS[0], dS[1], 0]);
    const E = V.add(S, [ENV('EX', -3), -24 * (1 - f) - 2 * f, 4 + ENV('EZ', 22) * f]);  // elbow from under the shoulder to out wide
    return { g, palm0: [-1, 0, 0], E, wE: 0.25 + 0.35 * f, sc: { protract: r1(8 - 18 * f), elevate: r1(2 * f) }, wDir: ENV('WD', 6) };
  },
  rows(set, o) {
    const flare = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
    set('Trunk inclination', 'setup', `Chest on a ${ANG}° pad, chin over the top`); set('Trunk inclination', 'peak', 'Unchanged (the chest stays on the pad)');
    set('Elbow flare', 'setup', `Arms hanging (upper arm ≈${flare(o.Wb)}° from the trunk line)`); set('Elbow flare', 'peak', `Elbows out wide, upper arm ≈${flare(o.Wt)}° from the trunk line`);
    set('Elbow flexion', 'setup', `≈${Math.round(o.K.elbowAng(o.Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(o.K.elbowAng(o.Wt))}° (forearms hanging)`);
    set('Tempo', 'setup', `${o.t0} s set`); set('Tempo', 'peak', `${r1(o.t1 - o.t0)} s up, ${r1(o.t2 - o.t1)} s squeeze, ${r1(o.t3 - o.t2)} s down`);
  },
});
