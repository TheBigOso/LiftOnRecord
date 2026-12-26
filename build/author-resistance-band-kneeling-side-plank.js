// Resistance Band Kneeling Side Plank:
// a mini band looped around both thighs just above the knees. Kneeling
// side plank on the right forearm (elbow under the shoulder), hips and knees bent, feet stacked behind. Lift the hips into a
// straight shoulder-hip-knee line, then, holding the plank, open the top knee against the band (feet together), hold,
// close it with control and lower the hips. Built on the side plank clamshell author (author-side-plank-clamshell.js,
// captured: forearm contact, bottom-knee pivot, the top knee opening with the ankles stacked) with the band added
// (GA.bandLoop around the knees, src/gear/attach.js). Authored on the right side (the player mirrors).
const L = require('./lib');
const X = require('./families/b8-38');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');

const meta = X.mkMeta('side-plank-clamshell', {
  id: 'resistance-band-kneeling-side-plank', name: 'Resistance Band Kneeling Side Plank', url: X.GV(4750, 'resistance-band-kneeling-side-plank', true),
  aliases: ['Banded kneeling side plank', 'Mini band side plank clam', 'Kneeling side bridge with band abduction'],
  exercise: { equipment: ['Resistance band (mini loop above the knees)', 'Mat'], bodyPart: 'Hips (glutes)', secondaryBodyParts: ['Waist (obliques)'] },
  labels: ['Hips down, band on', 'Lift the hips', 'Open the top knee against the band', 'Hold the line', 'Close the knee', 'Lower the hips', 'Reset'],
  cues: [
    { phase: 'setup', text: 'Loop a mini band around both thighs just above the knees. Lie on the right side, right elbow under the shoulder, hips and knees bent, feet together behind you.' },
    { phase: 'lift', text: 'Breathe out, press the forearm and bottom knee into the mat and lift the hips.' },
    { phase: 'open', text: 'With the hips up, open the top knee against the band, feet staying together.' },
    { phase: 'hold', text: 'Shoulders, hips and knees in one line; hips stacked, not rolling back.' },
    { phase: 'close', text: 'Close the knee slowly against the band.' },
    { phase: 'lower', text: 'Breathe in and lower the hips to the mat; repeat, then switch sides.' },
  ],
  mistakes: [
    ['Pelvis rolling back as the knee opens', 'Keep the hips stacked; open only as far as the pelvis stays still.'],
    ['Hips sagging', 'Press the forearm and the bottom knee down; keep the line.'],
    ['Shoulder sinking toward the ear', 'Push the floor away with the forearm.'],
    ['Letting the band snap the knee shut', 'Close over about 1 s.'],
  ],
  safety: { cautions: ['Stop if sharp pain, numbness or cramping occurs.', 'Check the band for nicks before use; a snapping band can sting.', 'Shoulder pain on the support side: build up with the side-lying clam first.'], regressions: ['Kneeling side plank clamshell without the band.', 'Side-lying banded clamshell (hips on the mat).'], progressions: ['Stronger band.', 'Longer hold with the knee open.', 'Straight-leg side plank with top-leg abduction.'] },
});
const ex = X.rebase(X.runAuthor('side-plank-clamshell'), meta);
const band = GA.bandLoop({ where: 'knees', id: 'miniband' });
ex.props = (ex.props || []).concat([band]);
const Bp = G.bandProbe(band);
const H = require('./families/hips');
const rep = X.check(ex, { planted: ex.checks.plantedContacts, extra: [] });
const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 200; i++) Bp.probe(L.R.evalPose(L.rig, tl.pose((tl.duration * i) / 200), ex.contacts));
rep.band = { gap: G.fmt(Bp.gap), clear: +Bp.clear.toFixed(1) };
// the stacked knees of the captured base touch (rig thigh shapes overlap by under 1 cm with the knee closed); more is a fail
if (Bp.clear < -1.5) rep.bad.push('legs overlap inside the band');
const kk = ex.exercise.kinematics.find((k) => k.measure.startsWith('Knees and feet'));
if (kk) kk.peak = `${kk.peak}; band ${Math.round(Bp.gap[0])} cm wide closed to ${Math.round(Bp.gap[1])} cm with the knee open`;
X.finish(ex, rep, 'Resistance Band Kneeling Side Plank');
