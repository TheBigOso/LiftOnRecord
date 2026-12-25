// EZ-Bar Drag Bicep Curl:
// standing tall, feet hip width and planted (gear-g3-bars stance). Both hands hold an EZ curl bar underhand on the outer
// cambers (44 cm between the grip points), arms nearly long, the bar against the front of the upper thighs. The bar is dragged
// straight up the front of the body, staying about 2 cm off it, to the lower chest while the elbows travel back behind
// the trunk; squeeze; slide it back down. The bar path follows the front of the thighs, hips and trunk (the shaft is
// pushed forward until it clears them); the right arm is solved onto the grip point with a soft elbow target moving back,
// mirrored (b8-12.js ezPath). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const EQ = require('./families/equip');
const X = require('./families/gear-g3-bars');
const F = require('./families/b8-12');
const meta = require('./meta/ez-bar-drag-bicep-curl.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const st = X.stance({ front: 'l', step: 0, width: 26, drop: 2, toeOut: 8 }), contacts = st.contacts, body = st.pose;
const GW = 44, W0 = L.fk(body, contacts), S0 = W0.shoulder_r.p;
const FRONT = /^(?!(thigh_r|thigh_l|quad_r|quad_l|pelvis|buttock_r|buttock_l|abdomen|ribcage|chest|pecs_r|pecs_l)$)/;
const clearAt = (x, y) => EQ.segmentClear(W0, [x, y, -GW / 2 + 4], [x, y, GW / 2 - 4], 1.25, { skip: FRONT }).d;
const xFront = (y) => { let x = W0.pelvis.p[0]; for (let i = 0; i < 120 && clearAt(x, y) < ENV('GAP', 2); i++) x += 0.5; return x; };
const YB = S0[1] - ENV('DB', 50), YT = S0[1] - ENV('DT', 20);
F.ezPath(meta, {
  body: { pose: body, contacts }, GW, grip: 'outer', overhand: false, reseed0: !!+(process.env.RS ?? 0), cont: +(process.env.CONT ?? 0), props: [], planted: ['leg_r', 'leg_l'],
  FS: [0, 0.08, 0.16, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.93, 1],
  guesses: [[30, 10, 0, 10, 0], [20, 20, 20, 30, 0], [60, 20, -20, 60, 10]],
  key(f, p) {
    const y = YB + (YT - YB) * f, x = xFront(y), S = L.fk(p, contacts).shoulder_r.p;
    const E = V.add(S, [-4 - ENV('EB', 14) * f, -24 + 6 * f, 5 + 3 * f]);
    return { g: [x, y, GW / 2], palm0: V.norm([1 - ENV('PB', 1.6) * f, ENV('PU', 0.8) * f, 0]), E, wE: 0.3 + 0.3 * f, sc: { protract: r1(-6 * f), elevate: 0 }, wDir: 1 };
  },
  rows(set, o) {
    const ua = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
    const behind = (W) => r1(W.neck_c7.p[0] - W.elbow_r.p[0]);
    set('Elbow flexion', 'setup', `≈${Math.round(o.K.elbowAng(o.Wb))}°, arms nearly long, bar at the upper thighs`); set('Elbow flexion', 'peak', `≈${Math.round(o.K.elbowAng(o.Wt))}° at the lower chest`);
    set('Forearm rotation', 'setup', 'Underhand on the outer cambers (the camber turns the palms a little toward neutral)'); set('Forearm rotation', 'peak', 'Unchanged');
    set('Upper arm from the trunk line', 'setup', `≈${ua(o.Wb)}°`); set('Upper arm from the trunk line', 'peak', `≈${ua(o.Wt)}° backward, elbows ${behind(o.Wt)} cm behind the base of the neck`);
    set('Bar path', 'setup', 'Against the front of the thighs'); set('Bar path', 'peak', `Straight up the front of the body, about ${ENV('GAP', 2)} cm off it, to the lower chest`);
    set('Tempo', 'setup', `${o.t0} s set`); set('Tempo', 'peak', `${r1(o.t1 - o.t0)} s up, ${r1(o.t2 - o.t1)} s squeeze, ${r1(o.t3 - o.t2)} s down`);
  },
});
