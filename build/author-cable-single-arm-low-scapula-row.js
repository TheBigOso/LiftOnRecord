// Cable Single Arm Low Scapula Row: seated tall on a box
// facing a low pulley, feet braced on a foot plate (planted leg contacts), left hand on the hip. The right hand holds a
// D-handle (neutral grip) with the arm long, reaching forward and down along the cable. The arm stays
// straight: only the shoulder blade moves, drawing back and down from a forward, lifted reach, so the handle travels a
// few centimetres; then it lets the shoulder blade glide forward and up again. A scapular retraction drill for the mid
// trapezius and rhomboids (the low partner of the high scapula row). authoredSide 'right'. Family build/families/b8-33.js (scapRow).
const P = require('./families/b8-33');

const ID = 'cable-single-arm-low-scapula-row';
const meta = P.meta({
  id: ID, name: 'Cable Single Arm Low Scapula Row', url: '',
  aliases: ['Single-arm low cable scapular retraction', 'One-arm seated scap row', 'Straight-arm seated cable shoulder blade pull'],
  bodyPart: 'Back (mid trapezius, rhomboids)', secondary: ['Shoulders (rear)'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Box seat and foot plate'],
  mechanics: 'Isolation (shoulder blade)', plane: 'Sagittal', uni: true,
  muscles: { target: ['rhomboids_midtrap_r'], synergist: ['lats_r', 'post_deltoid_r'], stabilizer: ['forearm_flexors_r', 'core', 'obliques*', 'triceps_r'] },
  notes: { rhomboids_midtrap_r: 'Prime movers: draw the shoulder blade back and down toward the spine.', lats_r: 'Help draw the shoulder blade down.', post_deltoid_r: 'Holds the arm in line with the cable.', forearm_flexors_r: 'Grip the handle.', core: 'Holds the trunk still so only the shoulder blade moves.', obliques: 'Stop the trunk turning toward the pulley.', triceps_r: 'Keeps the elbow straight.' },
  breathing: ['Breathe out as the shoulder blade draws back, breathe in as it glides forward.', 'About 1 s back, 1 s hold, 1.5 s forward'],
  rx: ['2-3', '12-15', '1-1-1.5-0.5 (pull-hold-return-pause, seconds)', '2-3 times a week', 'Longer holds, then load'],
  phases: [
    ['setup', 'Shoulder blade forward', 0.5, 'Sit tall facing a low pulley, feet on the foot plate, left hand on the hip. Hold the handle in the right hand with the arm long toward the pulley, letting the shoulder blade glide forward.'],
    ['pull', 'Draw the blade back', 1.0, 'Breathe out and draw the shoulder blade back toward the spine without bending the elbow.'],
    ['hold', 'Squeeze', 1.0, 'Hold the shoulder blade back and down; arm still straight.'],
    ['return', 'Glide forward', 1.5, 'Breathe in and let the shoulder blade glide forward under control.'],
    ['reset', 'Reach', 0.5, 'Short pause in the reach, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Bending the elbow to row', 'Keep the arm straight; only the shoulder blade moves.'], ['Shrugging up', 'Draw the blade down as well as back.'], ['Rocking the trunk back', 'Sit tall and keep the trunk still.'], ['Rushing the return', 'Let the blade glide forward over about 1.5 s.']],
  kin: [['Shoulder blade', 'Retracts and depresses a few centimetres; the scapula moves through a measurable range with arm motion (Ludewig 2004)', ['ludewig2004']], ['Elbow flexion', 'Nearly straight, held (clinical opinion)'], ['Shoulder elevation', 'Arm in line with the cable, about 60-70 degrees, held (clinical opinion)'], ['Cable', 'Low pulley in front just above the foot plate (clinical opinion)'], ['Tempo', 'Slow with a hold (clinical opinion)']],
  sources: ['ludewig2004', 'ekstrom2003'],
  safety: { cautions: ['Neck tension: lower the load and think shoulder down.'], modify: ['Feet flat on the floor if no foot plate.'], regressions: ['Lighter stack.', 'Band scapular retraction.'], progressions: ['3 s hold.', 'Slower return.'] },
  measure: ['trunkFlexion', 0, 30], cameraOver: { threeQuarter: { yaw: 30, pitch: 12, label: '3/4' } },
});
const b = P.seatBox({ feet: 'plate', toeUp: 90, dorsi: 28, knee: 25, stance: 15 });
P.scapRow({ ID, meta, b, up: -24, dist: 150, sc0: [16, 2], sc1: [-16, -4], seat: true, extraProps: [b.plate] });
