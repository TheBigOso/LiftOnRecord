// Hack One Leg Calf Raise: standing calf raise on a hack squat sled, back pad reclined 30 degrees, the right foot only (left knee bent, foot held off the block) (prop kind
// 'sled', type hack_squat, src/gear/g3lower-sled.js). Back on the carriage pad, shoulders under the shoulder pads, hands on
// the carriage handles; the ball of each working foot on the rear edge of a short flat foot block, heel hanging free. The
// knees stay nearly straight and the trunk keeps its recline: each foot pivots about a fixed point under its ball, from
// flat up onto the toes, then down into a stretch below the block, and back; the hips ride along the rails so the knee
// angle stays the same and the carriage follows the top of the shoulders. Family build/families/b8-04.js hackCalf.
const F = require('./families/b8-04');
F.hackCalf(require('./meta/hack-one-leg-calf-raise.json'), { lean: 30, beta: 32, PY: 20, legs: 'r' });
