// Cable Decline One Arm Press:
// lying on a 25-degree decline bench (gear pack decline_bench) beside a
// cable tower, feet hooked under the roller. The right hand holds a D-handle on the cable from a pulley at bench height
// beside the head end; the left hand rests on the hip. From the arm straight over the lower chest the handle lowers to
// beside the lower chest (elbow about 45 degrees from the trunk), then presses up and slightly in again, the trunk kept
// flat on the board against the one-sided pull. Derived from author-cable-decline-press.js (same right-arm path; the left
// arm rests and the left cable is removed). authoredSide 'right' (the player mirrors). Family build/families/b8-32.js.
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b8-32');
const ID = 'cable-decline-one-arm-press', BASE = 'cable-decline-press';
const meta = F.meta({
  id: ID, name: 'Cable Decline One Arm Press', aliases: ['Decline single-arm cable press', 'One-arm cable decline chest press', 'Unilateral decline cable press'],
  ref: F.gv(3032, 'cable-decline-one-arm-press', 'Cable Decline One Arm Press', 'animated-gifs'),
  bodyPart: 'Chest (lower)', secondary: ['Upper arms (triceps)', 'Shoulders (front deltoid)'], equipment: ['Decline bench', 'Cable machine (one low pulley)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (one-arm press on a decline)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['triceps_r', 'ant_deltoid_r'], stabilizer: ['serratus_r', 'core', 'obliques_r', 'obliques_l', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Prime mover, lower (sternal) fibres favoured by the decline (Rodriguez-Ridao 2020).', triceps_r: 'Straightens the elbow.', ant_deltoid_r: 'Helps press the arm up.', serratus_r: 'Pushes the shoulder blade forward at the top.', core: 'Holds the trunk flat on the board.', obliques_r: 'Stop the trunk rolling toward the working side.', obliques_l: 'Stop the trunk rolling toward the working side.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe in as the handle lowers, breathe out as you press.', 'About 2 s down, short pause, 1.3 s up'],
  rx: ['2-4', '8-12 each side', '2-0.3-1.3-0.5 (down-pause-up-top, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arm straight', 'natural', 0.35, 'Lie on the decline bench, feet hooked under the roller; handle in the right hand, arm straight over the lower chest, left hand on the hip.'],
    ['lower', 'Lower', 'inhale', 0.55, 'Breathe in and lower the handle beside the lower chest, elbow about 45 degrees from the trunk.'],
    ['bottom', 'Bottom', 'hold', 0.6, 'Brief pause; both shoulder blades stay on the board.'],
    ['press', 'Press', 'exhale', 0.95, 'Breathe out and press up and slightly in until the arm is straight.'],
    ['reset', 'Top', 'natural', 0.5, 'Hold the top for a moment without rolling toward the cable.'],
  ],
  mistakes: [['Rolling the trunk toward the working arm', 'Keep both shoulder blades pinned on the board.'], ['Elbow flared out wide', 'Lower with the elbow about 45 degrees from the trunk.'], ['Bouncing at the bottom', 'Pause briefly, then press.'], ['Feet coming off the roller', 'Hook the feet firmly before you start.']],
  kin: [['Elbow flexion', 'From about 90 degrees at the bottom to nearly straight (clinical opinion)'], ['Hand path', 'Up and slightly in toward the midline (clinical opinion)'], ['Decline', 'Lower-chest bias (Rodriguez-Ridao 2020)', ['rodriguez2020']], ['Free arm', 'Resting on the hip (clinical opinion)']],
  sources: ['rodriguez2020', 'saeterbakken2011'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Head-down positions are not for everyone (high blood pressure, glaucoma, reflux): use a flat bench instead.'], modify: ['Flat bench single-arm cable press.'], regressions: ['Both arms together.', 'Lighter stack.'], progressions: ['Heavier stack.', 'Pause 2 s at the bottom.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
}, BASE);
const { ex } = F.oneArm(ID, BASE, meta);
const rep = F.check(ID, ex);
const set = H.setKin(ex);
set('Free arm', 'setup', 'Left hand on the hip, elbow out to the side'); set('Free arm', 'peak', 'Unchanged');
set('Hand path', 'setup', 'Right hand over the lower chest'); set('Hand path', 'peak', 'Right hand beside the lower chest');
F.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
