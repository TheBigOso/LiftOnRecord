// Smith Rack Pull: the authored free-barbell module
// barbell-rack-pull turned into a Smith machine move (gear-g3lower.js smithify, mode 'arms'): the guide-rail line is fitted
// to the free-bar path and every dense key is corrected so the hands' midpoint sits on the rail line. The Smith safety stops
// replace the rack pins: they sit right under the lowest bar height (just below the knees), so each rep starts and ends
// with the bar resting on them. Same body motion, timing, stance and grip as the base otherwise. Bilateral.
const G = require('./families/gear-g3lower');
const X = require('./families/b8-01');
X.meta({
  id: 'smith-rack-pull', name: 'Smith Rack Pull', base: 'barbell-rack-pull',
  url: '',
  aliases: ['Smith machine rack pull', 'Smith pin pull', 'Smith partial deadlift'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'exercise.safety.cautions': ['Set both safety stops to the same height, just below the knees, and check the bar rests squarely on them.', 'Heavy rack pulls load the spine; build up gradually and keep the back flat.', 'The rails fix the bar path: stand so the bar slides up the thighs without dragging or drifting away.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Grip: lifting straps for heavy sets.', 'Higher safety stops for a shorter range.'],
  },
  cues: ['Safety stops just below the knees with the bar resting on them. Feet hip width under the bar, overhand grip just outside the thighs, hips back, flat back, shoulders over the bar.', 'Push the floor away and drive the hips forward; the bar slides straight up the rails along the thighs.', 'Stand tall with the glutes squeezed; do not lean back or shrug.', 'Push the hips back and lower the bar down the thighs under control.', 'Set the bar quietly on the safety stops, keep the brace, and reset.'],
  mistakes: [['Leaning back at lockout', 'Finish tall with the glutes squeezed, ribs down.'], ['Rounding the back', 'Brace and keep the chest proud before the bar leaves the stops.'], ['Standing too far from the bar', 'Line the feet up so the rails run over mid-foot and the bar brushes the thighs.'], ['Bouncing off the safety stops', 'Set the bar down quietly and reset each rep.']],
});
G.smithAuthor('smith-rack-pull', 'barbell-rack-pull', { mode: 'arms', safetyDrop: 0.5, fail: { barBody: -0.5 } });
