// Landmine Kneeling Squeeze Press:
// tall kneeling on a pad facing a landmine pivot, both hands wrapped around the end of the sleeve (right hand at the end,
// left hand just behind it) and squeezing it in front of the chest, elbows down. Press the bar end up and forward along
// its arc until the arms are long, then lower it back to the chest; hips stay over the knees, glutes tight.
// b8-16.js landmineKneelPress(): b5-misc.js tallKneel base, both hands solved on the sleeve at every key (the bar end on
// its sphere about the pivot, the sleeve pointing at the pivot), as author-landmine-kneeling-180s.js. Bilateral.
const P8 = require('./families/b8-16');
const meta = require('./meta/landmine-kneeling-squeeze-press.json');
P8.landmineKneelPress(meta, { id: 'landmine-kneeling-squeeze-press', label: 'Landmine Kneeling Squeeze Press', sit: 0 });
