// Batch 8, package b8-14: the compact meta specs (see b8-14-meta.js). Each names its model module.
const { spec } = require('./b8-14-meta');
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';

spec({
  id: 'barbell-standing-close-grip-curl', model: 'barbell-standing-wide-grip-biceps-curl', name: 'Barbell Standing Close Grip Curl',
  aliases: ['Close-grip barbell curl', 'Narrow-grip barbell curl', 'Standing close-grip biceps curl'],
  url: '', bodyPart: 'Biceps',
  rx: { load: 'Barbell load is user-chosen: about what you curl with a shoulder-width grip or a little less; no swing, about 2 reps in reserve.' },
  cues: ['Stand tall, underhand grip with the hands about a fist width inside the shoulders, bar resting on the thighs, elbows at the sides.', 'Curl the bar up in an arc, elbows pinned to the sides.', 'Squeeze the biceps at the top without letting the elbows drift forward.', 'Lower slowly to straight arms.', 'Arms long, stay tall, start the next rep without a swing.'],
  labels: ['Bar on the thighs, close grip'],
  notes: { biceps: 'Bends the elbows against the bar; the close grip is often felt more in the long (outer) head.' },
  mistakes: [['Swinging the trunk', 'Stay tall with the glutes squeezed; lighten the bar.'], ['Elbows flaring out', 'Keep the elbows at the sides; the forearms angle in a little toward the hands.'], ['Wrists curling in at the top', 'Keep the wrists straight and in line with the forearms.'], ['Half reps', 'Lower all the way to straight arms each rep.']],
  safety: { cautions: ['Close grips can strain the wrists; turn the hands a little or use an EZ bar if they ache.', 'Keep the trunk still; do not swing the bar up.', STOP], modify: ['Wrist discomfort: EZ bar close-grip curl.'], regressions: ['Dumbbell biceps curl.', 'Band biceps curl.'], progressions: ['Slower lowering (3-4 s).', 'Pause halfway up.', 'Heavier bar in small steps.'] },
  kin: [['Upper arm from the trunk line (sagittal)', 'Elbows at the sides; the hands sit a little inside the elbows (clinical opinion)']],
});

spec({
  id: 'ez-barbell-reverse-grip-curl', model: 'ez-barbell-curl', name: 'EZ Barbell Reverse Grip Curl',
  aliases: ['EZ bar reverse curl', 'Overhand EZ bar curl', 'Pronated EZ curl'],
  url: '', bodyPart: 'Forearms', secondaryBodyParts: ['Upper arms (biceps)'],
  muscles: { target: ['forearm_extensors*', 'biceps*'], synergist: [], stabilizer: ['forearm_flexors*', 'ant_deltoid*', 'upper_traps*', 'core'] },
  notes: { forearm_extensors: 'Hold the wrists straight against the overhand bar; the brachioradialis does much of the elbow bending in a reverse curl (Marcolin 2018).', biceps: 'Helps bend the elbows, less than in an underhand curl because the forearms are turned down.', forearm_flexors: 'Grip the bar.', ant_deltoid: 'Holds the upper arms still at the sides.', upper_traps: 'Steady the shoulders; do not shrug.', core: 'Keeps the trunk still, no swing.' },
  rx: { load: 'Barbell load is user-chosen: clearly lighter than an underhand EZ curl; no swing, about 2 reps in reserve.' },
  cues: ['Stand tall, overhand grip on the inner bends of the EZ bar, bar resting on the thighs, elbows at the sides.', 'Curl the bar up in an arc, knuckles leading, wrists straight, elbows pinned.', 'Squeeze briefly at the top without letting the wrists drop.', 'Lower slowly to straight arms.', 'Arms long, stay tall, start the next rep without a swing.'],
  labels: ['Bar on the thighs, overhand'],
  mistakes: [['Wrists bending down at the top', 'Keep the knuckles in line with the forearms; lighten the bar.'], ['Swinging the trunk', 'Stay tall with the glutes squeezed.'], ['Elbows drifting forward', 'Keep the elbows at the sides.'], ['Half reps', 'Lower all the way to straight arms each rep.']],
  safety: { cautions: ['Start light: the overhand grip limits the load a lot compared with an underhand curl.', 'Elbow pain on the outside of the elbow: reduce the load or stop.', STOP], modify: ['Wrist discomfort: use the outer bends or dumbbells with a neutral grip.'], regressions: ['Dumbbell hammer curl.', 'Band reverse curl.'], progressions: ['Slower lowering (3-4 s).', 'Heavier bar in small steps.'] },
  kin: [['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Palms down, turned a little toward neutral by the EZ bend (clinical opinion)']],
  sources: ['marcolin2018', 'coratella2023', 'oliveira2009'],
});

spec({
  id: 'ez-barbell-close-grip-preacher-curl', model: 'barbell-preacher-curl', name: 'EZ Barbell Close Grip Preacher Curl',
  aliases: ['Close-grip EZ bar preacher curl', 'EZ preacher curl, inner grip', 'Narrow-grip EZ preacher curl'],
  url: '', equipment: ['EZ curl bar', 'Preacher bench'],
  cues: ['Set the seat so the armpits rest on the top of the pad; sit tall, chest against the pad, feet flat. Underhand grip on the inner bends of the EZ bar, the backs of the upper arms flat on the pad, arms nearly straight.', 'Breathe out and curl the bar up; the elbows and upper arms stay on the pad.', 'Squeeze with the forearms about vertical; do not let the shoulders roll forward or lift off the pad.', 'Breathe in and lower slowly, 2-3 s, until the arms are nearly straight; keep control at the bottom.', 'Arms nearly straight, not locked or hanging off the pad; repeat.'],
  notes: { biceps: 'Main mover: bends the elbows with the upper arms fixed on the pad; the close grip is often felt more in the long (outer) head.' },
  kin: [['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Palms up, turned a little toward neutral by the EZ bend (clinical opinion)']],
  rx: { load: 'Bar load is user-chosen: a little lighter than a shoulder-width preacher curl; slow lowering, about 2 reps in reserve.' },
});

