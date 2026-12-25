// Knees and Toes Point In Squat Slide Wall:
// back flat on a wall, feet hip width and about a thigh length out, toes and knees turned in about 10 degrees.
// Slide down the wall to about 90 degrees of knee bend with the knees following the toes in (a little shallower, about 80 degrees), brief hold, slide up.
// Wall squat base (b7-28 wallSquat over squat.js); the wall face touches the rearmost back point. Both feet planted.
const L = require('./lib');
const K = require('./families/b7-28');
const F = require('./families/squat');
const meta = require('./families/b7-28-meta').write('knees-and-toes-point-in-squat-slide-wall');
const TOE = -10;
const r = K.wallSquat(meta, {
  stance: 16, toe: TOE, kneeBottom: 80, kneeOut: -1, settle: 0.25, depths: { stand: 0, s25: 0.25, s50: 0.5, s75: 0.75, bottom: 1, up50: 0.5 },
  keyframes: K.kfAt(meta, [['setup', 0, 'stand'], ['setup', 1, 'stand'], ['lower', 0.3, 's25'], ['lower', 0.55, 's50'], ['lower', 0.8, 's75'], ['lower', 1, 'bottom'], ['bottom', 0.5, 'bottomSettle'], ['bottom', 1, 'bottom'], ['rise', 0.5, 'up50'], ['rise', 1, 'stand']]),
});
const { ex, report: rp } = r;
K.kinFill(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(rp.Wt, 'r'))}° (leaning on the wall)`, `≈${rp.knee[1]}°`], 'Foot and knee direction': [`Toes in ${-TOE}°`, `Knees over the toes (knee line ${rp.kneeLine.join(' to ')} cm from the foot axis)`],
  Trunk: [`Back on the wall (face at x ${r.wallX} cm)`, `≈${Math.round(rp.trunkBottom)}° from vertical`], Tempo: ['On the wall 0.8 s', '2 s down, 0.5 s hold, 1.5 s up'],
});
K.measureFit(ex, 'kneeFlexion', 5);
const fails = []; if (rp.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rp.floorAt)}`);
delete rp.Wb; delete rp.Wt;
console.log(`Knees In Wall Slide: wall ${r.wallX} wrote ${L.write(ex)}\n  ${JSON.stringify(rp)}`);
K.report(meta.exercise.id, fails);
