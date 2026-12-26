// Brachialis Narrow Pull-up: an overhand
// (pronated) pull-up with the hands close together (grip points about 18 cm apart). The pronated grip puts the biceps at a
// mechanical disadvantage, so the brachialis and brachioradialis do more of the elbow work. From a dead hang set the shoulder
// blades down, pull with the elbows travelling forward and down in front of the trunk until the chin clears the bar, hold
// briefly, lower under control. Legs hang with a slight knee bend. Bilateral. Hands planted on the bar (b6-15.js hang, as
// the close grip chin-up, with the overhand hand frame); each key solved for the root height that gives the asked elbow angle.
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const B = require('./families/b6-15');
const P = require('./families/b8-56');

const ID = 'brachialis-narrow-pull-up', URL = '';
const meta = P.mkMeta('close-grip-chin-up', {
  id: ID, name: 'Brachialis Narrow Pull-up', url: URL,
  aliases: ['Narrow overhand pull-up', 'Close-grip pull-up (pronated)', 'Close pronated-grip pull-up'],
  exercise: { bodyPart: 'Upper arms (brachialis, biceps) and back (lats)', secondaryBodyParts: ['Forearms (brachioradialis)', 'Mid-back', 'Core'], mechanics: 'Compound (shoulder extension, scapular depression, elbow flexion with a pronated grip)' },
  cues: ['Hang from the bar, palms facing away, hands close together (about a hand width apart), arms straight.', 'Pull the shoulder blades down before the elbows bend.', 'Drive the elbows down and forward of the ribs; think of bending the elbows hard against the overhand grip.', 'Chin over the bar, neck long, legs quiet.', 'Lower under control all the way to straight arms.', 'Full hang, then the next rep.'],
  mistakes: [['Half reps', 'Start each rep from straight arms and finish with the chin over the bar.'], ['Kicking or swinging the legs', 'Brace the trunk and keep the legs still with a slight knee bend.'], ['Craning the chin over the bar', 'Pull the chest up; keep the neck long.'], ['Wrists bent or hands rolling under the bar', 'Keep a full overhand grip with straight wrists; widen a little if the wrists or elbows ache.'], ['Dropping into the hang', 'Take about 2 s to lower.']],
  safety: { cautions: ['Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Check the bar is secure and can take your weight before hanging from it.', 'Elbow pain (the narrow overhand grip loads the outer elbow): widen the grip or switch to a neutral grip; stop if pain increases.', 'Step or drop down from the bar with control; do not let go at the top.'], regressions: ['Negative narrow pull-up (jump to the top, lower slowly).', 'Band-assisted narrow pull-up.', 'Overhand inverted row.'], progressions: ['Weighted narrow pull-up.', 'Pause at mid-range.', 'Slow 4 s lowering.'] },
  muscleNotes: Object.assign(JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'meta/close-grip-chin-up.json'), 'utf8')).exercise.muscleNotes, {
    biceps_r: 'Bends the elbows; with the palms facing away the brachialis (under the biceps, drawn with this group) does more of the work.',
    biceps_l: 'Bends the elbows; with the palms facing away the brachialis (under the biceps, drawn with this group) does more of the work.',
    forearm_flexors_r: 'Grip the bar; the brachioradialis on the thumb side of the forearm helps bend the elbow.', forearm_flexors_l: 'Grip the bar; the brachioradialis on the thumb side of the forearm helps bend the elbow.' }),
});
// this pull-up is overhand: correct the grip norm inherited from the chin-up meta
for (const k of meta.exercise.kinematics) if (k.measure === 'Grip width') k.norm = 'Overhand, hands closer than shoulder width (common coaching standard)';
require('fs').writeFileSync(require('path').join(__dirname, `meta/${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));
const GZ = 9, TILT = -6;
const Hh = B.hang({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(TILT), pole: { r: [1, -0.3, 0.45], l: [1, -0.3, -0.45] }, plane: [50, 75, 30] });
const KEY = B.pullKeys({ topFlex: 140, topPitch: 6, hangFlex: 11 });
const poses = {}; for (const [n, k] of Object.entries(KEY)) poses[n] = Hh.solveKey(k);
const keyframes = [['hang', 0], ['hang', 0.8], ['scap', 1.1], ['m1', 1.5], ['m2', 1.8], ['m3', 2.0], ['top', 2.2], ['top', 2.6], ['m3', 2.95], ['m2', 3.3], ['m1', 3.75], ['scap', 4.3], ['hang', 4.6], ['hang', 5.2]].map(([pose, t]) => ({ t, pose }));
const ex = H.module_(meta, Hh.contacts, poses, keyframes);

ex.props = [Hh.PB.prop];
Hh.pin(ex);
const rep = B.hangCheck(ex, Hh);
const Wh = L.fk(poses.hang, Hh.contacts), Wt = L.fk(poses.top, Hh.contacts);
const chin = H.bottomOf(Wt, 'jaw') - Hh.barH, travel = V.len(V.sub(Wt.pelvis.p, Wh.pelvis.p)), shW = V.len(V.sub(Wh.shoulder_r.p, Wh.shoulder_l.p));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(Wh))}° in the dead hang`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(Wt))}° at the top`);
set('Grip width', 'setup', `Overhand, grip points ${2 * GZ} cm apart (shoulder joints ${Math.round(shW)} cm): about ${Math.round(100 * 2 * GZ / shW)}% of shoulder width`); set('Grip width', 'peak', 'Unchanged (hands planted on the bar)');
set('Chin height', 'setup', `Chin ${Math.round(-(H.bottomOf(Wh, 'jaw') - Hh.barH))} cm below the bar in the dead hang`); set('Chin height', 'peak', `Chin ${chin.toFixed(1)} cm above the bar at the top; body rises ${Math.round(travel)} cm`);
set('Shoulder blades', 'setup', `Elevated (${KEY.hang.sc.elevate}) in the hang`); set('Shoulder blades', 'peak', `Depressed and retracted (elevate ${KEY.top.sc.elevate}, protract ${KEY.top.sc.protract}) at the top`);
set('Tempo', 'setup', 'Hang 0.8 s, set the shoulders 0.3 s'); set('Tempo', 'peak', 'About 1.1 s up, 0.4 s hold, 2 s down');
const pk = P.measureRange(ex, meta, { pad: 6 });
console.log(`Brachialis Narrow Pull-up: wrote ${L.write(ex)}\n  chin ${chin.toFixed(1)} travel ${travel.toFixed(1)} peak ${pk} ${JSON.stringify(ex.checks.measure)}\n  ${JSON.stringify(rep)}`);
B.hangGate(rep);
if (chin < 0) { console.error('FAIL: chin does not clear the bar'); process.exitCode = 1; }
const lim = require('./families/b6-12').limits(ex.poses); if (lim.length) { console.error('FAIL limits', lim.slice(0, 4)); process.exitCode = 1; }
