// Medicine Ball Chest Pass against Wall:
// standing about 1.5 m from a solid wall in an athletic stance (feet
// shoulder width, knees soft, planted), a medicine ball held at the chest with the hands on its sides, elbows down. Dip
// slightly, then push the ball explosively straight forward from the chest toward the wall, extending the arms fully and
// shifting the weight forward a little (the release point is drawn; the ball stays between the hands), then bring the
// arms back to the chest as if catching the rebound. Bilateral.
// Gear: medicine ball (src/gear/g3attach-balls.js), arms solved onto it (b7-16.js ballRun); a wall prop in front.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { r1 } = L;
const ID = 'medicine-ball-chest-pass-against-wall';
const meta = G.meta({
  id: ID, name: 'Medicine Ball Chest Pass against Wall', url: '', refTitle: 'Medicine Ball Chest Pass against Wall',
  aliases: ['Med ball wall chest pass', 'Standing chest throw to wall', 'Medicine ball chest push pass'], bodyPart: 'Chest', secondary: ['Triceps', 'Shoulders', 'Core'], equipment: ['Medicine ball', 'Solid wall'],
  mechanics: 'Compound (power push)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: [...G.both('pecs')], synergist: [...G.both('triceps'), ...G.both('ant_deltoid'), ...G.both('serratus')], stabilizer: ['core', ...G.both('quads'), ...G.both('glute_max'), ...G.both('calves')], lengthened: [] },
  notes: { pecs_r: 'Drives the explosive push from the chest (chest pass prime mover).', pecs_l: 'Drives the explosive push from the chest (chest pass prime mover).', triceps_r: 'Snap the elbows straight (clinical opinion).', triceps_l: 'Snap the elbows straight (clinical opinion).', ant_deltoid_r: 'Assist the push (clinical opinion).', ant_deltoid_l: 'Assist the push (clinical opinion).', serratus_r: 'Reach the ball out at release (clinical opinion).', serratus_l: 'Reach the ball out at release (clinical opinion).', core: 'Braces so the push transfers into the ball (clinical opinion).', quads_r: 'Hold the athletic knee bend (clinical opinion).', quads_l: 'Hold the athletic knee bend (clinical opinion).', glute_max_r: 'Drive the small weight shift forward (clinical opinion).', glute_max_l: 'Drive the small weight shift forward (clinical opinion).', calves_r: 'Steady the forward lean (clinical opinion).', calves_l: 'Steady the forward lean (clinical opinion).' },
  breathing: { pattern: 'Inhale with the ball at the chest, exhale sharply as you pass.', cadence: 'About 0.4 s pass, 1 s catch and reset' },
  rx: { sets: '3-4', reps: '8-12', tempo: 'Explosive pass, controlled catch', rest: '45-90 s', progression: 'Heavier ball, then faster continuous passes' },
  phases: [
    { id: 'setup', label: 'Ball at the chest', end: 0.7, cue: 'Face the wall about 1.5 m away, feet shoulder width, knees soft, ball at the chest, elbows down.', w: 0.15 },
    { id: 'dip', label: 'Load', end: 1.1, breath: 'inhale', cue: 'Breathe in and dip slightly, ball pulled into the chest.', w: 0.35 },
    { id: 'pass', label: 'Pass', end: 1.5, breath: 'exhale', cue: 'Breathe out sharply and push the ball straight at the wall at chest height, arms snapping straight.', w: 1 },
    { id: 'follow', label: 'Follow through', end: 1.9, cue: 'Arms long toward the wall, thumbs down, weight slightly forward.', w: 0.7 },
    { id: 'catch', label: 'Catch', end: 3.0, breath: 'inhale', cue: 'Catch the rebound and draw the ball back to the chest, elbows bending to absorb it.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 3.5, cue: 'Reset the stance; repeat.', w: 0.15 },
  ],
  mistakes: [['Throwing upward', 'Push straight out at chest height.'], ['Elbows flared high', 'Start with the elbows down beside the ribs.'], ['Arms only', 'Brace and let the legs and trunk add a small forward drive.'], ['Stiff catch', 'Let the elbows bend to absorb the rebound.']],
  kin: [['Pass', 'From the chest to arm\'s length at chest height (standard coaching)', []], ['Elbows', 'Down by the ribs at the start, straight at release (standard coaching)', []], ['Stance', 'Feet shoulder width, knees soft, small forward weight shift (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Power', 'Medicine ball chest passes are a standard upper-body power test (Stockbrugger 2001)', ['stockbrugger2006']]],
  safety: { cautions: ['Use a solid wall and a rubber medicine ball made for rebounding.', 'Keep the face out of the rebound path; catch with soft elbows.'], modify: ['Wrist or shoulder pain: lighter ball, smaller push.'], regressions: ['Medicine ball half kneeling chest push.', 'Lighter ball.'], progressions: ['Heavier ball.', 'Split-stance or one-arm passes.'] },
  act: { pecs_r: [0.1, 0.8], pecs_l: [0.1, 0.8], triceps_r: [0.1, 0.7], triceps_l: [0.1, 0.7], ant_deltoid_r: [0.1, 0.55], ant_deltoid_l: [0.1, 0.55], serratus_r: [0.1, 0.45], serratus_l: [0.1, 0.45], core: [0.15, 0.45], quads_r: [0.15, 0.3], quads_l: [0.15, 0.3], glute_max_r: [0.1, 0.3], glute_max_l: [0.1, 0.3], calves_r: [0.1, 0.25], calves_l: [0.1, 0.25] },
  props: [{ id: 'wall', kind: 'wall', center: [155, 0, 0], size: [10, 220, 160] }],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 1.1, to: 1.5, label: 'Pass path' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL = 24, WIDTH = BALL + 3;
const S = B7.standBody({ half: 17, toe: 8 });
const K = {
  chest: { x: 0, y: 88, hinge: 4, spine: 0, neck: 0, prot: 0, elev: 2, ang: 64, reach: 34 },
  dip: { x: -2, y: 85, hinge: 8, spine: 2, neck: 2, prot: -4, elev: 2, ang: 62, reach: 30 },
  out: { x: 5, y: 88.5, hinge: 6, spine: 0, neck: 0, prot: 14, elev: 4, ang: 86, reach: 56 },
};
const plan = [['chest', 'dip', 0.7, 1.1, 3], ['dip', 'out', 1.1, 1.5, 6], ['out', 'out', 1.5, 1.9, 0], ['out', 'chest', 1.9, 3.0, 6]];
const { poses, keyframes, err } = B7.ballRun(S, B7.samples(K, 'chest', 0.7, plan, 3.5), { width: WIDTH, gR: { plane: 50, elev: 30, axial: 30, elbow: 110, pron: 0, flex: 0, dev: 0 } });
const ex = H.module_(meta, S.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL); let reach = [1e9, -1e9], wallGap = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { bp.probe(W); const c = G.medBallAt(W, ball).c, x = c[0] - W.shoulder_r.p[0]; reach = [Math.min(reach[0], x), Math.max(reach[1], x)]; wallGap = Math.min(wallGap, 150 - (c[0] + BALL / 2)); } });
const Wo = L.fk(poses.out, S.contacts), set = H.setKin(ex);
set('Pass', 'setup', `Ball centre ${Math.round(reach[0])} cm in front of the shoulders`); set('Pass', 'peak', `${Math.round(reach[1])} cm in front, ${Math.round(G.medBallAt(Wo, ball).c[1])} cm high; wall ${Math.round(wallGap)} cm beyond the ball at release`);
set('Elbows', 'setup', `≈${Math.round(poses.chest.ch.elbow_r.flex)}°`); set('Elbows', 'peak', `≈${Math.round(poses.out.ch.elbow_r.flex)}°`);
set('Stance', 'setup', `Feet ${2 * 17} cm apart, knees ≈${Math.round(H.kneeOf(L.fk(poses.chest, S.contacts), 'r'))}°`); set('Stance', 'peak', `Pelvis ${r1(Wo.pelvis.p[0])} cm forward at release`);
set('Ball', 'setup', 'Between the hands'); set('Ball', 'peak', `${bp.width[0].toFixed(0)} cm grip`);
set('Power', 'setup', '0.4 s dip'); set('Power', 'peak', '0.4 s pass, 1.1 s catch');
ex.checks.measure = B7.meas('shoulderLineIncl', Math.max(...Object.values(poses).map((p) => L.R.measures(L.fk(p, S.contacts)).shoulderLineIncl)), 2);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length} reach ${reach.map(r1)} wallGap ${r1(wallGap)}\n  ${JSON.stringify(rep)} ${bp.str()}`);
bp.fail(rep, err);