spec({
  id: 'ez-barbell-seated-curls', model: 'ez-barbell-curl', name: 'EZ Barbell Seated Curls',
  aliases: ['Seated EZ bar curl', 'Seated EZ curl', 'EZ bar curl on a bench'],
  url: '', equipment: ['EZ curl bar', 'Flat bench'],
  cues: ['Sit tall on the end of a bench, feet flat; underhand grip on the outer bends of the EZ bar, bar just above the thighs, elbows at the sides.', 'Curl the bar up in an arc, elbows pinned to the sides, trunk still.', 'Squeeze the biceps at the top without letting the elbows drift forward.', 'Lower slowly until the bar is just above the thighs.', 'Do not rest the bar on the thighs; stay tall and go again.'],
  labels: ['Bar just above the thighs', 'Curl up', 'Squeeze', 'Lower slowly', 'Just above the thighs'],
  mistakes: [['Rocking the trunk back', 'Sit tall and keep the trunk still; lighten the bar.'], ['Bouncing the bar off the thighs', 'Stop just above the thighs and curl again.'], ['Elbows drifting forward', 'Keep the elbows at the sides.'], ['Wrists curling in', 'Keep the wrists straight.']],
  safety: { cautions: ['Sitting removes the bottom of the range: the bar stops at the thighs.', 'Keep the trunk still; do not swing the bar up.', STOP], modify: ['Wrist discomfort: dumbbell hammer curls.'], regressions: ['Seated dumbbell curl.', 'Band biceps curl.'], progressions: ['Slower lowering (3-4 s).', 'Standing EZ bar curl.', 'Heavier bar in small steps.'] },
  kin: [['Elbow flexion (forearm to upper arm)', 'From the bend that clears the thighs to about 130-145 degrees; the thighs cut off the bottom of the range (clinical opinion)']],
});

spec({
  id: 'barbell-lying-close-grip-underhand-row-on-rack', model: 'barbell-lying-row-on-rack', name: 'Barbell Lying Close Grip Underhand Row on Rack',
  aliases: ['Close-grip underhand lying row', 'Reverse-grip seal row on a rack', 'Supinated close-grip bench row'],
  url: '',
  cues: ['Lie face down on a high flat bench inside a rack, chin past the end; bar on the safety pins below, underhand grip a little inside shoulder width.', 'Drive the elbows back close to the sides and pull the bar up to the bench under the lower chest.', 'Touch the bench and squeeze the shoulder blades together.', 'Lower slowly to straight arms.', 'Set the bar on the pins for a moment; stay flat on the bench.'],
  notes: { biceps: 'Bend the elbows; the underhand grip gives them more of the work than an overhand row.', lats: 'Main mover: pull the upper arms back close to the sides.' },
  mistakes: [['Lifting the chest off the bench', 'Keep the chest and hips on the pad; lighten the bar.'], ['Elbows flaring out', 'Keep the elbows close to the sides with the underhand grip.'], ['Turning it into a curl', 'Lead with the elbows; the forearms stay close to vertical.'], ['Dropping the bar onto the pins', 'Lower under control and set it down quietly.']],
  safety: { cautions: ['Set up the bench so it cannot tip, and the safety pins so the bar is easy to reach and to set down.', 'Climb on and off the high bench carefully; have the bar on the pins while you get set.', 'Elbow or wrist discomfort with the underhand grip: widen it a little or use an overhand grip.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'] },
  kin: [['Elbow flexion', 'Close underhand grip with the elbows tucked along the sides (common coaching); Lehman 2004 found grip changes shift work between the lats and mid back', ['lehman2004']]],
});

spec({
  id: 'barbell-incline-rear-delt-row', model: 'barbell-reverse-grip-incline-bench-row', name: 'Barbell Incline Rear Delt Row',
  aliases: ['Chest-supported barbell rear delt row', 'Incline bench wide-grip rear delt row', 'Prone incline barbell rear delt row'],
  url: '', bodyPart: 'Back', secondaryBodyParts: ['Rear shoulders', 'Mid back'],
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['infraspinatus*', 'lats*', 'biceps*', 'forearm_flexors*'], stabilizer: ['core', 'spinal_extensors*', 'quads*'] },
  notes: { post_deltoid: 'Main mover: pulls the upper arms out and back with the elbows flared (horizontal abduction).', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top.', infraspinatus: 'Helps the rear deltoid move the upper arm back and holds the shoulder.', lats: 'Help a little; less than in a close-elbow row.', biceps: 'Bend the elbows.', forearm_flexors: 'Grip the bar.', core: 'Holds the trunk on the pad.', spinal_extensors: 'Keep the back flat on the pad.', quads: 'Hold the legs in place behind the bench.' },
  cues: ['Set the bench to about 40 degrees, chest on the pad, chin over the top, feet planted behind; wide overhand grip, arms hanging.', 'Pull the elbows up and out to the sides, about level with the shoulders.', 'Squeeze the rear shoulders and shoulder blades together for a moment; the chest stays on the pad.', 'Lower slowly to straight arms.', 'Arms long, chest on the pad, repeat.'],
  labels: ['Chest on the pad, arms long', 'Row, elbows out', 'Squeeze', 'Lower', 'Arms long, reset'],
  mistakes: [['Elbows tucking to the sides', 'Keep the elbows flared out about level with the shoulders.'], ['Lifting the chest off the pad', 'Keep the chest down; lighten the bar.'], ['Shrugging', 'Pull the elbows out and back, not the shoulders up.'], ['Going too heavy', 'Use a light bar: the rear deltoids are small muscles.']],
  safety: { cautions: ['Set the bench so it cannot tip, and use a light bar.', 'Shoulder discomfort: lower the elbows a little or narrow the grip.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Chest-supported dumbbell rear delt row.', 'Band pull-apart.'], progressions: ['Pause at the top.', 'Heavier bar in small steps.'] },
  kin: [['Elbow flexion', 'Wide overhand grip with the elbows flared about level with the shoulders shifts the work toward the rear deltoids and mid back (common coaching); Lehman 2004 found grip changes shift work across the back muscles', ['lehman2004']]],
  rx: { load: 'Barbell load is user-chosen: light, clearly less than a close-elbow row; 2-3 reps in reserve with a clean squeeze.' },
});

spec({
  id: 'barbell-decline-wide-grip-pullover', model: 'barbell-decline-pullover', name: 'Barbell Decline Wide Grip Pullover',
  aliases: ['Wide-grip decline barbell pullover', 'Decline bench wide pullover', 'Wide barbell pullover, decline'],
  url: '', bodyPart: 'Back', secondaryBodyParts: ['Chest', 'Triceps'],
  cues: ['Lie on the decline bench, feet hooked under the roller, a barbell held over the chest with straight arms, hands well outside the shoulders.', 'Breathe in and lower the bar in an arc over and past the head, arms nearly straight.', 'Pause with the upper arms about level with the floor; feel the stretch in the lats and chest.', 'Breathe out and pull the bar back over the chest in the same arc.', 'Bar over the chest; repeat.'],
  notes: { lats: 'Main mover: pull the arms from overhead back over the chest; the wide grip is often felt more in the lats.' },
  mistakes: [['Bending the elbows a lot (turns into a triceps extension)', 'Keep a small fixed elbow bend.'], ['Going too deep', 'Stop with the upper arms about level with the floor; the wide grip reaches the end range sooner.'], ['Arching the back off the bench', 'Keep the ribs down.'], ['Too heavy a bar', 'Start with an empty bar.']],
  kin: [['Elbow', 'Small fixed bend; grip well outside the shoulders (common coaching)']],
});

