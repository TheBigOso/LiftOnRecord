// Cable Shoulder 90 degrees Internal Rotation:
// standing tall with the back to a cable tower, feet about hip width (planted leg contacts), knees soft, left hand on the
// hip. The right upper arm is out to the side at shoulder height (10 degrees forward of the frontal plane), elbow bent 90
// degrees, holding a D-handle on the cable from a pulley behind at about head height, which pulls the forearm back into
// external rotation (pointing up). With the elbow still, the shoulder rotates in slowly so the forearm comes forward and
// down to level; short hold, then the forearm returns to vertical under control. A slow, controlled strength version of the
// 90/90 internal rotation (cable-90-degrees-internal-rotation-catch is the quick catch drill). Authored right (the player
// mirrors it). Family build/families/b8-31.js rot9090.
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-shoulder-90-degrees-internal-rotation';
const meta = M.meta({
  id: ID, name: 'Cable Shoulder 90 degrees Internal Rotation', aliases: ['Standing cable 90/90 internal rotation', 'Cable internal rotation at 90 degrees abduction', 'Cable shoulder IR at 90/90'],
  ref: K.ref('', 'Cable Shoulder 90 degrees Internal Rotation'),
  bodyPart: 'Back (rotator cuff) and chest', secondary: ['Back (lats)', 'Shoulders (front deltoid)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (shoulder internal rotation at 90 degrees of abduction)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (pulley at about head height)', 'D-handle'],
  muscles: { target: ['pec_r', 'lats_r'], synergist: ['ant_deltoid_r'], stabilizer: ['infraspinatus_r', 'lat_deltoid_r', 'serratus_r', 'rhomboids_midtrap_r', 'core', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Rotates the arm in (internal rotation) with the arm out at shoulder height.', lats_r: 'Rotates the arm in.', ant_deltoid_r: 'Helps rotate the arm in.', infraspinatus_r: 'Brakes the return into external rotation and centres the shoulder.', lat_deltoid_r: 'Holds the arm out at shoulder height.', serratus_r: 'Steadies the shoulder blade.', rhomboids_midtrap_r: 'Steady the shoulder blade.', core: 'Holds the trunk still.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe out as you rotate in, breathe in on the return.', 'About 1.5 s in, short hold, about 2 s back'],
  rx: ['2-3', '10-15 per side', '1.5-0.5-2-0.5 (in-hold-back-pause, seconds)', '2-3 times a week (shoulder health, throwing athletes)', 'Add reps, then a small load step'],
  sources: ['oyama2010', 'impinge2014'],
  phases: M.PULL([
    'Stand with your back to the pulley, left hand on the hip; right arm out at shoulder height, elbow bent 90 degrees, forearm pointing up, the cable pulling it back.',
    'Breathe out and rotate the shoulder in slowly so the forearm comes forward and down to level; the elbow stays put.',
    'Hold briefly with the forearm level and the elbow at shoulder height.',
    'Breathe in and let the forearm rotate back up to vertical under control.',
    'Pause with the forearm up and the shoulder blade set, then rotate in again.',
  ], { t: [0.5, 1.5, 0.5, 2.0, 0.5], labels: ['Forearm up (90/90)', 'Rotate in', 'Hold', 'Return under control', 'Pause'], effort: [0.35, 0.9, 1, 0.6, 0.35] }),
  mistakes: [['Dropping the elbow below shoulder height', 'Keep the upper arm level and out to the side.'], ['Rolling the shoulder forward to finish', 'Keep the chest open and the shoulder blade back; only the forearm moves.'], ['Letting the cable snap the arm back', 'Return slowly through the whole range.'], ['Arching the low back', 'Brace the trunk and keep the ribs down.']],
  kin: K.ROT_KIN('From about 80-90 degrees of external rotation (forearm up) to neutral (forearm level) at 90 degrees of abduction (clinical opinion)'),
  safety: K.ROT_SAFETY({ progressions: ['Slower lowering (3 s).', 'Quick catch version (cable 90 degrees internal rotation catch).'] }),
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 2.0, label: 'Forearm rotates forward' }],
});
K.rot9090(ID, meta, { from: 0, to: 88, anchor: (g0) => [g0[0] - 75, g0[1] + 5, g0[2] + 4], towerOffset: [-10, 0] });
