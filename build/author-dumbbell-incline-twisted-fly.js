// Dumbbell Incline Twisted Fly:
// back pad at 30 degrees, seat flat, upper back and head on the pad, feet planted. The dumbbells start over the upper chest
// with a pronated grip (palms toward the feet, handles in line); the arms open in a wide arc with a soft fixed elbow bend
// and the handles turn to neutral by mid-arc (palms up in the stretch); the reverse on the way up. Bilateral. Family
// b8-21-chest.js twistFly (b3-chest flyPath with the handle axis turning).
const C = require('./families/b8-21-chest');
C.twistFly(require('./meta/dumbbell-incline-twisted-fly.json'), { angle: 30, topOut: +(process.env.TO ?? 0.22), label: 'Dumbbell Incline Twisted Fly' });
