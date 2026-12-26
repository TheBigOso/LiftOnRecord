// Cable One Arm Neutral Grip Biceps Curl:
// the standing one-arm cable curl of author-cable-one-arm-biceps-curl.js
// (facing a low pulley, feet hip width and planted, left hand on the hip, upper arm pinned at the side) with a neutral,
// hammer grip: the palm faces the body and the thumb points forward and up through the whole curl (forearm rotation held at
// 90 degrees of pronation from palm-up, so the D-handle stands vertical in the fist). Elbow from nearly straight to about
// 135 degrees and back. Authored right (the player mirrors the tower for the left clip). Family build/families/b8-29.js.
const F = require('./families/b8-29');
const meta = F.meta('cable-one-arm-biceps-curl', {
  id: 'cable-one-arm-neutral-grip-biceps-curl', name: 'Cable One Arm Neutral Grip Biceps Curl', url: '',
  aliases: ['Cable one-arm hammer curl', 'Single-arm neutral-grip cable curl', 'Cable hammer curl, one arm'],
  cues: [
    'Stand tall facing a low pulley, feet hip width, knees soft, left hand on the hip. Hold the D-handle in the right hand with the palm facing your thigh, thumb forward, arm long.',
    'Keep the upper arm pinned at your side and curl the handle up, thumb leading, palm still facing in.',
    'Squeeze at the top for a moment; the elbow stays by the ribs.',
    'Lower slowly to a nearly straight arm without letting the wrist turn.',
    'Reset the posture at the bottom and repeat; switch arms after the set.',
  ],
  mistakes: [['Turning the palm up as you curl', 'Keep the thumb pointing up the whole way: the grip stays neutral.'], ['Elbow drifting forward', 'Pin the upper arm to the side.'], ['Swinging the trunk', 'Lighter weight; brace and keep the hips still.'], ['Bending the wrist', 'Keep the wrist straight in line with the forearm.']],
});
const m = meta.exercise;
m.muscles.synergist = ['forearm_flexors_r', 'forearm_extensors_r'];
m.muscles.stabilizer = m.muscles.stabilizer.filter((x) => x !== 'forearm_extensors_r');
m.muscleNotes = Object.assign({}, m.muscleNotes, { biceps_r: 'Bends the elbow; the neutral grip shares the work with the other elbow flexors (brachialis and brachioradialis, not drawn).', forearm_flexors_r: 'Grip the handle.', forearm_extensors_r: 'The brachioradialis lies with this group: it works hard in the neutral grip.' });
const fr = m.kinematics.find((k) => k.measure === 'Forearm rotation'); if (fr) { fr.norm = 'Neutral (palm facing the body) through the whole curl (common coaching)'; fr.sources = []; }
require('fs').writeFileSync(require('path').join(__dirname, 'meta/cable-one-arm-neutral-grip-biceps-curl.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = F.rebaseFrom('cable-one-arm-biceps-curl', meta);
F.setCh(ex, 'wrist_r', 'pron', 90);
F.K9.setKin(ex, 'Forearm rotation', 'setup', 'Neutral: palm facing the thigh, thumb forward'); F.K9.setKin(ex, 'Forearm rotation', 'peak', 'Unchanged (90° from palm-up), handle vertical in the fist');
F.finishVariant(ex, 'Cable One Arm Neutral Grip Biceps Curl');
