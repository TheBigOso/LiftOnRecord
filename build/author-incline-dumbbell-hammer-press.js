// Incline Dumbbell Hammer Press: back pad at 30 degrees, seat flat, glutes in the crease, upper back and
// head on the pad, feet planted (leg contacts). Neutral grip (palms facing each other, handles along the trunk) with the
// elbows tucked about 30 degrees from the trunk and the forearms vertical; the dumbbells lower beside the upper chest and
// press straight up over the shoulders. Bilateral; the left arm mirrors the right. Family b4-benchpress.js.
const L = require('./lib');
const { r1 } = L;
const P = require('./families/b4-benchpress');
const C = require('./families/b3-chest');
const H = require('./families/hips');
const meta = require('./meta/incline-dumbbell-hammer-press.json');
const ex = P.pressModule(meta, { angle: 30, flare: 30, dip: 14, topTilt: [0.03, 1, 0.06], grip: 'neutral', label: 'Incline Dumbbell Hammer Press', kin: (set, m) => {
  const { W0, T } = m, d = P.d0;
  set('Bench angle', 'setup', '30° back pad, flat seat'); set('Bench angle', 'peak', 'Glutes in the crease, upper back and head on the pad (skinned-mesh offsets from b2/chest_mesh.mjs)');
  set('Grip', 'setup', `Neutral: handles along the trunk, dumbbells ${r1(2 * m.dbT.c[2] - 12)} cm apart at the top`); set('Grip', 'peak', `Neutral beside the chest, centres ${r1(2 * m.dbB.c[2])} cm apart`);
  set('Elbow flexion', 'setup', `${d(m.elbowTop)} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(m.elbowBot)} at the bottom`);
  set('Elbow tuck', 'setup', 'Arms vertical over the shoulders'); set('Elbow tuck', 'peak', `${d(m.flare)} from the trunk at the bottom; upper arm ${d(m.dip)} below the back plane`);
  set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
} });
// Lockout fix (GYM-242 review): the press path's top key landed on another arm branch (shoulder axial +58, wrist pron -58)
// from the key below it (axial -25, pron +23), so the forearm wrung through about 80 degrees at the top ("candy wrapper").
// Re-solve the top for the same dumbbell position and handle direction from the key below, with the wrist pron kept in
// 0 to 60 degrees, then write the module again.
{
  const { B, contacts } = C.benchBase(30), Wt = L.fk(ex.poses.top, contacts), db = C.dbAt(Wt, 'r'), d1 = ex.poses.down1.ch;
  const q = C.solveArmDB(C.strip(ex.poses.top), { c: db.c, ax: db.ax, wristW: 0.03, seeds: [{ shoulder_r: d1.shoulder_r, elbow_r: d1.elbow_r, wrist_r: d1.wrist_r }],
    extra: (W, p) => [Math.max(0, -p.ch.wrist_r.pron) * 0.5, Math.max(0, p.ch.wrist_r.pron - 60) * 0.5, (p.ch.shoulder_r.axial - d1.shoulder_r.axial) * 0.01] });
  const err = L.V.len(L.V.sub(C.dbAt(L.fk(q, contacts), 'r').c, db.c));
  ex.poses.top = C.mirrorArm(C.strip(q));
  const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }] });
  L.write(ex);
  console.log(`  top re-solved: dumbbell error ${err.toFixed(2)} cm, ${JSON.stringify(ex.poses.top.ch.shoulder_r)} pron ${ex.poses.top.ch.wrist_r.pron}\n  sweep ${JSON.stringify(sw)}`);
  if (err > 0.5 || sw.dbBody > 0.5 || sw.dbBench > 0 || sw.dbGap < 1 || sw.bodyBench > 2.5) { console.error('FAIL: top re-solve'); process.exitCode = 1; }
}
