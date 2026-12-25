// Russian Twist (on stability ball, arms straight):
// upper back and shoulders on a 65 cm stability ball, hips up in
// a table-top bridge, feet flat on the floor (planted), arms straight up over the chest with the hands together. The
// trunk rotates to one side so the body rolls onto that shoulder on the ball while the hips stay up, returns through the
// middle and turns to the other side. Bilateral (both sides in one loop).
// Gear: stability ball prop (src/gear/attach.js). Solver: build/families/b8-50.js supineBall (shoulders on the ball).
const F = require('./families/b8-50');
const { L, G, B7 } = F;
const ID = 'russian-twist-on-stability-ball-arms-straight';
const meta = F.meta({
  id: ID, name: 'Russian Twist (on stability ball arms straight)', url: '',
  aliases: ['Stability ball Russian twist', 'Swiss ball torso twist', 'Ball bridge rotation'], bodyPart: 'Waist (obliques)', secondary: ['Glutes', 'Core'], equipment: ['Stability ball'],
  mechanics: 'Isolation (trunk rotation)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: G.both('obliques'), synergist: ['core'], stabilizer: [...G.both('glute_max'), ...G.both('hamstrings'), ...G.both('spinal_extensors'), ...G.both('ant_deltoid')], lengthened: [] },
  notes: { obliques_r: 'Rotate the trunk and control the roll (clinical opinion).', obliques_l: 'Rotate the trunk and control the roll (clinical opinion).', glute_max_r: 'Holds the hips up in the bridge (Marshall 2005).', glute_max_l: 'Holds the hips up in the bridge (Marshall 2005).' },
  breathing: { pattern: 'Exhale as you turn to the side, inhale through the middle.', cadence: 'About 1.5 s to each side' },
  rx: { reps: '8-12 each side', tempo: 'controlled' },
  phases: [
    { id: 'setup', label: 'Table-top on the ball', end: 0.6, cue: 'Shoulders on the ball, hips up level with the knees, arms straight up, hands together.', w: 0.3 },
    { id: 'right', label: 'Turn right', end: 2.0, breath: 'exhale', cue: 'Breathe out and turn the arms and chest to the right, rolling onto the right shoulder.', w: 1 },
    { id: 'mid1', label: 'Back to the middle', end: 3.2, breath: 'inhale', cue: 'Breathe in and come back to the middle; hips stay up.', w: 0.3 },
    { id: 'left', label: 'Turn left', end: 4.6, breath: 'exhale', cue: 'Breathe out and turn to the left, rolling onto the left shoulder.', w: 1 },
    { id: 'mid2', label: 'Back to the middle', end: 6.0, breath: 'inhale', cue: 'Return to the middle; repeat.', w: 0.3 },
  ],
  mistakes: [['Hips sagging', 'Squeeze the glutes; hips level with the knees.'], ['Arms moving alone', 'Turn the chest; the arms stay over the sternum.'], ['Rolling too far', 'Stop when the opposite shoulder leaves the ball.'], ['Feet sliding', 'Feet flat and wide.']],
  kin: [['Rotation', 'Thoracic rotation to each side with the arms fixed over the chest (standard coaching)', []], ['Bridge', 'Hips held near knee height (standard setup); bridging on a ball raises trunk demand (Marshall 2005)', ['marshall2005']], ['Ball', 'Shoulders roll a little on the ball (clinical opinion)', []], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm, on a non-slip floor.'], modify: ['Smaller range.'], regressions: ['Ball bridge hold.'], progressions: ['Hold a light medicine ball.'] },
  act: { obliques_r: [0.15, 0.62], obliques_l: [0.15, 0.62], core: [0.2, 0.4], glute_max_r: [0.3, 0.42], glute_max_l: [0.3, 0.42], hamstrings_r: [0.2, 0.28], hamstrings_l: [0.2, 0.28], spinal_extensors_r: [0.15, 0.25], spinal_extensors_l: [0.15, 0.25], ant_deltoid_r: [0.15, 0.22], ant_deltoid_l: [0.15, 0.22] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const S = F.supineBall({ pos: [55, 60, 0], feetX: 93, rest: ['traps_r', 'traps_l', 'chest', 'ribcage', 'pecs_r', 'pecs_l'], pitch0: 85 });
// + rot turns the chest to the athlete's left in spine(); right turn = negative
const turn = (a) => S.pose({ rot: a, roll: a * 0.28, neck: 8, neckRot: a * 0.3, prot: 8, elev: 4 }, { arms: (q) => F.armsStraightOut(q) });
const poses = {}, kf = [{ t: 0, pose: 'mid' }, { t: 0.6, pose: 'mid' }];
poses.mid = turn(0);
const A = 48;
F.sweep(poses, kf, (f) => turn(-A * f), 0.6, 2.0, 5, { prefix: 'r' });
F.sweep(poses, kf, (f) => turn(-A * (1 - f)), 2.0, 3.2, 5, { prefix: 'rb' }); kf[kf.length - 1].pose = 'mid'; delete poses.rb5;
F.sweep(poses, kf, (f) => turn(A * f), 3.2, 4.6, 5, { prefix: 'l' });
F.sweep(poses, kf, (f) => turn(A * (1 - f)), 4.6, 6.0, 5, { prefix: 'lb' }); kf[kf.length - 1].pose = 'mid'; delete poses.lb5;
const ex = F.H.module_(meta, S.contacts, poses, kf);
ex.props = [S.ball.prop];
const P = F.probes();
F.finish(ex, { measure: 'shoulderLineIncl', planted: S.planted, probe: (W) => { F.ballProbe(P, S.ball, S.rest, /^(thigh|quad|buttock|neck|head|hair|ear|jaw)/)(W); P.add('hands', L.V.len(L.V.sub(W.wrist_r.p, W.wrist_l.p))); }, log: () => P.str() + ` pitch ${poses.mid.root.rot.pitch} hip ${poses.mid.ch.hip_r.flex}`, gates: () => [[P.o.backGap[1] > 1.5, 'back leaves the ball'], [P.o.bodyIn[0] < -1.5, 'body into the ball'], [poses.mid.ch.hip_r.flex < -19, 'hip limit']] });
