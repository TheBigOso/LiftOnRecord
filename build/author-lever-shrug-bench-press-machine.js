// Machine Shrug (Bench Press Machine): a standing
// shrug using the lever of a plate-loaded press machine as the load: standing between the lever's handles, arms long by
// the sides with a neutral grip on fore-aft handles beside the hips (prop kind 'lever_machine', type calf_raise re-fitted
// as the press machine's single lever with handles, pivot behind the athlete at about hand height). The body motion is the
// authored trap bar standing shrug (shoulders lifting straight up toward the ears, arms straight), resampled densely; the
// lever end follows the midpoint of the hands and each key's root is shifted slightly so it stays exactly on its arc.
// Bilateral. Family gear-g3lower.js leverFromBase; meta from the trap bar shrug (b7-01 metaFrom).
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'lever-shrug-bench-press-machine', name: 'Machine Shrug (Bench Press Machine)', base: 'trap-bar-standing-shrug',
  url: '',
  aliases: ['Standing shrug on a press machine', 'Lever machine shrug (neutral handles)', 'Plate-loaded lever shrug'],
  cues: ['Stand between the lever handles, feet hip width; hold the handles beside the hips with a neutral grip, arms long, chest tall.',
    'Breathe out and lift the shoulders straight up toward the ears; the lever rises with the hands.',
    'Pause at the top for a second; arms stay straight.',
    'Breathe in and lower slowly to a full stretch.',
    'Stay tall and repeat; let the lever down onto its stops at the end.'],
  set: {
    'exercise.equipment': ['Plate-loaded press machine (lever with handles)', 'Weight plates'],
    'exercise.safety.cautions': ['Set the lever so the handles start at about hip height with the arms long.', 'Return the lever to its stops after the set.', 'Stop if neck pain, tingling or headache occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Dumbbell shrug.', 'Lighter plates.'],
  },
});
const G = require('./families/gear-g3lower');
G.leverFromBase('lever-shrug-bench-press-machine', 'trap-bar-standing-shrug', {
  type: 'calf_raise', follow: { grip: 'handle' }, pivotRel: [-+(process.env.PX ?? 95), +(process.env.PY ?? 0)],
  params: { armZ: 44, endKind: 'handles', endSize: [14, 1.8], endRot: [0, 90, 0], handleZ: 31, pads: [], range: [-25, 25] },
  skipClear: /^(hand|thumb|forearm)_/, correct: false,
});
