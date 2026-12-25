// Barbell California Press: a
// hybrid of the close-grip bench press and the lying triceps extension. Lying on a flat bench (glutes on the seat, upper
// back and head on the pad, shoulder blades set, feet planted), overhand grip about shoulder width (36 cm between the handle
// centres), arms straight over the shoulders. As the bar comes down the upper arms swing down toward the trunk (elbows
// tucked, travelling toward the hips, to just past level with the shoulders) while the elbows bend more than in a bench
// press, so the forearms tip back toward the head and the bar lands a few centimetres above the lower chest; then the
// elbows extend and the upper arms return to vertical. Each key sets the upper-arm tilt and the elbow bend together and the
// hands are solved onto the bar at a constant grip width (the JM press recipe, b5-bbpress extDirs / extKey / refine).
// Bench-press stands at the head end. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/barbell-california-press.json');

const E = (k, v) => +(process.env[k] ?? v);
const GW = 36, TILT = E('TILT', 104), FLEX_BOT = E('FLEXB', 132), FLEX_TOP = 4, DZ = E('DZ', 3);
const T = C.phaseT(meta), { B, base, contacts, foot } = C.benchBase(0);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, dG = F.elbowToGrip(base);
const SEEDS = [[0, 80, 0, 10, 90], [90, 90, -90, 10, -170], [90, 90, 0, 10, 90], [30, 70, -60, 60, 170], [10, 70, 30, 90, 90]];
const solve = (f, prev) => { const s = 1 - f, g = s, dirs = F.extDirs([0, 1, 0], [-1, 0, 0], TILT * g, FLEX_TOP + (FLEX_BOT - FLEX_TOP) * Math.pow(s, 1.1)); return F.strip(F.extKey(base, contacts, dirs, { S, GW, d: dG, dz: DZ, seeds: prev ? [F.seedOf(prev)] : SEEDS, wrist: -6 })); };
const path = F.refine(solve, 14, GW, contacts, { from: -1 });
const settle = solve(0.012, path[0].pose);
const { poses, keyframes } = F.repKeysF(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
ex.props = [B.prop, BB.barbellProp(), F.stands(W0, bt.c).prop];
let head = { d: 1e9 }, arm = { d: 1e9 }, gripErr = 0;
for (const k of path) gripErr = Math.max(gripErr, F.widthErr(k.pose, contacts, GW));
const TRUNK = ['ribcage', 'abdomen', 'chest', 'pecs_r', 'pecs_l'];
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
  const h = F.clearHead(W); if (h.d < head.d) head = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) };
  for (const s of ['r', 'l']) for (const id of TRUNK) { const dd = EQ.pointShape(W, W[`elbow_${s}`].p, id) - 4; if (dd < arm.d) arm = { d: r1(dd), a: `elbow_${s}`, b: id, t: +t.toFixed(2) }; } // elbow (arm radius about 4 cm) vs the trunk
} });
const set = H.setKin(ex), uaAng = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
set('Grip width', 'setup', `${GW} cm between the handle centres (shoulder joints ${r1(2 * S[2])} cm apart)`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
set('Elbow flexion', 'setup', `${K.d(BB.elbowOf(Wt, 'r'))} (arms straight over the shoulders)`); set('Elbow flexion', 'peak', `${K.d(BB.elbowOf(Wb, 'r'))} at the bottom`);
set('Upper arm angle', 'setup', `${K.d(uaAng(Wt))} from vertical`); set('Upper arm angle', 'peak', `${K.d(uaAng(Wb))} from vertical toward the feet; elbows ${r1(Wb.elbow_r.p[1] - B.top)} cm above the bench top, tucked ${K.d(C.elbowFlare(Wb))} from the trunk`);
set('Bar path', 'setup', `Over the shoulder joints, ${r1(bt.c[1] - B.top)} cm above the bench`); set('Bar path', 'peak', `Bottom: ${r1(bb.c[0] - S[0])} cm toward the feet from the shoulder joints (over the lower chest), ${sw.barBody} cm above it; ${head.d} cm from the head at the closest`);
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
const pk = M.fitMeasure(ex, 'trunkFlexion');
console.log(`Barbell California Press: wrote ${L.write(ex)}\n  keys ${path.length} bar top ${bt.c.map(r1)} bottom ${bb.c.map(r1)} elbow ${r1(BB.elbowOf(Wt, 'r'))}/${r1(BB.elbowOf(Wb, 'r'))} ua ${r1(uaAng(Wb))} trunk ${r1(pk)}\n  sweep ${JSON.stringify(sw)} head ${JSON.stringify(head)} arm ${JSON.stringify(arm)} keyWidthErr ${gripErr.toFixed(2)}`);
K.fail('barbell-california-press', [[sw.widthRange <= 1.0 && gripErr <= 0.5, 'hands off the bar'], [sw.barFloor >= 0 && sw.barBody >= 0.5 && head.d >= 2, 'bar too close to the body or head'], [arm.d > -1.0, `elbows into the trunk ${JSON.stringify(arm)}`], [sw.slide <= 0.05, 'feet slide']]);
