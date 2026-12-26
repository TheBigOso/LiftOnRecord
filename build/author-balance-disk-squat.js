// Balance Disk Squat: one balance disk (33 cm,
// 5 cm high) under each foot, feet about shoulder width, arms forward; slow squat to thighs about parallel, stand.
// Bilateral. Family b7-34-squat.js (squat.js author lifted onto the disks; src/gear/b7-34-pad.js draws the disks).
const B = require('./families/b7-34');
const H = 5;
require('./families/b7-34-squat').squatOn('balance-disk-squat', {
  kneeBottom: 105, h: H, on: 'two balance disks', depthLabel: '(thighs about parallel)',
  pads: (st) => [B.pad('disk_r', 6, st + 1, [33, H, 33], 'disk'), B.pad('disk_l', 6, -st - 1, [33, H, 33], 'disk')],
});
