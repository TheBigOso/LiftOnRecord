// Batch 8, package b8-12: metadata for the package's modules. `node build/families/b8-12-meta.js [id ...]` writes
// build/meta/<id>.json from the closest existing module's meta (b8-12.js meta -> b7-12.js derive); the authors fill the
// measured kinematics rows and props. movement reference links are movement references only (pages not readable here).
const { meta, STOP, ILLU } = require('./b8-12');
const GV = (n, slug, kind = 'videos') => '';
const S = {};
module.exports = { S };
const run = (ids) => { for (const id of ids.length ? ids : Object.keys(S)) { const [base, over] = S[id]; meta(base, id, over); console.log('meta', id); } };
if (require.main === module) setImmediate(() => run(process.argv.slice(2)));

/* ---------------- Olympic lifts from below the knee ---------------- */
S['barbell-hang-snatch-below-the-knees'] = ['barbell-hang-snatch', {
  url: GV(20062, 'barbell-hang-snatch-below-the-knees'), name: 'Barbell Hang Snatch Below the Knees',
  aliases: ['Hang snatch below the knee', 'Low hang snatch', 'Snatch from the low hang'],
  cueText: {
    c2: 'Push the hips back and slide the bar down past the knees to mid-shin height; shoulders over the bar, back flat, arms long.',
    c3: 'Push the floor away, let the bar brush up the thighs, then jump and shrug; pull the elbows high and out and pull yourself under to catch on locked arms in a deep squat.',
  },
  kinNorm: { Start: 'Low hang just below the knees: shins near vertical, shoulders over or slightly ahead of the bar, back flat (clinical opinion; hang variations shorten or lengthen the pull)' },
}];
S['barbell-hang-clean-below-the-knees'] = ['barbell-hang-power-clean', {
  url: GV(20061, 'barbell-hang-clean-below-the-knees'), name: 'Barbell Hang Clean Below the Knees',
  aliases: ['Hang clean below the knee', 'Low hang clean', 'Clean from the low hang'],
  cueText: {
    c2: 'Push the hips back and slide the bar down past the knees to just below them; shoulders over the bar, back flat, arms long.',
    c3: 'Push the floor away, bar close up the thighs, then jump: drive the hips through, rise onto the toes and shrug; pull yourself under with the elbows fast round to the front.',
    c4: 'Catch the bar on the front of the shoulders in a squat, elbows up, then stand tall.',
  },
  kinNorm: { Start: 'Low hang just below the knees: shins near vertical, shoulders over the bar, back flat (clinical opinion; hang variations shorten or lengthen the pull)' },
  addMistake: [{ id: 'm5', mistake: 'Jumping straight from the low hang without the knees getting out of the way', fix: 'Slide the bar up past the knees first, then jump.' }],
}];

/* ---------------- pullovers ---------------- */
S['barbell-decline-bent-arm-pullover'] = ['barbell-decline-pullover', {
  url: GV(22757, 'barbell-decline-bent-arm-pullover'), name: 'Barbell Decline Bent Arm Pullover',
  aliases: ['Decline bent-arm barbell pullover', 'Decline bench bent-arm pullover', 'Decline barbell pullover, bent arms'],
  cueText: {
    c1: 'Lie on the decline bench, feet hooked under the roller; hold a barbell overhand, hands about shoulder width, above the lower face with the elbows bent about 90 degrees.',
    c2: 'Breathe in and swing the upper arms back over the head, elbows staying bent, until the bar is behind the head.',
    c3: 'Pause in the stretch with the upper arms angled past the head; ribs stay down.',
    c4: 'Breathe out and pull the elbows back over the face, bar back above the chest, elbows still bent.',
  },
  kinNorm: { 'Elbow': 'Elbows held bent about 75-90 degrees throughout; the shoulder does the work (clinical opinion)', 'Shoulder flexion': 'Upper arms from angled toward the feet to well past the head (clinical opinion)' },
  mistakes: [
    { id: 'm1', mistake: 'Opening and closing the elbows (turns it into a triceps extension)', fix: 'Fix the elbow angle and move only at the shoulders.' },
    { id: 'm2', mistake: 'Dropping the bar too deep behind the head', fix: 'Stop when the upper arms are past the head and the stretch is firm, not painful.' },
    { id: 'm3', mistake: 'Arching the back off the bench', fix: 'Keep the ribs down and the back on the pad.' },
    { id: 'm4', mistake: 'Too heavy a bar', fix: 'Start with an empty or light bar; the bent arms allow more load than the straight-arm version, add it slowly.' },
  ],
}];
S['ez-barbell-lying-bent-arms-pullover'] = ['ez-bar-lying-straight-arms-pullover', {
  url: GV(6845, 'ez-barbell-lying-bent-arms-pullover'), name: 'EZ Barbell Lying Bent Arms Pullover',
  aliases: ['EZ bar bent-arm pullover', 'Lying EZ bar pullover, bent arms', 'EZ curl bar pullover'],
  cueText: {
    c1: 'Lie along a flat bench, feet planted; hold an EZ bar overhand on the outer bends above the lower face, elbows bent about 90 degrees.',
    c2: 'Breathe in and swing the upper arms back over the head, elbows staying bent, until the bar is behind the head.',
    c3: 'Pause in the stretch with the ribs down and the lower back on the bench.',
    c4: 'Breathe out and pull the elbows back over the face, bar back above the chest, elbows still bent.',
    c5: 'Hold with the bar above the lower face and repeat.',
  },
  kinNorm: { 'Elbow flexion': 'Elbows held bent about 75-90 degrees throughout; the shoulder does the work (clinical opinion)', 'Shoulder flexion': 'Upper arms from angled toward the feet to well past the head (clinical opinion)' },
  mistakes: [
    { id: 'm1', mistake: 'Opening and closing the elbows (turns it into a triceps extension)', fix: 'Fix the elbow angle and move only at the shoulders.' },
    { id: 'm2', mistake: 'Arching the lower back at the bottom', fix: 'Keep the ribs down; go only as far as the shoulders allow.' },
    { id: 'm3', mistake: 'Bar hitting the head or the bench end', fix: 'Lie with the head near the end of the bench and keep the bar moving in an arc behind it.' },
    { id: 'm4', mistake: 'Too heavy a bar', fix: 'Build up slowly; the stretch at the bottom loads the shoulder.' },
  ],
}];

