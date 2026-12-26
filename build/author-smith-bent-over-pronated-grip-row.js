// Smith Bent Over Pronated Grip Row:
// feet hip width and planted, soft knees, hip hinge with a flat back to
// about 35 degrees above level; overhand grip a little wider than the shoulders (50 cm between the handle centres) on the
// Smith bar, which hangs from straight arms in front of the knees and is rowed up the guide rails to the lower chest /
// upper belly, elbows travelling back and a little out (about 45 degrees from the trunk), shoulder blades squeezing; pause,
// lower slowly. The hinge is held still. Built from the free-bar overhand row (author-barbell-bent-over-wide-grip-row.js
// at a 50 cm grip) turned into a Smith move: rail line fitted to the bar path, every key corrected so the hands' midpoint
// sits on it (build/families/b8-29.js smithRow on gear-g3lower smithify, mode 'arms'). Bilateral.
const F = require('./families/b8-29');
F.smithRow({
  id: 'smith-bent-over-pronated-grip-row', name: 'Smith Bent Over Pronated Grip Row', url: '',
  aliases: ['Smith machine bent-over row', 'Smith overhand row', 'Smith machine pronated row'], gw: 50, ez: 12,
  cues: [
    'Set the pegs at about knee height. Overhand grip a little wider than the shoulders, turn the bar off the pegs, knees soft, hinge until the trunk is about 30-40 degrees above the floor, back flat, bar hanging under the shoulders.',
    'Drive the elbows back and a little out and pull the bar up the rails to the lower chest.',
    'Squeeze the shoulder blades together for a moment; the trunk stays still.',
    'Lower the bar slowly down the rails to straight arms.',
    'Keep the hinge and the brace; start the next rep without standing up. After the last rep stand up and turn the bar back onto the pegs.',
  ],
  mistakes: [['Standing up and heaving the bar', 'Fix the trunk angle; lighten the load until it stays still.'], ['Shrugging the bar up', 'Keep the shoulders away from the ears and pull with the elbows.'], ['Elbows flared straight out to the sides', 'Keep them about 45 degrees from the body.'], ['Rounding the back', 'Chest proud, brace, hinge only as far as a flat back allows.']],
  elbowNorm: 'Overhand grip a little wider than the shoulders, elbows about 45 degrees from the trunk at the top (common coaching; Lehman 2004 compared grips in lat exercises)',
});
