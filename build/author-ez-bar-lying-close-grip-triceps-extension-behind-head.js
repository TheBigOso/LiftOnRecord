// EZ-Bar Lying Close Grip Triceps Extension behind Head:
// lying along a flat bench with the head near its end, glutes on the seat, feet planted (b3-chest
// benchBase, as author-ez-bar-lying-straight-arms-pullover.js). Both hands hold an EZ curl bar overhand on the inner
// cambers (close grip, 30 cm between the grip points). The upper arms are angled back past vertical toward the head (about
// 50 degrees) and stay there; from the arms straight, only the elbows bend, lowering the bar in an arc behind the head
// past the end of the bench until the elbows are bent about 90 degrees (bar just past the end of the pad), then the elbows straighten. Each key places the
// elbow on the fixed upper-arm line and the grip point on the forearm; the right arm is solved onto the grip point
// (elbow target) and mirrored (b8-12.js ezPath). Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const G = require('./families/gear-bars');
const F = require('./families/b8-12');
const meta = require('./meta/ez-bar-lying-close-grip-triceps-extension-behind-head.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const { B, base, contacts, foot } = C.benchBase(0, { hipX: 2 });
const GW = ENV('GW', 30), UA = 24.4, PHI = ENV('PHI', 50), E0 = ENV('E0', 10), E1 = ENV('E1', 92);
const reachAt = (E) => { const q = clone(base); q.ch.elbow_r = { flex: E }; q.ch.shoulder_r = { plane: 90, elev: 90, axial: 0 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)); };
const dir = (a) => [-Math.sin(a * R.DEG), Math.cos(a * R.DEG), 0]; // a degrees from vertical toward the head (-X)
const bench = { id: 'bench', kind: 'bench', center: B.prop.center, size: B.prop.size };
F.ezPath(meta, {
  body: { pose: base, contacts }, GW, grip: 'inner', camberSign: -1, props: [Object.assign({}, B.prop)], planted: ['leg_r', 'leg_l'],
  FS: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  guesses: [[90, 125, 0, 10, 0], [90, 120, 30, 20, 0], [70, 130, -30, 10, 20]],
  key(f, p) { // f = 0 arms straight ... 1 elbows bent (the lowering comes first)
    const E = E0 + (E1 - E0) * f, d = reachAt(E), Sx = L.fk(p, contacts).shoulder_r.p, S0 = [Sx[0], Sx[1], GW / 2 + 2];
    const ce = Math.cos(E * R.DEG), fr = -UA * ce + Math.sqrt(Math.max(1, UA * UA * ce * ce - (UA * UA - d * d)));
    const el = V.add(S0, V.scale(dir(PHI), UA)), g0 = V.add(el, V.scale(dir(PHI + E), fr));
    return { g: [g0[0], g0[1], GW / 2], palm0: dir(PHI + E), E: [el[0], el[1], GW / 2 + 4], wE: 0.8, sc: { protract: 4, elevate: 10 }, wDir: ENV('WD', 4) };
  },
  rows(set, o) {
    const ua = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]));
    set('Grip width', 'setup', `Close: overhand on the inner cambers, ${o.GW} cm between the grip points`); set('Grip width', 'peak', `Constant within ${r1(o.sw.width[1] - o.sw.width[0])} cm`);
    set('Elbow flexion', 'setup', `≈${Math.round(o.poses.p0.ch.elbow_r.flex)}° (arms straight, angled back)`); set('Elbow flexion', 'peak', `≈${Math.round(o.poses['p' + o.N].ch.elbow_r.flex)}° with the bar behind the head`);
    set('Upper arm angle', 'setup', `≈${ua(o.Wb)}° back from vertical, toward the head`); set('Upper arm angle', 'peak', `≈${ua(o.Wt)}° (held still)`);
    set('Bar clearance', 'setup', 'Above the forehead'); set('Bar clearance', 'peak', `Behind the head past the bench end, ${o.sw.clear.d} cm or more off the head; lowest ${o.sw.floor} cm above the floor`);
    set('Knee flexion', 'setup', `≈${Math.round(require('./families/hips').kneeOf(o.Wb, 'r'))}°, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
    set('Tempo', 'setup', `Top ${o.t0} s`); set('Tempo', 'peak', `${r1(o.t1 - o.t0)} s down, ${r1(o.t2 - o.t1)} s stretch, ${r1(o.t3 - o.t2)} s up`);
  },
});
void bench;
