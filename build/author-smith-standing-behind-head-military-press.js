// Smith Standing Behind Head Military Press:
// standing tall under the Smith bar (feet hip width and planted, knees soft), chin slightly tucked. The vertical rails run
// 3 cm behind the back of the head, so the bar travels straight down behind the head to about the base of the skull (the
// lowest height where the bar clears the head, neck and traps by 1 cm) and back up to nearly straight arms. Wide overhand
// grip (78 cm between the bar grips), elbows out to the sides under the bar at the bottom. The standing twin of
// author-smith-behind-neck-press.js (seated). Keys bottom to top, densified onto the rails. Bilateral. Family b8-01.js
// overheadSmith (side 'back').
const X = require('./families/b8-01');
X.meta({
  id: 'smith-standing-behind-head-military-press', name: 'Smith Standing Behind Head Military Press', base: 'smith-behind-neck-press',
  url: '',
  aliases: ['Smith machine standing behind-the-neck press', 'Standing Smith behind-the-head press'],
  set: { 'exercise.equipment': ['Smith machine'], 'exercise.secondaryBodyParts': ['Upper arms (triceps)', 'Upper back (trapezius)', 'Core'] },
  cues: ['Stand tall under the Smith bar so it runs just behind the head; feet hip width, knees soft, glutes and abs braced. Wide overhand grip, turn the bar off the pegs and hold it overhead with the arms nearly straight.', 'Breathe in and lower the bar behind the head, elbows out to the sides and under the bar, chin slightly tucked so the bar passes clear.', 'Stop with the bar at about the base of the skull, upper arms about level; do not drop it onto the neck.', 'Breathe out and press straight up the rails to nearly straight arms without leaning back.', 'Hold the top briefly, re-brace, go again; after the last rep turn the bar back onto the pegs.'],
  mistakes: [['Leaning back or arching the low back', 'Squeeze the glutes and brace the abs; ribs down.'], ['Dropping the bar onto the neck', 'Stop at the base of the skull; set the safety stops there.'], ['Elbows drifting forward', 'Keep the elbows under the bar and out to the sides.'], ['Head pushed too far forward', 'Tuck the chin just enough for the bar to pass.']],
});
X.overheadSmith('smith-standing-behind-head-military-press', { GW: 78, side: 'back' });
