// Bodyweight Balance Squat with Pillow: both feet
// on one oval air pillow (balance cushion, 6 cm high), feet hip width, arms forward; slow squat to thighs about parallel,
// stand. Bilateral. Family b7-34-squat.js (squat.js author lifted onto the pillow; src/gear/b7-34-pad.js draws it).
const B = require('./families/b7-34');
const H = 6;
require('./families/b7-34-squat').squatOn('bodyweight-balance-squat-with-pillow', {
  stance: 13, toe: 10, kneeBottom: 105, h: H, on: 'an air pillow', depthLabel: '(thighs about parallel)',
  pads: () => [B.pad('pillow', 6, 0, [40, H, 60], 'pillow')],
});
