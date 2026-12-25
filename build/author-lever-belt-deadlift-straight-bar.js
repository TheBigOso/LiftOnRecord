// Machine Belt Deadlift (straight bar): the authored
// conventional barbell deadlift (pull from mid-shin to standing, flat back, then lower) done on a plate-loaded belt squat
// machine with a short straight bar hooked to the lever end (prop kind 'lever_machine', calf_raise preset re-fitted, end
// kind 'handles' with a cross bar between the grips). The lever pivots low in front of the athlete; the base loop is
// resampled densely and each key's root is shifted fore-aft over the planted feet so the grips stay on the lever arc.
// Bilateral. Family build/families/b7-02.js barLever (gear-g3lower.js leverFromBase).
const F = require('./families/b7-02');
F.barLever('lever-belt-deadlift-straight-bar', 'barbell-deadlift', { grip: 'bar', handleZ: 27, fit: { x: [40, 260], y: [-60, 60] },
  edit: (ex) => { F.kinRow(ex, 'Bar path', 'Bar on the lever end in front of the shins at the start', 'Bar rises close to the legs on the lever arc to the hips at lockout'); } });
