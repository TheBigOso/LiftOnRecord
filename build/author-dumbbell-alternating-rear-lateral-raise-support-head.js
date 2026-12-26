// Dumbbell Alternating Rear Lateral Raise (support head).
// Standing bent over facing a steep incline bench (pad about 70 degrees), flat back, knees soft,
// forehead resting on the top of the pad; dumbbells hang under the shoulders with an overhand grip (palms facing back).
// The right arm sweeps out to the side (elbow soft and fixed) until level with the back, palm ending down, squeezes and
// lowers; then the left. Family build/families/b8-43-rear.js. Bilateral, alternating.
const { rearMeta } = require('./families/b8-43-rearmeta');
const R = require('./families/b8-43-rear');
R.build(rearMeta({ id: 'dumbbell-alternating-rear-lateral-raise-support-head', name: 'Dumbbell Alternating Rear Lateral Raise (support head)',
  url: '', grip: 'overhand',
  aliases: ['Head-supported alternating rear delt raise', 'Alternating bent-over rear lateral raise, overhand grip, head supported'] }), 'overhand');
