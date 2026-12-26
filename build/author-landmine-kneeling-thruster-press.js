// Landmine Kneeling Thruster Press:
// tall kneeling on a pad facing a landmine pivot, both hands on the end of the sleeve (right hand at the end,
// left hand just behind it) in front of the chest. Sit the hips back toward the heels (thighs tilting back about 32 degrees
// over the planted knees, the trunk leaning a little forward), then drive the hips forward to tall kneeling and use that
// drive to press the bar end up and forward along its arc to long arms; lower it back to the chest.
// b8-16.js landmineKneelPress(): b5-misc.js tallKneel base, both hands solved on the sleeve at every key (the bar end on
// its sphere about the pivot, the sleeve pointing at the pivot), as author-landmine-kneeling-180s.js. Bilateral.
process.env.RX = process.env.RX ?? '-1'; // a little short of full reach at the top keeps the back hand on the sleeve
const P8 = require('./families/b8-16');
const meta = require('./meta/landmine-kneeling-thruster-press.json');
P8.landmineKneelPress(meta, { id: 'landmine-kneeling-thruster-press', label: 'Landmine Kneeling Thruster Press', sit: 32 });
