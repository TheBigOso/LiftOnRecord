// EZ Barbell Lying Bent Arms Pullover:
// lying along a flat bench with the head near its end, glutes on the seat, feet planted (b3-chest benchBase). An
// EZ curl bar held overhand on the outer bends (grip points about 44 cm apart) above the lower face, elbows bent about 90
// degrees and the upper arms angled toward the feet. Keeping the elbows bent (opening only to about 75 degrees), the upper
// arms swing back over the head until the bar is behind and below the top of the head, pause in the stretch, and pull back
// over the face. Each key places the elbow (upper arm angle from vertical) and the grip point on the arm chain; both hands
// are solved onto the bar (gear-bars armTo with an elbow target, the EZ camber turning the thumbs up), the left arm
// mirrors the right. Built on author-ez-barbell-lying-bent-arms-pullover.js. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const G = require('./families/gear-bars');
const T = require('./families/b7-10');
const meta = require('./meta/ez-barbell-lying-bent-arms-pullover.json');

const { B, base, contacts, foot } = C.benchBase(0, { hipX: 2 });
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, GW = G.EZ.width, UA = 24.4;
const PHI0 = +(process.env.PHI0 ?? -35), PHI1 = +(process.env.PHI1 ?? 74), E0 = +(process.env.E0 ?? 92), E1 = +(process.env.E1 ?? 76);
const reachAt = (E) => { const q = clone(base); q.ch.elbow_r = { flex: E }; q.ch.shoulder_r = { plane: 90, elev: 90, axial: 0 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)); };
const cam = G.EZ.camber * R.DEG;
let guess = null, worst = 0;
const dir = (a) => [-Math.sin(a * R.DEG), Math.cos(a * R.DEG), 0]; // a degrees from vertical toward the head (-X)
// f = 0 bottom (stretch) ... 1 top (bar above the lower face)
function key(f) {
  const phi = PHI1 + (PHI0 - PHI1) * f, E = E1 + (E0 - E1) * f, d = reachAt(E);
  const p = clone(base); p.ch.sc_r = { protract: r1(-6 + 10 * f), elevate: r1(-2 + 26 * (1 - f)) };
  const Sx = L.fk(p, contacts).shoulder_r.p, S0 = [Sx[0], Sx[1], GW / 2 + 2];
  const ce = Math.cos(E * R.DEG), fr = -UA * ce + Math.sqrt(Math.max(1, UA * UA * ce * ce - (UA * UA - d * d)));
  const el = V.add(S0, V.scale(dir(phi), UA)), g0 = V.add(el, V.scale(dir(phi + E), fr)), g = [g0[0], g0[1], GW / 2];
  const a = (phi + E) * R.DEG, P = [Math.cos(a), Math.sin(a), 0]; // palm toward the feet, turning to the ceiling behind the head
  const thumb = V.add(V.scale([0, 0, -1], Math.cos(cam)), V.scale(P, Math.sin(cam))), palm = V.add(V.scale(P, Math.cos(cam)), V.scale([0, 0, 1], Math.sin(cam)));
  const q = G.armTo(p, g, { grip: 'bar', thumb, palm, wDir: 1, elbow: [el[0], el[1], GW / 2 + 4], wElbow: 0.8, guesses: guess ? [guess] : undefined, mirror: true, contacts });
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
set('Shoulder flexion', 'setup', `Upper arms ${d(fl(Wt))} from vertical, angled toward the feet`); set('Shoulder flexion', 'peak', `${d(fl(Wb))} from vertical, past the head`);
set('Elbow flexion', 'setup', d(poses.top.ch.elbow_r.flex)); set('Elbow flexion', 'peak', `${d(poses.bottom.ch.elbow_r.flex)} (kept bent)`);
set('Grip', 'setup', `Overhand on the outer bends, ${r1(z.width[0])} cm between the grip points`); set('Grip', 'peak', `Bar ${z.clear.d} cm or more clear of the head and body, ${r1(z.floor)} cm min above the floor`);
set('Knee flexion', 'setup', `${d(C.elbowFlexOf ? require('./families/hips').kneeOf(W0, 'r') : 85)}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
const Tt = C.phaseT(meta); set('Tempo', 'setup', `Top ${Tt.h} s`); set('Tempo', 'peak', `${r1(Tt.b - Tt.h)} s down, ${r1(Tt.p - Tt.b)} s stretch, ${r1(Tt.r - Tt.p)} s up, ${r1(Tt.D - Tt.r)} s over the chest`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`EZ Barbell Lying Bent Arms Pullover: wrote ${L.write(ex)} gripErr ${worst.toFixed(2)} camber ${r1(G.ezAt(Wt).camber)}\n  ${JSON.stringify(z)}\n  ${JSON.stringify(sc)}`);
T.gate('ez-barbell-lying-bent-arms-pullover', sc, { extra: [z.width[1] - z.width[0] > 1.2 && 'grip width varies', worst > 1 && 'hands off the bar', z.clear.d < 0 && `bar into the body ${JSON.stringify(z.clear)}`, z.floor < 0 && 'bar through the floor'] });
