// Medicine Ball Pullover Catch:
// lying on the back on a mat, knees bent and feet flat (planted), arms straight
// overhead with a medicine ball in both hands (the catch position, ball just off the floor behind the head). Pull the ball
// over with straight arms to above the chest and toss it up (the release point is drawn; the ball stays between the
// hands), then catch it with long arms and let it travel back overhead under control. Bilateral.
// Gear: medicine ball (src/gear/g3attach-balls.js); supine base build/families/b7-16.js supineBase.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const ID = 'medicine-ball-pullover-catch';
const meta = G.meta({
  id: ID, name: 'Medicine Ball Pullover Catch', url: '', refTitle: 'Medicine Ball Pullover Catch',
  aliases: ['Lying medicine ball pullover toss', 'Med ball pullover throw', 'Supine pullover pass'], bodyPart: 'Back', secondary: ['Chest', 'Waist'], equipment: ['Medicine ball', 'Mat'],
  mechanics: 'Compound (pull, power)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: [...G.both('lats')], synergist: [...G.both('pecs'), ...G.both('triceps'), ...G.both('teres_major')], stabilizer: ['core', ...G.both('serratus')], lengthened: [] },
  notes: { lats_r: 'Pull the straight arms from overhead to above the chest (shoulder extension).', lats_l: 'Pull the straight arms from overhead to above the chest (shoulder extension).', pecs_r: 'The sternal fibres assist the pullover (clinical opinion).', pecs_l: 'The sternal fibres assist the pullover (clinical opinion).', triceps_r: 'Long head assists shoulder extension and keeps the elbows long (clinical opinion).', triceps_l: 'Long head assists shoulder extension and keeps the elbows long (clinical opinion).', teres_major_r: 'Assists the lats (clinical opinion).', teres_major_l: 'Assists the lats (clinical opinion).', core: 'Keeps the ribs down as the arms go overhead (clinical opinion).', serratus_r: 'Controls the shoulder blades overhead (clinical opinion).', serratus_l: 'Controls the shoulder blades overhead (clinical opinion).' },
  breathing: { pattern: 'Inhale with the ball overhead, exhale as you pull over and toss.', cadence: 'About 0.6 s pull, 1.4 s back overhead' },
  rx: { sets: '3', reps: '10-12', tempo: 'Fast pull, controlled return', rest: '45-60 s', progression: 'Heavier ball' },
  phases: [
    { id: 'setup', label: 'Ball overhead', end: 0.7, cue: 'Lie on your back, knees bent, arms long overhead with the ball just off the floor.', w: 0.25 },
    { id: 'pull', label: 'Pull over and toss', end: 1.3, breath: 'exhale', cue: 'Breathe out, keep the arms long and pull the ball over to above the chest, tossing it up.', w: 1 },
    { id: 'catch', label: 'Catch', end: 1.7, cue: 'Catch it above the chest with long arms.', w: 0.6 },
    { id: 'return', label: 'Back overhead', end: 3.1, breath: 'inhale', cue: 'Breathe in and let the ball travel back overhead, ribs down.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 3.6, cue: 'Ball just off the floor; repeat.', w: 0.25 },
  ],
  mistakes: [['Bending the elbows a lot', 'Keep the arms long; a soft elbow is fine.'], ['Arching the low back overhead', 'Keep the ribs down and the back on the mat.'], ['Throwing toward the face', 'Release above the chest, straight up.'], ['Banging the ball on the floor overhead', 'Stop just off the floor.']],
  kin: [['Shoulder flexion', 'From about 180 degrees overhead to about 90 above the chest (standard technique)', []], ['Arms', 'Long arms, soft elbows (standard technique)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Tempo', 'Fast pull, controlled return (clinical opinion)', []]],
  safety: { cautions: ['Use a soft, light ball.', 'Shoulder pain overhead: shorten the range.'], modify: ['No release: a controlled pullover.'], regressions: ['Dumbbell pullover on the floor.'], progressions: ['Heavier ball.', 'Partner toss.'] },
  act: { lats_r: [0.15, 0.75], lats_l: [0.15, 0.75], pecs_r: [0.1, 0.5], pecs_l: [0.1, 0.5], triceps_r: [0.1, 0.45], triceps_l: [0.1, 0.45], teres_major_r: [0.1, 0.45], teres_major_l: [0.1, 0.45], core: [0.2, 0.45], serratus_r: [0.15, 0.35], serratus_l: [0.15, 0.35] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [220, 0.6, 70] }],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 1.3, label: 'Pullover path' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL = 24, WIDTH = BALL + 3;
const S = B7.supineBase();
const K = {
  over: { prot: 6, elev: 12, ang: 258, reach: 52 },
  mid: { prot: 8, elev: 8, ang: 220, reach: 55 },
  top: { prot: 12, elev: 4, ang: 182, reach: 55 },
};
const plan = [['over', 'mid', 0.7, 1.0, 8], ['mid', 'top', 1.0, 1.3, 8], ['top', 'top', 1.3, 1.7, 0], ['top', 'mid', 1.7, 2.4, 8], ['mid', 'over', 2.4, 3.1, 8]];
const { poses, keyframes, err } = B7.ballRun(S, B7.samples(K, 'over', 0.7, plan, 3.6), { width: WIDTH, gR: { plane: 80, elev: 170, axial: 0, elbow: 10, pron: 0, flex: 0, dev: 0 } });
const ex = H.module_(meta, S.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL);
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => bp.probe(W) });
const Wo = L.fk(poses.over, S.contacts), Wt = L.fk(poses.top, S.contacts), set = H.setKin(ex);
const flexOf = (W) => L.V.angle(L.V.sub(W.elbow_r.p, W.shoulder_r.p), L.V.sub(W.hip_r.p, W.shoulder_r.p));
set('Shoulder flexion', 'setup', `≈${Math.round(flexOf(Wo))}° overhead, ball ${Math.round(bp.low)} cm off the floor`); set('Shoulder flexion', 'peak', `≈${Math.round(flexOf(Wt))}° above the chest`);
set('Arms', 'setup', `Elbows ≈${Math.round(poses.over.ch.elbow_r.flex)}°`); set('Arms', 'peak', `≈${Math.round(poses.top.ch.elbow_r.flex)}°`);
set('Ball', 'setup', 'Between the hands'); set('Ball', 'peak', `Centre ${Math.round(G.medBallAt(Wt, ball).c[1])} cm high at release`);
set('Tempo', 'setup', '0.6 s pull'); set('Tempo', 'peak', '0.4 s catch, 1.4 s back overhead');
ex.checks.measure = B7.meas('shoulderLineIncl', Math.max(...Object.values(poses).map((p) => L.R.measures(L.fk(p, S.contacts)).shoulderLineIncl)), 2);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length}\n  ${JSON.stringify(rep)} ${bp.str()}`);
bp.fail(rep, err);
