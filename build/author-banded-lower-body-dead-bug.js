// Banded Lower Body Dead Bug:
// lying on the back, low back flat, a mini band looped around both feet (just
// above the ankles), hips and knees at 90 degrees (tabletop), arms straight up over the shoulders and kept still. The left
// leg straightens toward the floor against the band, stopping just above the mat, and returns; then the right leg. Only
// the legs move (lower-body dead bug). Built on the dead bug author (author-dead-bug.js, captured: lying base, tabletop,
// lowered-leg keys) with both arms held up through the loop and the band added (GA.bandLoop around the ankles,
// src/gear/attach.js). Bilateral, alternating.
const L = require('./lib');
const X = require('./families/b8-38');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');

const src = require('./meta/dead-bug.json');
const act = Object.assign({}, src.activation);
for (const m of ['ant_deltoid_r', 'ant_deltoid_l']) act[m] = [[0, 0.12], [src.timeline.duration, 0.12]];
const meta = X.mkMeta('dead-bug', {
  id: 'banded-lower-body-dead-bug', name: 'Banded Lower Body Dead Bug', url: X.GV(12355, 'banded-lower-body-dead-bug', true),
  aliases: ['Mini band dead bug, legs only', 'Banded dead bug leg extension', 'Lower-body dead bug with band'],
  exercise: { equipment: ['Resistance band (mini loop around the feet)', 'Mat'], mechanics: 'Anti-extension core hold with alternating leg extension against a band' },
  activation: act,
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_l', from: 0.8, to: 2.0, label: 'Left leg reaches long against the band' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [80, 95], label: 'Tabletop hip about 90 degrees' }],
  labels: ['Tabletop, arms up, band on', 'Left leg reaches long', 'Pause at the reach', 'Back to tabletop', 'Right leg reaches long', 'Pause at the reach', 'Back to tabletop', 'Reset'],
  cues: [
    'Lie on the back with a mini band around both feet. Hips and knees at 90 degrees, arms straight up over the shoulders, low back flat on the mat.',
    'Breathe out and straighten the left leg toward the floor against the band, heel just above the mat; the right leg stays in tabletop.',
    'Pause with the low back still flat.',
    'Breathe in and bring the left knee back over the hip.',
    'Breathe out and straighten the right leg the same way.',
    'Pause, low back flat.',
    'Bring the right knee back over the hip.',
    'Reset the brace and repeat.',
  ],
  mistakes: [
    ['Low back arching off the mat', 'Stop the leg higher; keep the ribs down and the back flat.'],
    ['The tabletop leg drifting as the band pulls', 'Hold the other knee over the hip; it is part of the work.'],
    ['Moving the arms', 'The arms stay straight up and still; only the legs move.'],
    ['Rushing', 'Slow out, slow back, about 1.5 s each way.'],
  ],
  safety: { cautions: ['Stop if the low back arches and cannot be kept flat, or if you feel sharp low-back pain.', 'Check the band for nicks before use; a snapping band can sting.'], regressions: ['Dead bug legs only without the band.', 'Heel taps (knee stays bent).'], progressions: ['Stronger band.', 'Slower reach with a 2 s pause.', 'Full dead bug with the opposite arm reaching.'] },
});
const ex = X.rebase(X.runAuthor('dead-bug'), meta);
X.parkArm(ex, 'r', 'top'); X.parkArm(ex, 'l', 'top');
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = (ex.props || []).concat([band]);
const Bp = G.bandProbe(band);
const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 200; i++) Bp.probe(L.R.evalPose(L.rig, tl.pose((tl.duration * i) / 200), ex.contacts));
const ra = ex.exercise.kinematics.find((k) => k.measure.startsWith('Reaching arm'));
if (ra) { ra.measure = 'Arms'; ra.setup = 'Straight up over the shoulders'; ra.peak = 'Unchanged (still)'; ra.norm = 'Arms still; lower-body version (clinical opinion)'; }
const lo = ex.exercise.kinematics.find((k) => k.measure.startsWith('Lowered leg'));
if (lo) lo.peak = `${lo.peak}; band stretched from ${Math.round(Bp.gap[0])} cm to ${Math.round(Bp.gap[1])} cm between the ankles`;
X.measureRange(ex, meta, { name: 'hipFlexion', pad: 5 });
const rep = X.check(ex, { planted: [] });
rep.band = { gap: G.fmt(Bp.gap), clear: +Bp.clear.toFixed(1) };
if (Bp.clear < 0) rep.bad.push('legs overlap inside the band');
X.finish(ex, rep, 'Banded Lower Body Dead Bug');
