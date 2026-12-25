// Dumbbell Rotational Grip Bench Press:
// lying on a flat bench, feet planted (leg contacts). The dumbbells start pressed up over the shoulders with a
// pronated grip (palms toward the feet) and turn smoothly to a neutral grip (palms facing, elbows tucked about 30 degrees)
// as they come down beside the chest; the turn reverses on the press. The handle axis is interpolated per press key
// (b6-04.js twistAx). Bilateral; the left arm mirrors the right. Family b6-04.js (benchPress), flat bench as
// author-dumbbell-lying-hammer-press.js. The twisting and rotational bench press rows of the package list are this movement.
const { r1 } = require('./lib');
const F = require('./families/b6-04');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-rotational-grip-bench-press.json');
F.benchPress(meta, { angle: 0, flare: 32, dip: 14, topTilt: [0.03, 1, 0.08], axAt: F.twistAx('neutral', 'pronated'), label: 'Dumbbell Rotational Grip Bench Press', kin: (set, m) => {
  const { W0, T } = m, d = F.d0, pr = (k) => m.poses[k].ch.wrist_r.pron;
  set('Grip rotation', 'setup', `Pronated at the top (forearm pronation ${Math.round(pr('top'))})`); set('Grip rotation', 'peak', `Neutral beside the chest (pronation ${Math.round(pr('bottom'))}): about ${Math.round(Math.abs(pr('top') - pr('bottom')))}° of turn`);
  set('Elbow flexion', 'setup', `${d(m.elbowTop)} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(m.elbowBot)} at the bottom`);
  set('Elbow tuck', 'setup', 'Arms vertical over the shoulders'); set('Elbow tuck', 'peak', `${d(m.flare)} from the trunk at the bottom; upper arm ${d(m.dip)} below the back plane`);
  set('Bench angle', 'setup', 'Flat bench'); set('Bench angle', 'peak', 'Head, upper back and glutes on the bench');
  set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
} });
