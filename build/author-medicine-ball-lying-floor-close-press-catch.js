// Medicine Ball Lying Floor Close Press Catch:
// lying on the back on a mat, knees bent and feet flat (planted), a
// medicine ball held on the chest with the hands on its sides (a close, neutral grip, elbows tucked). Press the ball
// straight up explosively to arm's length (it is released and caught at the top; the release point is drawn and the
// ball stays between the hands), catch it and absorb it back down to the chest. Bilateral.
// Gear: medicine ball (src/gear/g3attach-balls.js); supine base build/families/b7-16.js supineBase.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { r1 } = L;
const ID = 'medicine-ball-lying-floor-close-press-catch';
const meta = G.meta({
  id: ID, name: 'Medicine Ball Lying Floor Close Press Catch', url: '', refTitle: 'Medicine Ball Lying Floor Close Press Catch',
  aliases: ['Medicine ball chest toss lying', 'Supine med ball press and catch', 'Lying medicine ball chest throw'], bodyPart: 'Chest', secondary: ['Upper arms', 'Shoulders'], equipment: ['Medicine ball', 'Mat'],
  mechanics: 'Compound (push, power)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: [...G.both('pecs'), ...G.both('triceps')], synergist: [...G.both('ant_deltoid'), ...G.both('serratus')], stabilizer: ['core', ...G.both('rotator_cuff')], lengthened: [] },
  notes: { pecs_r: 'Drives the press off the chest (clinical opinion).', pecs_l: 'Drives the press off the chest (clinical opinion).', triceps_r: 'A close grip with tucked elbows loads the triceps (clinical opinion).', triceps_l: 'A close grip with tucked elbows loads the triceps (clinical opinion).', ant_deltoid_r: 'Assists the press (clinical opinion).', ant_deltoid_l: 'Assists the press (clinical opinion).', serratus_r: 'Reach at the top (clinical opinion).', serratus_l: 'Reach at the top (clinical opinion).', core: 'Keeps the trunk still on the mat (clinical opinion).', rotator_cuff_r: 'Steadies the shoulder in the catch (clinical opinion).', rotator_cuff_l: 'Steadies the shoulder in the catch (clinical opinion).' },
  breathing: { pattern: 'Exhale sharply as you press, inhale as you catch and lower.', cadence: 'About 0.5 s up, 1.2 s catch and lower' },
  rx: { sets: '3-4', reps: '8-12', tempo: 'Explosive up, controlled catch', rest: '45-75 s', progression: 'Heavier ball or higher toss' },
  phases: [
    { id: 'setup', label: 'Ball on the chest', end: 0.7, cue: 'Lie on your back, knees bent, ball on the chest, hands on its sides, elbows tucked.', w: 0.15 },
    { id: 'press', label: 'Press', end: 1.2, breath: 'exhale', cue: 'Breathe out and press the ball straight up hard, letting it leave the hands.', w: 1 },
    { id: 'catch', label: 'Catch', end: 1.6, cue: 'Catch it with the arms long.', w: 0.7 },
    { id: 'lower', label: 'Absorb', end: 2.8, breath: 'inhale', cue: 'Breathe in and give with the ball, lowering it back to the chest.', w: 0.25 },
    { id: 'reset', label: 'Reset', end: 3.3, cue: 'Ball on the chest; repeat.', w: 0.15 },
  ],
  mistakes: [['Elbows flaring wide', 'Keep the elbows close to the ribs.'], ['Throwing over the face', 'Press straight up over the chest.'], ['Stiff arms in the catch', 'Catch high and give with the elbows.'], ['Arching off the mat', 'Keep the back and hips on the mat.']],
  kin: [['Press', 'Straight up over the chest to arm\'s length (standard coaching)', []], ['Elbows', 'Tucked close to the ribs at the chest (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Power', 'Explosive upper-body push (Stockbrugger 2001)', ['stockbrugger2006']]],
  safety: { cautions: ['Use a soft, light ball and toss only a few centimetres at first.', 'Keep the face turned up and clear of the ball path.'], modify: ['Press without releasing the ball.'], regressions: ['Dumbbell close-grip floor press.', 'No release.'], progressions: ['Heavier ball.', 'Higher toss.'] },
  act: { pecs_r: [0.1, 0.75], pecs_l: [0.1, 0.75], triceps_r: [0.1, 0.75], triceps_l: [0.1, 0.75], ant_deltoid_r: [0.1, 0.5], ant_deltoid_l: [0.1, 0.5], serratus_r: [0.1, 0.4], serratus_l: [0.1, 0.4], core: [0.15, 0.3], rotator_cuff_r: [0.1, 0.3], rotator_cuff_l: [0.1, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 70] }],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 1.2, label: 'Press path' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL = 24, WIDTH = BALL + 3;
const S = B7.supineBase();
const K = {
  chest: { prot: 0, ang: 158, reach: 28 },
  top: { prot: 14, ang: 176, reach: 55 },
};
const plan = [['chest', 'top', 0.7, 1.2, 8], ['top', 'top', 1.2, 1.6, 0], ['top', 'chest', 1.6, 2.8, 8]];
const { poses, keyframes, err } = B7.ballRun(S, B7.samples(K, 'chest', 0.7, plan, 3.3), { width: WIDTH, gR: { plane: 60, elev: 50, axial: 0, elbow: 110, pron: 0, flex: 0, dev: 0 } });
const ex = H.module_(meta, S.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL);
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => bp.probe(W) });
const Wc = L.fk(poses.chest, S.contacts), Wt = L.fk(poses.top, S.contacts), set = H.setKin(ex);
set('Press', 'setup', `Ball centre ${Math.round(G.medBallAt(Wc, ball).c[1])} cm off the floor`); set('Press', 'peak', `${Math.round(G.medBallAt(Wt, ball).c[1])} cm, over the chest`);
set('Elbows', 'setup', `≈${Math.round(poses.chest.ch.elbow_r.flex)}° flexion`); set('Elbows', 'peak', `≈${Math.round(poses.top.ch.elbow_r.flex)}°`);
set('Ball', 'setup', 'Between the hands'); set('Ball', 'peak', `Clear of the chest by ${bp.clr.toFixed(1)} cm at the closest`);
set('Power', 'setup', '0.5 s press'); set('Power', 'peak', '0.4 s at the top, 1.2 s down');
ex.checks.measure = B7.meas('shoulderLineIncl', Math.max(...Object.values(poses).map((p) => L.R.measures(L.fk(p, S.contacts)).shoulderLineIncl)), 2);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length}\n  ${JSON.stringify(rep)} ${bp.str()}`);
bp.fail(rep, err);
