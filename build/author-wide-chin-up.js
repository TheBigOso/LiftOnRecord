// Wide Chin-up: underhand
// (supinated) grip clearly wider than the shoulders (grip points 66 cm apart) on a free-standing pull-up bar. From a dead
// hang set the shoulder blades, pull until the chin clears the bar with the elbows travelling down and out, hold briefly,
// lower to a full hang. Legs hang with a slight knee bend. Bilateral. Hands planted on the bar (b6-15 hang via
// families/b7-22 hangSet; keys of author-pull-up.js).
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B } = F;

const ID = 'wide-chin-up';
const meta = F.meta({
  id: ID, name: 'Wide Chin-up', url: '',
  aliases: ['Wide-grip chin-up', 'Wide underhand pull-up', 'Wide supinated pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, brachialis, forearms)', 'Mid-back', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder adduction and extension, scapular depression, elbow flexion)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: { target: F.both('lats', 'biceps'), synergist: F.both('rhomboids_midtrap', 'post_deltoid', 'pec', 'forearm_flexors'), stabilizer: ['core', ...F.both('obliques', 'triceps', 'infraspinatus', 'serratus')], lengthened: [] },
  notes: F.notes2({ lats: 'Prime mover of the pull, adducting and extending the arms (Youdas 2010).', biceps: 'Bends the elbows; the underhand grip keeps it busy (Youdas 2010).', rhomboids_midtrap: 'Retract and set the shoulder blades (clinical opinion).', post_deltoid: 'Helps pull the arms down and back (clinical opinion).', pec: 'Lower fibres help bring the arms down (Youdas 2010).', forearm_flexors: 'Hold the bar (clinical opinion).', core: 'Stops the body swinging (Youdas 2010).', obliques: 'Steady the trunk (clinical opinion).', triceps: 'Long head steadies the shoulder (clinical opinion).', infraspinatus: 'Centres the shoulder in the wide underhand position (clinical opinion).', serratus: 'Controls the shoulder blades in the hang (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as you pull up, breathe in on the way down.', cadence: 'About 1 s up, 2 s down' },
  rx: { sets: '3-5', reps: '4-10', tempo: '1-1-2-0', rest: '90-150 s', load: 'Bodyweight', progression: 'More reps, then add load' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.8, cue: 'Hang with the hands well wider than the shoulders, palms toward you.', w: 0.1 },
    { id: 'set', label: 'Set the shoulders', end: 1.1, cue: 'Pull the shoulder blades down first.', w: 0.35 },
    { id: 'pull', label: 'Pull', end: 2.2, breath: 'exhale', cue: 'Drive the elbows down and out until the chin clears the bar.', w: 1 },
    { id: 'top', label: 'Top', end: 2.6, breath: 'hold', cue: 'Chin over the bar, chest up.', w: 1 },
    { id: 'lower', label: 'Lower', end: 4.6, breath: 'inhale', cue: 'Lower under control to straight arms.', w: 0.5 },
    { id: 'reset', label: 'Hang', end: 5.2, cue: 'Full hang before the next rep.', w: 0.1 },
  ],
  mistakes: [['Kipping or swinging', 'Start each rep from a still hang.'], ['Half reps', 'Straight arms at the bottom, chin over the bar at the top.'], ['Shrugging at the top', 'Keep the shoulders down away from the ears.'], ['Grip so wide the wrists bend hard', 'Narrow the grip until the wrists stay comfortable.']],
  kin: [['Elbow flexion', 'About 10 degrees in the hang to 140 degrees at the top (Youdas 2010)', ['youdas2010']], ['Grip width', 'Wider than the shoulders, about 1.5 times shoulder width (clinical opinion)', []], ['Chin height', 'Chin clears the bar (clinical opinion)', []], ['Shoulder blades', 'Depressed and retracted at the top (clinical opinion)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  safety: { cautions: ['Wide underhand grips stress the elbows and wrists: stop if they hurt.', 'Shoulder pain: use a narrower grip (clinical opinion).'], modify: ['Use a shoulder-width chin-up.'], regressions: ['Band-assisted chin-up.', 'Chin-up negative.'], progressions: ['Weighted wide chin-up.'] },
  act: F.act2({ lats: [0.15, 0.85], biceps: [0.1, 0.8], rhomboids_midtrap: [0.15, 0.6], post_deltoid: [0.1, 0.45], pec: [0.05, 0.35], forearm_flexors: [0.4, 0.7], core: [0.15, 0.4], obliques: [0.1, 0.25], triceps: [0.1, 0.2], infraspinatus: [0.15, 0.35], serratus: [0.15, 0.3] }),
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises' }],
  cite: ['youdas2010'],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});

const GZ = 33, TILT = 10;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.under(TILT), pole: { r: [0.7, -0.3, 0.8], l: [0.7, -0.3, -0.8] }, plane: [20, 45] });
const K = B.pullKeys({ topFlex: 140, topPitch: 6 });
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = Hh.solve(k);
const keyframes = F.kf([['hang', 0], ['hang', 0.8], ['scap', 1.1], ['m1', 1.5], ['m2', 1.8], ['m3', 2.0], ['top', 2.2], ['top', 2.6], ['m3', 2.95], ['m2', 3.4], ['m1', 3.95], ['scap', 4.4], ['hang', 4.6], ['hang', 5.2]]);
const ex = H.module_(meta, Hh.contacts, poses, keyframes);
ex.props = [Hh.PB.prop];
const rep = F.hangScan(ex, Hh);
const Wh = L.fk(poses.hang, Hh.contacts), Wt = L.fk(poses.top, Hh.contacts);
const chin = H.bottomOf(Wt, 'jaw') - Hh.barH, shW = V.len(V.sub(Wh.shoulder_r.p, Wh.shoulder_l.p));
const travel = F.setRootTravel(ex);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${F.deg(B.elbowOf(Wh))} in the dead hang`); set('Elbow flexion', 'peak', `${F.deg(B.elbowOf(Wt))} at the top`);
set('Grip width', 'setup', `Underhand, grip points ${2 * GZ} cm apart (shoulder joints ${Math.round(shW)} cm): about ${(2 * GZ / shW).toFixed(1)} times shoulder width`); set('Grip width', 'peak', 'Unchanged (hands planted on the bar)');
set('Chin height', 'setup', `Chin ${Math.round(Hh.barH - H.bottomOf(Wh, 'jaw'))} cm below the bar`); set('Chin height', 'peak', `Chin ${chin.toFixed(1)} cm above the bar; body rises ${Math.round(travel)} cm`);
set('Shoulder blades', 'setup', `Elevated (${K.hang.sc.elevate}) in the hang`); set('Shoulder blades', 'peak', `Depressed and retracted (elevate ${K.top.sc.elevate}, protract ${K.top.sc.protract})`);
set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  chin ${chin.toFixed(1)} travel ${travel.toFixed(1)} ${JSON.stringify(rep)}`);
F.gate(ID, [rep.slide > 0.05 && 'hands slide', rep.floor < 0 && 'below floor', rep.bar < 0.5 && `body through the bar ${JSON.stringify(rep.barAt)}`, chin < 0 && 'chin below the bar', rep.viol.length && `limits ${rep.viol.join(',')}`]);
