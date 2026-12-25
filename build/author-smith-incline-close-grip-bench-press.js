// Smith Incline Close grip Bench Press: the incline
// close-grip press (b5-bbpress.js lyingPress: back pad at 30 degrees, buttocks in the crease, 36 cm between the bar grips,
// elbows tucked about 22 degrees, bottom on the upper chest 18 cm toward the feet from the shoulder joints) with a vertical
// Smith bar path through the touch point. Pegs 5 cm under the top, safety stops 4 cm under the chest touch. Bilateral.
const G = require('./families/gear-g3lower');
G.smithPressAuthor('smith-incline-close-grip-bench-press', { angle: 30, GW: 36, bottomDX: 18, flare: 22, dip: 38, foreW: 1.0, wristBot: -15, wristTop: -8, baseId: 'barbell-incline-close-grip-bench-press', where: 'on the upper chest (bar resting on the rig chest shapes)' });
