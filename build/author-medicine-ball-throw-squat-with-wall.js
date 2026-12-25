// Medicine Ball Throw Squat with Wall:
// the wall ball. Standing an arm's length from a wall, feet a little
// wider than the shoulders (planted), the medicine ball held at the chest with the elbows under it. Squat down to about
// thighs parallel with the chest up, drive up hard and, as the legs straighten, push the ball up and throw it high onto
// the wall above the head; catch it overhead as it comes down and ride it straight into the next squat. The release point
// is drawn; the ball stays between the hands. Bilateral. Built on b7-16 standBody + ballRun. Gear: medicine ball
// (src/gear/g3attach-balls.js) and a wall.
const F = require('./families/b8-51');
const { H33, r1 } = F;
const ID = 'medicine-ball-throw-squat-with-wall';
const m = F.meta({
  id: ID, name: 'Medicine Ball Throw Squat with Wall', url: '',
  aliases: ['Wall ball', 'Wall ball shot', 'Medicine ball squat and wall throw'],
  bodyPart: 'Shoulders', secondary: ['Thighs', 'Hips', 'Upper Arms'], equipment: ['Medicine ball', 'Wall'], difficulty: 'Intermediate',
  mechanics: 'Compound (squat and overhead throw)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'quads*', 'glute_max*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*'] },
  notes: { ant_deltoid: 'Drive the ball up overhead into the throw.', quads: 'Extend the knees out of the squat; the leg drive starts the throw.', glute_max: 'Extend the hips out of the bottom.',
    triceps: 'Lock the elbows as the ball leaves the hands.', core: 'Keep the trunk upright with the ball in front (clinical opinion).' },
  breathing: ['Inhale on the way down, exhale hard on the drive and throw.', 'About 1 s down, 0.6 s drive and throw, 0.6 s catch'],
  rx: ['3-5', '10-20', 'Smooth squat, explosive throw', '2-3 times a week', 'Heavier ball, higher target or more reps. The load is user-chosen.'],
  phases: [['setup', 'Ball at the chest', 0, 0.6, 'natural', 0.15, 'Feet a little wider than the shoulders, an arm length from the wall, ball at the chest.'],
    ['squat', 'Squat', 0.6, 1.7, 'inhale', 0.55, 'Squat to about thighs parallel, chest up, ball tight to the chest.'],
    ['drive', 'Drive and throw', 1.7, 2.3, 'exhale', 1, 'Drive up hard and push the ball up, releasing it high onto the wall.'],
    ['catch', 'Catch', 2.3, 3.0, 'natural', 0.45, 'Catch the ball overhead and bring it down to the chest.'],
    ['reset', 'Reset', 3.0, 3.6, 'natural', 0.15, 'Ride the catch into the next squat.']],
  mistakes: [['Throwing with the arms only', 'Use the leg drive; the arms finish the throw.'], ['Shallow squat', 'Reach thighs parallel each rep.'], ['Chest dropping in the squat', 'Keep the ball tight and the chest up.'], ['Standing too far from the wall', 'About an arm length away so the ball comes straight back.']],
  kin: [['Squat depth', 'Thighs about parallel (standard coaching)', []], ['Release', 'Arms extending overhead as the legs straighten (standard coaching)', []], ['Trunk', 'Upright with the ball in front (clinical opinion)', []], ['Ball', 'Between the hands; the release point is shown, not the flight', []], ['Tempo', 'Continuous, explosive drive (crossfit-style wall ball)', ['crossfit2019']]],
  sources: ['crossfit2019', 'oliva2020'],
  safety: { cautions: ['Use a soft wall ball and a solid wall.', 'Watch the ball all the way into the catch.'], modify: ['Knee pain: squat to a box.'], regressions: ['Lighter ball; squat and press without a throw.'], progressions: ['Heavier ball.', 'Higher target.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } }, planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'kneeFlexion',
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 1.7, to: 2.3, label: 'Throw path' }],
});
const K = {
  chest: { x: 0, y: 89, hinge: 2, spine: 0, neck: 0, elev: 4, ang: 50, reach: 30 },
  half: { x: -6, y: 76, hinge: 14, spine: 2, neck: -6, elev: 4, ang: 58, reach: 30 },
  bottom: { x: -11, y: 62, hinge: 28, spine: 4, neck: -14, elev: 4, ang: 68, reach: 31 },
  drive: { x: -5, y: 78, hinge: 12, spine: 2, neck: -10, elev: 8, ang: 100, reach: 36 },
  release: { x: 0, y: 89.6, hinge: 0, spine: -2, neck: -16, elev: 16, ang: 168, reach: 55 },
  catchHi: { x: 0, y: 89, hinge: 0, spine: -1, neck: -12, elev: 14, ang: 150, reach: 50 },
};
const plan = [['chest', 'half', 0.6, 1.1, 4], ['half', 'bottom', 1.1, 1.7, 4], ['bottom', 'drive', 1.7, 2.0, 5], ['drive', 'release', 2.0, 2.3, 5], ['release', 'release', 2.3, 2.5, 0], ['release', 'catchHi', 2.5, 2.7, 3], ['catchHi', 'chest', 2.7, 3.2, 5]];
const R0 = F.standBall(m, { K, first: 'chest', hold: 0.6, plan, end: 3.6, half: 20, toe: 14, props: [F.wall(62)] });
const { ex, poses, bp, S } = R0;
const Wb = F.L.fk(poses.bottom, S.contacts), Wr = F.L.fk(poses.release, S.contacts);
H33.kin(ex, {
  'Squat depth': ['Standing', `Knees ${H33.deg(F.H.kneeOf(Wb, 'r'))}, hips ${H33.deg(poses.bottom.ch.hip_r.flex)}`],
  Release: ['Ball at the chest', `Ball centre ${Math.round(F.G.medBallAt(Wr, R0.ball).c[1])} cm high, shoulders ${H33.deg(poses.release.ch.shoulder_r.elev)}`],
  Trunk: ['Upright', `${H33.deg(F.G.trunkLean(Wb))} at the bottom`],
  Ball: ['Between the hands', 'Released overhead toward the wall (62 cm in front of the ankles)'],
  Tempo: ['1.1 s down', '0.6 s drive and throw, 0.7 s catch'],
});
F.done(ex, m, { probe: R0.probe, fails: () => F.ballFails(bp, R0.run.err) });
console.log('  ', bp.str(), JSON.stringify(bp.worst), 'err', R0.run.err.toFixed(2));