spec({
  id: 'barbell-incline-triceps-extension-skull-crusher', model: 'barbell-lying-triceps-extension-skull-crusher', name: 'Barbell Incline Triceps Extension Skull Crusher',
  aliases: ['Incline skull crusher', 'Incline barbell lying triceps extension', 'Incline bench skull crusher'],
  url: '', equipment: ['Barbell', 'Adjustable bench (incline)'],
  cues: ['Set the bench to about 30 degrees and lie back, feet planted; overhand grip a little inside shoulder width, arms straight over the shoulders.', 'Keep the upper arms still and bend only the elbows, lowering the bar toward the forehead.', 'Stop a few centimetres above the forehead.', 'Straighten the elbows to press the bar back up.', 'Arms straight, not locked; repeat.'],
  labels: ['Arms straight over the shoulders', 'Lower toward the forehead', 'Bar above the forehead', 'Straighten the elbows', 'Reset at the top'],
  notes: { triceps: 'Main mover: straighten the elbows; on the incline the arm angle keeps the long head under load at the bottom.' },
  kin: [['Upper arm angle', 'Upper arms held still, tilted a little back toward the head from perpendicular to the trunk (common coaching)']],
  safety: { progressions: ['Slower lowering.', 'Heavier bar in small steps.', 'Pause at the bottom.'] },
});

spec({
  id: 'barbell-decline-wide-grip-press', model: 'smith-decline-bench-press', name: 'Barbell Decline Wide Grip Press',
  aliases: ['Wide-grip decline bench press', 'Decline barbell bench press, wide grip', 'Wide decline press'],
  url: '', equipment: ['Barbell', 'Decline bench', 'Bench-press stands'],
  cues: ['Hook the feet under the roller and lie back on the decline bench, shoulder blades drawn back; wide overhand grip, bar unracked over the shoulders.', 'Breathe in and lower the bar under control to the lower chest, elbows out wider than in a standard press.', 'Touch the lower chest lightly; keep the upper back tight.', 'Breathe out and press the bar back up over the shoulders.', 'Arms straight, not locked; re-brace and repeat.'],
  labels: ['Arms straight, bar over the shoulders', 'Lower', 'Bar touches the lower chest', 'Press up', 'Reset at the top'],
  notes: { pec: 'Main mover; the wide grip and the decline put more of the work on the chest and less on the triceps (Saeterbakken 2021).' },
  mistakes: [['Bouncing the bar off the chest', 'Lower under control and touch lightly before pressing.'], ['Grip so wide the forearms lean out', 'Keep the forearms about vertical over the elbows at the bottom.'], ['Hips lifting off the bench', 'Keep the glutes on the bench and the feet hooked.'], ['Wrists bent back under the bar', 'Stack the bar over the heel of the palm, wrist and forearm.']],
  safety: { cautions: ['Press with a spotter or in a rack with safety arms: getting out from under a free bar on a decline is hard.', 'Lying head-down raises pressure in the head; skip the decline with uncontrolled high blood pressure, glaucoma or a recent eye or head problem (clinical opinion), and sit up slowly after the set.', 'Wide grips load the shoulder more; shorten the range if the shoulders ache.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shoulder discomfort: medium grip or a shorter range.'], regressions: ['Barbell decline press with a medium grip.', 'Dumbbell decline press.'], progressions: ['Heavier bar in small steps.', 'Pause on the chest (1-2 s).'] },
  kin: [['Grip width', 'About twice shoulder width (wide grip; Saeterbakken 2021 compared narrow, medium and wide grips)', ['saeterbakken2021']], ['Bar path', 'Bar touches the lower chest and returns over the shoulders (common coaching)']],
});