/* ---------------- landmine flys ---------------- */
const LM_SAFETY = (extra = []) => ({
  cautions: ['Seat the bar end firmly in the landmine pivot and load the plate with a collar before you start.', ...extra, STOP, ILLU],
  modify: ['Use the empty bar or a small plate until the arc feels smooth.'],
  regressions: [], progressions: [],
});
S['landmine-floor-one-arm-chest-fly'] = ['dumbbell-floor-fly', {
  url: GV(16677, 'landmine-floor-one-arm-chest-fly'), name: 'Landmine Floor One Arm Chest Fly',
  aliases: ['Single-arm landmine floor fly', 'Landmine lying one-arm fly', 'Landmine floor fly'],
  equipment: ['Landmine (barbell in a floor pivot)', 'Weight plate', 'Exercise mat'],
  laterality: 'Unilateral', authoredSide: 'right', difficulty: 'Intermediate',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r', 'serratus_r'], stabilizer: ['triceps_r', 'forearm_flexors_r', 'infraspinatus_r', 'core', 'obliques_l'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Lie on the mat, knees bent and feet flat, the landmine pivot on the floor beyond your head; hold the end of the bar in the right hand straight up over the shoulder, palm facing in, elbow soft. Left hand on the stomach.' },
    { id: 'c2', phase: 'lower', text: 'Breathe in and open the arm out to the side in a wide arc, keeping the same soft elbow bend; the bar end follows its arc.' },
    { id: 'c3', phase: 'bottom', text: 'Stop just before the upper arm touches the floor, palm up; feel the stretch across the chest.' },
    { id: 'c4', phase: 'press', text: 'Breathe out and squeeze the chest to sweep the bar end back up over the shoulder.' },
    { id: 'c5', phase: 'reset', text: 'Pause over the shoulder; finish the set, then switch sides.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Bending the elbow into a press', fix: 'Keep the same soft elbow bend through the arc.' },
    { id: 'm2', mistake: 'Letting the bar crash to the floor at the bottom', fix: 'Control the stretch and stop just off the floor.' },
    { id: 'm3', mistake: 'Twisting the trunk to follow the bar', fix: 'Keep both shoulder blades on the mat; the free hand on the stomach helps you feel it.' },
  ],
  safety: LM_SAFETY(['Lie so the bar runs beside your head, not over the face.', 'Shoulder pain in the open position: shorten the arc.']),
  renameKin: { 'Upper arm on the floor': 'Bar', 'Arm opening (upper arm from vertical)': 'Arm opening' }, dropKin: ['Grip'], top: { props: [] },
  kinNorm: { Bar: 'The hand rides the bar\'s arc about the pivot (constant bar length)' },
}];
S['landmine-single-arm-side-low-fly'] = ['landmine-press', {
  url: GV(16683, 'landmine-single-arm-side-low-fly-male'), name: 'Landmine Single Arm Side Low Fly',
  aliases: ['Landmine one-arm low-to-high fly', 'Standing landmine side fly', 'Single-arm landmine low fly'],
  mechanics: 'Isolation (horizontal shoulder flexion with flexion)', difficulty: 'Intermediate',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r', 'serratus_r'], stabilizer: ['obliques_r', 'obliques_l', 'core', 'glute_max_r', 'glute_max_l', 'forearm_flexors_r', 'infraspinatus_r'], lengthened: ['pec_r'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Stand side-on to the landmine with the pivot out to your left; hold the end of the bar in the right hand low in front of the right thigh, palm back, elbow soft, left hand on the hip, ribs down.' },
    { id: 'c2', phase: 'press', text: 'Breathe out and sweep the arm up and across the body, keeping the soft elbow, until the hand is in front of the chest.' },
    { id: 'c3', phase: 'top', text: 'Squeeze the chest for a moment; the hips and trunk stay square.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and lower the bar back along the same arc to in front of the thigh.' },
    { id: 'c5', phase: 'reset', text: 'Re-brace; repeat, then switch sides.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Turning the trunk to swing the bar across', fix: 'Keep the hips and chest facing forward; only the arm moves.' },
    { id: 'm2', mistake: 'Bending the elbow into a curl or press', fix: 'Hold the same soft elbow bend through the arc.' },
    { id: 'm3', mistake: 'Shrugging at the top', fix: 'Keep the shoulder down and back; stop at shoulder height.' },
  ],
  safety: LM_SAFETY(['Stand far enough from the pivot that the bar clears your legs.']),
  labels: { press: 'Fly up', top: 'Squeeze', lower: 'Lower' },
  renameKin: { 'Bar angle': 'Hand path' },
  kinNorm: { 'Stance': 'Hip-width stance, trunk square (clinical opinion)', 'Hand path': 'Low beside the thigh to in front of the chest along the bar\'s arc (clinical opinion)' },
}];

