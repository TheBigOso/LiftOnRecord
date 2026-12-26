// Dumbbell Contralateral Glute Bridge Single Arm Chest Press.
// Single-leg glute bridge on the left foot, the right leg held straight in line with the left
// thigh, while the right arm (opposite the working leg) presses a dumbbell from the floor; the free left arm rests on the
// floor out to the side. Builder shared with author-dumbbell-glute-bridge-single-arm-chest-press.js. Authored right.
const M = require('./families/b7-13');
const P = require('./author-dumbbell-glute-bridge-single-arm-chest-press');
P.build(M.meta(P.spec(true)), { contra: true });
