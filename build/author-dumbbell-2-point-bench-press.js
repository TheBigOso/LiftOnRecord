// Dumbbell 2 Point Bench Press.
// Read as the feet-up bench press: two points of support (head and upper back, glutes), both legs lifted with the hips and
// knees bent about 90 degrees. Otherwise as the 3 point press (author-dumbbell-3-point-bench-press.js). Bilateral.
const M = require('./families/b7-13');
const P = require('./author-dumbbell-3-point-bench-press');
P.build(M.meta(P.spec(true)), { lift: ['r', 'l'] });
