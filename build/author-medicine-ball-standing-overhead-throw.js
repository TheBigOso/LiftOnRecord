// Medicine Ball Standing Overhead Throw:
// a soccer-style throw-in. Standing with the feet about shoulder width
// (planted), a medicine ball held in both hands at the chest. Take the ball up overhead and back behind the head, elbows
// bending, trunk extending a little and the knees softening (the stretch), then whip the trunk and arms forward and
// release the ball in front of the forehead with the arms reaching forward; follow through and bring the (next) ball back
// to the chest. The release point is drawn; the ball stays between the hands. Bilateral. Built on b7-16 standBody +
// ballRun (arms solved onto the ball every sample). Gear: medicine ball (src/gear/g3attach-balls.js).
const F = require('./families/b8-51');
const { H33, B7, r1 } = F;
const ID = 'medicine-ball-standing-overhead-throw';
const m = F.meta({
  id: ID, name: 'Medicine Ball Standing Overhead Throw', url: '',
  aliases: ['Medicine ball overhead forward throw', 'Soccer throw-in with a medicine ball', 'Overhead med ball pass'],
  bodyPart: 'Chest', secondary: ['Upper Arms', 'Shoulders', 'Core'], equipment: ['Medicine ball'], difficulty: 'Intermediate',
  mechanics: 'Compound (power)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['pecs*', 'lats*', 'triceps*'], synergist: ['rectus_abdominis', 'obliques*', 'ant_deltoid*', 'serratus*'], stabilizer: ['core', 'glute_max*', 'quads*'] },
  notes: { pecs: 'Pull the arms forward out of the overhead stretch (clinical opinion).', lats: 'Drive the arms down and forward from behind the head (clinical opinion).', triceps: 'Extend the elbows into the release.',
    rectus_abdominis: 'Whips the trunk forward from the arched position (clinical opinion).', core: 'Brace so the trunk transfers the power into the ball.' },
  breathing: ['Inhale as the ball goes back behind the head, exhale sharply on the throw.', 'About 1 s back, 0.4 s explosive throw'],
  rx: ['3-5', '6-10', 'Load back, explosive forward', '2-3 times a week', 'Heavier ball, or throw for distance. The load is user-chosen.'],
  phases: [['setup', 'Ball at the chest', 0, 0.6, 'natural', 0.1, 'Feet shoulder width, ball at the chest in both hands.'],
    ['load', 'Ball behind the head', 0.6, 1.7, 'inhale', 0.45, 'Take the ball up and back behind the head, elbows bending, chest up, knees soft.'],
    ['throw', 'Throw', 1.7, 2.1, 'exhale', 1, 'Whip the trunk and arms forward and release the ball in front of the forehead.'],
    ['follow', 'Follow through', 2.1, 2.7, 'natural', 0.5, 'Let the arms follow the ball forward, then stop tall.'],
    ['reset', 'Reset', 2.7, 3.8, 'natural', 0.1, 'Bring the (next) ball back to the chest.']],
  mistakes: [['Throwing with the arms only', 'Load the trunk back and whip it forward with the arms.'], ['Over-arching the low back', 'Keep the ribs down; the stretch comes from the shoulders and upper back.'],
    ['Releasing too late (ball goes down)', 'Let go in front of the forehead.'], ['Heels lifting off', 'Stay planted on both feet.']],
  kin: [['Load', 'Ball behind the head, elbows bent (standard coaching)', []], ['Release', 'In front of the forehead, arms reaching forward (standard coaching)', []], ['Trunk', 'Slight extension at load, flexion at release (standard coaching)', []], ['Ball', 'Between the hands; the release point is shown, not the flight', []], ['Power', 'Medicine ball throws are reliable explosive power tests (Stockbrugger 2001)', ['stockbrugger2006']]],
  sources: ['stockbrugger2006', 'oliva2020'],
  safety: { cautions: ['Throw toward an open space or a solid wall, never toward people.', 'Use a soft medicine ball.'], modify: ['Shoulder pain overhead: chest pass instead.'], regressions: ['Lighter ball; pass to a partner.'], progressions: ['Heavier ball.', 'Step into the throw.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 1.7, to: 2.1, label: 'Throw path' }],
});
const K = {
  chest: { x: 0, y: 89.6, hinge: 0, spine: 0, neck: 0, elev: 4, ang: 55, reach: 36 },
  up: { x: 0, y: 89.6, hinge: -2, spine: -2, neck: -6, elev: 14, ang: 150, reach: 50 },
  back: { x: 2, y: 87.5, hinge: -6, spine: -8, neck: 4, elev: 18, ang: 196, reach: 42 },
  whip: { x: 1, y: 88, hinge: 2, spine: 2, neck: -4, elev: 14, ang: 160, reach: 46 },
  release: { x: 0, y: 89, hinge: 8, spine: 8, neck: 4, elev: 10, ang: 112, reach: 54 },
  follow: { x: -1, y: 89, hinge: 12, spine: 10, neck: 6, elev: 8, ang: 92, reach: 54 },
};
const plan = [['chest', 'up', 0.6, 1.15, 5], ['up', 'back', 1.15, 1.7, 5], ['back', 'whip', 1.7, 1.9, 5], ['whip', 'release', 1.9, 2.1, 5], ['release', 'follow', 2.1, 2.5, 4], ['follow', 'follow', 2.5, 2.7, 0], ['follow', 'chest', 2.7, 3.4, 6]];
const R0 = F.standBall(m, { K, first: 'chest', hold: 0.6, plan, end: 3.8, half: 17 });
const { ex, poses, bp, S } = R0;
const Wb = F.L.fk(poses.back, S.contacts), Wr = F.L.fk(poses.release, S.contacts);
H33.kin(ex, {
  Load: ['Ball at the chest', `Shoulder elevation ${H33.deg(poses.back.ch.shoulder_r.elev)}, elbows ${H33.deg(poses.back.ch.elbow_r.flex)}`],
  Release: ['–', `Ball centre ${Math.round(F.G.medBallAt(Wr, R0.ball).c[1])} cm high, ${Math.round(F.G.medBallAt(Wr, R0.ball).c[0])} cm in front of the ankles`],
  Trunk: [`${H33.deg(F.G.trunkLean(Wb))} extended at load`, `${H33.deg(F.G.trunkLean(Wr))} forward at release`],
  Ball: ['Between the hands', 'Released in front of the forehead'],
  Power: ['1.1 s load', '0.4 s explosive throw'],
});
F.done(ex, m, { probe: R0.probe, fails: () => F.ballFails(bp, R0.run.err) });
console.log('  ', bp.str(), 'err', R0.run.err.toFixed(2));
