// Barbell Spoto Press:
// a bench press that stops short of the chest: lying on a flat bench, shoulder blades
// pinched, lower the bar under control toward the lower chest and stop it about 2-3 cm above the chest (no touch), hold it
// there still and tight for about a second, then press back up to straight arms over the shoulders. Bilateral. Built from the
// barbell bench press author (lying base on the bench, planted feet, J-shaped bar path in fine steps): the lowering stops one
// path step above the touch point, holds there, and presses from it.
const L = require('./lib');
const G = require('./families/b8-42');

const meta = G.mkMeta('barbell-bench-press', {
  id: 'barbell-spoto-press', name: 'Barbell Spoto Press', url: '',
  aliases: ['Spoto press', 'Bench press with a pause above the chest', 'No-touch paused bench press'],
  exercise: { difficulty: 'Intermediate' },
  cues: [
    'Eyes under the bar, feet planted, glutes and upper back on the bench, shoulder blades pinched back and down. Grip the bar overhand about one and a half shoulder widths apart, unrack it and bring it over the shoulders with straight arms.',
    'Breathe in and lower the bar under control toward the lower chest, elbows about 45-60 degrees from your sides, forearms vertical under the bar.',
    'Stop the bar about 2-3 cm above the chest without touching it; hold it there, still and tight, for about a second.',
    'Breathe out and press up and slightly back toward the face until the arms are straight over the shoulders.',
    'Hold the bar over the shoulders with straight arms, re-brace, then go again; after the last rep move it back over the hooks before re-racking.',
  ],
  mistakes: [
    ['Touching the chest', 'Stop a few centimetres short; the point is holding the bar in the air.'],
    ['Pausing too high', 'Stop just above the chest, not halfway down.'],
    ['Losing tension in the pause', 'Keep the shoulder blades pinned and the whole body tight; no sinking or bouncing.'],
    ['Elbows flaring to 90 degrees', 'Keep the elbows about 45-60 degrees from the sides.'],
    ['Hips lifting to start the press', 'Keep the glutes on the bench and drive through the feet.'],
  ],
  labels: [null, null, 'Pause just above the chest', null, null],
  guideLabels: [null, 'Elbows bent, bar held just above the chest'],
});
G.retime(meta, [0.8, 2.7, 3.7, 4.9, 5.6]);
const ex = G.rebase(G.runAuthor('barbell-bench-press'), meta);
// keys: lower through the press path to the step just above the touch point (down17), hold, press from there
const N = 18, kf = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }];
for (let i = 1; i <= N - 1; i++) kf.push({ t: +(0.8 + (1.9 * i) / (N - 1)).toFixed(3), pose: `down${i}` });
kf.push({ t: 3.7, pose: `down${N - 1}` });
for (let i = 2; i <= N - 1; i++) kf.push({ t: +(3.7 + (1.2 * (i - 1)) / (N - 1)).toFixed(3), pose: `up${i}` });
kf.push({ t: 4.9, pose: 'top' }, { t: 5.6, pose: 'top' });
ex.keyframes = kf;
delete ex.poses.bottom; delete ex.poses.bottomHold; delete ex.poses.up1;
// how far the bar stays off the chest in the pause
const W = L.fk(ex.poses[`down${N - 1}`], ex.contacts), gap = G.BB.barBodyClear(W, { skip: /^(hand|thumb|forearm)_/ });
const kin = ex.exercise.kinematics;
const bp = kin.find((k) => k.measure === 'Bar path'); if (bp) bp.peak = `Stops ${L.r1(gap.d)} cm above the chest (no touch), held 1.0 s; pressed up and slightly toward the head`;
const tp = kin.find((k) => k.measure === 'Tempo'); if (tp) tp.peak = '1.9 s down, 1.0 s pause above the chest, 1.2 s up, 0.7 s at the top';
const ef = kin.find((k) => k.measure === 'Elbow flexion'); if (ef) ef.peak = ef.peak.replace('with the bar on the chest', 'in the pause just above the chest');
G.measureRange(ex, meta, { pad: 3 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'] });
G.barGate(ex, rep);
rep.gap = L.r1(gap.d); if (gap.d < 1.2 || gap.d > 5) rep.bad.push(`pause gap ${gap.d}`);
G.finish(ex, rep, 'Barbell Spoto Press');
