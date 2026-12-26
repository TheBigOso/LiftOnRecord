// Medicine Ball Rotary Throw:
// an athletic stance a little wider than the shoulders, knees soft (feet planted),
// a medicine ball held in both hands in front of the chest. Turn the trunk and hips away to the right, loading the ball
// beside the right hip, then rotate explosively to the left (hips first, then trunk and arms) and throw the ball out to
// the left side at chest height, as against a wall (the release point is drawn; the ball stays between the hands). Return
// to the start. Authored rotating from right to left; the player mirrors for the other side.
// Gear: medicine ball (src/gear/g3attach-balls.js); each arm solved onto the ball (build/families/b7-16.js ballRun).
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const ID = 'medicine-ball-rotary-throw';
const meta = G.meta({
  id: ID, name: 'Medicine Ball Rotary Throw', url: '', refTitle: 'Medicine Ball Rotary Throw',
  aliases: ['Medicine ball rotational throw', 'Side toss', 'Rotational med ball wall throw'], bodyPart: 'Waist', secondary: ['Hips', 'Shoulders'], equipment: ['Medicine ball'],
  mechanics: 'Compound (rotational power)', plane: 'Transverse', side: 'right', cam: 'front', difficulty: 'Intermediate',
  muscles: { target: [...G.both('obliques'), 'core'], synergist: [...G.both('glute_max'), ...G.both('ant_deltoid'), ...G.both('pecs')], stabilizer: [...G.both('quads'), ...G.both('spinal_extensors'), ...G.both('calves')], lengthened: [] },
  notes: { obliques_r: 'The external and internal obliques drive the trunk rotation in the side medicine-ball throw (Ikeda 2009).', obliques_l: 'The external and internal obliques drive the trunk rotation (Ikeda 2009).', core: 'Brace to transfer hip rotation into the throw (Ikeda 2009).', glute_max_r: 'Turn the hips toward the throw (clinical opinion).', glute_max_l: 'Turn the hips toward the throw (clinical opinion).', ant_deltoid_r: 'Push the ball out (clinical opinion).', ant_deltoid_l: 'Push the ball out (clinical opinion).', pecs_r: 'Push the ball out (clinical opinion).', pecs_l: 'Push the ball out (clinical opinion).', quads_r: 'Hold the soft-knee stance (clinical opinion).', quads_l: 'Hold the soft-knee stance (clinical opinion).', spinal_extensors_r: 'Keep the trunk tall while turning (clinical opinion).', spinal_extensors_l: 'Keep the trunk tall while turning (clinical opinion).', calves_r: 'Steady the stance (clinical opinion).', calves_l: 'Steady the stance (clinical opinion).' },
  breathing: { pattern: 'Inhale as you turn away, exhale sharply as you throw.', cadence: 'About 1 s load, 0.4 s throw' },
  rx: { sets: '3-4', reps: '6-10 each side', tempo: 'Controlled load, explosive throw', rest: '60-90 s', progression: 'Heavier ball or a step into the throw' },
  phases: [
    { id: 'setup', label: 'Athletic stance', end: 0.6, cue: 'Feet a little wider than the shoulders, knees soft, ball in front of the chest.', w: 0.1 },
    { id: 'load', label: 'Turn away', end: 1.6, breath: 'inhale', cue: 'Breathe in and turn the hips and trunk to the right, ball beside the right hip.', w: 0.4 },
    { id: 'throw', label: 'Rotate and throw', end: 2.1, breath: 'exhale', cue: 'Breathe out hard, turn the hips then the trunk to the left and throw the ball out to the side.', w: 1 },
    { id: 'finish', label: 'Follow through', end: 2.7, cue: 'Finish facing the throw, arms long.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 4.0, cue: 'Return to the start; repeat, then switch sides.', w: 0.1 },
  ],
  mistakes: [['Throwing with the arms only', 'Start the turn from the hips; the arms come last.'], ['Rounding the back', 'Stay tall through the turn.'], ['Locked knees', 'Keep the knees soft and the weight on the balls of the feet.'], ['Twisting the knees', 'Let the hips turn over the feet; knees track over the toes.']],
  kin: [['Trunk rotation', 'Large trunk turn from load to release (Ikeda 2009)', ['ikeda2009']], ['Load', 'Ball beside the hip opposite the throw (standard coaching)', []], ['Release', 'Ball released at chest height to the side (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Tempo', 'Controlled load, explosive throw (clinical opinion)', []]],
  safety: { cautions: ['Throw against a solid wall or to a partner with a clear area.', 'Use a soft medicine ball.'], modify: ['Back pain: smaller turn, lighter ball.'], regressions: ['Rotation without release (cable or band rotation).'], progressions: ['Heavier ball.', 'Step behind into the throw.'] },
  act: { obliques_r: [0.15, 0.85], obliques_l: [0.15, 0.85], core: [0.15, 0.7], glute_max_r: [0.1, 0.5], glute_max_l: [0.1, 0.5], ant_deltoid_r: [0.1, 0.45], ant_deltoid_l: [0.1, 0.45], pecs_r: [0.1, 0.45], pecs_l: [0.1, 0.45], quads_r: [0.15, 0.35], quads_l: [0.15, 0.35], spinal_extensors_r: [0.15, 0.4], spinal_extensors_l: [0.15, 0.4], calves_r: [0.1, 0.3], calves_l: [0.1, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [140, 0.6, 110] }],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 1.6, to: 2.1, label: 'Throw path' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL = 24, WIDTH = BALL + 3;
const S = B7.standBody({ half: 20, toe: 10 });
const K = {
  chest: { x: 0, y: 88.5, hinge: 6, spine: 2, neck: -2, elev: 4, ang: 55, reach: 38 },
  load: { x: 0, y: 86, hinge: 12, spine: 4, neck: -6, elev: 2, twist: -42, yaw: -18, neckRot: 30, ang: 30, reach: 46, az: -80 },
  mid: { x: 0, y: 88, hinge: 8, spine: 2, neck: -4, elev: 4, twist: -5, yaw: 0, neckRot: 0, ang: 70, reach: 46, az: -10 },
  release: { x: 0, y: 88.5, hinge: 4, spine: 0, neck: -2, elev: 6, twist: 40, yaw: 18, neckRot: -20, ang: 88, reach: 48, az: 75 },
};
const plan = [['chest', 'load', 0.6, 1.6, 8], ['load', 'mid', 1.6, 1.85, 6], ['mid', 'release', 1.85, 2.1, 6], ['release', 'release', 2.1, 2.7, 0], ['release', 'mid', 2.7, 3.3, 6], ['mid', 'chest', 3.3, 3.8, 4]];
const { poses, keyframes, err } = B7.ballRun(S, B7.samples(K, 'chest', 0.6, plan, 4.0), { width: WIDTH });
const ex = H.module_(meta, S.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL);
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => bp.probe(W) });
const shLine = (W) => Math.atan2(-(W.shoulder_r.p[0] - W.shoulder_l.p[0]), W.shoulder_r.p[2] - W.shoulder_l.p[2]) * 180 / Math.PI;
const Wl = L.fk(poses.load, S.contacts), Wr = L.fk(poses.release, S.contacts), set = H.setKin(ex);
set('Trunk rotation', 'setup', `Shoulders turned ≈${Math.round(shLine(Wl))}° right at the load`); set('Trunk rotation', 'peak', `≈${Math.round(-shLine(Wr))}° left at release (≈${Math.round(shLine(Wl) - shLine(Wr))}° in all)`);
set('Load', 'setup', 'Ball in front of the chest'); set('Load', 'peak', `Ball centre ${Math.round(G.medBallAt(Wl, ball).c[1])} cm high beside the right hip`);
set('Release', 'setup', 'Arms long'); set('Release', 'peak', `Ball centre ${Math.round(G.medBallAt(Wr, ball).c[1])} cm high, out to the left`);
set('Ball', 'setup', 'Between the hands'); set('Ball', 'peak', `${bp.width[0].toFixed(0)} cm grip`);
set('Tempo', 'setup', '1 s load'); set('Tempo', 'peak', '0.5 s throw, 0.6 s follow-through');
ex.checks.measure = B7.meas('trunkFlexion', Math.max(...Object.values(poses).map((p) => G.trunkLean(L.fk(p, S.contacts)))));
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length} shoulders ${shLine(Wl).toFixed(0)}..${shLine(Wr).toFixed(0)}\n  ${JSON.stringify(rep)} ${bp.str()}`);
bp.fail(rep, err);
