// Machine Belt Romanian Deadlift (straight bar): the
// authored barbell stiff-legged / Romanian deadlift (knees soft and fixed, hips hinge back, bar lowered to mid-shin along
// the legs with a flat back) done on a plate-loaded belt squat machine with a short straight bar hooked to the lever end
// (prop kind 'lever_machine', calf_raise preset re-fitted, end kind 'handles' with a cross bar between the grips). Dense
// keys, each root shifted fore-aft over the planted feet so the grips stay on the lever arc. Bilateral.
// Family build/families/b7-02.js barLever (gear-g3lower.js leverFromBase).
const F = require('./families/b7-02');
F.barLever('lever-belt-romanian-deadlift-straight-bar', 'barbell-stiff-legged-deadlift', { grip: 'bar', handleZ: 25, fit: { x: [40, 160], y: [-60, 20] } });
