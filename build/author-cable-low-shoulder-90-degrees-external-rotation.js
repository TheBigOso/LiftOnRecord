// Cable Low Shoulder 90 degrees External Rotation:
// standing tall facing a cable tower, feet about hip width (planted leg contacts), knees soft, left hand on the hip. The
// right upper arm is out to the side at shoulder height (10 degrees forward of the frontal plane), elbow bent 90 degrees,
// holding a D-handle on the cable from a LOW pulley in front (near the floor), so the cable pulls the hand forward and
// down and resists hardest at the start. From the forearm pointing forward and level, the shoulder rotates out so the forearm swings up to vertical (a little past), the elbow staying put; short hold,
// then the forearm lowers back under control. Unlike the shoulder-height pulley version (cable-shoulder-90-degrees-external-
// rotation), the low cable loads the start of the rotation. The 90/90 external rotation for the rotator cuff. Authored right (the
// player mirrors it). Family build/families/b8-31.js rot9090.
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-low-shoulder-90-degrees-external-rotation';
const meta = M.meta({
  id: ID, name: 'Cable Low Shoulder 90 degrees External Rotation', aliases: ['Low-pulley cable 90/90 external rotation', 'Standing low cable external rotation at 90 degrees abduction', 'Low cable shoulder ER at 90/90'],
  ref: K.ref('', 'Cable Low Shoulder 90 degrees External Rotation'),
  bodyPart: 'Back (rotator cuff, rear shoulder)', secondary: ['Shoulders (rear deltoid)', 'Upper back (trapezius)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (shoulder external rotation at 90 degrees of abduction)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (low pulley)', 'D-handle'],
  muscles: { target: ['infraspinatus_r'], synergist: ['post_deltoid_r'], stabilizer: ['lat_deltoid_r', 'rhomboids_midtrap_r', 'serratus_r', 'upper_traps_r', 'core', 'forearm_flexors_r'] },
  notes: { infraspinatus_r: 'Prime mover with teres minor: rotates the arm out with the arm at shoulder height.', post_deltoid_r: 'Helps rotate the arm out.', lat_deltoid_r: 'Holds the arm out at shoulder height.', rhomboids_midtrap_r: 'Hold the shoulder blade back as the arm rotates (Reinold 2004 measured the cuff and scapular muscles in rotation exercises).', serratus_r: 'Steadies the shoulder blade.', upper_traps_r: 'Supports the raised arm; should not shrug.', core: 'Holds the trunk still.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe out as you rotate up, breathe in as the forearm lowers.', 'About 1.5 s up, short hold, about 2 s down'],
  rx: ['2-3', '10-15 per side', '1.5-0.5-2-0.5 (up-hold-down-pause, seconds)', '2-3 times a week (shoulder health, throwing athletes)', 'Add reps, then a small load step'],
  sources: ['reinold2004', 'impinge2014'],
  phases: M.PULL([
    'Face the low pulley, feet hip width, left hand on the hip; right arm out at shoulder height, elbow bent 90 degrees, forearm pointing forward and level, handle in the hand.',
    'Breathe out and rotate the shoulder out so the forearm swings up to vertical; only the forearm moves.',
    'Hold briefly with the forearm up and the shoulder blade set back and down.',
    'Breathe in and lower the forearm forward to level under control.',
    'Pause with the forearm level and the cable taut, then rotate up again.',
  ], { t: [0.5, 1.5, 0.5, 2.0, 0.5], labels: ['Forearm forward (90/90)', 'Rotate up', 'Hold', 'Lower under control', 'Pause'], effort: [0.3, 0.9, 1, 0.6, 0.3] }),
  mistakes: [['Dropping the elbow below shoulder height', 'Keep the upper arm level and out to the side.'], ['Arching the low back to get the forearm up', 'Brace the trunk; stop where the shoulder stops.'], ['Shrugging the shoulder', 'Keep the shoulder blade down and back.'], ['Moving the elbow forward and back', 'Only the forearm moves; the elbow stays put.']],
  kin: K.ROT_KIN('From the forearm level and forward (internal rotation end) to vertical or a little past: about 90 degrees of external rotation at 90 degrees of abduction (clinical opinion; Reinold 2004 measured rotator cuff activity in external rotation exercises)').map((r, i) => (i === 0 ? [r[0], r[1], ['reinold2004']] : r)),
  safety: K.ROT_SAFETY(),
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 120, pitch: 14, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 2.0, label: 'Forearm rotates up' }],
});
K.rot9090(ID, meta, { from: 92, to: -4, anchor: (g0) => [g0[0] + 55, 14, g0[2] + 4], towerOffset: [10, 0] });
