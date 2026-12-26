// Machine Belt Sumo Deadlift (V bar): the authored sumo
// deadlift (wide stance, toes out, knees pushed out, hips sitting down and back, hands together between the legs) done on a
// plate-loaded belt squat machine with a close neutral-grip handle (V-handle) hooked to the lever end (prop kind
// 'lever_machine', calf_raise preset re-fitted, end kind 'handles': two short fore-aft grips 8 cm apart). The pivot is put
// far in front so the lever turns little and the handle stays nearly level in the hands. Dense keys, each root shifted
// fore-aft over the planted feet so the grips stay on the lever arc. Bilateral.
// Family build/families/b7-02.js barLever (gear-g3lower.js leverFromBase).
const F = require('./families/b7-02');
F.barLever('lever-belt-sumo-deadlift-v-bar', 'dumbbell-sumo-deadlift', { grip: 'handle', what: 'V-handle', handleZ: 3.9, handleLen: 12, handleRot: [90, 85, 0], plateAt: 0.75, fit: { x: [150, 300], y: [-100, 40] } });
