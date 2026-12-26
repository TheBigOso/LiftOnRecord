// EZ Bar Lying Straight Arms Pullover:
// lying along a flat bench with the head near its end, glutes on the seat, feet planted (b3-chest benchBase). An
// EZ curl bar held with an overhand grip on the outer bends (grip points about 44 cm apart), arms straight over the chest
// (small fixed elbow bend). The bar travels in a long arc over and past the head until the arms are about in line with
// the body, pauses in the stretch, and is pulled back over the chest. Both hands are solved onto grip points on the arc
// (gear-bars armTo, overhand with the EZ camber turning the thumbs up), the left arm mirrors the right. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const G = require('./families/gear-bars');
const T = require('./families/b7-10');
const meta = require('./meta/ez-bar-lying-straight-arms-pullover.json');

const { B, base, contacts, foot } = C.benchBase(0, { hipX: 2 });
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, GW = G.EZ.width, FLEX = 8, BOT = +(process.env.BOT ?? 96);
const reach = (() => { const q = clone(base); q.ch.elbow_r = { flex: FLEX }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.5; })();
const cam = G.EZ.camber * R.DEG;
let guess = null, worst = 0;
// f = 0 bottom ... 1 top; th = arm angle from vertical toward the head
function key(f) {
  const th = (BOT - (BOT - 2) * f) * R.DEG, dir = [-Math.sin(th), Math.cos(th), 0];
  const p = clone(base); p.ch.sc_r = { protract: r1(-6 + 10 * f), elevate: r1(-2 + 26 * (1 - f)) };
  const Sx = L.fk(p, contacts).shoulder_r.p;
  const dz = GW / 2 - Sx[2], g = V.add([Sx[0], Sx[1], GW / 2], V.scale(dir, Math.sqrt(Math.max(1, reach * reach - dz * dz))));
  const P = [Math.cos(th), Math.sin(th), 0]; // palm toward the feet over the chest, toward the ceiling overhead
  const thumb = V.add(V.scale([0, 0, -1], Math.cos(cam)), V.scale(P, Math.sin(cam))), palm = V.add(V.scale(P, Math.cos(cam)), V.scale([0, 0, 1], Math.sin(cam)));
  const q = G.armTo(p, g, { grip: 'bar', thumb, palm, wDir: 1, guesses: guess ? [guess] : undefined, extra: [(W, qq) => [(qq.ch.elbow_r.flex - FLEX) * 0.5]], mirror: true, contacts });
  worst = Math.max(worst, q.__err); guess = G.guessOf(q); delete q.__err; delete q.__cost;
  return q;
}
const N = +(process.env.N ?? 12), path = [];
for (let i = N; i >= 0; i--) path.unshift({ f: i / N, pose: key(i / N) }); // solved from the top down (seeded from the previous key)
const settle = key(0.012);
const { poses, keyframes } = C.repKeys(path, C.phaseT(meta), settle);
const bench = meta.props.find((pp) => pp.id === 'bench'); bench.center = B.prop.center;
const ez = G.ezProp({ grip: 'outer' });
const ex = T.finishRef(T.modOf(meta, contacts, poses, keyframes, [bench, ez]));
// loop: grip width, bar clear of the body (head!) and the floor, body floor
const tl = L.R.buildTimeline(ex), D = ex.timeline.duration, z = { width: [1e9, -1e9], clear: { d: 1e9 }, floor: 1e9 };
for (let i = 0; i <= 400; i++) { const t = (i / 400) * D, W = L.R.evalPose(L.rig, tl.pose(t), contacts), f = G.ezAt(W); z.width = [Math.min(z.width[0], f.width), Math.max(z.width[1], f.width)]; const c = G.ezClear(W, ez.params); if (c.d < z.clear.d) z.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) }; z.floor = Math.min(z.floor, G.ezMinY(W, ez.params)); }
const sc = T.holdScan(ex, []);
const fl = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = T.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Bench position', 'setup', 'Along the bench, head near the end of the pad'); set('Bench position', 'peak', 'Glutes and upper back on the bench, back of the head just off the pad');
set('Shoulder flexion', 'setup', `Arms ${d(fl(Wt))} from vertical over the chest`); set('Shoulder flexion', 'peak', `${d(fl(Wb))} from vertical, behind the head`);
set('Elbow flexion', 'setup', d(poses.top.ch.elbow_r.flex)); set('Elbow flexion', 'peak', `${d(poses.bottom.ch.elbow_r.flex)} (held nearly straight)`);
set('Grip', 'setup', `Overhand on the outer bends, ${r1(z.width[0])} cm between the grip points`); set('Grip', 'peak', `Bar ${z.clear.d} cm or more clear of the head and body, ${r1(z.floor)} cm min above the floor`);
set('Knee flexion', 'setup', `${d(C.elbowFlexOf ? require('./families/hips').kneeOf(W0, 'r') : 85)}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
const Tt = C.phaseT(meta); set('Tempo', 'setup', `Top ${Tt.h} s`); set('Tempo', 'peak', `${r1(Tt.b - Tt.h)} s down, ${r1(Tt.p - Tt.b)} s stretch, ${r1(Tt.r - Tt.p)} s up, ${r1(Tt.D - Tt.r)} s over the chest`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`EZ Bar Lying Straight Arms Pullover: wrote ${L.write(ex)} gripErr ${worst.toFixed(2)} camber ${r1(G.ezAt(Wt).camber)}\n  ${JSON.stringify(z)}\n  ${JSON.stringify(sc)}`);
T.gate('ez-bar-lying-straight-arms-pullover', sc, { extra: [z.width[1] - z.width[0] > 1.2 && 'grip width varies', worst > 1 && 'hands off the bar', z.clear.d < 0 && `bar into the body ${JSON.stringify(z.clear)}`, z.floor < 0 && 'bar through the floor'] });
