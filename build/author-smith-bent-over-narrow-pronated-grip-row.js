// Smith Bent Over Narrow Pronated Grip Row:
// feet hip width and planted, soft knees, hip hinge with a flat back to
// about 35 degrees above level; overhand grip with the hands close together, narrower than the shoulders (32 cm between
// the handle centres), on the Smith bar. The bar hangs from straight arms in front of the knees and is rowed up the rails
// to the upper belly with the elbows travelling back close to the sides, shoulder blades squeezing; pause, lower slowly.
// The hinge is held still. Built from the free-bar overhand row (author-barbell-bent-over-wide-grip-row.js at a 32 cm
// grip) turned into a Smith move (build/families/b8-29.js smithRow on gear-g3lower smithify, mode 'arms'). Bilateral.
const F = require('./families/b8-29');
F.smithRow({
  id: 'smith-bent-over-narrow-pronated-grip-row', name: 'Smith Bent Over Narrow Pronated Grip Row', url: '',
  aliases: ['Smith close-grip overhand row', 'Smith machine narrow-grip bent-over row', 'Smith narrow pronated row'], gw: 32, ez: 6, up: 0.5,
  pathLabel: 'Bar to the upper belly',
  cues: [
    'Set the pegs at about knee height. Overhand grip with the hands a little narrower than the shoulders, turn the bar off the pegs, knees soft, hinge until the trunk is about 30-40 degrees above the floor, back flat, bar hanging under the shoulders.',
    'Drive the elbows back close to the sides and pull the bar up the rails to the upper belly.',
    'Squeeze the shoulder blades together for a moment; the trunk stays still.',
    'Lower the bar slowly down the rails to straight arms.',
    'Keep the hinge and the brace; start the next rep without standing up. After the last rep stand up and turn the bar back onto the pegs.',
  ],
  mistakes: [['Standing up and heaving the bar', 'Fix the trunk angle; lighten the load until it stays still.'], ['Wrists bending back on the narrow grip', 'Keep the wrists straight, knuckles down.'], ['Elbows flaring out', 'Keep the elbows brushing the sides.'], ['Rounding the back', 'Chest proud, brace, hinge only as far as a flat back allows.']],
  elbowNorm: 'Narrow overhand grip keeps the elbows close to the trunk (common coaching; Lehman 2004 compared grips in lat exercises)',
  latNote: 'Pull the elbows back close to the body; the narrow grip keeps the arm path tight.',
});
