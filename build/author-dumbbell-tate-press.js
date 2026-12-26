// Dumbbell Tate Press: lying
// face up on a flat 42 cm bench, head, upper back and buttocks on the pad, feet flat (planted leg contacts). Dumbbells
// straight up over the chest, palms facing the feet. As the elbows bend they point out to the sides (the upper arms tip
// out to about 65 degrees), bringing the forearms in across the frontal plane until the inner ends of
// the dumbbells meet just above the chest; then the elbows straighten. Bench and body from author-dumbbell-skull-crusher.js
// (b3-triceps lieOnBench); the bottom elbow angle is bisected so the dumbbells stay 1.5 cm off each other and the chest.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const DBF = require('./families/dumbbell');
const F3 = require('./families/b3-shoulders');
const BB = require('./families/b8-22');
const ID = 'dumbbell-tate-press';
const meta = require('./families/b8-22-meta').write(ID);

const BENCH_H = 42, TOP_FLEX = 6, BOT_FLEX = +(process.env.BOT_FLEX || 112);
const base = T.lieOnBench(BENCH_H, 0); // rig v2: rig shapes = drawn body, buttocks and upper back rest on the pad
// Bench: flat adjustable bench (seat + flat back pad, 120 cm), the +X end just past the buttocks so the thighs leave it.
const W0 = L.fk(base);
const BENCH_END = r1(W0.pelvis.p[0] + 13);
const bench = DBF.bench({ x: BENCH_END - 20, seat: 40, height: BENCH_H, width: 30, angle: 0, back: 80 });
const benchBox = { center: [BENCH_END - 60, 0, 0], size: [120, BENCH_H, 30] };
// Head resting on the pad, chin neutral
base.ch.sc_r = { protract: 4, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
// Feet flat on the floor, a little wider than the hips, knees about over the ankles
const contacts = [H.legC('r', { pole: [0.6, 1, 0.2] }), H.legC('l', { pole: [0.6, 1, -0.2] })];
const FOOT = { r: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, 19], l: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, -19] };
let p = clone(base);
p.ik = { leg_r: { target: FOOT.r, weight: 1 }, leg_l: { target: FOOT.l, weight: 1 } };
p = H.fitLeg(p, 'r', contacts[0], FOOT.r, { rot: 0, abd: 6 }); p = H.fitLeg(p, 'l', contacts[1], FOOT.l, { rot: 0, abd: 6 });
// Upper arm vertical (world), forearm bending toward the head in the sagittal plane; wrist neutral, palm facing in.
const OUT1 = +(process.env.OUT ?? 65);
// f 0 (arms straight up over the chest) .. 1 (bottom): the upper arms tip out to OUT1 degrees as the elbows bend; the
// forearms swing in across the frontal plane; palms keep facing the feet
function armAt(f, bot) {
  const o = (4 + (OUT1 - 4) * f) * Math.PI / 180, flex = TOP_FLEX + (bot - TOP_FLEX) * f;
  const ua = T.upperArm(p, 'r', [0, Math.cos(o), Math.sin(o)], [0, Math.sin(o), -Math.cos(o)], [[90, 90, 0], [90, 90, -90], [0, 90, 90], [0, 90, -90]]);
  const q = clone(p); q.ch.shoulder_r = ua.ch; q.ch.elbow_r = { flex: r1(flex) };
  const W = L.fk(q), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(q, 'r', fa, [1, 0, 0]); q.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 };
  return T.mirrorArm(q);
}
let fa0 = 40, fb0 = 140;
for (let i = 0; i < 24; i++) { const m = (fa0 + fb0) / 2; if (F3.dbClearance(L.fk(armAt(1, m), contacts)).d > 1.5) fa0 = m; else fb0 = m; }
const BOT = r1(Math.min(+(process.env.BOT_FLEX || 125), fa0));
const poses = { top: armAt(0, BOT), m33: armAt(0.33, BOT), m66: armAt(0.66, BOT), bottom: armAt(1, BOT), bottomHold: armAt(0.985, BOT) };
const ua = { ch: poses.top.ch.shoulder_r };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }, { t: 1.25, pose: 'm33' }, { t: 1.95, pose: 'm66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'bottomHold' }, { t: 2.9, pose: 'bottom' }, { t: 3.35, pose: 'm66' }, { t: 3.8, pose: 'm33' }, { t: 4.3, pose: 'top' }, { t: 4.9, pose: 'top' }];
const ex = H.module_(meta, contacts, poses, keyframes);
BB.fit(ex, 'kneeFlexion', 5);
ex.props = [bench.prop, ...F3.DUMBBELLS.map(clone)];

// Whole-loop checks: planted feet, floor, dumbbells vs head / body / bench / floor, body on the bench.
const HEAD = /^(head|hair|ear_[rl]|jaw|nose|neck|brow_[rl]|eye_[rl])$/, BODY = /^(chest|pecs_[rl]|traps_[rl]|ribcage|abdomen)$/;
const pr = { head: 1e9, body: 1e9, bench: 1e9, dbFloor: 1e9, onBench: 1e9, onBenchAt: null, uaDev: 0 };
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => {
  for (const s of ['r', 'l']) {
    const h = T.dumbbellBody(W, s, 'handle', HEAD), b = T.dumbbellBody(W, s, 'handle', BODY);
    if (h.d < pr.head) { pr.head = h.d; pr.headId = h.id; }
    if (b.d < pr.body) { pr.body = b.d; pr.bodyId = b.id; }
    pr.bench = Math.min(pr.bench, DBF.dumbbellBoxClearance(W, s, benchBox, 'handle')); pr.dbFloor = Math.min(pr.dbFloor, DBF.dumbbellMinY(W, s, 'handle'));
    pr.dd = Math.min(pr.dd ?? 1e9, F3.dbClearance(W).d); pr.uaDev = Math.max(pr.uaDev, V.angle(V.sub(W[`elbow_${s}`].p, W[`shoulder_${s}`].p), [0, 1, 0]));
  }
  const ob = T.bodyOverBox(W, benchBox); if (ob.d < pr.onBench) { pr.onBench = ob.d; pr.onBenchAt = ob.id; }
} });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const rest = ['buttock_r', 'chest', 'traps_r', 'neck', 'hair'].map((id) => `${id} ${r1(H.bottomOf(Wt, id) - BENCH_H)}`).join(', ') + ` neck ${poses.top.ch.neck_c7.flex}+${poses.top.ch.head_c1.flex} pitch ${poses.top.root.rot.pitch}`;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(T.elbowOf(Wt, 'r'))} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(T.elbowOf(Wb, 'r'))} at the bottom`);
set('Upper arm angle', 'setup', `${d(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, 1, 0]))} from vertical, tipped out`); set('Upper arm angle', 'peak', `Elbows flared, upper arms ${pr.uaDev.toFixed(0)}° out from vertical at the bottom`);
set('Dumbbell clearance', 'setup', 'Dumbbells over the chest, palms toward the feet'); set('Dumbbell clearance', 'peak', `${r1(pr.dd)} cm between the dumbbells and from the body at the bottom (rig shapes)`);
set('Back on the bench', 'setup', `Bench ${BENCH_H} cm; buttocks, upper back and head on the pad`); set('Back on the bench', 'peak', 'Unchanged (the trunk does not move)');
set('Tempo', 'setup', 'Top 0.6 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.4 s up, 0.6 s at the top');
console.log(`${meta.exercise.name}: bottom flex ${BOT} wrote ${L.write(ex)}\n  shoulder ${JSON.stringify(ua.ch)} wrist ${JSON.stringify(p.ch.wrist_r)} elbow ${r1(T.elbowOf(Wt, 'r'))}..${r1(T.elbowOf(Wb, 'r'))} rest(${rest}) hip ${JSON.stringify(poses.top.ch.hip_r)} knee ${r1(H.kneeOf(Wt, 'r'))}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(pr)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (pr.head < 0.5 || pr.body < 0 || pr.bench < 0 || pr.dbFloor < 0 || pr.dd < -0.3) { console.error('FAIL: dumbbell clearance'); process.exitCode = 1; }

if (process.env.DBG) for (const n of ['top', 'm66', 'bottom']) { const W = L.fk(poses[n], contacts); console.log(n, JSON.stringify(F3.dbClearance(W)), W.wrist_r.p.map(Math.round), W.elbow_r.p.map(Math.round), W.shoulder_r.p.map(Math.round), F3.palmOf(W).map((v) => v.toFixed(2))); }
