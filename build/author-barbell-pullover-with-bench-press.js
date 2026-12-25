// Barbell Pullover with Bench Press:
// one rep = a pullover and a bench press. Lying on a flat bench, feet
// planted, glutes on the seat, shoulder blades set (b3-chest benchBase); overhand grip about shoulder width (56 cm between
// the handle centres). From straight arms over the chest the bar travels in an arc over the face and behind the head with
// a small fixed elbow bend (about 20 degrees) until the arms are about in line with the trunk, pauses in the stretch and is
// pulled back over the chest along the same arc; then the bar is lowered to the lower chest (elbows about 50 degrees from
// the trunk), touches lightly and is pressed back up. Press keys: b6-01 pressPath; pullover keys: both hands solved onto
// grip points on the arc (gear-bars armTo, mirrored), as author-ez-bar-lying-straight-arms-pullover.js with a straight bar
// and seeded from the press top so the two parts share one arm branch. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const G = require('./families/gear-bars');
const H = require('./families/hips');
const P5 = require('./families/b5-bbpress');
const F1 = require('./families/b6-01');
const K = require('./families/b7-11');
const meta = require('./meta/barbell-pullover-with-bench-press.json');

const GW = 56, FLEX = +(process.env.FLEX ?? 20), BOT = +(process.env.BOT ?? 84);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
// press: lower from the top at the start of 'lower', touch, press back up by the end of 'press'
const pm = { timeline: { duration: D, phases: [{ end: ph.lower[0] }, { end: ph.lower[1] }, { end: ph.bottom[1] }, { end: ph.press[1] }] } };
const P = F1.pressPath(pm, { angle: 0, GW, bottomDX: 18, flare: 50, dip: 35, foreW: 1.2, palm: P5.PALM, thumb: P5.THUMB, seeds: P5.SEEDS });
const { base, contacts, B, W0, S, ct } = P;
const poses = Object.assign({}, P.poses);
const top = poses.top, Wtop = L.fk(top, contacts), gTop = EQ.gripPoint(Wtop, 'r', BB.GRIP).p;
// pullover arc about the shoulder axis: f = 0 the press top ... 1 arms about level behind the head
const reachAt = (flex) => { const q = clone(base); q.ch.elbow_r = { flex }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.5; };
const th0 = Math.atan2(-(gTop[0] - S[0]), gTop[1] - S[1]) / R.DEG;   // + toward the head
let guess = G.guessOf(top), worst = 0;
function key(f) {
  const ramp = Math.min(1, f / 0.35), g0 = ramp * ramp * (3 - 2 * ramp), flex = top.ch.elbow_r.flex + (FLEX - top.ch.elbow_r.flex) * g0;
  const th = (th0 + (BOT - th0) * f) * R.DEG, dir = [-Math.sin(th), Math.cos(th), 0];
  const reach = reachAt(flex), dz = GW / 2 - S[2];
  const g = V.add([S[0], S[1], GW / 2], V.scale(dir, Math.sqrt(Math.max(1, reach * reach - dz * dz))));
  const a = th - th0 * R.DEG, P0 = V.norm(P5.PALM), palm = [P0[0] * Math.cos(a) - P0[1] * Math.sin(a), P0[0] * Math.sin(a) + P0[1] * Math.cos(a), 0];   // the press-top palm turned with the arms
  const q = G.armTo(base, g, { grip: 'bar', thumb: [0, 0, -1], palm, wDir: 1, guesses: [guess], extra: [(W, qq) => [(qq.ch.elbow_r.flex - flex) * 0.5, (L.wrap(qq.ch.wrist_r.pron) - guess[4]) * 0.03]], mirror: true, contacts });
  worst = Math.max(worst, q.__err); guess = G.guessOf(q); delete q.__err; delete q.__cost;
  return q;
}
const N = 12, PO = [];
for (let i = 1; i <= N; i++) { const q = key(i / N); poses[`po${i}`] = q; PO.push(`po${i}`); }
poses.poSettle = key(0.985);
const kf = [{ t: 0, pose: 'top' }, { t: ph.setup[1], pose: 'top' }];
const ease = (f) => f * f * (3 - 2 * f);
const inv = (y) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
PO.forEach((n, i) => kf.push({ t: +(ph.pullover[0] + (ph.pullover[1] - ph.pullover[0]) * inv((i + 1) / N)).toFixed(3), pose: n }));
kf.push({ t: +((ph.stretch[0] + ph.stretch[1]) / 2).toFixed(3), pose: 'poSettle' }, { t: ph.stretch[1], pose: PO[N - 1] });
for (let i = N - 2; i >= 0; i--) kf.push({ t: +(ph.pullback[0] + (ph.pullback[1] - ph.pullback[0]) * inv((N - 1 - i) / N)).toFixed(3), pose: PO[i] });
kf.push({ t: ph.pullback[1], pose: 'top' });
for (const k of P.keyframes) if (k.t > ph.lower[0] + 1e-6) kf.push(k);
const ex = H.module_(meta, contacts, poses, kf);
ex.props = [B.prop, BB.barbellProp(), P5.stands(W0, ct).prop];
let head = { d: 1e9 };
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => { const c = P5.clearHead(W); if (c.d < head.d) head = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; } });
const Wb = L.fk(poses.bottom, contacts), Wpo = L.fk(poses[PO[N - 1]], contacts), set = H.setKin(ex), d = K.d;
const fl = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
set('Grip width', 'setup', `${GW} cm between the handle centres (shoulder joints ${r1(2 * S[2])} cm apart)`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wtop, 'r'))} at the top, ${d(poses[PO[N - 1]].ch.elbow_r.flex)} through the pullover`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} with the bar on the chest`);
set('Bar path', 'setup', `Top: over the shoulder joints, ${r1(ct[1] - B.top)} cm above the bench`); set('Bar path', 'peak', `Pullover arc over the face (bar ≥${head.d} cm from the head); press touch ${r1(P.cb[0] - S[0])} cm toward the feet from the shoulder joints`);
set('Shoulder flexion', 'setup', `Arms ${d(fl(Wtop))} from vertical over the chest`); set('Shoulder flexion', 'peak', `${d(fl(Wpo))} from vertical behind the head`);
set('Tempo', 'setup', `Top ${ph.setup[1]} s; pullover ${r1(ph.pullover[1] - ph.pullover[0])} s, stretch ${r1(ph.stretch[1] - ph.stretch[0])} s, back ${r1(ph.pullback[1] - ph.pullback[0])} s`); set('Tempo', 'peak', `Press: ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(ph.bottom[1] - ph.bottom[0])} s touch, ${r1(ph.press[1] - ph.press[0])} s up`);
const pk = require('./families/b6-14').fitMeasure(ex, 'trunkFlexion');
console.log(`Barbell Pullover with Bench Press: wrote ${L.write(ex)}\n  th0 ${r1(th0)} pullover gripErr ${worst.toFixed(2)} press gripErr ${P.gripWorst().toFixed(2)} trunk ${r1(pk)} head ${JSON.stringify(head)}\n  sweep ${JSON.stringify(sw)}`);
K.fail(meta.exercise.id, [[sw.widthRange <= 1.0 && worst <= 0.5 && P.gripWorst() <= 0.5, `hands off the bar ${sw.widthRange}/${worst}`], [sw.barFloor >= 0 && sw.barBody >= 0 && head.d >= 0.5, `bar through the body or floor ${JSON.stringify(sw.barBodyAt)} head ${head.d}`], [sw.slide <= 0.05, 'planted feet slide'], [sw.floor > -0.5, 'body below the floor']]);
