// Fixed Feet Sit-Up Stand.
// Supine, knees well bent with the heels close
// to the buttocks, feet flat and planted (leg contacts, never released), arms reaching forward. Sit all the way up, lean
// the chest over the knees and lift the hips off the mat into a deep squat over the feet, stand up, then squat back down,
// sit between the feet and roll back to the mat. Sit-up keys from b6-17 sitUpBody; the squat and stand keys place the hip
// joints relative to the planted ankles (trunk lean prescribed; legs follow their contacts and are fitted to them).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F6 = require('./families/b6-17');
const H = require('./families/hips');
const F = require('./families/b7-40');
const meta = require('./meta/fixed-feet-sit-up-stand.json');

const KNEE = +(process.env.KNEE || 118);
const FP = C.plantFeet(C.lie({ kneeFlex: 90, headRest: 'floor' }).pose, KNEE);
const lie = FP.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex), contacts = FP.contacts;
const body = F6.sitUpBody(FP, NECK0);
const arms = (p, a) => { const q = F.armsAt(p, a, { out: 0.16, guess: [90, 60, 0] }); q.ik = clone(lie.ik); return q; };
const sit = (k, a) => arms(body(k), a);
const ANK = FP.targets.r;
// upright body keys: hip joint at (ANK.x + dx, y), trunk leaning `lean` degrees forward from vertical
const trunkV = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
function upright(dx, y, lean, curl = 4, armA = 0) {
  const p = clone(L.POSES.standing({ stance: Math.abs(ANK[2]) }).pose); delete p.ik;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, latFlex: 0, flex: r1(curl / 3) };
  p.ch.neck_c7 = { rot: 0, flex: 4 }; p.ch.head_c1 = { rot: 0, flex: 2 };
  p.root.rot = { pitch: -lean };
  const sl = (pt) => { p.root.rot = { pitch: pt }; const W = L.fk(p); return Math.sign(W.neck_c7.p[0] - W.pelvis.p[0]) * trunkV(W); };
  { let a = -85, b = 15; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (sl(m) < lean) b = m; else a = m; } p.root.rot = { pitch: r1((a + b) / 2) }; }
  for (let it = 0; it < 3; it++) { const W = L.fk(p); p.root.pos = [r1(p.root.pos[0] + (ANK[0] + dx - W.hip_r.p[0])), r1(p.root.pos[1] + (y - W.hip_r.p[1])), 0]; }
  let q = p; q.ik = clone(lie.ik);
  for (const s of ['r', 'l']) q = C.fitLeg(q, s, FP.targets[s], contacts);
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  q.ik = clone(lie.ik);
  return arms(q, armA);
}
const legStats = (p) => { const W = L.fk(p, contacts); return { knee: C.kneeOf(W, 'r'), dorsi: H.dorsiOf ? H.dorsiOf(W, 'r') : null }; };
const P = JSON.parse(process.env.PP || '{"rx":-16,"ry":30,"rl":32,"sx":-20,"sl":42,"ty":90}');
const K = {
  lie: sit({ l5: 0, t12: 0, t6: 0, neck: null, pitch: 0 }, 38),
  curl: sit({ l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1 }, 30),
  rise: sit({ l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40 }, 14),
  top: sit({ l5: 26, t12: 16, t6: 10, neck: 16, fromFloor: 80 }, 4),
  rock: upright(P.rx ?? -14, P.ry ?? 24, P.rl ?? 52, 14, -6),
  squat: upright(P.sx ?? -10, P.sy ?? 42, P.sl ?? 40, 8, -4),
  half: upright(P.hx ?? -14, P.hy ?? 62, P.hl ?? 30, 4, -8),
  stand: upright(-2, P.ty ?? 86, 4, 2, -30),
  lowBack: sit({ l5: 8, t12: 16, t6: 17, neck: 28, pitch: 0 }, 26),
  lower: sit({ l5: 32, t12: 22, t6: 16, neck: 22, fromFloor: 45 }, 10),
};
const poses = K;
F.liftAll(poses, 0.3);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'curl', 'rise'], ['rock', 'rock'], ['stand', 'stand', 'squat', 'half'], ['top', 'stand'], ['sit', 'rock', 'half', 'squat'], ['roll', 'lie', 'top', 'lower', 'lowBack'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
const ks = Object.values(poses).map((p) => C.kneeOf(L.fk(p, contacts), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(Math.max(...ks) - 4), max: Math.ceil(Math.max(...ks) + 4) };
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
const set = F.setKin(ex), d = F.deg, Wr = L.fk(poses.rock, contacts), Ws = L.fk(poses.stand, contacts);
set('Trunk', 'Lying', `Sits up to ${d(C.trunkFromFloor(L.fk(poses.top, contacts)))} from the floor, leans ${d(trunkV(Wr))} forward over the feet as the hips lift, upright when standing`);
set('Hip flexion', d(lie.ch.hip_r.flex), `${d(Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex)))} at the deepest (sit-up top or squat)`);
set('Knee flexion', `${d(C.kneeOf(L.fk(lie, contacts), 'r'))} lying (heels near the buttocks)`, `${d(C.kneeOf(Wr, 'r'))} as the hips leave the mat, ${d(C.kneeOf(Ws, 'r'))} standing`);
set('Tempo', 'Rest 0.6 s', '1.2 s sit-up, 0.9 s rock onto the feet, 1.1 s stand, 1.4 s squat down, 1.5 s roll back');
F.finish('Fixed Feet Sit-Up Stand', ex, rep, []);
for (const n of ['lie', 'top', 'rock', 'squat', 'half', 'stand']) { const W = L.fk(poses[n], contacts); console.log(' ', n, 'knee', C.kneeOf(W, 'r').toFixed(0), 'dorsi', H.dorsiOf(W, 'r').toFixed(0), 'trunkV', trunkV(W).toFixed(0), 'hipY', W.hip_r.p[1].toFixed(0), 'min', JSON.stringify(L.shapeMinY(W))); }