const DECL_SAFETY = (extra) => ({ cautions: ['Press with a spotter: the bar travels toward the face and getting out from under it on a decline is hard.', 'Lying head-down raises pressure in the head; skip the decline with uncontrolled high blood pressure, glaucoma or a recent eye or head problem (clinical opinion), and sit up slowly after the set.', 'Elbow pain: stop, lighten the load or switch to a close-grip press (clinical opinion).', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Elbow discomfort: shorter range (stop higher above the face).'], ...extra });
spec({
  id: 'ez-barbell-decline-close-grip-face-press', model: 'ez-bar-california-skullcrusher', name: 'EZ Barbell Decline Close grip Face Press',
  aliases: ['EZ bar decline face press', 'Decline close-grip EZ face press', 'Decline EZ bar press to the face'],
  url: '', equipment: ['EZ curl bar', 'Decline bench', 'Bench-press stands'], difficulty: 'Advanced',
  cues: ['Hook the feet under the roller and lie back on the decline bench. Hold an EZ bar overhand on the inner bends (close grip) over the shoulders, arms straight.', 'Breathe in and bend the elbows while the upper arms tip a little toward the feet, so the bar comes down toward the face.', 'Stop a few centimetres above the face; no contact.', 'Breathe out and press the bar back up, straightening the elbows as the upper arms return.', 'Arms straight over the shoulders; re-brace and repeat.'],
  labels: ['Arms straight, bar over the shoulders', 'Lower toward the face', 'Bar above the face', 'Press up', 'Reset at the top'],
  notes: { triceps: 'Main mover: the elbows bend deeply and extend under load (a press between a skull crusher and a close-grip press).', pec: 'Helps press the upper arms back up from the tipped position; the decline favours the lower chest fibres.' },
  mistakes: [['Turning it into a close-grip press (bar to the chest)', 'Keep the elbows tucked and let the bar come back over the face.'], ['Turning it into a skull crusher (upper arms still)', 'Let the upper arms tip toward the feet a little as the elbows bend.'], ['Bar dropping onto the face', 'Lower slowly and stop a few centimetres above it; use a lighter bar.'], ['Wrists bent back', 'Keep the wrists straight over the forearms.']],
  safety: DECL_SAFETY({ regressions: ['Flat-bench EZ bar skull crusher with a light bar.', 'Close-grip bench press.'], progressions: ['Heavier bar in small steps.', 'Pause at the bottom (1 s).'] }),
  kin: [['Upper arm angle', 'Upper arms tip toward the feet as the elbows bend, about 25-35 degrees from perpendicular to the trunk at the bottom (clinical opinion)'], ['Bar path', 'Bar travels down toward the face, stopping above it (clinical opinion)'], ['Knee flexion', 'Knees bent with the feet hooked under the decline roller (set-up)'], ['Bench angle', 'About 20 degrees of decline, head low (set-up)']],
});
spec({
  id: 'barbell-decline-close-grip-to-skull-press', model: 'ez-bar-california-skullcrusher', name: 'Barbell Decline Close Grip To Skull Press',
  aliases: ['Decline skull press', 'Decline close-grip press to the forehead', 'Decline barbell skull press'],
  url: '', equipment: ['Barbell', 'Decline bench', 'Bench-press stands'], difficulty: 'Advanced',
  cues: ['Hook the feet under the roller and lie back on the decline bench. Overhand grip a little inside shoulder width, bar over the shoulders, arms straight.', 'Breathe in and bend the elbows, letting the upper arms tip only slightly toward the feet, so the bar comes down over the forehead.', 'Stop a few centimetres above the forehead; no contact.', 'Breathe out and press the bar back up over the shoulders.', 'Arms straight over the shoulders; re-brace and repeat.'],
  labels: ['Arms straight, bar over the shoulders', 'Lower toward the forehead', 'Bar above the forehead', 'Press up', 'Reset at the top'],
  notes: { triceps: 'Main mover: the elbows bend deeply and extend under load, mostly like a skull crusher with a little press.', pec: 'Helps a little as the upper arms return; the decline favours the lower chest fibres.' },
  mistakes: [['Letting the bar drift to the chest', 'Keep the upper arms nearly still; the bar comes back over the forehead.'], ['Elbows flaring out', 'Keep the elbows pointing toward the feet.'], ['Bar dropping onto the head', 'Lower slowly and stop a few centimetres above the forehead.'], ['Wrists bent back', 'Keep the wrists straight over the forearms.']],
  safety: DECL_SAFETY({ regressions: ['Flat-bench barbell skull crusher with a light bar.', 'Close-grip bench press.'], progressions: ['Heavier bar in small steps.', 'Pause at the bottom (1 s).'] }),
  kin: [['Grip width', 'Close grip, a little inside shoulder width; narrow grips raised triceps activity (Saeterbakken 2021)', ['saeterbakken2021']], ['Upper arm angle', 'Upper arms tip only a little toward the feet, about 10-15 degrees from perpendicular to the trunk at the bottom (clinical opinion)'], ['Bar path', 'Bar travels down over the forehead, stopping above it (clinical opinion)'], ['Knee flexion', 'Knees bent with the feet hooked under the decline roller (set-up)'], ['Bench angle', 'About 20 degrees of decline, head low (set-up)']],
});

const OHP_MUSCLES = { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'glute_med*', 'spinal_extensors*', 'forearm_flexors*'] };
const OHP_NOTES = { ant_deltoid: 'Main mover: raises the upper arms to press the bar overhead.', lat_deltoid: 'Helps raise the arms, more so as the elbows move out.', triceps: 'Straighten the elbows to lock the bar out.', upper_traps: 'Rotate the shoulder blades up for the overhead finish.', serratus: 'Rotates the shoulder blades up with the traps.', pec: 'The upper fibres help start the press from the shoulders.', core: 'Bracing keeps the ribs down and stops a lean back.', obliques: 'Brace the trunk.', glute_max: 'Squeezed to keep the pelvis still and the lower back out of an arch.', glute_med: 'Steadies the hips over the feet.', spinal_extensors: 'Keep the trunk tall.', forearm_flexors: 'Grip the bar.' };
const OHP_SAFETY = (extra) => ({ cautions: ['Take the bar from a rack set at about chest height, not from the floor.', 'Do not arch the lower back to finish the press.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], ...extra });
spec({
  id: 'barbell-standing-close-grip-military-press', model: 'barbell-half-kneeling-shoulders-press', name: 'Barbell Standing Close Grip Military Press',
  aliases: ['Close-grip standing barbell press', 'Narrow-grip military press', 'Close-grip overhead press'],
  url: '', bodyPart: 'Shoulders (front)', secondaryBodyParts: ['Arms (triceps)', 'Core'], equipment: ['Barbell', 'Squat rack'],
  muscles: OHP_MUSCLES, notes: Object.assign({}, OHP_NOTES, { triceps: 'Straighten the elbows; the close grip gives them more of the work.', ant_deltoid: 'Main mover: with the elbows forward the front deltoids do most of the lifting.' }),
  cues: ['Stand tall, feet hip width, glutes squeezed; overhand grip about shoulder width, bar at the front of the shoulders, elbows in front of the bar.', 'Brace and press the bar straight up, moving the head back just enough to let it pass.', 'Lock the arms out with the bar over the shoulders and the head through.', 'Lower slowly back to the front of the shoulders.', 'Re-brace at the shoulders and repeat.'],
  labels: ['Bar at the front of the shoulders', 'Press overhead', 'Arms straight overhead', 'Lower to the shoulders', 'Reset at the shoulders'],
  mistakes: [['Leaning back to finish the press', 'Squeeze the glutes and keep the ribs down; use less weight.'], ['Elbows flaring out to the sides', 'Keep the elbows in front of the bar with the close grip.'], ['Pressing the bar out in front', 'Keep the bar close to the face and finish over the shoulders.'], ['Wrists bent back', 'Stack the bar over the heel of the palm and the forearm.']],
  safety: OHP_SAFETY({ modify: ['Wrist or elbow discomfort with the close grip: widen it to just outside the shoulders.'], regressions: ['Seated dumbbell shoulder press.', 'Half-kneeling barbell press.'], progressions: ['Heavier bar in small steps.', 'Pause with the bar at forehead height.'] }),
  kin: [['Stance', 'Feet about hip width, knees straight but soft (common coaching)'], ['Bar path', 'Close to the face, finishing over the shoulders; a close grip shifts some work to the triceps (common coaching); standing and unstable bases change deltoid and core activity (Saeterbakken 2013; Saeterbakken 2012)', ['saeterbakken2013', 'saeterbakken2012']]],
});
spec({
  id: 'barbell-standing-military-press-close-stance', model: 'barbell-half-kneeling-shoulders-press', name: 'Barbell Standing Military Press (close stance)',
  aliases: ['Feet-together barbell military press', 'Narrow-stance overhead press', 'Close-stance strict press'],
  url: '', bodyPart: 'Shoulders (front)', secondaryBodyParts: ['Arms (triceps)', 'Core'], equipment: ['Barbell', 'Squat rack'],
  muscles: OHP_MUSCLES, notes: Object.assign({}, OHP_NOTES, { core: 'Bracing keeps the ribs down; the narrow base makes the trunk work harder to stay still.', glute_med: 'Steadies the hips over the narrow base.' }),
  cues: ['Stand tall with the feet close together, glutes squeezed; overhand grip just outside the shoulders, bar at the front of the shoulders.', 'Brace and press the bar straight up, moving the head back just enough to let it pass.', 'Lock the arms out with the bar over the shoulders and the head through.', 'Lower slowly back to the front of the shoulders.', 'Re-brace at the shoulders and repeat.'],
  labels: ['Bar at the front of the shoulders', 'Press overhead', 'Arms straight overhead', 'Lower to the shoulders', 'Reset at the shoulders'],
  mistakes: [['Leaning back to finish the press', 'Squeeze the glutes and keep the ribs down; use less weight.'], ['Swaying on the narrow base', 'Brace before each rep and press slower.'], ['Dipping the knees to drive the bar', 'Keep the knees straight: it is a strict press.'], ['Pressing the bar out in front', 'Keep the bar close to the face and finish over the shoulders.']],
  safety: OHP_SAFETY({ modify: ['Balance: widen the feet to hip width.'], regressions: ['Standing barbell press with a hip-width stance.', 'Seated barbell press with back support.'], progressions: ['Heavier bar in small steps.', 'Pause overhead.'] }),
  kin: [['Stance', 'Feet close together, toes nearly straight (set-up)'], ['Bar path', 'Close to the face, finishing over the shoulders; standing and unstable bases change deltoid and core activity (Saeterbakken 2013; Saeterbakken 2012)', ['saeterbakken2013', 'saeterbakken2012']]],
});

spec({
  id: 'barbell-standing-overhead-triceps-extension', model: 'barbell-seated-overhead-triceps-extension', name: 'Barbell Standing Overhead Triceps Extension',
  aliases: ['Standing barbell French press', 'Standing overhead barbell triceps extension', 'Standing barbell overhead extension'],
  url: '', equipment: ['Barbell'],
  cues: ['Stand tall, feet hip width, glutes and abs braced. Hold the bar overhead with straight arms, overhand grip a little narrower than shoulder width.', 'Breathe in and bend the elbows, lowering the bar behind the head; elbows point up and stay close to the head.', 'Bar behind the head at about neck height, upper arms beside the ears, trunk tall.', 'Breathe out and straighten the elbows to press the bar back overhead.', 'Arms straight but not locked, ribs down; repeat.'],
  notes: { core: 'Bracing keeps the ribs down and stops the lower back arching; standing asks more of it than sitting.' },
  mistakes: [['Elbows flaring wide', 'Keep the elbows pointing up, about head width apart.'], ['Upper arms dropping forward as you press', 'Keep the upper arms beside the head; only the forearms move.'], ['Lower back arching', 'Squeeze the glutes, brace the abs and keep the ribs down; use a lighter bar.'], ['Bar hitting the back of the head or neck', 'Lower only as far as you can control, with the elbows high.']],
  safety: { modify: ['Lower back arching: do it seated with back support.', 'Wrist discomfort: an EZ bar.'], regressions: ['Barbell seated overhead triceps extension.', 'Cable overhead triceps extension.'], progressions: ['Heavier bar in small steps.', 'Slower lowering (3 s).'] },
  edit: (m) => { const r = m.exercise.kinematics.find((k) => k.measure === 'Seat'); r.measure = 'Stance'; r.norm = 'Standing tall, feet about hip width, glutes braced (clinical opinion)'; },
});

spec({
  id: 'barbell-standing-front-raise-over-head', model: 'barbell-seated-front-raise', name: 'Barbell Standing Front Raise Over Head',
  aliases: ['Barbell front raise to overhead', 'Standing barbell full front raise', 'Overhead barbell front raise'],
  url: '', equipment: ['Barbell'],
  notes: { upper_traps: 'Rotate the shoulder blades up for the overhead part of the raise.', serratus: 'Rotates the shoulder blades up with the traps above shoulder height.', ant_deltoid: 'Main mover: raises the straight arms forward and up.' },
  cues: ['Stand tall, feet hip width. Hold the bar overhand about shoulder width apart in front of the thighs, arms straight with soft elbows.', 'Breathe out and raise the bar forward and up with nearly straight arms, past shoulder height, all the way overhead.', 'Arms overhead beside the ears, ribs down, no lean back.', 'Lower slowly in about 2 s back to the thighs along the same arc.', 'Brief pause in front of the thighs; repeat.'],
  labels: ['Bar in front of the thighs', 'Raise to overhead', 'Overhead', 'Lower', 'Pause in front of the thighs'],
  mistakes: [['Leaning back to get the bar overhead', 'Squeeze the glutes and keep the ribs down; lighter bar.'], ['Swinging the bar up', 'Raise it smoothly; no hip drive.'], ['Bending the elbows into a press', 'Keep the arms nearly straight, elbows soft.'], ['Short top range', 'Finish with the arms beside the ears if the shoulders allow.']],
  safety: { cautions: ['Use a light bar: the long straight-arm lever loads the shoulders a lot.', 'Shoulder pain overhead: stop at shoulder height (clinical opinion).', 'Keep the trunk still; leaning back shifts the load to the lower back.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shoulder discomfort: raise only to shoulder height.'], regressions: ['Barbell seated front raise.', 'Light plate front raise.'], progressions: ['Heavier bar in small steps.', 'Slower lowering (3 s).'] },
  kin: [['Shoulder flexion', 'From the bar in front of the thighs to about 160-170 degrees overhead (clinical opinion; Coratella 2020 tested raises to 90 degrees)', ['coratella2020']]],
  edit: (m) => { const r = m.exercise.kinematics.find((k) => k.measure === 'Seat'); r.measure = 'Stance'; r.norm = 'Standing tall, feet about hip width (clinical opinion)'; },
});

spec({
  id: 'barbell-pin-front-squat', model: 'barbell-front-chest-squat', name: 'Barbell Pin Front Squat',
  aliases: ['Front squat from pins', 'Dead-stop front squat', 'Anderson front squat'],
  url: '', equipment: ['Barbell', 'Power rack'],
  phases: [
    ['setup', 'Bar on the pins, thighs parallel', 0, 0.8, 'inhale', 0.3, 'Set the pins so the bar rests on them with the thighs about parallel. Squat under it into the front rack: bar on the front delts against the throat, fingertips under it, elbows high, feet about shoulder width.'],
    ['rise', 'Drive up from the pins', 0.8, 2.2, 'exhale', 1.0, 'Brace hard and drive up from a dead stop, elbows and chest leading.'],
    ['top', 'Stand tall', 2.2, 2.8, 'natural', 0.3, 'Stand tall and re-brace.'],
    ['lower', 'Squat back down', 2.8, 4.8, 'hold', 0.75, 'Sit straight down between the heels under control, elbows up, knees forward and out.'],
    ['reset', 'Bar settled on the pins', 4.8, 6, 'natural', 0.2, 'Set the bar on the pins without dropping it, let the legs relax for a moment and keep the back flat.'],
  ],
  mistakes: [['Bouncing the bar off the pins', 'Set it down and pause for a full second before each rep.'], ['Elbows dropping as you drive up', 'Lead with the elbows: push them up as you rise.'], ['Hips shooting up first', 'Raise the hips and chest together off the pins.'], ['Pins set too low', 'Set them so the thighs are about parallel and the back stays flat.']],
  safety: { cautions: ['Set the pins at a height where the back is flat and the bar sits in the front rack.', 'To bail, lower the bar back onto the pins.', 'Wrist or elbow discomfort in the rack: widen the grip or let only two fingers hold the bar.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Goblet squat to a box.', 'Front squat with a normal descent.'], progressions: ['Lower pins.', 'Heavier bar.', 'Pause one second just off the pins.'] },
  kin: [['Knee flexion', 'About 100-110 degrees with the thighs parallel at the pins (set-up; Straub 2024 measured full-depth squats)'], ['Pin height', 'Pins set at about parallel depth; the dead stop removes the stretch-shortening rebound (common coaching)']],
  measure: { name: 'kneeFlexion', min: 96, max: 116 },
  camera: { default: 'side' },
});

const RDL_SAFETY = (extra) => ({ cautions: ['Learn the hip hinge with a light bar first; the back stays flat at every depth.', "Lower under control; don't bounce at the bottom.", STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], ...extra });
spec({
  id: 'barbell-sumo-romanian-deadlift', model: 'barbell-stiff-legged-deadlift', name: 'Barbell Sumo Romanian Deadlift',
  aliases: ['Sumo RDL', 'Wide-stance Romanian deadlift', 'Sumo stance barbell RDL'],
  url: '', bodyPart: 'Hips', secondaryBodyParts: ['Back of the thighs (hamstrings)', 'Inner thighs (adductors)', 'Lower back'],
  muscles: { target: ['glute_max*', 'hamstrings*', 'adductors*'], synergist: ['spinal_extensors*'], stabilizer: ['lats*', 'upper_traps*', 'rhomboids_midtrap*', 'forearm_flexors*', 'obliques*', 'core', 'glute_med*', 'calves*'], lengthened: ['hamstrings*', 'adductors*'] },
  notes: { glute_max: 'Main mover: extends the hips to stand up.', hamstrings: 'Lengthen as the hips push back and help extend them.', adductors: 'The wide stance gives the adductors a bigger share of hip extension.', spinal_extensors: 'Hold the back flat under the load.', glute_med: 'Keeps the knees pushed out over the toes.', lats: 'Keep the bar close to the legs.' },
  cues: ['Stand tall with the feet wide and toes turned out, bar in front of the hips, overhand grip with the hands inside the knees, arms straight.', 'Push the hips back and lower the bar between the knees with a flat back; the knees stay soft and pushed out.', 'Stop when the hamstrings and inner thighs are stretched, about mid-shin, before the back starts to round.', 'Drive the hips forward and stand up tall, the bar close to the body.', 'Squeeze the glutes at the top without leaning back; re-brace for the next rep.'],
  labels: ['Stand tall, wide stance', 'Hinge, knees soft and out', 'Mid-shin', 'Hips forward, stand', 'Tall, reset'],
  mistakes: [['Knees caving in', 'Push the knees out over the toes the whole rep.'], ['Squatting the bar down', 'Keep the knee bend small; the hips move back, not down.'], ['Rounding the back to reach lower', 'Stop where the back stays flat.'], ['Arms squeezed by the knees', 'Grip inside the knees and push the knees out.']],
  safety: RDL_SAFETY({ modify: ['Tight adductors: narrow the stance a little.', 'Tight hamstrings: stop at the knees.'], regressions: ['Dumbbell sumo deadlift.', 'Kettlebell sumo Romanian deadlift.'], progressions: ['Slower 3-4 s lowering.', 'Pause at the bottom.', 'Heavier bar in small steps.'] }),
  kin: [['Knee flexion', 'Knees soft, about 15-25 degrees, pushed out over the toes (clinical opinion)'], ['Stance', 'Wide stance, toes out about 30 degrees; wider stances use more hip and adductor work (Escamilla 2002 compared sumo and conventional deadlifts)', ['escamilla2002']]],
  sources: ['lee2018', 'escamilla2002', 'swinton2011'],
});
spec({
  id: 'barbell-romanian-deadlift-to-row', model: 'barbell-stiff-legged-deadlift', name: 'Barbell Romanian Deadlift to Row',
  aliases: ['RDL to bent-over row', 'Romanian deadlift row combo', 'Barbell RDL and row'],
  url: '', bodyPart: 'Hips', secondaryBodyParts: ['Back (lats, mid back)', 'Back of the thighs (hamstrings)'], difficulty: 'Intermediate', mechanics: 'Compound (hip, shoulder and elbow)',
  muscles: { target: ['hamstrings*', 'glute_max*', 'lats*', 'rhomboids_midtrap*'], synergist: ['spinal_extensors*', 'post_deltoid*', 'biceps*', 'adductors*'], stabilizer: ['upper_traps*', 'forearm_flexors*', 'obliques*', 'core', 'calves*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Lengthen as the hips push back and pull the trunk up again.', glute_max: 'Extends the hips to stand up.', lats: 'Row the bar up with the elbows driving back.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top of the row.', spinal_extensors: 'Hold the back flat in the hinge, longer than in a plain RDL because of the row.', post_deltoid: 'Helps pull the upper arms back.', biceps: 'Bend the elbows in the row.' },
  phases: [
    ['setup', 'Stand tall', 0, 0.8, 'inhale', 0.25, 'Stand tall, feet hip width, bar in front of the thighs, overhand grip just outside the legs, knees soft.'],
    ['lower', 'Hinge to below the knees', 0.8, 2.6, 'hold', 0.7, 'Push the hips back and lower the bar down the thighs with a flat back until it is just below the knees.'],
    ['row', 'Row', 2.6, 3.6, 'exhale', 1.0, 'Hold the hinge and row the bar to the upper belly, elbows driving back.'],
    ['squeeze', 'Squeeze', 3.6, 3.9, 'hold', 0.9, 'Squeeze the shoulder blades together for a moment; the trunk does not rise.'],
    ['release', 'Lower the bar', 3.9, 5.0, 'inhale', 0.6, 'Lower the bar slowly to straight arms, still in the hinge.'],
    ['rise', 'Hips forward, stand', 5.0, 6.2, 'exhale', 0.9, 'Drive the hips forward and stand tall, the bar close to the legs.'],
    ['reset', 'Tall, reset', 6.2, 7.0, 'natural', 0.2, 'Squeeze the glutes without leaning back; re-brace.'],
  ],
  mistakes: [['Standing up during the row', 'Hold the hinge angle still while you row.'], ['Rounding the back', 'Keep the chest proud and the back flat; shorten the hinge if needed.'], ['Jerking the bar up', 'Row smoothly with the elbows, not with a hip thrust.'], ['Bar drifting away from the legs', 'Keep the bar close on the way down and up.']],
  safety: RDL_SAFETY({ modify: ['Low-back fatigue: do fewer rows per hinge or split the two movements.'], regressions: ['Barbell Romanian deadlift.', 'Chest-supported row.'], progressions: ['Two rows per hinge.', 'Heavier bar in small steps.'] }),
  kin: [['Knee flexion', 'Knees soft, about 15-25 degrees, held (clinical opinion)'], ['Trunk inclination', 'Hinged to about 30-40 degrees above level with a flat back, held through the row (clinical opinion)'], ['Row', 'Bar rowed to the upper belly with the elbows driving back; the row loads the lats and mid back (Fenwick 2009 compared rowing exercises)', ['fenwick2009']]],
  sources: ['lee2018', 'fenwick2009', 'swinton2011'],
  rx: { tempo: '2 s down, 1 s row, short squeeze, 1 s lower, 1 s up' },
});

spec({
  id: 'barbell-lying-preacher-curl', model: 'barbell-preacher-curl', name: 'Barbell Lying Preacher Curl',
  aliases: ['Prone high-bench barbell curl', 'Lying high bench barbell curl', 'Face-down barbell preacher curl'],
  url: '', equipment: ['Barbell', 'High flat bench'],
  cues: ['Lie face down on a high flat bench with the armpits at its end; let the arms hang straight down, the backs of the upper arms against the end of the bench. Underhand grip about shoulder width.', 'Breathe out and curl the bar up toward the forehead; the upper arms stay against the bench.', 'Squeeze briefly a few centimetres short of the head.', 'Breathe in and lower slowly, 2-3 s, until the arms are nearly straight.', 'Arms nearly straight, not hanging loose; repeat.'],
  labels: ['Arms hanging, nearly straight', 'Curl up', 'Squeeze', 'Lower slowly', 'Arms nearly straight again'],
  notes: { biceps: 'Main mover: bends the elbows with the upper arms fixed against the bench end; the hanging start loads the biceps at long length.', ant_deltoid: 'Holds the upper arms against the bench end.' },
  mistakes: [['Upper arms swinging forward off the bench end', 'Keep the backs of the upper arms against the bench; only the forearms move.'], ['Dropping the bar at the bottom', 'Lower under control and stop just short of straight arms.'], ['Lifting the head to watch the bar', 'Keep the head in line, looking down.'], ['Bar too close to the face', 'Stop a few centimetres short of the head.']],
  safety: { cautions: ['Use a stable high bench; have a partner hand you the bar or pick it up from blocks under the bench end.', 'Start light: the stretched bottom position strains the elbows if the bar drops.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Elbow discomfort: stop short of straight arms.'], regressions: ['Barbell preacher curl.', 'Dumbbell spider curl.'], progressions: ['Slower lowering (3-4 s).', 'Heavier bar in small steps.'] },
  kin: [['Upper arm on the pad (rig shapes)', 'Upper arms vertical against the end of the bench (common coaching)']],
  planted: [],
});

spec({
  id: 'barbell-decline-shrug', model: 'smith-decline-bench-press', name: 'Barbell Decline Shrug',
  aliases: ['Decline bench scapular shrug', 'Lying decline barbell shrug', 'Decline scapular protraction'],
  url: '', bodyPart: 'Back', secondaryBodyParts: ['Shoulder blades (serratus)', 'Chest'], equipment: ['Barbell', 'Decline bench', 'Bench-press stands'], mechanics: 'Isolation (shoulder blades)', difficulty: 'Beginner',
  muscles: { target: ['serratus*'], synergist: ['pec*', 'rhomboids_midtrap*'], stabilizer: ['triceps*', 'ant_deltoid*', 'forearm_flexors*', 'core'] },
  notes: { serratus: 'Main mover: spreads the shoulder blades forward around the rib cage to lift the bar.', pec: 'The chest helps pull the shoulder blades forward.', rhomboids_midtrap: 'Control the bar back down as the shoulder blades squeeze together.', triceps: 'Keep the elbows straight.', ant_deltoid: 'Hold the arms vertical.', forearm_flexors: 'Grip the bar.', core: 'Holds the trunk on the board.' },
  phases: [
    ['setup', 'Arms straight, shoulder blades back', 0, 0.8, 'natural', 0.3, 'Hook the feet under the roller and lie back on the decline bench; bar over the shoulders with straight arms, overhand about shoulder width, shoulder blades drawn together.'],
    ['shrug', 'Shrug the bar up', 0.8, 1.8, 'exhale', 1.0, 'Keep the elbows straight and push the bar a few centimetres higher by spreading the shoulder blades apart.'],
    ['hold', 'Hold', 1.8, 2.4, 'hold', 0.9, 'Hold the top for a moment, arms still straight.'],
    ['lower', 'Squeeze back down', 2.4, 3.8, 'inhale', 0.6, 'Lower slowly by drawing the shoulder blades back together onto the bench.'],
    ['reset', 'Shoulder blades back', 3.8, 4.6, 'natural', 0.3, 'Pause with the shoulder blades together; repeat.'],
  ],
  mistakes: [['Bending the elbows', 'Keep the arms straight: only the shoulder blades move.'], ['Lifting the head or shoulders off the bench', 'Keep the upper back and head on the board.'], ['Shrugging toward the ears', 'Move the shoulder blades forward and back, not up toward the ears.'], ['Rushing the reps', 'Move slowly and pause at the top.']],
  safety: { cautions: ['Use a light bar and a spotter, or bench-press stands you can rack into from straight arms.', 'Lying head-down raises pressure in the head; skip the decline with uncontrolled high blood pressure, glaucoma or a recent eye or head problem (clinical opinion), and sit up slowly after the set.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shoulder discomfort: do it on a flat bench.'], regressions: ['Flat-bench dumbbell scapular protraction.', 'Push-up plus (scapular push-up).'], progressions: ['Pause 2 s at the top.', 'Heavier bar in small steps.'] },
  kinAll: [['Bench angle', 'About 20 degrees of decline, head low (set-up)'], ['Shoulder blades', 'From drawn together to spread forward around the rib cage (protraction); the serratus anterior protracts the shoulder blade (clinical opinion)'], ['Elbow flexion', 'Elbows straight the whole rep (clinical opinion)'], ['Bar path', 'A short straight-up travel of a few centimetres (clinical opinion)'], ['Tempo', 'About 1 s up, a short hold, 1.5 s down (clinical opinion)']],
  sources: [],
  camera: { default: 'threeQuarter' },
  rx: { sets: '2-3', reps: '12-15', tempo: '1 s up, 1 s hold, 1-2 s down', load: 'Light: an empty or lightly loaded bar; the shoulder blades move only a few centimetres.', progression: 'Add reps, then 2.5 kg.' },
});

spec({
  id: 'barbell-pendlay-row-from-deficit', model: 'barbell-reverse-grip-bent-over-row', name: 'Barbell Pendlay Row from Deficit',
  aliases: ['Deficit Pendlay row', 'Pendlay row on a platform', 'Deficit barbell row from the floor'],
  url: '', bodyPart: 'Back', secondaryBodyParts: ['Mid back', 'Rear shoulders', 'Biceps'], equipment: ['Barbell', 'Low platform'], difficulty: 'Advanced',
  notes: { lats: 'Main mover: pull the bar from the floor with the elbows driving back.', spinal_extensors: 'Hold the back flat with the trunk close to level, harder from the deficit.', hamstrings: 'Hold the hips in the hinge.', biceps: 'Bend the elbows.' },
  phases: [
    ['setup', 'Plates on the floor', 0, 0.8, 'inhale', 0.4, 'Stand on a low platform, feet hip width; hinge until the trunk is close to level with a flat back, knees bent, overhand grip a little wider than the shoulders, plates on the floor.'],
    ['pull', 'Explosive row', 0.8, 1.5, 'exhale', 1.0, 'Brace and row the bar explosively to the lower chest, elbows driving back; the trunk stays still.'],
    ['squeeze', 'Touch', 1.5, 1.8, 'hold', 0.9, 'Touch the body with the bar and squeeze the shoulder blades for a moment.'],
    ['lower', 'Lower to the floor', 1.8, 3.4, 'inhale', 0.6, 'Lower the bar under control until the plates are back on the floor.'],
    ['reset', 'Dead stop, reset', 3.4, 4.4, 'natural', 0.35, 'Let the plates settle, re-brace and keep the back flat; go again.'],
  ],
  mistakes: [['Lifting the trunk to row', 'Keep the trunk close to level; only the arms and shoulder blades move.'], ['Rounding the back from the deficit', 'Use a lower platform or none if the back cannot stay flat.'], ['Bouncing the plates', 'Let them settle on the floor before each rep.'], ['Pulling to the stomach with the elbows tucked', 'Row to the lower chest with the elbows angled back.']],
  safety: { cautions: ['Use a solid, non-slip platform that fits between the plates.', 'Learn the Pendlay row from the floor before adding the deficit.', 'Low-back pain: stop and get advice.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Tight hamstrings: no platform, or bend the knees more.'], regressions: ['Barbell Pendlay row from the floor.', 'Chest-supported row.'], progressions: ['Higher platform.', 'Heavier bar in small steps.'] },
  kin: [['Trunk angle', 'Trunk close to level, held still (common coaching); bent-over rows load the lumbar spine and extensors (Fenwick 2009)', ['fenwick2009']], ['Knee flexion', 'Knees bent about 40-50 degrees so the hips can hinge to a near-level trunk (clinical opinion)'], ['Elbow flexion', 'Overhand grip a little wider than the shoulders, elbows angled back (common coaching); Lehman 2004 compared grips', ['lehman2004']], ['Deficit', 'Standing on a low platform lengthens the pull from the floor (set-up)']],
  rx: { sets: '3-5', reps: '5-8', tempo: 'Explosive up, 1-2 s down, dead stop', load: 'Barbell load is user-chosen: a weight you can row explosively from the floor with a flat back, about 2 reps in reserve.', progression: 'Add 2.5 kg when every rep stays explosive and flat-backed.' },
});

spec({
  id: 'barbell-diagonal-leg-lift-rollout', model: 'barbell-rollout', name: 'Barbell Diagonal Leg Lift Rollout',
  aliases: ['Barbell rollout with diagonal leg lift', 'Kneeling rollout leg raise', 'Rollout with leg lift'],
  url: '', bodyPart: 'Hips', secondaryBodyParts: ['Abdominals (core)', 'Glutes'], difficulty: 'Advanced', laterality: 'Unilateral (one leg lifts; alternate sides)',
  muscles: { target: ['core', 'obliques*', 'glute_max_r'], synergist: ['lats*', 'triceps*', 'ant_deltoid*', 'glute_med_r', 'hamstrings_r'], stabilizer: ['serratus*', 'pec*', 'glute_max_l', 'glute_med_l', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { core: 'Resists the low back sagging as the bar rolls out (anti-extension).', obliques: 'Resist the trunk twisting when one knee leaves the mat.', glute_max: 'Lifts the leg back (hip extension) and holds it in line with the trunk.', glute_med: 'Moves the lifted leg out on the diagonal; on the kneeling side it holds the pelvis level.', hamstrings: 'Help extend the lifted hip.', lats: 'Pull the bar back in.', spinal_extensors: 'Hold the trunk in line while the leg lifts.' },
  phases: [
    ['setup', 'Kneel, bar under the shoulders', 0, 0.8, 'inhale', 0.3, 'Kneel on a mat, knees hip width, toes tucked; overhand grip about shoulder width on a loaded bar resting on its plates, arms straight under the shoulders. Brace.'],
    ['out', 'Roll out', 0.8, 3.0, 'hold', 0.8, 'Roll the bar forward on its plates, hips and trunk lowering together, ribs down.'],
    ['lift', 'Lift the leg on a diagonal', 3.0, 3.8, 'hold', 1.0, 'At the far point lift one leg off the mat, knee straight, back and out on a diagonal; keep the hips square.'],
    ['hold', 'Hold', 3.8, 4.3, 'hold', 1.0, 'Hold with the leg in line with the trunk and the back flat.'],
    ['drop', 'Knee back down', 4.3, 5.0, 'exhale', 0.8, 'Set the knee back on the mat under control.'],
    ['back', 'Roll back', 5.0, 6.8, 'exhale', 0.8, 'Pull the bar back to the start with straight arms.'],
    ['reset', 'Reset', 6.8, 7.6, 'natural', 0.3, 'Re-brace; lift the other leg on the next rep.'],
  ],
  mistakes: [['Low back sagging when the leg lifts', 'Roll out less far and squeeze the glute of the lifted leg.'], ['Hips twisting open', 'Keep both hip bones facing the floor; lift the leg only as high as the trunk.'], ['Bending the lifted knee', 'Keep the leg long, toes pointed back.'], ['Rolling out too far', 'Stop where you can still hold the trunk flat on one knee.']],
  safety: { cautions: ['Master the kneeling rollout first; lifting a leg makes it much harder.', 'Use a mat under the knees.', 'Low-back pain: shorten the roll-out or skip the leg lift.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shorter roll-out, or lift the leg straight back instead of on a diagonal.'], regressions: ['Barbell rollout.', 'Bird dog.'], progressions: ['Longer hold with the leg up.', 'Standing rollout.'] },
  kin: [['Leg lift', 'At the far point one leg lifts straight back and out on a diagonal, in line with the trunk (clinical opinion)']],
  planted: ['leg_l'], still: ['knee_l', 'ankle_l'],
  edit: (m) => { m.exercise.authoredSide = 'right'; },
});
