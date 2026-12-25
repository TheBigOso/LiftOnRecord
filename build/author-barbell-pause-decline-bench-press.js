// Barbell Pause Decline Bench Press:
// barbell bench press on a 20-degree decline bench (gear pack decline_bench), head at the low end, knees bent
// about 90 degrees with the feet hooked under the ankle roller (planted contacts), shoulder blades drawn back. Overhand
// grip 78 cm between the handle centres. The bar lowers from straight arms over the shoulders to the lower chest, pauses
// there for about a second (dead stop, the bar resting lightly), then is pressed back up. Bench-press stands at the head
// end. Bilateral. Families b8-40.js declineBase (the smith-decline-bench-press lying base), b5-bbpress.js lyingPress,
// b7-11.js benchFinish.
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const FB = require('./families/b8-40');
const meta = require('./meta/barbell-pause-decline-bench-press.json');
const GW = 78, base = FB.declineBase();
const P = F.lyingPress(meta, { base, GW, bottomDX: 12, flare: 55, dip: 30, foreW: 1.2, wristBot: -20, wristTop: -10, touch: 0.5, settleDY: 0.3 });
K.benchFinish(meta, P, { GW, planted: ['leg_r', 'leg_l'], rows: (set) => {
  set('Bench angle', 'setup', `${base.angle}° decline, head at the low end, feet under the roller`); set('Bench angle', 'peak', 'Unchanged; the bar rests on the lower chest for about 1 s each rep');
} });
