// Medicine Ball Horizontal Smash:
// an explosive two-hand chest pass smashed horizontally into a wall. Standing
// square to a wall about 1.5 m away, feet a little wider than the hips (planted), knees soft, ball held at the chest with
// the elbows out. Dip a little and pull the ball in tight, then punch both arms straight forward at chest height and smash
// the ball into the wall, the trunk leaning slightly into the throw; catch the rebound with soft elbows and bring it back
// to the chest. The release point is drawn; the ball stays between the hands. Bilateral. Built on b7-16 standBody +
// ballRun. Gear: medicine ball (src/gear/g3attach-balls.js) and a wall.
const F = require('./families/b8-51');
const { H33, r1 } = F;
const ID = 'medicine-ball-horizontal-smash';
const m = F.meta({
  id: ID, name: 'Medicine Ball Horizontal Smash', url: '',
  aliases: ['Medicine ball chest pass to wall', 'Med ball wall chest smash', 'Explosive chest pass'],
  bodyPart: 'Chest', secondary: ['Upper Arms', 'Shoulders', 'Core'], equipment: ['Medicine ball', 'Wall'], difficulty: 'Intermediate',
  mechanics: 'Compound (power)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['pecs*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*', 'core'], stabilizer: ['glute_max*', 'quads*', 'spinal_extensors*'] },
  notes: { pecs: 'Drive the arms forward from the chest (horizontal adduction and flexion).', triceps: 'Punch the elbows straight into the release.', ant_deltoid: 'Flexes the shoulders into the pass.',
    serratus: 'Reach the shoulder blades forward at the end of the punch.', core: 'Brace so the legs and trunk add to the push (clinical opinion).' },
  breathing: ['Inhale on the dip, exhale sharply on the smash.', 'About 0.5 s dip, 0.3 s explosive pass, 1 s catch'],
  rx: ['3-5', '6-10', 'Explosive pass, soft catch', '2-3 times a week', 'Heavier ball or more speed. The load is user-chosen.'],
  phases: [['setup', 'Ball at the chest', 0, 0.6, 'natural', 0.1, 'Stand square to the wall, knees soft, ball at the chest, elbows out.'],
    ['dip', 'Dip and load', 0.6, 1.2, 'inhale', 0.4, 'Dip a little and pull the ball tight to the chest.'],
    ['smash', 'Smash', 1.2, 1.55, 'exhale', 1, 'Punch both arms straight and smash the ball into the wall at chest height.'],
    ['catch', 'Catch', 1.55, 2.5, 'natural', 0.45, 'Catch the rebound with soft elbows and bring the ball back to the chest.'],
    ['reset', 'Reset', 2.5, 3.2, 'natural', 0.1, 'Reset tall; repeat.']],
  mistakes: [['Pushing only with the arms', 'Dip and drive the legs and trunk into the pass.'], ['Ball released low or high', 'Smash straight out at chest height.'],
    ['Stiff catch', 'Absorb the rebound with soft elbows.'], ['Shoulders shrugging', 'Keep the shoulders down as you punch.']],
  kin: [['Release', 'Arms straight forward at chest height (standard coaching)', []], ['Elbows', 'From fully bent at the chest to straight (standard coaching)', []], ['Trunk', 'Slight lean into the throw (standard coaching)', []], ['Ball', 'Between the hands; the release point is shown, not the flight', []], ['Power', 'Medicine ball throws are reliable explosive power tests (Stockbrugger 2001)', ['stockbrugger2006']]],
  sources: ['stockbrugger2006', 'oliva2020'],
  safety: { cautions: ['Use a ball made for wall throws and a solid wall.', 'Keep the face out of the rebound path.'], modify: ['Wrist or elbow pain: lighter ball, slower passes.'], regressions: ['Lighter ball; push without releasing.'], progressions: ['Heavier ball.', 'Split stance with a step into the throw.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 1.2, to: 1.55, label: 'Smash path' }],
});
const K = {
  chest: { x: 0, y: 89, hinge: 2, spine: 0, neck: 0, elev: 4, prot: 0, ang: 62, reach: 34 },
  dip: { x: -2, y: 85.5, hinge: 6, spine: 2, neck: -4, elev: 4, prot: -4, ang: 70, reach: 26 },
  mid: { x: 1, y: 88, hinge: 8, spine: 2, neck: -3, elev: 4, prot: 6, ang: 82, reach: 44 },
  release: { x: 3, y: 89.4, hinge: 10, spine: 2, neck: -2, elev: 6, prot: 14, ang: 88, reach: 55 },
  catch: { x: 1, y: 88, hinge: 6, spine: 1, neck: -2, elev: 4, prot: 6, ang: 78, reach: 46 },
};
const plan = [['chest', 'dip', 0.6, 1.2, 4], ['dip', 'mid', 1.2, 1.38, 4], ['mid', 'release', 1.38, 1.55, 4], ['release', 'release', 1.55, 1.75, 0], ['release', 'catch', 1.75, 2.1, 4], ['catch', 'chest', 2.1, 2.5, 4]];
const R0 = F.standBall(m, { K, first: 'chest', hold: 0.6, plan, end: 3.2, half: 17, props: [F.wall(155)] });
const { ex, poses, bp, S } = R0;
const Wr = F.L.fk(poses.release, S.contacts), Wd = F.L.fk(poses.dip, S.contacts);
const c = F.G.medBallAt(Wr, R0.ball).c;
H33.kin(ex, {
  Release: ['Ball at the chest', `Ball centre ${Math.round(c[1])} cm high, ${Math.round(c[0])} cm in front of the ankles; wall at 155 cm`],
  Elbows: [`${H33.deg(poses.dip.ch.elbow_r.flex)} bent at the dip`, `${H33.deg(poses.release.ch.elbow_r.flex)} at release`],
  Trunk: [`${H33.deg(F.G.trunkLean(Wd))} at the dip`, `${H33.deg(F.G.trunkLean(Wr))} at release`],
  Ball: ['Between the hands', 'Released straight forward at chest height'],
  Power: ['0.6 s dip', '0.35 s explosive pass'],
});
F.done(ex, m, { probe: R0.probe, fails: () => F.ballFails(bp, R0.run.err) });
console.log('  ', bp.str(), JSON.stringify(bp.worst), 'err', R0.run.err.toFixed(2));
