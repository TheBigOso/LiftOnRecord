// Dumbbell Lying Elbow Press: the
// Tate-style elbow press. Lying face up on a flat 42 cm bench, feet flat (planted). A dumbbell in each hand over the chest
// with an overhand grip (palms toward the feet, handles in one line across the body). The elbows bend and flare out to the
// sides while the forearms fold in toward the midline, lowering the inner ends of the dumbbells to just above the chest;
// the elbows then straighten back to the start. Bilateral; the left arm mirrors the right. Built from
// author-dumbbell-pronate-grip-triceps-extension.js (b3-triceps lieOnBench), with the upper arm tipping out to the side
// and the forearm bending medially.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const DBF = require('./families/dumbbell');
const G = require('./families/b6-06');
const meta = require('./meta/dumbbell-lying-elbow-press.json');
const ID = meta.exercise.id;

const BENCH_H = 42, TOP_FLEX = 6, BOT_FLEX = +(process.env.BOT || 105), UA_OUT = +(process.env.UAO || 65), UA_FEET = +(process.env.UAF || 8), A0 = +(process.env.A0 || 7);
const SZ = { length: meta.props[0].size[0], diameter: meta.props[0].size[1] };
const base = T.lieOnBench(BENCH_H, 0);
const W0 = L.fk(base);
const BENCH_END = r1(W0.pelvis.p[0] + 13);
const bench = DBF.bench({ x: BENCH_END - 20, seat: 40, height: BENCH_H, width: 30, angle: 0, back: 80 });
const benchBox = { center: [BENCH_END - 60, 0, 0], size: [120, BENCH_H, 30] };
base.ch.sc_r = { protract: 4, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const contacts = [H.legC('r', { pole: [0.6, 1, 0.2] }), H.legC('l', { pole: [0.6, 1, -0.2] })];
const FOOT = { r: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, 19], l: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, -19] };
let p = clone(base);
p.ik = { leg_r: { target: FOOT.r, weight: 1 }, leg_l: { target: FOOT.l, weight: 1 } };
p = H.fitLeg(p, 'r', contacts[0], FOOT.r, { rot: 0, abd: 6 }); p = H.fitLeg(p, 'l', contacts[1], FOOT.l, { rot: 0, abd: 6 });
// key f: upper arm from vertical (f = 0) tipping out to the side by UA_OUT (and a little toward the feet); the forearm bends
// medially (toward the midline) by the elbow flexion; pronated: palm toward the feet (+X)
const SEEDS = [[90, 10, 0], [90, 30, -90], [0, 30, 90], [60, 40, 0]];
let ua = null;
const armAt = (f) => {
  const q = clone(p), a = (A0 + (UA_OUT - A0) * f) * Math.PI / 180, b = UA_FEET * f * Math.PI / 180;
  ua = T.upperArm(q, 'r', V.norm([Math.sin(b), Math.cos(a), Math.sin(a)]), [0, -0.3, -1], SEEDS);
  q.ch.shoulder_r = ua.ch; q.ch.elbow_r = { flex: r1(TOP_FLEX + (BOT_FLEX - TOP_FLEX) * f) };
  const W = L.fk(q), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(q, 'r', fa, [1, 0, 0]); q.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 };
  return T.mirrorArm(q);
};
const ez = (u) => u * u * (3 - 2 * u);
const poses = { top: armAt(0), d1: armAt(0.25), d2: armAt(0.5), d3: armAt(0.75), bottom: armAt(1), bottomHold: armAt(0.985) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }, { t: +(0.6 + 2.2 * 0.3).toFixed(2), pose: 'd1' }, { t: +(0.6 + 2.2 * 0.55).toFixed(2), pose: 'd2' }, { t: +(0.6 + 2.2 * 0.78).toFixed(2), pose: 'd3' }, { t: 2.8, pose: 'bottom' }, { t: 2.95, pose: 'bottomHold' }, { t: 3.1, pose: 'bottom' },
  { t: 3.45, pose: 'd3' }, { t: 3.8, pose: 'd2' }, { t: 4.15, pose: 'd1' }, { t: 4.5, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [bench.prop, ...ex.props];

const HEAD = /^(head|hair|ear_[rl]|jaw|nose|neck|brow_[rl]|eye_[rl])$/, BODY = /^(chest|pecs_[rl]|traps_[rl]|ribcage|deltoid_[rl])$/;
const pr = { head: 1e9, body: 1e9, bench: 1e9, dbFloor: 1e9, onBench: 1e9, pair: 1e9 };
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => {
  for (const s of ['r', 'l']) {
    const h = T.dumbbellBody(W, s, 'handle', HEAD, SZ), b = T.dumbbellBody(W, s, 'handle', BODY, SZ);
    if (h.d < pr.head) { pr.head = h.d; pr.headId = h.id; }
    if (b.d < pr.body) { pr.body = b.d; pr.bodyId = b.id; }
    pr.bench = Math.min(pr.bench, DBF.dumbbellBoxClearance(W, s, benchBox, 'handle', SZ)); pr.dbFloor = Math.min(pr.dbFloor, DBF.dumbbellMinY(W, s, 'handle', SZ));
  }
  const dr = DBF.dumbbellAt(W, 'r', 'handle', SZ), dl = DBF.dumbbellAt(W, 'l', 'handle', SZ);
  pr.pair = Math.min(pr.pair, G.segGap(dr, dl));
  const ob = T.bodyOverBox(W, benchBox); if (ob.d < pr.onBench) { pr.onBench = ob.d; pr.onBenchAt = ob.id; }
} });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const set = H.setKin(ex), d = G.deg;
set('Elbow flexion', 'setup', `${d(T.elbowOf(Wt, 'r'))} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(T.elbowOf(Wb, 'r'))} at the bottom`);
set('Upper arm angle', 'setup', `${d(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, 1, 0]))} from vertical (arms straight over the chest)`); set('Upper arm angle', 'peak', `${d(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), [0, 1, 0]))} from vertical, elbows flared out to the sides`);
set('Grip', 'setup', 'Overhand: palms toward the feet, handles in one line'); set('Grip', 'peak', 'Overhand; the inner dumbbell ends point down at the chest');
set('Dumbbell clearance', 'setup', 'Dumbbells over the chest'); set('Dumbbell clearance', 'peak', `${r1(pr.body)} cm above the chest at the closest (rig shapes); inner plates ${r1(pr.pair)} cm apart`);
set('Back on the bench', 'setup', `Bench ${BENCH_H} cm; buttocks, upper back and head on the pad`); set('Back on the bench', 'peak', 'Unchanged (the trunk does not move)');
set('Tempo', 'setup', 'Top 0.6 s'); set('Tempo', 'peak', '2.2 s down, 0.3 s pause, 1.4 s up, 0.5 s at the top');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  bottom shoulder ${JSON.stringify(poses.bottom.ch.shoulder_r)} wrist ${JSON.stringify(poses.bottom.ch.wrist_r)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(pr)}`);
G.fail(ID, [rep.slide > 0.05 && 'planted foot slides', rep.floor < -0.5 && 'below floor', pr.head < 0 && `dumbbell into the head ${pr.head}`, pr.body < 0 && 'dumbbell in the body', pr.bench < 0 && 'dumbbell in the bench', pr.dbFloor < 0 && 'dumbbell below floor', pr.pair < 0 && 'dumbbells collide', ...G.limits(poses)]);
