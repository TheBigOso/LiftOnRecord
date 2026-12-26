// Cable Single Arm High Scapula Row: seated tall on a box
// facing a high pulley set in front and above, feet flat on the floor (planted leg contacts), left hand on the hip. The
// right hand holds a D-handle (neutral grip) with the arm long, reaching up and forward along the cable. The arm stays
// straight: only the shoulder blade moves, drawing back and down from a forward, lifted reach, so the handle travels a
// few centimetres; then it lets the shoulder blade glide forward and up again. A scapular retraction drill for the mid
// and lower trapezius and rhomboids. authoredSide 'right'. Family build/families/b8-33.js (scapRow).
const P = require('./families/b8-33');

const ID = 'cable-single-arm-high-scapula-row';
const meta = P.meta({
  id: ID, name: 'Cable Single Arm High Scapula Row', url: '',
  aliases: ['Single-arm high cable scapular retraction', 'One-arm high pulley scap row', 'Straight-arm high cable shoulder blade pull'],
  bodyPart: 'Back (mid and lower trapezius, rhomboids)', secondary: ['Shoulders (rear)'], equipment: ['Cable machine (high pulley)', 'D-handle', 'Box seat'],
  mechanics: 'Isolation (shoulder blade)', plane: 'Sagittal', uni: true,
  muscles: { target: ['rhomboids_midtrap_r'], synergist: ['lats_r', 'post_deltoid_r'], stabilizer: ['forearm_flexors_r', 'core', 'obliques*', 'triceps_r'] },
  notes: { rhomboids_midtrap_r: 'Prime movers: draw the shoulder blade back and down toward the spine.', lats_r: 'Help draw the shoulder blade down.', post_deltoid_r: 'Holds the arm in line with the cable.', forearm_flexors_r: 'Grip the handle.', core: 'Holds the trunk still so only the shoulder blade moves.', obliques: 'Stop the trunk turning toward the pulley.', triceps_r: 'Keeps the elbow straight.' },
  breathing: ['Breathe out as the shoulder blade draws back, breathe in as it glides forward.', 'About 1 s back, 1 s hold, 1.5 s forward'],
  rx: ['2-3', '12-15', '1-1-1.5-0.5 (pull-hold-return-pause, seconds)', '2-3 times a week', 'Longer holds, then load'],
  phases: [
    ['setup', 'Shoulder blade forward', 0.5, 'Sit tall facing a high pulley, feet flat, left hand on the hip. Hold the handle in the right hand with the arm long toward the pulley, letting the shoulder blade glide forward and up.'],
    ['pull', 'Draw the blade back', 1.0, 'Breathe out and draw the shoulder blade back and down without bending the elbow.'],
    ['hold', 'Squeeze', 1.0, 'Hold the shoulder blade back and down; arm still straight.'],
    ['return', 'Glide forward', 1.5, 'Breathe in and let the shoulder blade glide forward and up under control.'],
    ['reset', 'Reach', 0.5, 'Short pause in the reach, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Bending the elbow to row', 'Keep the arm straight; only the shoulder blade moves.'], ['Shrugging up', 'Draw the blade down as well as back.'], ['Leaning the trunk back', 'Sit tall and keep the trunk still.'], ['Rushing the return', 'Let the blade glide forward over about 1.5 s.']],
  kin: [['Shoulder blade', 'Retracts and depresses a few centimetres; the scapula moves through a measurable range with arm motion (Ludewig 2004)', ['ludewig2004']], ['Elbow flexion', 'Nearly straight, held (clinical opinion)'], ['Shoulder elevation', 'Arm in line with the cable, about 130-140 degrees, held (clinical opinion)'], ['Cable', 'High pulley in front and above (clinical opinion)'], ['Tempo', 'Slow with a hold (clinical opinion)']],
  sources: ['ludewig2004', 'ekstrom2003'],
  safety: { cautions: ['Neck tension: lower the load and think shoulder down.'], modify: ['Standing version if no seat.'], regressions: ['Lighter stack.', 'Band scapular retraction.'], progressions: ['3 s hold.', 'Slower return.'] },
  measure: ['trunkFlexion', 0, 30], cameraOver: { threeQuarter: { yaw: 30, pitch: 12, label: '3/4' } },
});
const b = P.seatBox({ feet: 'floor', stance: 16, seatH: 46 });
P.scapRow({ ID, meta, b, up: 50, dist: 110, sc0: [14, 12], sc1: [-14, -6], seat: true });
