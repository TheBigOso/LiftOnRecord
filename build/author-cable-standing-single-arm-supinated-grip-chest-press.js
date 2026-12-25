// Cable Standing Single Arm Supinated Grip Chest Press:
// standing facing away from a cable tower, feet about hip
// width and planted, knees soft, a slight forward lean with the trunk braced. One D-handle in the right hand on a cable
// from a pulley at about shoulder height behind on the right, held with an underhand grip (palm up). From the arm extended
// in front of the chest the handle comes back to the side of the chest (elbow back and down), pause, then presses forward;
// the left hand rests on the hip. Built from the two-arm standing cable chest press (author-cable-standing-chest-press.js:
// same stance, lean, arm path and timing) with the left tower and handle removed, the left arm parked on the hip (the
// hand-on-hip channels of author-cable-one-arm-biceps-curl.js) and the right forearm turned palm up (wrist pronation
// 160 degrees less than the pronated base). Authored right (the player mirrors it). Family build/families/b8-29.js.
const F = require('./families/b8-29');
const meta = F.meta('cable-standing-chest-press', {
  id: 'cable-standing-single-arm-supinated-grip-chest-press', name: 'Cable Standing Single Arm Supinated Grip Chest Press', url: '',
  aliases: ['Standing one-arm underhand cable chest press', 'Single-arm reverse-grip cable press', 'Cable one-arm supinated chest press'],
  oneSide: true, exercise: { laterality: 'Unilateral', authoredSide: 'right', equipment: ['Cable machine (one tower)', 'D-handle'] },
  cues: [
    'Stand facing away from the tower, the pulley at shoulder height behind you on the right; D-handle in the right hand, palm up, arm pressed out in front of the chest. Feet hip width, knees soft, lean forward slightly, left hand on the hip.',
    'Breathe in and let the handle come back to the side of the chest, elbow travelling back and down, palm still up.',
    'Pause with the hand beside the chest; trunk braced and square.',
    'Breathe out and press the handle forward to a long arm without twisting.',
    'Hold the arm long for a moment, then repeat; switch arms after the set.',
  ],
  mistakes: [['Twisting the trunk toward the pressing arm', 'Brace the trunk and keep both shoulders square; lighten the weight.'], ['Letting the wrist bend back under the handle', 'Keep the wrist straight, palm up.'], ['Elbow flaring out to the side', 'With the palm up, keep the elbow close and travelling back and down.'], ['Stepping or leaning back into the cable', 'Keep the slight forward lean and the feet planted.']],
});
meta.exercise.muscles.stabilizer = [...new Set([...meta.exercise.muscles.stabilizer, 'obliques_l'])];
if (!meta.activation.obliques_l) meta.activation.obliques_l = meta.activation.core;
meta.exercise.muscleNotes = Object.assign({}, meta.exercise.muscleNotes, { pec_r: 'Presses the arm forward; the underhand grip keeps the elbow close and favours the upper fibres.', biceps_r: 'Helps hold the palm up.', obliques_l: 'Resists the twist of the one-sided cable.' });
const g = meta.exercise.kinematics.find((k) => k.measure === 'Grip'); if (g) { g.norm = 'Supinated (palm up) on a D-handle (common coaching)'; g.sources = []; }
require('fs').writeFileSync(require('path').join(__dirname, 'meta/cable-standing-single-arm-supinated-grip-chest-press.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = F.rebaseFrom('cable-standing-chest-press', meta);
ex.props = ex.props.filter((p) => !/_l$/.test(p.id));
const curl = F.read('cable-one-arm-biceps-curl').poses.bottom.ch;
for (const p of Object.values(ex.poses)) for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) p.ch[j] = JSON.parse(JSON.stringify(curl[j]));
F.setCh(ex, 'wrist_r', 'pron', (v) => Math.round((v - 160) * 10) / 10);
F.K9.setKin(ex, 'Grip', 'setup', 'Right palm up on the D-handle; left hand on the hip'); F.K9.setKin(ex, 'Grip', 'peak', 'Unchanged (forearm turned 160° from the pronated grip)');
const fl = ex.exercise.kinematics.find((k) => k.measure === 'Elbow flare'); if (fl) fl.peak = `${fl.peak} (right arm)`;
{ const tw = ex.props.find((p) => p.id === 'tower_r'); F.K9.setKin(ex, 'Cable', 'setup', `One pulley ${tw.anchor[1]} cm high, ${-tw.anchor[0]} cm behind the hips and ${tw.anchor[2]} cm to the right`); F.K9.setKin(ex, 'Cable', 'peak', `Cable clear of the body by at least ${F.cableProbe(ex, { skip: /^(hand|thumb|forearm)_r$/ }).d} cm (it leaves the fist along the forearm)`); }
F.finishVariant(ex, 'Cable Standing Single Arm Supinated Grip Chest Press', { cableSkip: /^(hand|thumb|forearm)_r$/ });