/* ---------------- landmine presses and squats ---------------- */
S['landmine-single-arm-shoulder-press-squat'] = ['kettlebell-one-arm-thruster', {
  url: GV(21734, 'landmine-single-arm-shoulder-press-squat-male'), name: 'Landmine Single Arm Shoulder Press Squat',
  aliases: ['Single-arm landmine thruster', 'Landmine squat to one-arm press', 'Landmine squat and press'],
  equipment: ['Landmine (barbell in a floor pivot)', 'Weight plate'],
  muscles: { target: ['quads*', 'glute_max*', 'ant_deltoid_r'], synergist: ['triceps_r', 'pec_r', 'lat_deltoid_r', 'serratus_r', 'upper_traps_r', 'adductors*', 'hamstrings*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'forearm_flexors_r', 'calves*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Stand facing the landmine, feet about shoulder width, toes slightly out; hold the end of the bar in the right hand in front of the right shoulder, left hand on the hip.' },
    { id: 'c2', phase: 'lower', text: 'Breathe in, brace and squat: hips back and down, chest up; let the bar end ride up to about chin height as it follows its arc, elbow forward.' },
    { id: 'c3', phase: 'bottom', text: 'Thighs about level, heels down, knees out over the toes.' },
    { id: 'c4', phase: 'drive', text: 'Drive the floor away and use the leg drive to press the bar up and forward along its arc.' },
    { id: 'c5', phase: 'lockout', text: 'Arm long, standing tall, ribs down; breathe out.' },
    { id: 'c6', phase: 'return', text: 'Lower the bar back to the shoulder before the next squat; switch sides after the set.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Pressing before the legs drive', fix: 'Let the legs start the bar moving, then finish with the arm.' },
    { id: 'm2', mistake: 'Letting the bar end drift away from the body in the squat', fix: 'Keep the bar end close to the chin and the elbow under it until the drive.' },
    { id: 'm3', mistake: 'Heels lifting or knees caving at the bottom', fix: 'Sit back, keep the heels down and push the knees out.' },
    { id: 'm4', mistake: 'Twisting toward the working side', fix: 'Brace and keep the hips and shoulders square to the bar.' },
  ],
  safety: LM_SAFETY(['Knee or hip pain in the deep squat: squat only as deep as comfortable.', 'Shoulder pain pressing: shorten the press.']),
  renameKin: { 'Stance width (ankle centres)': 'Stance width' },
  kinNorm: { 'Press timing': 'The press is driven by the legs as they straighten (clinical opinion)', 'Free arm': 'Free hand on the hip for balance (clinical opinion)' },
  top: { checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 95, max: 125 }, floorTolerance: 0.5 } },
}];
const BOTH_PRESS = { target: ['ant_deltoid*'], synergist: ['lat_deltoid*', 'triceps*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'spinal_extensors*', 'forearm_flexors*'], lengthened: ['ant_deltoid*'] };
S['landmine-shoulders-press-with-viking-press-attachment'] = ['landmine-press', {
  url: GV(19704, 'landmine-shoulders-press-with-viking-press-attachment-male'), name: 'Landmine Shoulders Press with Viking Press Attachment',
  aliases: ['Landmine Viking press', 'Viking press (landmine handle)', 'Neutral-grip landmine shoulder press'],
  equipment: ['Landmine (barbell in a floor pivot)', 'Viking press handle attachment', 'Weight plate'],
  laterality: 'Bilateral, symmetric', authoredSide: 'bilateral', difficulty: 'Intermediate',
  muscles: BOTH_PRESS,
  cues: [
    { id: 'c1', phase: 'setup', text: 'Stand facing the landmine, feet hip width; hold both Viking handles in front of the shoulders, palms facing in, elbows down, ribs down.' },
    { id: 'c2', phase: 'press', text: 'Breathe out and press the handles up and forward along the bar\'s arc until the arms are long.' },
    { id: 'c3', phase: 'top', text: 'Reach a little at the top so the shoulder blades move around the ribs; do not lean back.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and lower the handles back to the shoulders under control.' },
    { id: 'c5', phase: 'reset', text: 'Re-brace and repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Leaning back to finish the press', fix: 'Squeeze the glutes and keep the ribs over the hips.' },
    { id: 'm2', mistake: 'Elbows flaring out wide', fix: 'Keep the elbows under the handles, slightly in front of the body.' },
    { id: 'm3', mistake: 'Shrugging at the top', fix: 'Reach up without letting the shoulders climb to the ears.' },
  ],
  safety: LM_SAFETY(['Shoulder pain overhead: stop short of the top or use a lower bar angle.']),
  kinNorm: { 'Bar angle': 'The yoke rides the bar\'s arc about the pivot; handles stay square to the bar (clinical opinion)' },
}];
S['landmine-neutral-grip-chest-press-with-viking-press-attachment'] = ['landmine-press', {
  url: GV(19703, 'landmine-neutral-grip-chest-press-with-viking-press-attachment-male'), name: 'Landmine Neutral Grip Chest Press with Viking Press Attachment',
  aliases: ['Landmine Viking chest press', 'Standing landmine chest press, neutral grip', 'Two-hand landmine chest press (Viking handle)'],
  equipment: ['Landmine (barbell in a floor pivot)', 'Viking press handle attachment', 'Weight plate'],
  laterality: 'Bilateral, symmetric', authoredSide: 'bilateral', difficulty: 'Intermediate',
  mechanics: 'Compound (shoulder flexion, elbow extension)',
  muscles: { target: ['pec*', 'ant_deltoid*'], synergist: ['triceps*', 'serratus*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'quads*', 'spinal_extensors*', 'forearm_flexors*'], lengthened: ['pec*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Staggered stance facing the landmine, lean into the bar from the ankles with a long body; hold both Viking handles in front of the lower chest, palms in, elbows tucked.' },
    { id: 'c2', phase: 'press', text: 'Breathe out and press the handles away along the bar\'s arc until the arms are long.' },
    { id: 'c3', phase: 'top', text: 'Reach the shoulder blades forward a little at lockout; keep the ribs down.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and bring the handles back to the chest under control, elbows close to the body.' },
    { id: 'c5', phase: 'reset', text: 'Hold the lean and repeat; switch the front foot between sets.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Arching the lower back to push', fix: 'Squeeze the glutes and keep a straight line from the back heel to the head.' },
    { id: 'm2', mistake: 'Elbows flaring wide', fix: 'Keep the elbows about 30-45 degrees from the body.' },
    { id: 'm3', mistake: 'Standing too upright so it becomes a shoulder press', fix: 'Lean in until the press runs square to the chest.' },
  ],
  safety: LM_SAFETY(['Shoulder pain at the chest: shorten the range.']),
  kinNorm: { 'Bar angle': 'The yoke rides the bar\'s arc about the pivot (clinical opinion)', 'Stance': 'Staggered stance with a forward lean into the bar (clinical opinion)' },
}];
S['landmine-squat-with-linebacker-attachment'] = ['dumbbell-goblet-squat', {
  url: GV(19677, 'landmine-squat-with-linebacker-attachment-male'), name: 'Landmine Squat with Linebacker Attachment',
  aliases: ['Linebacker landmine squat', 'Landmine squat (neutral handles)', 'Landmine yoke squat'],
  equipment: ['Landmine (barbell in a floor pivot)', 'Linebacker handle attachment', 'Weight plate'],
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*', 'ant_deltoid*', 'forearm_flexors*', 'biceps*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Stand facing the landmine, feet about shoulder width, toes slightly out; hold both linebacker handles in front of the chest, palms in, elbows down.' },
    { id: 'c2', phase: 'lower', text: 'Breathe in, brace and squat: hips back and down, chest up; let the handles ride up toward the chin as they follow the bar\'s arc.' },
    { id: 'c3', phase: 'bottom', text: 'Thighs about level, heels down, knees out over the toes, elbows forward.' },
    { id: 'c4', phase: 'rise', text: 'Drive the floor away and stand tall; breathe out near the top.' },
    { id: 'c5', phase: 'reset', text: 'Stand tall with the handles at the chest, reset the brace, repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Leaning on the bar and letting the chest fall', fix: 'Keep the chest up and the weight over the mid-foot; the bar only guides the path.' },
    { id: 'm2', mistake: 'Heels lifting at the bottom', fix: 'Sit back more and keep the whole foot down.' },
    { id: 'm3', mistake: 'Knees caving in', fix: 'Push the knees out in line with the toes.' },
  ],
  safety: LM_SAFETY(['Knee or hip pain in the deep squat: squat only as deep as comfortable.']),
  renameKin: { 'Stance width (ankle centres)': 'Stance width', Dumbbell: 'Handles' },
  kinNorm: { Handles: 'The handles ride the bar\'s arc about the pivot (clinical opinion)' },
}];

/* ---------------- barbell presses and shrugs ---------------- */
S['barbell-seated-behind-head-military-press'] = ['smith-behind-neck-press', {
  url: GV(5001, 'barbell-seated-behind-head-military-press'), name: 'Barbell Seated Behind Head Military Press',
  aliases: ['Seated behind-the-neck press', 'Seated barbell press behind the neck', 'Behind-neck military press'],
  equipment: ['Barbell', 'Flat bench'],
  cueText: {
    c1: 'Sit tall on a bench, feet planted; wide overhand grip (hands well outside the shoulders), the barbell held overhead with the arms nearly straight (take it from a rack or a partner).',
    c4: 'Breathe out and press straight up to nearly straight arms, the bar staying just behind the head.',
    c5: 'Hold the top briefly, re-brace and go again; rack the bar after the last rep.',
  },
  mistakes: [
    { id: 'm1', mistake: 'Lowering the bar onto the neck', fix: 'Stop at the base of the skull.' },
    { id: 'm2', mistake: 'Forcing the range with stiff shoulders', fix: 'Only press behind the neck if the arms reach this position without pain; otherwise press in front.' },
    { id: 'm3', mistake: 'Bar drifting forward or back', fix: 'Keep it moving straight up and down just behind the head, wrists over the elbows.' },
    { id: 'm4', mistake: 'Locking the elbows hard at the top', fix: 'Stop just short of a hard lockout.' },
  ],
  safety: { cautions: ['Use a rack (or a spotter) to take and return the bar; a free bar behind the neck cannot be dumped forward safely.', 'The behind-the-neck position needs a lot of shoulder external rotation; skip it if it pinches.', STOP, ILLU], modify: ['Shoulder pain: press in front of the face instead.'], regressions: ['Smith machine behind-the-neck press.', 'Seated dumbbell shoulder press.'], progressions: ['Heavier load in small steps.'] },
  top: { props: [] },
}];

/* ---------------- lifts from the back rack ---------------- */
S['barbell-heaving-snatch-balance'] = ['barbell-hang-snatch', {
  url: GV(3387, 'barbell-heaving-snatch-balance', 'animated-gifs'), name: 'Barbell Heaving Snatch Balance',
  aliases: ['Heaving snatch balance', 'Push snatch balance', 'Snatch balance with a dip and drive'],
  mechanics: 'Compound (dip and drive, squat catch overhead)',
  muscles: { target: ['quads*', 'glute_max*', 'ant_deltoid*', 'triceps*'], synergist: ['lat_deltoid*', 'upper_traps*', 'serratus*', 'calves*', 'hamstrings*', 'adductors*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'rhomboids_midtrap*', 'forearm_flexors*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Bar on the upper back behind the neck, wide snatch grip, feet about hip to shoulder width, toes slightly out.' },
    { id: 'c2', phase: 'dip', text: 'Brace and dip straight down a few inches, trunk upright, weight over the mid-foot.' },
    { id: 'c3', phase: 'snatch', text: 'Drive hard so the bar leaves the back, then push yourself straight down under it and lock the arms as you land in a deep squat; feet stay in place.' },
    { id: 'c4', phase: 'stand', text: 'Hold the bottom for a moment, then stand up with the bar locked overhead.' },
    { id: 'c5', phase: 'lower', text: 'Lower the bar under control back onto the upper back and reset.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Pressing the bar out slowly instead of dropping under it', fix: 'Use the drive to float the bar, then punch yourself down under it.' },
    { id: 'm2', mistake: 'Catching with soft elbows', fix: 'Lock the arms as you land; shoulders active, armpits forward.' },
    { id: 'm3', mistake: 'Bar landing in front of the head', fix: 'Push it straight up behind the head so it ends over the mid-foot.' },
    { id: 'm4', mistake: 'Chest falling in the squat', fix: 'Stay upright and keep the bar over the back of the neck.' },
  ],
  safety: { cautions: ['Learn it with a dowel or an empty bar under coaching; work in a rack or on a platform with bumper plates.', 'Know how to miss: push the bar away behind you and step forward out from under it.', 'Shoulder pain overhead or poor overhead squat mobility: use overhead squats with a dowel instead.', STOP, ILLU], modify: ['Catch higher (power position) until the overhead squat is solid.'], regressions: ['Overhead squat with a dowel.', 'Behind-the-neck push press.'], progressions: ['Snatch balance (no dip, faster drop).', 'Full snatch.'] },
  labels: { setup: 'Bar on the back', dip: 'Dip', snatch: 'Drive and drop under', stand: 'Stand up', lower: 'Bar back to the shoulders' },
  kinNorm: { Start: 'Bar on the upper traps behind the neck, short dip with an upright trunk (clinical opinion)', Catch: 'Catch in a deep squat with locked arms, bar over the mid-foot (clinical opinion)' },
}];
S['barbell-snatch-balance'] = ['barbell-hang-snatch', {
  url: GV(11624, 'barbell-snatch-balance'), name: 'Barbell Snatch Balance',
  aliases: ['Snatch balance', 'Drop snatch balance', 'Overhead drop to squat'],
  mechanics: 'Compound (fast drop under the bar, squat catch overhead)', difficulty: 'Advanced',
  muscles: { target: ['quads*', 'glute_max*', 'ant_deltoid*', 'triceps*'], synergist: ['lat_deltoid*', 'upper_traps*', 'serratus*', 'hamstrings*', 'adductors*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'rhomboids_midtrap*', 'forearm_flexors*', 'calves*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Bar on the upper back behind the neck, wide snatch grip, feet set where you catch the snatch, toes out.' },
    { id: 'c2', phase: 'dip', text: 'Brace with a quick, small unweighting dip; keep the trunk upright.' },
    { id: 'c3', phase: 'snatch', text: 'Drive the bar off the back just enough to get under it and drop fast, punching the arms straight as you sit into a deep squat.' },
    { id: 'c4', phase: 'stand', text: 'Find balance in the bottom with the bar over the mid-foot, then stand up with it locked overhead.' },
    { id: 'c5', phase: 'lower', text: 'Lower the bar under control back onto the upper back and reset.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Dipping big and pressing the bar up instead of dropping under it', fix: 'Keep the dip small; the speed comes from dropping, not from pushing the bar.' },
    { id: 'm2', mistake: 'Catching with soft elbows or the bar in front', fix: 'Punch the arms straight as you land; bar behind the head, over the mid-foot.' },
    { id: 'm3', mistake: 'Losing balance forward in the squat', fix: 'Sit straight down with the chest up and heels down.' },
  ],
  safety: { cautions: ['Learn it with a dowel or an empty bar under coaching; work in a rack or on a platform with bumper plates.', 'Know how to miss: push the bar away behind you and step forward out from under it.', 'Shoulder pain overhead or poor overhead squat mobility: use overhead squats with a dowel instead.', STOP, ILLU], modify: ['The feet stay planted here; many lifters also jump the feet from the pulling to the receiving stance as they drop.'], regressions: ['Heaving snatch balance.', 'Overhead squat.'], progressions: ['Full snatch.'] },
  labels: { setup: 'Bar on the back', dip: 'Unweight', snatch: 'Drop under', stand: 'Stand up', lower: 'Bar back to the shoulders' },
  kinNorm: { Start: 'Bar on the upper traps behind the neck, a small quick dip (clinical opinion)', Catch: 'Fast drop into a deep squat with locked arms, bar over the mid-foot (clinical opinion)' },
}];

/* ---------------- EZ bar raises, presses, curls and extensions ---------------- */
const EZ_SAFE = (extra = []) => ({ cautions: [...extra, STOP, ILLU], modify: ['Use a light bar; raises are long-lever moves.'], regressions: [], progressions: ['Slower lowering.', 'Add load in small steps.'] });
S['ez-bar-incline-pronated-grip-front-raise'] = ['incline-dumbbell-front-raise', {
  url: GV(21221, 'ez-bar-incline-pronated-grip-front-raise'), name: 'EZ bar Incline Pronated Grip Front Raise',
  aliases: ['Prone incline EZ bar front raise', 'Chest-supported EZ bar front raise, overhand', 'Incline bench prone front raise'],
  equipment: ['EZ curl bar', 'Adjustable bench (45 degrees)'],
  muscles: { target: ['ant_deltoid*'], synergist: ['pec*', 'lat_deltoid*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'triceps*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Lie face down on a bench set to about 45 degrees, chest on the pad, chin just over the top; hold an EZ bar overhand on the outer bends, arms hanging straight down.' },
    { id: 'c2', phase: 'raise', text: 'Breathe out and raise the bar forward in an arc with nearly straight arms until it is a little above level in front of the head.' },
    { id: 'c3', phase: 'top', text: 'Pause; keep the chest on the pad and the neck long.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and lower the bar slowly back to hanging.' },
    { id: 'c5', phase: 'reset', text: 'Let the arms hang for a moment; repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Lifting the chest off the pad to swing the bar', fix: 'Keep the chest down; only the arms move.' },
    { id: 'm2', mistake: 'Bending the elbows to shorten the lever', fix: 'Keep a small fixed elbow bend.' },
    { id: 'm3', mistake: 'Shrugging toward the ears', fix: 'Keep the shoulders down as the arms rise.' },
  ],
  safety: EZ_SAFE(['Climb on and off the bench with the bar on the floor; pick it up once you are set.']),
  kinNorm: { 'Back pad angle': 'Prone on a 45-degree pad (chest supported)', 'Shoulder flexion': 'From hanging to a little above level (clinical opinion)' },
}];
S['ez-bar-incline-lying-rear-delt-raise'] = ['barbell-rear-delt-raise', {
  url: GV(21213, 'ez-bar-incline-lying-rear-delt-raise'), name: 'EZ Bar Incline Lying Rear Delt Raise',
  aliases: ['Chest-supported EZ bar rear delt raise', 'Prone incline EZ bar rear delt row', 'Incline bench rear delt raise with EZ bar'],
  equipment: ['EZ curl bar', 'Adjustable bench (45 degrees)'], difficulty: 'Beginner',
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['infraspinatus*', 'upper_traps*', 'lat_deltoid*', 'biceps*'], stabilizer: ['spinal_extensors*', 'forearm_flexors*', 'core'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Lie face down on a bench set to about 45 degrees, chest on the pad, chin just over the top; hold an EZ bar overhand on the outer bends, arms hanging straight down.' },
    { id: 'c2', phase: 'raise', text: 'Breathe out and lift the elbows out wide to the sides until the upper arms are about level with the shoulders; the forearms hang and the bar rises toward the pad.' },
    { id: 'c3', phase: 'squeeze', text: 'Squeeze the back of the shoulders and the shoulder blades together for a moment.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and lower slowly to straight arms.' },
    { id: 'c5', phase: 'reset', text: 'Keep the chest on the pad; repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Pulling the elbows back to the ribs (turns it into a row)', fix: 'Lead with the elbows out to the sides, upper arms square to the trunk.' },
    { id: 'm2', mistake: 'Lifting the chest off the pad', fix: 'Keep the chest down; only the arms and shoulder blades move.' },
    { id: 'm3', mistake: 'Shrugging toward the ears', fix: 'Squeeze the shoulder blades back and down.' },
  ],
  safety: EZ_SAFE(['Climb on and off the bench with the bar on the floor; pick it up once you are set.']),
  renameKin: { 'Trunk inclination': 'Trunk inclination' },
  kinNorm: { 'Trunk inclination': 'Chest supported on a 45-degree pad (clinical opinion)' },
}];
S['ez-bar-incline-front-raise'] = ['incline-dumbbell-front-raise', {
  url: GV(21196, 'ez-bar-incline-front-raise'), name: 'EZ bar Incline Front Raise',
  aliases: ['Incline bench EZ bar front raise', 'Lying incline EZ bar front raise', 'Seated incline front raise with EZ bar'],
  equipment: ['EZ curl bar', 'Adjustable bench (incline)'],
  muscles: { target: ['ant_deltoid*'], synergist: ['pec*', 'lat_deltoid*', 'serratus*'], stabilizer: ['core', 'forearm_flexors*', 'triceps*', 'upper_traps*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Lie back on an incline bench, feet planted, head on the pad; hold an EZ bar overhand on the outer bends with long arms, bar just above the thighs.' },
    { id: 'c2', phase: 'raise', text: 'Breathe out and raise the bar forward and up in an arc with nearly straight arms until the arms point straight up.' },
    { id: 'c3', phase: 'top', text: 'Pause over the shoulders; keep the back and head on the pad.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and lower the bar slowly to just above the thighs.' },
    { id: 'c5', phase: 'reset', text: 'Do not rest the bar on the thighs; repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Bending the elbows to make it easier', fix: 'Keep a small fixed elbow bend.' },
    { id: 'm2', mistake: 'Lifting the head or shoulders off the pad', fix: 'Stay on the pad; only the arms move.' },
    { id: 'm3', mistake: 'Dropping the bar onto the thighs', fix: 'Lower under control and stop just above them.' },
  ],
  safety: EZ_SAFE(),
}];
S['ez-bar-standing-front-raise'] = ['dumbbell-front-raise', {
  url: GV(13749, 'ez-bar-standing-front-raise'), name: 'EZ Bar Standing Front Raise',
  aliases: ['EZ curl bar front raise', 'Standing EZ bar front raise', 'Two-hand EZ bar raise'],
  equipment: ['EZ curl bar'], laterality: 'Bilateral, symmetric', authoredSide: 'bilateral',
  muscles: { target: ['ant_deltoid*'], synergist: ['pec*', 'lat_deltoid*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'forearm_flexors*', 'triceps*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Stand tall, feet hip width, soft knees; hold an EZ bar overhand on the outer bends, arms long, bar in front of the thighs.' },
    { id: 'c2', phase: 'raise', text: 'Breathe out and raise the bar forward in an arc with nearly straight arms to a little above shoulder height.' },
    { id: 'c3', phase: 'top', text: 'Pause; ribs down, no lean back.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and lower slowly to the thighs.' },
    { id: 'c5', phase: 'reset', text: 'Stay braced; repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Leaning back and swinging the bar up', fix: 'Squeeze the glutes, brace and use a lighter bar.' },
    { id: 'm2', mistake: 'Shrugging at the top', fix: 'Keep the shoulders down; stop just above shoulder height.' },
    { id: 'm3', mistake: 'Bending the elbows more as you lift', fix: 'Keep the same small elbow bend.' },
  ],
  safety: EZ_SAFE(),
  renameKin: { 'Shoulder flexion (peak)': 'Shoulder flexion' },
}];
S['ez-bar-seated-close-grip-shoulder-press'] = ['barbell-seated-behind-head-military-press', {
  url: GV(16185, 'ez-bar-seated-close-grip-shoulder-press'), name: 'EZ bar Seated Close grip Shoulder Press',
  aliases: ['Seated close-grip EZ bar press', 'EZ bar seated military press, close grip', 'Seated EZ bar overhead press'],
  equipment: ['EZ curl bar', 'Flat bench'], difficulty: 'Beginner',
  muscles: { target: ['ant_deltoid*'], synergist: ['triceps*', 'lat_deltoid*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Sit tall on a bench, feet planted; hold an EZ bar overhand on the inner bends (close grip) overhead with the arms nearly straight.' },
    { id: 'c2', phase: 'lower', text: 'Breathe in and lower the bar in front of the face to the upper chest, elbows forward and under the bar; tip the chin back a little so it passes.' },
    { id: 'c3', phase: 'bottom', text: 'Bar just under the chin, forearms about vertical, ribs down.' },
    { id: 'c4', phase: 'press', text: 'Breathe out and press back up close to the face until the arms are nearly straight overhead.' },
    { id: 'c5', phase: 'reset', text: 'Hold the top briefly and go again.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Leaning back and turning it into an incline press', fix: 'Sit tall, brace and keep the ribs down.' },
    { id: 'm2', mistake: 'Elbows flaring wide', fix: 'Keep the elbows forward under the bar; the close grip favours the front of the shoulders and the triceps.' },
    { id: 'm3', mistake: 'Pressing the bar out in front', fix: 'Keep the bar close to the face and finish over the head.' },
  ],
  safety: EZ_SAFE(['Shoulder or wrist pain with the close grip: widen it or use dumbbells.']),
  kinNorm: { 'Bar path': 'In front of the face from overhead to the upper chest (clinical opinion)', 'Grip width': 'Close grip on the inner cambers (clinical opinion)' },
  labels: { setup: 'Arms overhead', lower: 'Lower to the chest', bottom: 'Bottom: upper chest', press: 'Press up', reset: 'Top' },
}];
S['barbell-behind-the-back-push-press'] = ['barbell-hang-snatch', {
  url: GV(11731, 'barbell-behind-the-back-push-press'), name: 'Barbell Behind the Back Push Press',
  aliases: ['Behind-the-neck push press', 'Back-rack push press', 'Push press from behind the neck'],
  mechanics: 'Compound (dip and drive, overhead press)', difficulty: 'Intermediate',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'triceps*'], synergist: ['upper_traps*', 'serratus*', 'quads*', 'glute_max*', 'calves*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'rhomboids_midtrap*', 'infraspinatus*', 'forearm_flexors*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Bar on the upper back behind the neck (as for a back squat), hands a little wider than the shoulders, feet hip width, trunk tall and braced.' },
    { id: 'c2', phase: 'dip', text: 'Dip straight down a short way by bending the knees; trunk upright, heels down.' },
    { id: 'c3', phase: 'snatch', text: 'Drive hard up through the legs onto the balls of the feet so the bar leaves the back, then keep pressing straight up to locked arms.' },
    { id: 'c4', phase: 'stand', text: 'Arms straight overhead, bar over the back of the neck and the mid-foot, heels back down.' },
    { id: 'c5', phase: 'lower', text: 'Lower the bar under control back onto the upper back, softening the knees to cushion it.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Dipping by folding forward at the hips', fix: 'Bend the knees and keep the trunk upright.' },
    { id: 'm2', mistake: 'Pressing before the legs finish the drive', fix: 'Let the leg drive launch the bar, then press.' },
    { id: 'm3', mistake: 'Pushing the head forward into the bar path', fix: 'Keep the head neutral; the bar travels straight up behind it.' },
    { id: 'm4', mistake: 'Dropping the bar onto the neck on the way down', fix: 'Lower with control and catch it on the traps with soft knees.' },
  ],
  safety: { cautions: ['Take the bar from a rack at shoulder height; work in the rack with safety pins.', 'The behind-the-neck position needs good shoulder mobility; skip it if it pinches.', STOP, ILLU], modify: ['Lighter bar; shorter dip.'], regressions: ['Push press from the front rack.', 'Seated behind-the-neck press.'], progressions: ['Behind-the-neck jerk.', 'Heaving snatch balance.'] },
  labels: { setup: 'Bar on the back', dip: 'Dip', snatch: 'Drive and press', stand: 'Lockout', lower: 'Bar back to the shoulders' },
  renameKin: { Start: 'Dip', Catch: 'Press' },
  addKin: { measure: 'Drive', setup: '', peak: '', norm: 'Leg drive onto the balls of the feet launches the bar (clinical opinion)', sources: [] },
  kinNorm: { Dip: 'Short dip, trunk upright (clinical opinion)', Press: 'Lockout overhead, bar over the mid-foot (clinical opinion)' },
}];
S['ez-bar-drag-bicep-curl'] = ['dumbbell-drag-curl', {
  url: GV(12197, 'ez-bar-drag-bicep-curl', 'animated-gifs'), name: 'EZ-Bar Drag Bicep Curl',
  aliases: ['EZ bar drag curl', 'Drag curl with EZ bar', 'EZ curl bar body drag curl'],
  equipment: ['EZ curl bar'],
  cues: [
    { id: 'c1', phase: 'setup', text: 'Stand tall, feet hip width; hold an EZ bar underhand on the outer bends, arms long, bar against the front of the thighs.' },
    { id: 'c2', phase: 'lift', text: 'Breathe out and drag the bar straight up the front of the body: the elbows travel back, not forward.' },
    { id: 'c3', phase: 'top', text: 'Squeeze at the lower chest, elbows behind the trunk, shoulders down and back.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and slide the bar back down the body to straight arms.' },
    { id: 'c5', phase: 'reset', text: 'Arms straight, bar at the thighs; repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Letting the elbows swing forward (it turns into a normal curl)', fix: 'Think "elbows back": the bar stays close to the body all the way up.' },
    { id: 'm2', mistake: 'Shrugging or rolling the shoulders forward at the top', fix: 'Keep the chest up and the shoulders down and back.' },
    { id: 'm3', mistake: 'Leaning back to start the weight', fix: 'Brace the trunk; lighten the bar.' },
    { id: 'm4', mistake: 'Bar drifting away from the body', fix: 'Keep it brushing the thighs and abdomen.' },
  ],
  renameKin: { 'Elbow flexion (forearm to upper arm)': 'Elbow flexion', 'Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)': 'Forearm rotation', 'Upper arm from the trunk line (sagittal)': 'Upper arm from the trunk line', 'Dumbbell path': 'Bar path' },
}];
S['barbell-behind-the-back-shrug'] = ['dumbbell-shrug', {
  url: GV(16040, 'barbell-behind-the-back-shrug'), name: 'Barbell Behind The Back Shrug',
  aliases: ['Behind-the-back barbell shrug', 'Rear barbell shrug', 'Barbell shrug behind the body'],
  equipment: ['Barbell'], difficulty: 'Intermediate',
  muscles: { target: ['upper_traps*'], synergist: ['rhomboids_midtrap*'], stabilizer: ['forearm_flexors*', 'post_deltoid*', 'core', 'spinal_extensors*'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Stand tall, feet hip width; hold a barbell behind you with an overhand grip, hands about shoulder width, arms straight, the bar just behind the buttocks (take it from a rack set at that height).' },
    { id: 'c2', phase: 'raise', text: 'Breathe out and lift the shoulders straight up toward the ears; the bar slides up the back of the thighs.' },
    { id: 'c3', phase: 'hold', text: 'Pause at the top for a second; arms stay straight, chest up.' },
    { id: 'c4', phase: 'lower', text: 'Breathe in and lower slowly to a full stretch.' },
    { id: 'c5', phase: 'reset', text: 'Stay tall and repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Bending the elbows to pull the bar up', fix: 'Keep the arms straight; only the shoulders move.' },
    { id: 'm2', mistake: 'Leaning forward as the bar rises', fix: 'Stand tall with the chest up.' },
    { id: 'm3', mistake: 'Rolling the shoulders in circles', fix: 'Move straight up and down.' },
  ],
  safety: { cautions: ['Take the bar from a rack set at about hip height and return it there; picking it up behind you from the floor is awkward.', STOP, ILLU], modify: ['Lighter bar if the shoulders or wrists feel strained behind the body.'], regressions: ['Dumbbell shrug.'], progressions: ['Heavier bar; pause longer at the top.'] },
}];
S['ez-bar-lying-close-grip-triceps-extension-behind-head'] = ['barbell-lying-triceps-extension-skull-crusher', {
  url: GV(25924, 'ez-bar-lying-close-grip-triceps-extension-behind-head'), name: 'EZ-Bar Lying Close Grip Triceps Extension behind Head',
  aliases: ['EZ bar lying extension behind the head', 'Close-grip EZ skull crusher behind the head', 'EZ bar French press behind the head'],
  equipment: ['EZ curl bar', 'Flat bench'], difficulty: 'Intermediate',
  muscles: { target: ['triceps*'], synergist: [], stabilizer: ['lats*', 'post_deltoid*', 'forearm_flexors*', 'core'] },
  cues: [
    { id: 'c1', phase: 'setup', text: 'Lie on a flat bench with the head near its end, feet flat; hold an EZ bar overhand on the inner bends (close grip), arms straight and angled back over the forehead.' },
    { id: 'c2', phase: 'lower', text: 'Breathe in and bend only the elbows, lowering the bar in an arc behind the head.' },
    { id: 'c3', phase: 'bottom', text: 'Stretch at the bottom with the bar behind the head; upper arms stay angled back and still, elbows in.' },
    { id: 'c4', phase: 'press', text: 'Breathe out and straighten the elbows back to the start, moving only the forearms.' },
    { id: 'c5', phase: 'reset', text: 'Keep the upper arms angled back (tension stays on the triceps); repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Swinging the upper arms back and forth (turns it into a pullover)', fix: 'Fix the upper arms at the angle; only the elbows move.' },
    { id: 'm2', mistake: 'Elbows flaring out', fix: 'Keep the elbows about as wide as the grip.' },
    { id: 'm3', mistake: 'Bar hitting the head or the bench', fix: 'Lie with the head at the end of the bench so the bar can pass behind it.' },
  ],
  safety: EZ_SAFE(['Elbow pain in the deep stretch: shorten the range or use a cable.']),
  kinNorm: { 'Upper arm angle': 'Upper arms angled back past vertical and held still (clinical opinion)', 'Bar clearance': 'Bar passes behind the head, clear of the bench (clinical opinion)' },
}];
S['barbell-one-arm-floor-press'] = ['single-arm-dumbbell-floor-press', {
  url: GV(21388, 'barbell-one-arm-floor-press'), name: 'Barbell One Arm Floor Press',
  aliases: ['Single-arm barbell floor press', 'One-arm barbell floor press', 'Barbell floor press, one hand'],
  equipment: ['Barbell (small plates)', 'Exercise mat'], difficulty: 'Advanced',
  muscles: { target: ['pec_r', 'triceps_r', 'ant_deltoid_r'], synergist: ['serratus_r', 'obliques*'], stabilizer: ['forearm_flexors_r', 'forearm_extensors_r', 'biceps_r', 'infraspinatus_r', 'rhomboids_midtrap_r', 'core'] },
  cueText: {
    c1: 'Lie on the mat, knees bent, feet flat; hold a barbell by its middle in the right hand, pressed up over the shoulder, the bar running across the body; the free arm rests on the floor out to the side.',
    c2: 'Breathe in and lower with the elbow about 45 degrees from the side, forearm vertical, keeping the long bar level.',
    c4: 'Breathe out and press straight up without letting the bar tip or the body roll.',
  },
  addMistake: [{ id: 'm6', mistake: 'Letting the bar tip to one side', fix: 'Grip it exactly at its balance point, squeeze hard and move slowly; start with an empty or light bar.' }],
  safety: { cautions: ['Use small plates (or an empty bar) so they clear the floor and the free arm, and have a partner hand you the bar or start with it on the floor beside you.', 'The long bar tips easily: find the exact balance point before the first rep.', STOP, ILLU], modify: ['Lighter or shorter bar.'], regressions: ['Single-arm dumbbell floor press.'], progressions: ['Slower lowering.'] },
  top: { props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }] },
}];
S['ez-bar-shoulder-press-sit-up'] = ['arms-overhead-full-sit-up', {
  url: GV(12442, 'ez-bar-shoulder-press-sit-up', 'animated-gifs'), name: 'EZ-Bar Shoulder Press Sit-up',
  aliases: ['EZ bar sit-up and press', 'Sit-up to overhead press with EZ bar', 'Weighted sit-up press'],
  equipment: ['EZ curl bar', 'Exercise mat'], difficulty: 'Intermediate',
  muscles: { target: ['core', 'ant_deltoid*'], synergist: ['obliques*', 'hip_flexors*', 'triceps*', 'lat_deltoid*'], stabilizer: ['quads*', 'upper_traps*', 'serratus*', 'forearm_flexors*'] },
  cues: [
    { id: 'c1', phase: 'lie', text: 'Lie on your back, knees bent, feet flat; hold an EZ bar overhand on the outer bends at the upper chest, elbows by your sides.' },
    { id: 'c2', phase: 'up', text: 'Breathe out and curl up, head and shoulders first, keeping the bar at the chest until you sit tall.' },
    { id: 'c3', phase: 'top', text: 'Press the bar overhead until the arms are long, then bring it back to the chest; stay tall.' },
    { id: 'c4', phase: 'down', text: 'Breathe in and roll back down slowly, low back first, bar at the chest.' },
    { id: 'c5', phase: 'rest', text: 'Shoulders back on the mat; repeat.' },
  ],
  mistakes: [
    { id: 'm1', mistake: 'Throwing the bar forward to sit up', fix: 'Keep the bar at the chest and curl up with the abs.' },
    { id: 'm2', mistake: 'Leaning back as you press', fix: 'Sit tall with the chest over the hips before pressing.' },
    { id: 'm3', mistake: 'Dropping back down fast', fix: 'Roll down slowly, one segment at a time.' },
    { id: 'm4', mistake: 'Feet lifting', fix: 'Anchor the feet (under a pad or a partner) or use a lighter bar.' },
  ],
  safety: { cautions: ['Low-back pain in the sit-up: use a crunch with the press seated instead.', 'Start with an empty EZ bar.', STOP, ILLU], modify: ['Anchor the feet.'], regressions: ['Sit-up with arms crossed.', 'Seated EZ bar press.'], progressions: ['Heavier bar.'] },
  labels: { lie: 'Lie, bar at the chest', up: 'Sit up', top: 'Press overhead and back', down: 'Roll down', rest: 'Rest' },
  retime: { lie: [0, 0.7], up: [0.7, 2.1], top: [2.1, 4.3], down: [4.3, 6.3], rest: [6.3, 6.9] },
  kinNorm: { Arms: 'Bar at the chest during the sit-up, pressed overhead at the top (clinical opinion)' },
}];
