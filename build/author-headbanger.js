// Headbanger: the headbanger
// pull-up. Overhand grip a little wider than the shoulders on a pull-up bar. Pull up to the top (chin over the bar), then,
// staying at the same height, push the body back away from the bar by opening the elbows partway (the head moves back
// and forth like a nod toward the bar) and pull it back in to the bar; two push-outs, then lower to the dead hang.
// Bilateral. Hands planted on the bar (b6-15.js hang, pull-up keys of author-pull-up.js plus an 'out' key with the
// body moved back about 20 cm at the top height).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const B = require('./families/b6-15');
const F = require('./families/b7-23');

const m = F.meta({
  id: 'headbanger', name: 'Headbanger', aliases: ['Headbanger pull-up', 'Headbangers', 'Top-position push-away pull-up', 'Pull-up push-outs'],
  bodyPart: 'Back (latissimus dorsi) and arms (biceps, brachialis)', secondary: ['Rear shoulders', 'Core'], equipment: ['Pull-up bar'], difficulty: 'Advanced',
  mechanics: 'Compound (pull-up with partial elbow extension and re-flexion held at the top)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*', 'triceps*'], stabilizer: ['core', 'obliques*', 'hip_flexors*'] },
  notes: { lats: 'Hold the body up at the top while the elbows open and close (Youdas 2010: high lat activity in the pull-up).', biceps: 'Work hard at the top as the elbows bend and straighten partway.', rhomboids_midtrap: 'Keep the shoulder blades back and down.', post_deltoid: 'Helps pull the body back in.', forearm_flexors: 'Grip the bar.', triceps: 'Long head helps press the body back away from the bar.', core: 'Keeps the body from swinging.', obliques: 'Stop twisting.', hip_flexors: 'Hold the legs a little forward.' },
  breathing: ['Breathe out as you pull up, breathe steadily through the push-outs, in as you lower.', 'About 1 s out, 1 s in at the top'],
  rx: ['3-4', '3-6 reps of 2-4 push-outs', 'Pull up 1 s, push-outs about 1 s out and 1 s in, 1.5 s down', '2 times a week', 'More push-outs per rep, then weighted pull-ups'],
  phases: [['setup', 'Dead hang', 0, 0.8, 'natural', 0.25, 'Hang from the bar, overhand grip a little wider than the shoulders.'],
    ['pull', 'Pull up', 0.8, 1.8, 'exhale', 0.85, 'Pull up until the chin clears the bar.'],
    ['bang', 'Push out and in', 1.8, 5.0, 'natural', 0.95, 'Staying at the same height, push the body back from the bar and pull it back in, twice.'],
    ['lower', 'Lower', 5.0, 6.6, 'inhale', 0.5, 'Lower under control to straight arms.'],
    ['reset', 'Reset', 6.6, 7.2, 'natural', 0.25, 'Set the shoulders, then repeat.']],
  mistakes: [['Dropping during the push-outs', 'Keep the chin near bar height; only the distance from the bar changes.'], ['Kipping or swinging', 'Brace the trunk and keep the legs still.'], ['Shrugging at the top', 'Shoulders down, chest up.'], ['Half reps', 'Pull all the way up before the first push-out.']],
  kin: [['Elbow flexion', 'About 140 degrees at the top, opening to about 90-100 degrees in the push-out (clinical opinion; pull-up elbow range in Youdas 2010)', ['youdas2010']], ['Push-out distance', 'Body moves back about 15-25 cm at the top height (clinical opinion)'], ['Chin height', 'Chin at or above the bar at the top (clinical opinion)'], ['Grip width', 'Overhand, a little wider than the shoulders (clinical opinion)'], ['Tempo', 'About 1 s out and 1 s in (clinical opinion)']],
  sources: ['youdas2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Elbow or shoulder pain at the top: do plain pull-ups with a pause instead.', 'Use a bar that is solidly fixed.'], modify: ['One push-out per rep.', 'Band-assisted.'], regressions: ['Pull-up.', 'Pull-up (negative).'], progressions: ['More push-outs per rep.', 'Weighted.'] },
  guides: [{ id: 'chinPath', kind: 'path', joint: 'head_c1', from: 1.8, to: 2.6, label: 'Head pushes back from the bar' }], camera: 'side', planted: ['arm_r', 'arm_l'],
});
const BAR_H = 212, GZ = 26;
const Hh = B.hang({ barH: BAR_H, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(6), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20] });
const K = B.pullKeys({ topFlex: 142, topPitch: 7, hangFlex: 8 });
K.out = Object.assign({}, K.top, { x: -20, flex: 101, pitch: 14, clear: undefined, sc: { protract: -6, elevate: -4 } });
K.half = Object.assign({}, K.top, { x: -11, flex: 122, pitch: 10.5, clear: undefined, sc: { protract: -10, elevate: -7 } });
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = Hh.solveKey(k);
const keyframes = [['hang', 0], ['hang', 0.5], ['scap', 0.8], ['m1', 1.15], ['m2', 1.45], ['top', 1.8], ['half', 2.2], ['out', 2.6], ['half', 3.0], ['top', 3.4], ['half', 3.8], ['out', 4.2], ['half', 4.6], ['top', 5.0], ['m3', 5.4], ['m2', 5.8], ['m1', 6.2], ['hang', 6.6], ['hang', 7.2]].map(([pose, t]) => ({ t, pose }));
const ex = H.module_(m, Hh.contacts, poses, keyframes);
ex.props = [Hh.PB.prop];
Hh.pin(ex);
const rep = B.hangCheck(ex, Hh);
const Wt = L.fk(poses.top, Hh.contacts), Wo = L.fk(poses.out, Hh.contacts), Wh = L.fk(poses.hang, Hh.contacts);
const travel = V.len(V.sub(Wt.pelvis.p, Wh.pelvis.p)), travelOut = V.len(V.sub(Wo.pelvis.p, Wh.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(Math.min(travel, travelOut) - 3), max: Math.ceil(Math.max(travel, travelOut) + 5) };
const chin = (W) => r1(H.bottomOf(W, 'jaw') - BAR_H);
const set = F.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(Wt))}° at the top`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(Wo))}° in the push-out; ≈${Math.round(B.elbowOf(Wh))}° in the dead hang`);
set('Push-out distance', 'setup', 'Chest close to the bar'); set('Push-out distance', 'peak', `Shoulders move back ${r1(Wt.shoulder_r.p[0] - Wo.shoulder_r.p[0])} cm, ${r1(Wo.shoulder_r.p[1] - Wt.shoulder_r.p[1])} cm in height`);
set('Chin height', 'setup', `Chin ${chin(Wt)} cm above the bar at the top`); set('Chin height', 'peak', `${chin(Wo)} cm in the push-out`);
set('Grip width', 'setup', `Overhand, grip points ${2 * GZ} cm apart`); set('Grip width', 'peak', 'Unchanged (hands planted on the bar)');
set('Tempo', 'setup', 'Hang 0.8 s, pull 1 s'); set('Tempo', 'peak', 'Two push-outs of 1.6 s (0.8 s out, 0.8 s in), 1.6 s down');
F.write(ex);
console.log('  ', JSON.stringify({ chinTop: chin(Wt), chinOut: chin(Wo), measure: ex.checks.measure, slack: Hh.slack(poses.out), ...rep }));
B.hangGate(rep, { minFloor: 0 });
if (chin(Wt) < 0) { console.error('FAIL: chin under the bar at the top'); process.exitCode = 1; }
