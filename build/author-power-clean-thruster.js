// Power Clean Thruster:
// a power clean followed by a thruster. From the floor, feet about hip width (toes out 15 degrees, planted; heels
// rise in the jump), overhand grip just outside the shoulders (58 cm between the handle centres): first pull with the back
// angle held, jump and shrug, pull under and catch the bar on the front of the shoulders in a quarter squat, stand; then a
// front squat to about parallel and one drive up, pressing the bar overhead to locked arms as the legs straighten. Lowered
// to the shoulders, then in front of the chest and waist to the hang and to the floor.
// b8-16.js cleanThruster(): the b6-02.js oly() kit (both arms solved onto the bar at every key and in-between key on one
// continuous branch) with the clean of author-barbell-clean-and-jerk.js and the thruster of
// author-barbell-squat-to-shoulder-press.js. Bilateral.
const P8 = require('./families/b8-16');
const meta = require('./meta/power-clean-thruster.json');
P8.cleanThruster(meta, { id: 'power-clean-thruster', label: 'Power Clean Thruster', deep: false });
