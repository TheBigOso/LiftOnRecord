// Medicine Ball Half Kneeling Chest Push:
// half-kneeling on a mat, the right knee down with the toes tucked and
// the left foot flat in front (both planted), trunk tall, a medicine ball held at the chest with the hands on its sides
// and the elbows down. Brace and push the ball straight forward from the chest to arm's length (a chest pass; the
// release point is drawn and the ball stays between the hands), then bring it back to the chest. Authored with the right
// knee down; the player mirrors.
// Gear: medicine ball (src/gear/g3attach-balls.js); half-kneeling base from build/families/b4-shoulders3.js halfKneel.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { clone, r1 } = L;
const K3 = require('./families/b4-shoulders3');
const ID = 'medicine-ball-half-kneeling-chest-push';
const meta = G.meta({
  id: ID, name: 'Medicine Ball Half Kneeling Chest Push', url: '', refTitle: 'Medicine Ball Half Kneeling Chest Push',
  aliases: ['Half-kneeling medicine ball chest pass', 'Half kneeling med ball chest throw', 'Kneeling chest pass'], bodyPart: 'Chest', secondary: ['Shoulders', 'Upper arms', 'Waist'], equipment: ['Medicine ball', 'Mat'],
  mechanics: 'Compound (push)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: [...G.both('pecs')], synergist: [...G.both('triceps'), ...G.both('ant_deltoid'), ...G.both('serratus')], stabilizer: ['core', ...G.both('glute_max'), ...G.both('obliques')], lengthened: [] },
  notes: { pecs_r: 'Drives the horizontal push from the chest (chest pass prime mover).', pecs_l: 'Drives the horizontal push from the chest (chest pass prime mover).', triceps_r: 'Extend the elbows (clinical opinion).', triceps_l: 'Extend the elbows (clinical opinion).', ant_deltoid_r: 'Assist the push (clinical opinion).', ant_deltoid_l: 'Assist the push (clinical opinion).', serratus_r: 'Reach the ball out at the end (clinical opinion).', serratus_l: 'Reach the ball out at the end (clinical opinion).', core: 'Stops the trunk rocking back on the narrow base (clinical opinion).', glute_max_r: 'Keeps the down-side hip extended (clinical opinion).', glute_max_l: 'Keeps the down-side hip extended (clinical opinion).', obliques_r: 'Hold the trunk square (clinical opinion).', obliques_l: 'Hold the trunk square (clinical opinion).' },
  breathing: { pattern: 'Inhale with the ball at the chest, exhale sharply as you push.', cadence: 'About 0.5 s push, 1 s back' },
  rx: { sets: '3-4', reps: '8-10 each side', tempo: 'Explosive push, controlled return', rest: '45-75 s', progression: 'Heavier ball or release against a wall' },
  phases: [
    { id: 'setup', label: 'Half kneeling, ball at the chest', end: 0.8, cue: 'Right knee down, left foot in front, trunk tall, ball at the chest, elbows down.', w: 0.15 },
    { id: 'push', label: 'Push', end: 1.4, breath: 'exhale', cue: 'Breathe out and push the ball straight forward from the chest.', w: 1 },
    { id: 'reach', label: 'Arms long', end: 1.9, cue: 'Arms long, shoulder blades forward, trunk still.', w: 0.8 },
    { id: 'return', label: 'Back to the chest', end: 3.0, breath: 'inhale', cue: 'Breathe in and bring the ball back to the chest.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 3.6, cue: 'Stay tall; repeat, then switch knees.', w: 0.15 },
  ],
  mistakes: [['Leaning back to push', 'Brace and keep the trunk vertical.'], ['Elbows flared high', 'Start with the elbows down beside the ribs.'], ['Pushing upward', 'Push straight out at chest height.'], ['Front knee caving in', 'Keep the front knee over the foot.']],
  kin: [['Push', 'From the chest to arm\'s length at chest height (standard coaching)', []], ['Elbows', 'Down by the ribs at the start, nearly straight at the end (standard coaching)', []], ['Base', 'Half kneeling: down knee under the hip, front shin about vertical (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Power', 'Medicine ball chest passes are a standard upper-body power test (Stockbrugger 2001)', ['stockbrugger2006']]],
  safety: { cautions: ['Pad the down knee.', 'Throw only to a partner or a solid wall.'], modify: ['Knee pain: tall kneeling on a thicker pad, or standing.'], regressions: ['Standing chest pass.', 'Lighter ball.'], progressions: ['Heavier ball.', 'Explosive release against a wall.'] },
  act: { pecs_r: [0.1, 0.75], pecs_l: [0.1, 0.75], triceps_r: [0.1, 0.65], triceps_l: [0.1, 0.65], ant_deltoid_r: [0.1, 0.55], ant_deltoid_l: [0.1, 0.55], serratus_r: [0.1, 0.45], serratus_l: [0.1, 0.45], core: [0.2, 0.45], glute_max_r: [0.15, 0.3], glute_max_l: [0.15, 0.3], obliques_r: [0.15, 0.3], obliques_l: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [140, 0.6, 80] }],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.4, label: 'Push path' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5 },
});
const BALL = 24, WIDTH = BALL + 3;
const base = K3.halfKneel({ down: 'r', kneeY: 5.6, toePitch: 80, frontKnee: 90, width: 10, thigh: 4 });
const S = {
  contacts: base.contacts, planted: ['leg_r', 'leg_l'],
  body(o) { const p = clone(base.pose); p.ch.sc_r = { protract: r1(o.prot), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.spine_t6 = { rot: 0, flex: r1(o.t6 || 0), latFlex: 0 }; return p; },
};
const K = {
  chest: { prot: 0, t6: 0, ang: 66, reach: 34, drop: 0 },
  out: { prot: 14, t6: 2, ang: 82, reach: 54 },
};
const plan = [['chest', 'out', 0.8, 1.4, 6], ['out', 'out', 1.4, 1.9, 0], ['out', 'chest', 1.9, 3.0, 6]];
const { poses, keyframes, err } = B7.ballRun(S, B7.samples(K, 'chest', 0.8, plan, 3.6), { width: WIDTH, gR: { plane: 50, elev: 30, axial: 30, elbow: 110, pron: 0, flex: 0, dev: 0 } });
const ex = H.module_(meta, S.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL); let reach = [1e9, -1e9];
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { bp.probe(W); const x = G.medBallAt(W, ball).c[0] - W.shoulder_r.p[0]; reach = [Math.min(reach[0], x), Math.max(reach[1], x)]; } });
const Wc = L.fk(poses.chest, S.contacts), Wo = L.fk(poses.out, S.contacts), set = H.setKin(ex);
set('Push', 'setup', `Ball centre ${Math.round(reach[0])} cm in front of the shoulders`); set('Push', 'peak', `${Math.round(reach[1])} cm in front, ${Math.round(G.medBallAt(Wo, ball).c[1])} cm high`);
set('Elbows', 'setup', `≈${Math.round(poses.chest.ch.elbow_r.flex)}°`); set('Elbows', 'peak', `≈${Math.round(poses.out.ch.elbow_r.flex)}°`);
set('Base', 'setup', `Down knee ${base.info.kneeLow} cm off the floor`); set('Base', 'peak', `Front knee ≈${Math.round(base.info.kneeU)}°`);
set('Ball', 'setup', 'Between the hands'); set('Ball', 'peak', `${bp.width[0].toFixed(0)} cm grip`);
set('Power', 'setup', '0.6 s push'); set('Power', 'peak', '1.1 s return');
ex.checks.measure = B7.meas('shoulderLineIncl', Math.max(...Object.values(poses).map((p) => L.R.measures(L.fk(p, S.contacts)).shoulderLineIncl)), 2);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length} reach ${reach.map(r1)}\n  ${JSON.stringify(rep)} ${bp.str()}`);
bp.fail(rep, err);
