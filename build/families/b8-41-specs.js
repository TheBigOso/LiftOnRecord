// Batch 8 package b8-41: compact meta specs. `node build/families/b8-41-specs.js [id ...]` writes build/meta/<id>.json via
// b8-41-meta.js derive(base, spec); each base is the existing module whose author the b8-41 author follows (same phases).
// The author scripts fill the measured kinematics rows (and the check measure where they compute it).
const M = require('./b8-41-meta');
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';
const S = [];
const add = (base, spec) => S.push([base, spec]);

add('barbell-lying-row-on-rack', {
  id: 'barbell-lying-close-grip-overhand-row-on-rack', name: 'Barbell Lying Close Grip Overhand Row on Rack', url: '',
  aliases: ['Close-grip barbell bench row', 'Close-grip chest-supported barbell row', 'Narrow overhand prone row on a high bench'],
  cues: { setup: 'Lie face down on a high flat bench inside a rack, chin past the end; bar on the safety pins below, overhand grip with the hands close together (about a fist width inside the shoulders).',
    pull: 'Drive the elbows back and up, close to the sides of the bench, and pull the bar up to the bench under the lower chest.' },
  mistakes: [['Lifting the chest off the bench', 'Keep the chest and hips on the pad; only the arms move.'], ['Short reps', 'Touch the underside of the bench every rep.'], ['Elbows flaring wide', 'With the close grip, keep the elbows close to the bench.'], ['Dropping the bar onto the pins', 'Lower under control and set it down lightly.']],
  kin: [['Body on the bench', 'Chest-supported rows remove most of the lower-back load of a bent-over row (Fenwick 2009 compared rowing exercises)', ['fenwick2009']], ['Elbow flexion', 'Close grip with the elbows near the body works the lats and mid back (Lehman 2004)', ['lehman2004']], ['Tempo', 'About 1 s up and 2 s down (clinical opinion)']],
  safety: { modify: ['Wrist strain from the close grip: widen it to shoulder width.'], regressions: ['Chest-supported dumbbell row.', 'Barbell lying row on rack (shoulder-width grip).'] },
});

add('barbell-shoulder-grip-upright-row', {
  id: 'barbell-wide-grip-upright-row-front-pov', name: 'Barbell Wide Grip Upright Row (front POV)', url: '',
  aliases: ['Wide-grip barbell upright row', 'Wide upright row', 'Barbell upright row, wide grip'],
  cues: { setup: 'Stand tall, feet about hip width, knees soft, ribs down. Overhand grip about 1.5 times shoulder width, bar hanging against the thighs.',
    pull: 'Breathe out and lead with the elbows out to the sides: pull the bar straight up close to the body.',
    top: 'Stop with the elbows at about shoulder height and the bar at the lower chest. Do not shrug to the ears.' },
  mistakes: [['Pulling the elbows above shoulder height', 'Stop with the elbows level with the shoulders.'], ['Hands leading the elbows', 'Think elbows up and out; wrists stay fairly straight.'], ['Leaning back and swinging', 'Brace and keep the trunk still.'], ['Bar drifting away from the body', 'Keep the bar close all the way up.']],
  kin: [['Shoulder abduction (elbow height)', 'Stop at about 90 degrees of elevation, elbows at shoulder height; rows above 90 degrees were associated with impingement signs (impingement study 2014; Schoenfeld 2011)', ['impinge2014', 'schoenfeld2011']], ['Elbow flexion', 'Arms long at the bottom; with the wide grip the elbows bend less at the top, about 70-90 degrees (clinical opinion)'], ['Hand path', 'Hands travel straight up close to the body, about 1.5 times shoulder width apart; wider grips raised deltoid and trapezius activity (grip width study 2013)', ['gripwidth2013']], ['Trunk', 'Upright and still (clinical opinion)'], ['Tempo', 'Controlled, about 1-2 s up and 2 s down (clinical opinion)']],
  rx: { load: 'User-chosen barbell load; moderate, with the elbows stopping at about shoulder height' },
  camera: { default: 'front', presets: { front: { yaw: 90, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 42, pitch: 16, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' }, back: { yaw: -60, pitch: 30, label: 'Back' }, top: { yaw: 20, pitch: 72, label: 'Top' } } },
  safety: { cautions: ['Stop if sharp pain, a pinching feeling in the front or top of the shoulder, numbness or tingling occurs.', 'The barbell load is user-chosen: pick a weight you can control for every rep with good form.', 'Keep the elbows at or below shoulder height; people with shoulder impingement may need to skip this exercise or use a lateral raise instead (Schoenfeld 2011).'],
    modify: ['Pinching at the top: stop lower, elbows below shoulder height.'], regressions: ['Lighter bar and a shorter range.', 'Dumbbell lateral raise.'], progressions: ['Slower lowering (3 s).', 'Pause for 1 s at the top.'] },
});

add('barbell-stiff-legged-deadlift', {
  id: 'barbell-wide-stance-stiff-leg-deadlift', name: 'Barbell Wide Stance Stiff Leg Deadlift', url: '',
  aliases: ['Wide-stance stiff-leg deadlift', 'Sumo-stance stiff-leg deadlift', 'Wide-stance straight-leg deadlift'],
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['spinal_extensors*', 'adductors*'], stabilizer: ['lats*', 'upper_traps*', 'rhomboids_midtrap*', 'forearm_flexors*', 'obliques*', 'core', 'calves*', 'glute_med*'] },
  notes: { adductors: 'The wide stance puts the adductors to work extending the hips and lengthens them at the bottom.', glute_med: 'Holds the knees out over the turned-out feet.' },
  cues: { setup: 'Stand tall with the feet wide (about 1.5 times shoulder width), toes turned out a little; bar in front of the thighs, overhand grip about shoulder width with the hands inside the legs. Knees just unlocked.',
    lower: 'Push the hips straight back and lower the bar down between the legs with a flat back; the knees stay nearly straight and pointed over the toes.' },
  mistakes: [['Rounding the back to reach lower', 'Stop where the back would round.'], ['Knees caving in', 'Keep the knees over the toes.'], ['Bending the knees into a squat', 'Keep the knee bend small and constant.'], ['Leaning back at the top', 'Finish tall with the glutes, ribs down.']],
  kin: [['Hip flexion', 'Deep hip hinge with a flat back; the knees stay almost straight so the hamstrings do most of the work (Lee 2018 for the straight-knee Romanian style)', ['lee2018']], ['Knee flexion', 'Knees nearly straight, about 5-15 degrees, held through the rep (clinical opinion)'], ['Trunk inclination', 'Trunk near or a little above horizontal at the bottom (clinical opinion)'], ['Bar path', 'Bar close to the legs, over mid-foot (common coaching)'], ['Stance', 'Feet wider than the shoulders with the toes turned out; the hands hang inside the legs (from the exercise name)'], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)']],
  safety: { regressions: ['Dumbbell stiff-leg deadlift.', 'Barbell stiff-legged deadlift with a hip-width stance.'] },
});

add('barbell-incline-reverse-grip-press', {
  id: 'barbell-wide-reverse-grip-bench-press', name: 'Barbell Wide Reverse Grip Bench Press', url: '',
  aliases: ['Wide underhand bench press', 'Wide supinated-grip bench press', 'Wide reverse-grip flat bench press'],
  equipment: ['Barbell', 'Flat bench', 'Bench-press stands'],
  cues: { setup: 'Lie on a flat bench, shoulder blades back and down, feet planted. Underhand grip clearly wider than the shoulders, thumbs wrapped around the bar; take the bar out to straight arms over the shoulders.',
    lower: 'Lower the bar to the bottom of the chest, elbows a little out from the body, forearms close to vertical.',
    press: 'Press up and slightly back to straight arms over the shoulders; breathe out.' },
  mistakes: [['Thumbless grip', 'Wrap the thumbs around the bar: an underhand bar can roll out of the hands.'], ['Wrists bent far back', 'Stack the bar over the heel of the palm and the forearm.'], ['Bar touching too high on the chest', 'Touch at the bottom of the breastbone.'], ['Hips lifting off the bench', 'Keep the glutes on the bench.']],
  kin: [['Bench', 'Flat bench; feet planted (common coaching)'], ['Grip', 'Underhand and wider than the shoulders; a supinated grip raised clavicular pectoral activity in the flat bench press (Lehman 2005)', ['lehman2005']], ['Elbow flexion', 'About 90 degrees or more with the bar on the chest (clinical opinion)'], ['Elbow tuck', 'The wide grip lets the elbows sit a little further out than a close reverse grip, about 30-45 degrees (common coaching)'], ['Bar path', 'From the bottom of the chest to over the shoulders (common coaching)'], ['Tempo', 'Controlled lowering, light touch (clinical opinion)']],
  sources: ['lehman2005', 'saeterbakken2021'],
  safety: { modify: ['Wrist discomfort: narrow the grip or use dumbbells.', 'Shoulder pain: shorter range (floor press).'], regressions: ['Dumbbell bench press.', 'Barbell bench press (overhand).'], progressions: ['Heavier bar.', 'Pause at the chest.'] },
});

add('barbell-lying-triceps-extension-skull-crusher', {
  id: 'barbell-reverse-grip-skull-crusher', name: 'Barbell Reverse Grip Skull crusher', url: '',
  aliases: ['Reverse-grip skull crusher', 'Underhand lying triceps extension', 'Supinated-grip barbell skull crusher'],
  cues: { setup: 'Lie on a flat bench, feet flat on the floor. Hold the bar underhand (palms toward the face), hands about shoulder width, arms straight up over the shoulders.',
    lower: 'Breathe in and bend only the elbows: the bar travels in an arc down toward the forehead, palms facing you.' },
  mistakes: [['Upper arms swinging back and forth', 'Keep the upper arms still; only the forearms move.'], ['Elbows flaring out wide', 'Keep the elbows about shoulder width apart.'], ['Wrists bending back under the bar', 'Keep the wrists firm and straight; the underhand grip makes them want to bend.'], ['Dropping the bar onto the head', 'Lower slowly under control.']],
  kin: [['Grip width', 'About shoulder width, underhand (palms toward the face) (clinical opinion)'], ['Elbow flexion', 'Straight but not locked at the top; lower until the bar is just above the forehead, about 100-120 degrees of elbow flexion (clinical opinion). Activation and relative force were matched across the three heads at 90 degrees of flexion or more (PLoS ONE 2021)', ['plos2021']], ['Upper arm angle', 'Upper arms about vertical and still; at 90 degrees and above the medial head carries the most force (Kholinne 2018)', ['kholinne2018']], ['Bar clearance', 'The bar stops just above the forehead and never touches the face (clinical opinion)'], ['Knee flexion', 'Feet flat on the floor with the knees bent about 90 degrees (clinical opinion)'], ['Tempo', 'Controlled, about 2 s lowering and 1-1.5 s pressing (clinical opinion); the EMG comparison used sets of 7 reps at 70% of 1RM (Boehler 2011)', ['boehler2011']]],
  safety: { modify: ['Wrist discomfort with the underhand grip: an EZ bar or the overhand skull crusher.'], regressions: ['Barbell lying triceps extension (overhand).', 'Cable pushdown with an underhand grip.'] },
});

add('barbell-seated-overhead-triceps-extension', {
  id: 'olympic-barbell-standing-triceps-extension', name: 'Olympic Barbell Standing Triceps Extension', url: '',
  aliases: ['Standing barbell overhead triceps extension', 'Standing barbell French press', 'Standing overhead barbell extension'],
  equipment: ['Olympic barbell'],
  muscles: { target: ['triceps*'], synergist: [], stabilizer: ['ant_deltoid*', 'lat_deltoid*', 'upper_traps*', 'serratus*', 'forearm_flexors*', 'core', 'spinal_extensors*', 'glute_max*'] },
  notes: { core: 'Bracing stops the low back arching under the overhead bar.', spinal_extensors: 'Hold the trunk tall.', glute_max: 'Squeeze to keep the pelvis level and the ribs down.' },
  cues: { setup: 'Stand tall, feet about hip width, knees soft, glutes and abs braced. Hold the bar overhead with straight arms, overhand grip a little narrower than shoulder width.',
    bottom: 'Bar behind the head at about neck height, upper arms beside the ears, trunk tall and ribs down.' },
  mistakes: [['Elbows flaring wide', 'Keep the elbows pointing up, close to the head.'], ['Leaning back and arching the low back', 'Brace the abs and squeeze the glutes.'], ['Upper arms dropping forward as you press', 'Keep the upper arms still beside the head.'], ['Bar hitting the back of the head or neck', 'Lower slowly and stop above the neck.']],
  kin: [['Grip width', 'A little narrower than shoulder width (clinical opinion)'], ['Elbow flexion', 'Straight but not locked at the top; lower until the bar is behind the head, about 100-120 degrees (clinical opinion)'], ['Shoulder elevation', 'Arm overhead: the long head is lengthened, which gave more triceps growth than the arm at the side (PubMed 35819335); at 135-180 degrees of shoulder elevation the medial head carried the most force (Kholinne 2018)', ['overhead2022', 'kholinne2018']], ['Bar clearance', 'The bar passes behind the head without touching it (clinical opinion)'], ['Stance', 'Standing tall, feet about hip width, knees soft (clinical opinion)'], ['Tempo', 'Controlled, about 2 s lowering and 1-1.5 s pressing (clinical opinion); the EMG comparison used sets of 7 reps at 70% of 1RM (Boehler 2011)', ['boehler2011']]],
  safety: { modify: ['Lower back arching: do it seated with a back pad.', 'Wrist discomfort: an EZ bar.'], regressions: ['Barbell seated overhead triceps extension.', 'Cable overhead triceps extension.'], progressions: ['Heavier bar in small steps.', 'Pause with the bar behind the head.'] },
  checks: { stillJoints: [] },
});

add('barbell-incline-reverse-grip-press', {
  id: 'barbell-reverse-grip-floor-press', name: 'Barbell Reverse Grip Floor Press', url: '',
  aliases: ['Underhand barbell floor press', 'Supinated-grip floor press', 'Reverse-grip floor press'],
  bodyPart: 'Upper arms (triceps) and chest', secondary: ['Shoulders (front)'], equipment: ['Barbell', 'Exercise mat'],
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*'], stabilizer: ['biceps*', 'serratus*', 'rhomboids_midtrap*', 'forearm_flexors*', 'core'] },
  notes: { triceps: 'Straighten the elbows; the floor stops the range at the top half, where the triceps work hard (Martinez-Cava 2019 for range and sticking region).', pec: 'Presses the upper arms up; the underhand grip brings in the upper chest (Lehman 2005).' },
  labels: { bottom: 'Upper arms on the floor' },
  cues: { setup: 'Lie on your back on the floor, knees bent, feet flat. Underhand grip about shoulder width, thumbs wrapped; press the bar to straight arms over the shoulders.',
    lower: 'Lower the bar toward the lower chest with the elbows tucked close to the body.',
    bottom: 'Let the backs of the upper arms touch the floor lightly; pause without relaxing.',
    press: 'Press up and slightly back to straight arms over the shoulders; breathe out.' },
  mistakes: [['Bouncing the elbows off the floor', 'Touch lightly and pause before pressing.'], ['Elbows flaring out', 'Keep the elbows tucked about 20-30 degrees from the trunk.'], ['Thumbless grip', 'Wrap the thumbs around the bar.'], ['Wrists bent far back', 'Stack the bar over the heel of the palm and the forearm.']],
  kin: [['Floor', 'Lying on the floor, knees bent, feet flat; the floor stops the elbows (Martinez-Cava 2019 for partial-range pressing)', ['martinezcava2019']], ['Grip', 'Underhand, about shoulder width (Lehman 2005 for the supinated bench grip)', ['lehman2005']], ['Elbow flexion', 'About 80-90 degrees with the upper arms on the floor (clinical opinion)'], ['Elbow tuck', 'Elbows close to the trunk, about 15-30 degrees (common coaching)'], ['Bar path', 'From just above the lower chest to over the shoulders (common coaching)'], ['Tempo', 'Controlled lowering, short pause on the floor (clinical opinion)']],
  sources: ['lehman2005', 'martinezcava2019'],
  safety: { cautions: ['Get the bar into position from a rack set low, or roll it up the thighs; use a spotter for heavy sets.', 'Wrap the thumbs around the bar.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Wrist discomfort: overhand floor press or dumbbells.'], regressions: ['Dumbbell floor press.', 'Push-up.'], progressions: ['Heavier bar.', 'Longer pause on the floor.'] },
});

const SUMO_MUS = { target: ['glute_max*', 'quads*', 'adductors*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'lats*', 'upper_traps*', 'rhomboids_midtrap*', 'forearm_flexors*', 'calves*', 'glute_med*'] };
const SUMO_MIST = [['Knees caving in', 'Push the knees out over the toes all the way up.'], ['Hips rising first', 'Lift the chest and hips together.'], ['Back rounding off the floor', 'Brace and pull the slack out of the bar before it leaves the floor.'], ['Bar drifting forward', 'Keep it close to the shins.']];
const SUMO_KIN = (extra) => [['Knee flexion', 'Knees bent at the start, straight at lockout (common coaching)'], ['Hip flexion', 'Hips above the knees and below the shoulders at the start (clinical opinion); the sumo style starts with the trunk more upright than the conventional style (Escamilla 2002)', ['escamilla2002']], ['Trunk inclination', 'Back flat; trunk inclined at the start and upright at lockout (Escamilla 2002)', ['escamilla2002']], ['Bar path', 'Bar starts over mid-foot and travels nearly straight up, close to the legs (common coaching)'], ['Stance', 'Wide sumo stance with the toes out: trunk more upright and knees more bent than in the conventional style (Escamilla 2002; Hanen 2025)', ['escamilla2002', 'hanen2025']], ...extra, ['Tempo', 'Controlled lift and lowering; reset on the floor between reps (clinical opinion)']];

add('barbell-sumo-deadlift-from-blocks', {
  id: 'barbell-sumo-deadlift-from-deficit', name: 'Barbell Sumo Deadlift from Deficit', url: '',
  aliases: ['Deficit sumo deadlift', 'Sumo deadlift standing on a platform', 'Sumo deficit pull'],
  equipment: ['Barbell', 'Low platform'],
  cues: { setup: 'Stand on a low, solid platform (about 2.5-5 cm; one plate works) with a wide stance, toes turned out, shins close to the bar; plates on the floor. Grip overhand with the hands inside the knees, chest up, hips down, back flat.',
    pull: 'Push the knees out and the platform away; the bar starts lower than usual, so stay patient off the floor and keep the trunk fairly upright.',
    lower: 'Push the hips back, knees out, and lower the plates back to the floor.', reset: 'Set the plates on the floor and re-brace.' },
  labels: { setup: 'Set up on the platform, plates on the floor' },
  mistakes: SUMO_MIST,
  kin: SUMO_KIN([['Deficit', 'Standing on a low platform (2.5-5 cm): the bar starts lower relative to the feet, so the hips and knees bend more at the start (set-up)']]),
  muscles: SUMO_MUS,
  safety: { cautions: ['Learn the sumo deadlift from the floor first; the deficit adds range at the hardest point.', 'Use a solid platform that fits between the plates and will not slide.', 'Lower the bar under control; do not drop it from lockout.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Tight hips or hamstrings: a lower platform, or pull from the floor.'], regressions: ['Sumo deadlift from the floor.', 'Barbell sumo deadlift from blocks.'], progressions: ['Heavier bar in small steps.', 'Pause just off the floor.'] },
});

add('barbell-sumo-deadlift-from-blocks', {
  id: 'barbell-paused-sumo-deadlift', name: 'Barbell Paused Sumo Deadlift', url: '',
  aliases: ['Pause sumo deadlift', 'Sumo deadlift with a pause below the knee', 'Sumo pause pull'],
  equipment: ['Barbell'],
  muscles: SUMO_MUS,
  phases: [
    ['setup', 'Set up, plates on the floor', 0, 1.0, 'inhale', 0.25, 'Wide stance (feet about twice shoulder width), toes turned out, shins close to the bar; plates on the floor. Grip overhand with the hands inside the knees, chest up, hips down, back flat.'],
    ['pull', 'Pull off the floor', 1.0, 2.1, 'hold', 0.95, 'Push the knees out and the floor away; the bar leaves the floor smoothly.'],
    ['pause', 'Pause below the knees', 2.1, 3.1, 'hold', 1.0, 'Stop with the bar just below the knees and hold it still for about a second: back flat, bar close, weight over mid-foot.'],
    ['finish', 'Finish the pull', 3.1, 3.9, 'hold', 0.9, 'Drive the hips through and stand up tall.'],
    ['lockout', 'Lockout', 3.9, 4.4, 'exhale', 0.55, 'Stand tall, hips through, shoulders over the bar.'],
    ['lower', 'Lower', 4.4, 6.0, 'hold', 0.75, 'Push the hips back, knees out, and lower the plates to the floor.'],
    ['reset', 'Plates down, reset', 6.0, 6.8, 'natural', 0.2, 'Set the plates down and re-brace.'],
  ],
  mistakes: [['Bar drifting forward during the pause', 'Keep the lats tight and the bar against the legs.'], ['Hips rising before the pause', 'Lift the chest and hips together.'], ['Pausing too briefly', 'Hold a real one-second stop.'], ['Knees caving in', 'Push the knees out over the toes.']],
  kin: SUMO_KIN([['Pause', 'A one-second stop with the bar just below the knees trains position at the slowest part of the pull (common coaching)']]),
  safety: { cautions: ['Use a lighter load than for a normal sumo deadlift: the pause makes it harder.', 'Lower the bar under control; do not drop it from lockout.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Shorter pause, or pause just off the floor.'], regressions: ['Sumo deadlift without the pause.', 'Barbell sumo deadlift from blocks.'], progressions: ['Two-second pause.', 'Heavier bar in small steps.'] },
});

add('barbell-stiff-legged-deadlift', {
  id: 'barbell-staggered-stance-stiff-legged-deadlift', name: 'Barbell Staggered Stance Stiff Legged Deadlift', url: '',
  aliases: ['Barbell B-stance stiff-leg deadlift', 'Barbell kickstand stiff-leg deadlift', 'Staggered-stance barbell straight-leg deadlift'],
  laterality: 'Unilateral bias (one leg works, the other steadies)', side: 'right',
  muscles: { target: ['hamstrings_r', 'glute_max_r'], synergist: ['spinal_extensors*', 'adductors_r', 'hamstrings_l', 'glute_max_l'], stabilizer: ['glute_med_r', 'forearm_flexors*', 'lats*', 'upper_traps*', 'rhomboids_midtrap*', 'obliques*', 'core', 'calves*'], lengthened: ['hamstrings_r'] },
  notes: { hamstrings: 'The front-leg hamstrings lengthen under load and pull the trunk back up; the back leg only steadies.', glute_max: 'The front-leg glute extends the hip to stand up.', glute_med: 'Keeps the pelvis level over the front leg.', adductors: 'Help extend the front hip.' },
  cues: { setup: 'Stand tall with the right foot flat and the left foot back, its toes about level with the right heel and the heel up (kickstand). Bar in front of the thighs, overhand grip just outside the legs, most of the weight on the right foot. Knees just unlocked.',
    lower: 'Push the hips straight back and lower the bar down the front of the right leg with a flat back; the right knee stays nearly straight, the back foot only steadies.',
    rise: 'Drive the right hip forward and stand up tall, the bar brushing the legs.' },
  mistakes: [['Shifting the weight onto the back foot', 'Keep about 80-90 percent of the weight on the front foot.'], ['Hips twisting toward the back leg', 'Keep the hips square to the front.'], ['Rounding the back to reach lower', 'Stop where the back would round.'], ['Bending the front knee into a squat', 'Keep the front knee nearly straight.']],
  kin: [['Hip flexion', 'Deep hip hinge over the front leg with a flat back; the straight-knee style loads the hamstrings (Lee 2018)', ['lee2018']], ['Knee flexion', 'Front knee nearly straight, about 5-15 degrees, held through the rep (clinical opinion)'], ['Trunk inclination', 'Trunk near horizontal at the bottom (clinical opinion)'], ['Bar path', 'Bar close to the front leg, over the front mid-foot (common coaching)'], ['Stance', 'Back foot toes about level with or a little behind the front heel, on the ball of the foot (common coaching)'], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)']],
  safety: { modify: ['Balance trouble: shorter step back, or both feet flat.'], regressions: ['Barbell stiff-legged deadlift (both feet flat).', 'Dumbbell staggered-stance Romanian deadlift.'], progressions: ['Barbell single-leg deadlift.', 'Heavier bar in small steps.'] },
});

add('barbell-standing-wide-grip-biceps-curl', {
  id: 'barbell-wide-grip-drag-curl', name: 'Barbell Wide-grip Drag Curl', url: '',
  aliases: ['Wide-grip barbell drag curl', 'Wide drag curl', 'Barbell drag curl, wide underhand grip'],
  muscles: { target: ['biceps*'], synergist: ['forearm_extensors*', 'post_deltoid*'], stabilizer: ['forearm_flexors*', 'rhomboids_midtrap*', 'core', 'upper_traps*'] },
  notes: { biceps: 'Flexes the elbow with the shoulder extended behind the trunk, which keeps the long head long (clinical opinion).', post_deltoid: 'Draws the elbows back as the bar rises.', forearm_extensors: 'Hold the wrists straight.', forearm_flexors: 'Grip the bar.', rhomboids_midtrap: 'Keep the shoulder blades back at the top.', core: 'Keeps the trunk still.', upper_traps: 'Steady the shoulder girdle.' },
  cues: { setup: 'Stand tall, feet hip width, underhand grip wider than the shoulders, bar resting against the thighs.',
    lift: 'Breathe out and drag the bar straight up the front of the body: the elbows travel back, not forward.',
    top: 'Squeeze with the bar at the lower chest, elbows behind the trunk, shoulders down and back.',
    lower: 'Breathe in and slide the bar back down the body to straight arms.', reset: 'Arms straight, bar on the thighs; repeat.' },
  mistakes: [['Letting the elbows swing forward (it turns into a normal curl)', 'Pull the elbows back as the bar rises.'], ['Shrugging or rolling the shoulders forward at the top', 'Shoulders down and back.'], ['Leaning back to start the bar', 'Stay tall; lighter bar.'], ['Bar drifting away from the body', 'Keep it close, almost touching.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Full range: mean elbow range was about 117-123 degrees across barbell, EZ-bar and alternating dumbbell curls (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'The supinated grip gave the highest biceps activity in the lifting phase (Coratella 2023)', ['coratella2023']], ['Upper arm from the trunk line (sagittal)', 'The upper arm moves back behind the trunk line (shoulder extension) as the bar rises, the defining feature of the drag curl (clinical opinion)'], ['Bar clearance', 'Bar path nearly vertical and close to the body (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion); biceps activity was lower while lowering than lifting at the same load (Oliveira 2009)', ['oliveira2009']]],
  sources: ['marcolin2018', 'coratella2023', 'oliveira2009'],
  safety: { modify: ['Shoulder discomfort at the top: a shorter range, elbows less far back.'], regressions: ['Dumbbell drag curl.', 'Barbell standing wide grip biceps curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
});

add('barbell-standing-wide-grip-biceps-curl', {
  id: 'barbell-squatting-bicep-curl', name: 'Barbell Squatting Bicep Curl', url: '',
  aliases: ['Barbell curl in a squat hold', 'Squat-hold barbell curl', 'Isometric squat with barbell curls'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Thighs (quadriceps, isometric)', 'Hips'], mechanics: 'Isolation (elbow) in an isometric squat hold',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*', 'ant_deltoid*'], stabilizer: ['quads*', 'glute_max*', 'adductors*', 'core', 'spinal_extensors*', 'calves*'] },
  notes: { biceps: 'Flexes the elbows to curl the bar.', quads: 'Hold the knees bent in the squat the whole set (isometric).', glute_max: 'Holds the hips in the squat.', adductors: 'Steady the thighs.', spinal_extensors: 'Keep the chest up and the back flat while the bar moves in front.', calves: 'Keep the heels down and the body balanced.', core: 'Bracing keeps the trunk still.' },
  labels: { setup: 'Squat hold, arms long' },
  cues: { setup: 'Feet about shoulder width, toes out a little. Sit down into a squat until the thighs are about parallel, chest up, heels down; hold a barbell underhand, about shoulder width, arms long in front of the knees.',
    lift: 'Hold the squat and curl the bar up toward the shoulders, elbows still.',
    top: 'Squeeze at the top; the hips and knees do not move.',
    lower: 'Lower the bar slowly to straight arms, still holding the squat.', reset: 'Stay in the squat, brace, and curl again.' },
  mistakes: [['Rising out of the squat as you curl', 'Keep the hips and knees still; only the elbows move.'], ['Swinging the bar up with the trunk', 'Chest up and still; lighter bar.'], ['Heels lifting', 'Sit back a little more and keep the weight over mid-foot.'], ['Bar hitting the knees', 'Keep the arms just in front of the knees; start each rep with the bar just clear of them.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Full curl range from about straight to 130 degrees or more (Marcolin 2018 reported mean elbow ranges of about 117-123 degrees in curls)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Underhand grip, palms up (Coratella 2023)', ['coratella2023']], ['Upper arm from the trunk line (sagittal)', 'Arms hang straight down from the shoulders in front of the knees (clinical opinion)'], ['Bar clearance', 'Bar starts just clear of the knees and thighs (clinical opinion)'], ['Squat hold', 'Thighs about parallel, heels down, held still (clinical opinion; Zawadka 2020 for squat depth)', ['zawadka2020']], ['Tempo', 'Controlled curl, about 1 s up and 2 s down, with the squat held (clinical opinion)']],
  sources: ['marcolin2018', 'coratella2023', 'zawadka2020'],
  safety: { cautions: ['Knee pain in the deep squat: hold a higher squat.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Shallower squat hold.'], regressions: ['Standing barbell curl.', 'Wall sit with dumbbell curls.'], progressions: ['Longer sets in the hold.', 'Pause at the top of each curl.'] },
  camera: 'side',
});

add('dumbbell-spider-curl', {
  id: 'barbell-incline-reverse-grip-spider-curl-with-chest-support', name: 'Barbell Incline Reverse grip Spider Curl with Chest Support', url: '',
  aliases: ['Barbell reverse spider curl', 'Chest-supported reverse-grip barbell curl', 'Incline bench reverse spider curl'],
  bodyPart: 'Forearms', secondary: ['Upper arms (biceps, brachialis)'], equipment: ['Barbell', 'Adjustable bench'],
  muscles: { target: ['forearm_extensors*', 'biceps*'], synergist: [], stabilizer: ['forearm_flexors*', 'ant_deltoid*', 'rhomboids_midtrap*'] },
  notes: { forearm_extensors: 'Brachioradialis and the wrist extensors (mapped to the forearm extensor region): with the palms down the brachioradialis takes a larger share of the elbow flexion and the wrist extensors hold the wrist straight (Coratella 2023).', biceps: 'Still flexes the elbow, though less than with the palms up (Coratella 2023).', forearm_flexors: 'Finger flexors hold the bar.', ant_deltoid: 'Holds the upper arms vertical.', rhomboids_midtrap: 'Keep the shoulder blades set.' },
  cues: { setup: 'Set the back pad low (about 30 degrees). Lie chest-down high on the pad so the shoulders sit at the top edge, balls of the feet planted behind. Hold a barbell overhand (palms down), about shoulder width, arms hanging straight down.',
    lift: 'Curl the bar up toward the face, upper arms vertical and still, wrists straight.', top: 'Squeeze briefly at the top without letting the elbows drift forward.', lower: 'Lower slowly to straight arms.', reset: 'Arms hanging, chest on the pad; repeat.' },
  mistakes: [['Elbows drifting forward', 'Keep the upper arms vertical.'], ['Wrists dropping', 'Keep the knuckles in line with the forearms.'], ['Lifting the chest off the pad', 'Stay on the pad; lighter bar.'], ['Cutting the bottom short', 'Straighten the arms fully.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'Full range: mean elbow range was about 117-123 degrees across barbell, EZ-bar and alternating dumbbell curls (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Pronated grip: biceps activity in the lifting phase was about 19% lower than with the supinated grip, so the brachioradialis and brachialis share more of the work (Coratella 2023)', ['coratella2023']], ['Upper arm from the trunk line (sagittal)', 'Upper arms vertical, so the shoulder is flexed about 60 degrees from the trunk on a 30-degree pad (Moon 2013 found biceps activity highest near 75 degrees of shoulder flexion)', ['moon2013']], ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion)'], ['Bench angle', 'Low incline, about 30-45 degrees, chest at the top edge (common practice, clinical opinion)'], ['Chest on the pad', 'Chest on the pad, shoulders at the top edge, feet planted (clinical opinion)']],
  sources: ['moon2013', 'marcolin2018', 'coratella2023'],
  safety: { modify: ['Wrist discomfort: an EZ bar.'], regressions: ['Barbell reverse curl (standing).', 'Band reverse spider curl.'], progressions: ['Pause at the top.', 'Slower lowering.'] },
});

add('barbell-palms-up-wrist-curl-over-a-bench', {
  id: 'barbell-incline-wrist-curl-with-chest-support', name: 'Barbell Incline Wrist Curl with Chest Support', url: '',
  aliases: ['Chest-supported barbell wrist curl', 'Incline bench hanging wrist curl', 'Prone incline barbell wrist curl'],
  equipment: ['Barbell', 'Adjustable bench'],
  muscles: { target: ['forearm_flexors*'], synergist: [], stabilizer: ['forearm_extensors*', 'biceps*', 'ant_deltoid*', 'rhomboids_midtrap*'] },
  notes: { ant_deltoid: 'Holds the arms hanging straight down from the top of the pad.', rhomboids_midtrap: 'Keep the shoulder blades set on the pad.' },
  cues: { setup: 'Set the back pad low (about 30 degrees). Lie chest-down high on the pad, shoulders at the top edge, balls of the feet planted behind. Hold a barbell underhand (palms forward), about shoulder width, arms hanging straight down; let the wrists bend back.',
    curl: 'Curl only the wrists: the bar rolls forward and up as the palms turn toward you; the arms stay straight and still.',
    top: 'Squeeze the forearms at the top.', lower: 'Lower slowly, letting the wrists bend back to a comfortable stretch.', reset: 'Arms still, reset the grip; repeat.' },
  mistakes: [['Bending the elbows to help', 'Keep the arms straight; only the wrists move.'], ['Bouncing at the bottom', 'Lower slowly and pause.'], ['Lifting the chest off the pad', 'Stay on the pad.'], ['Too heavy a bar', 'Choose a load you can move through the full wrist range.']],
  kin: [['Wrist flexion/extension', 'Healthy adults used up to about 54 degrees of wrist flexion and 60 degrees of extension in daily tasks, functional range about 40 each way (Ryu 1991); a curl goes a little further, to a comfortable end range without pain (clinical opinion)', ['ryu1991']], ['Chest on the pad', 'Chest on a low incline pad, arms hanging straight down from the top edge (clinical opinion)'], ['Tempo', 'Slow and controlled, about 1 s up, a short squeeze and 1.5-2 s down (clinical opinion); wrist resistance programmes used 1-4 sets of about 15 reps (J Hand Ther 2012)', ['jht2012']]],
  safety: { modify: ['Wrist pain: smaller range, lighter bar.'], regressions: ['Barbell palms-up wrist curl over a bench.', 'Dumbbell wrist curl.'], progressions: ['Slower lowering.', 'Heavier bar in small steps.'] },
  checks: { stillJoints: ['elbow_r', 'elbow_l', 'pelvis'] },
});

add('barbell-standing-twist', {
  id: 'barbell-side-bent-version-2', name: 'Barbell Side Bent (version 2)', url: '',
  aliases: ['Barbell side bend', 'Standing barbell side bend (bar on the back)', 'Back-rack barbell lateral bend'],
  bodyPart: 'Waist (obliques)', plane: 'Frontal', mechanics: 'Isolation (trunk lateral flexion)',
  muscles: { target: ['obliques*'], synergist: ['core', 'spinal_extensors*'], stabilizer: ['glute_med*', 'glute_max*', 'upper_traps*', 'rhomboids_midtrap*'] },
  notes: { obliques: 'Bend the trunk to one side and, on the far side, lower it under control and pull it back up.', spinal_extensors: 'Keep the trunk tall; the side of the back muscles (with quadratus lumborum) helps bend and straighten.', glute_med: 'Holds the pelvis level over the feet.' },
  labels: { setup: 'Stand tall, bar on the back', right: 'Bend to the right', back1: 'Back to upright', left: 'Bend to the left', back2: 'Back to upright' },
  cues: { setup: 'Bar across the upper back, hands just outside the shoulders, feet about shoulder width, knees soft, stand tall.',
    right: 'Bend straight sideways to the right, sliding the right shoulder down toward the hip; no twisting or leaning forward.',
    back1: 'Pull back up to upright with the left side of the waist.', left: 'Bend to the left the same amount.', back2: 'Back to upright; stay tall and braced.' },
  mistakes: [['Leaning forward or twisting', 'Bend straight sideways, chest facing forward.'], ['Hips shifting sideways a long way', 'Keep the pelvis over the feet; the bend comes from the waist.'], ['Bouncing at the bottom', 'Move slowly and stop at a comfortable range.'], ['Using a heavy bar', 'Keep it light: this is a control exercise.']],
  kin: [['Trunk lateral flexion', 'About 20-30 degrees of side bend to each side, shared by the lumbar and thoracic spine (clinical opinion); repeated loaded end-range bending stresses the spine (McGill 1998)', ['mcgill1998']], ['Bar position', 'High bar on the upper traps, hands just outside the shoulders (clinical opinion)'], ['Tempo', 'Controlled, no ballistic swing (clinical opinion)']],
  breathing: ['Breathe out as you bend, in as you come back up.', 'About 1.2 s to each side, 1 s back'],
  rx: { reps: '10-15 bends each side', load: 'An empty bar or a light bar: this is a control exercise, not a strength lift.', progression: 'Add range slowly, then pause at the end of each bend.' },
  safety: { cautions: ['Use a light bar and a smooth, moderate range; avoid fast or bouncing bends.', 'Back pain or a disc history: choose a suitcase carry or side plank instead.', 'Clear the space around you: the bar ends travel far.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Use a broomstick or dowel.'], regressions: ['Dumbbell side bend.', 'Side plank.'], progressions: ['Pause at the end of each bend.', 'Cable standing side bend.'] },
  camera: { default: 'front', presets: { front: { yaw: 90, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 42, pitch: 16, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' }, back: { yaw: -90, pitch: 14, label: 'Back' }, top: { yaw: 20, pitch: 72, label: 'Top' } } },
});

add('barbell-standing-twist', {
  id: 'barbell-sitting-on-floor-oblique-twist', name: 'Barbell Sitting on Floor Oblique Twist', url: '',
  aliases: ['Seated barbell twist on the floor', 'Floor-seated barbell trunk rotation', 'Long-sit barbell twist'],
  equipment: ['Barbell', 'Exercise mat'],
  muscles: { target: ['obliques*'], synergist: ['core', 'spinal_extensors*'], stabilizer: ['hip_flexors*', 'upper_traps*', 'rhomboids_midtrap*'] },
  notes: { hip_flexors: 'Hold the trunk upright over the pelvis in the long sit.', spinal_extensors: 'Keep the trunk tall; the deep back muscles also help rotate.' },
  cues: { setup: 'Sit tall on the floor with the legs straight out in front (knees soft), a light bar across the upper back, hands just outside the shoulders.',
    right: 'Turn the shoulders and the bar to the right; the hips and legs stay still on the floor.', back1: 'Come back to the middle under control.', left: 'Turn to the left the same amount.', back2: 'Back to the middle; stay tall and braced.' },
  mistakes: [['Slumping back onto the tailbone', 'Sit tall on the sit bones; bend the knees a little if the hamstrings pull.'], ['Swinging the bar fast', 'Turn smoothly and stop at each end.'], ['Leaning sideways', 'Keep the chest up and turn around a vertical spine.'], ['Using a heavy bar', 'Keep it light.']],
  kin: [['Trunk rotation', 'Thoracic and lumbar rotation; the lumbar spine contributes only a few degrees (clinical opinion). Repeated loaded end-range twisting stresses the discs (Marshall and McGill 2010)', ['marshall2010']], ['Bar position', 'High bar on the upper traps, hands just outside the shoulders (clinical opinion)'], ['Long sit', 'Sitting tall on the sit bones, legs straight in front, knees soft (clinical opinion)'], ['Tempo', 'Controlled, no ballistic swing (clinical opinion)']],
  safety: { cautions: ['Use a light bar and a smooth, moderate range; avoid fast or bouncing twists.', 'Back pain or a disc history: choose anti-rotation work (Pallof press) instead.', 'Clear the space around you: the bar ends travel far.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Tight hamstrings: sit cross-legged or bend the knees.', 'Use a broomstick or dowel.'], regressions: ['Band seated twist.', 'Seated twist without load.'], progressions: ['Pause at the end of each turn.', 'Barbell standing twist.'] },
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'pelvis'] },
});

add('barbell-front-chest-squat', {
  id: 'barbell-front-squat-from-blocks', name: 'Barbell Front Squat (from blocks)', url: '',
  aliases: ['Pin front squat', 'Front squat from the pins', 'Dead-stop front squat'],
  equipment: ['Barbell', 'Power rack with safety pins'],
  phases: [
    ['setup', 'Set up under the bar at the bottom', 0, 1.0, 'inhale', 0.4, 'Set the safety pins (or blocks) so the bar sits at front-rack height in your bottom position. Squat under it, take the front rack across the front delts, elbows high, feet a little wider than the hips, toes out; brace hard.'],
    ['rise', 'Stand up from a dead stop', 1.0, 2.4, 'exhale', 1.0, 'Drive up out of the hole with no bounce: chest and elbows up, knees out.'],
    ['top', 'Stand tall', 2.4, 2.9, 'inhale', 0.35, 'Stand tall and re-brace.'],
    ['lower', 'Lower to the pins', 2.9, 4.7, 'hold', 0.7, 'Sit straight down under control until the bar settles on the pins.'],
    ['reset', 'Dead stop on the pins', 4.7, 5.6, 'natural', 0.3, 'Let the bar rest on the pins for a moment without losing the position, then brace and go again.'],
  ],
  mistakes: [['Bouncing the bar off the pins', 'Let it settle and stop completely.'], ['Elbows dropping out of the hole', 'Drive the elbows up first.'], ['Hips rising faster than the chest', 'Lead with the chest and elbows.'], ['Pins set too low', 'Set them so the start is at a depth you can hold with a flat back.']],
  kin: [['Stance width', 'About hip to shoulder width, toes out about 20-30 degrees (Lorenzetti 2018)', ['lorenzetti2018']], ['Knee flexion', 'Start at the pin height, about parallel, 100-115 degrees (clinical opinion; Straub 2024 for squat depth)', ['straub2024']], ['Hip flexion', 'Less hip flexion than a back squat at the same depth (Gullett 2009)', ['frontsquat2009']], ['Trunk inclination', 'More upright than a back squat (Gullett 2009)', ['frontsquat2009']], ['Front rack', 'Bar on the front delts against the throat, elbows high (common coaching)'], ['Pins', 'Bar resting on safety pins at the bottom: each rep starts from a dead stop (common coaching)'], ['Tempo', 'Concentric first: about 1.4 s up, controlled 1.8 s down to the pins, short dead stop (clinical opinion)']],
  safety: { cautions: ['Set the pins carefully: they take the bar at the bottom of every rep.', 'Keep the bar on the shoulders; if a rep fails, sit it back onto the pins.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Higher pins (shallower start).'], regressions: ['Goblet squat.', 'Barbell front chest squat with a lighter bar.'], progressions: ['Lower pins.', 'Heavier bar in small steps.'] },
  camera: 'threeQuarter', checks: { measure: { name: 'kneeFlexion', min: 98, max: 118 } },
});

add('barbell-front-chest-squat', {
  id: 'barbell-jerk-dip-squat', name: 'Barbell Jerk Dip Squat', url: '',
  aliases: ['Jerk dip and drive', 'Barbell jerk dip', 'Dip squat (jerk drill)'],
  bodyPart: 'Thighs', secondary: ['Hips', 'Calves'], difficulty: 'Intermediate', mechanics: 'Compound (knee, hip and ankle)',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['calves*', 'adductors*'], stabilizer: ['core', 'spinal_extensors*', 'upper_traps*', 'ant_deltoid*', 'lat_deltoid*'] },
  notes: { quads: 'Absorb the short dip and drive the knees straight explosively.', glute_max: 'Extends the hips in the drive.', calves: 'Finish the drive by pushing hard through the feet.', adductors: 'Steady the knees.', core: 'Brace so the trunk stays vertical through the dip.', spinal_extensors: 'Keep the trunk upright.', upper_traps: 'Hold the shoulders up under the bar.', ant_deltoid: 'Hold the elbows up and forward in the rack.', lat_deltoid: 'Hold the rack position.' },
  phases: [
    ['setup', 'Front rack, stand tall', 0, 0.8, 'inhale', 0.3, 'Bar in the jerk rack across the front delts, full grip just outside the shoulders, elbows a little forward; feet about hip width, weight over the heels and mid-foot; take a big breath and brace.'],
    ['dip', 'Dip', 0.8, 1.3, 'hold', 0.7, 'Bend the knees straight down a short way (a quarter squat at most), trunk vertical, knees out, heels down.'],
    ['catch', 'Bottom of the dip', 1.3, 1.45, 'hold', 0.9, 'Stop the dip sharply; do not let the chest tip forward.'],
    ['drive', 'Drive', 1.45, 1.8, 'exhale', 1.0, 'Drive straight up through the whole foot as fast as you can to full extension; the bar stays on the shoulders.'],
    ['finish', 'Stand tall', 1.8, 2.6, 'natural', 0.35, 'Finish tall and re-brace.'],
    ['reset', 'Reset', 2.6, 3.2, 'inhale', 0.25, 'Reset the breath and the rack for the next rep.'],
  ],
  mistakes: [['Chest tipping forward in the dip', 'Dip straight down with the trunk vertical.'], ['Dipping too deep or too slowly', 'Short, quick dip; stop it sharply.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Heels lifting early', 'Stay on the whole foot until the drive.']],
  kin: [['Stance width', 'About hip width, toes slightly out (common coaching)'], ['Knee flexion', 'Short dip, about 10 per cent of standing height (roughly 10-15 cm), knees about 50-65 degrees (common coaching)'], ['Hip flexion', 'Small: the trunk stays vertical in the dip (common coaching)'], ['Trunk inclination', 'Vertical through the dip and drive (common coaching)'], ['Front rack', 'Jerk rack: full grip just outside the shoulders, elbows a little lower than in the front squat (common coaching)'], ['Tempo', 'Controlled dip about 0.5 s, sharp stop, explosive drive (Suchomel 2014 for the speed of weightlifting derivatives)', ['suchomel2014']]],
  sources: ['suchomel2014', 'frontsquat2009'],
  breathing: ['Big breath and brace before the dip; hold through the dip and drive; breathe out at the top.', 'About 0.5 s dip, a sharp stop, 0.35 s drive'],
  rx: { sets: '3-5', reps: '3-5', tempo: 'Controlled dip, sharp stop, explosive drive', load: 'Moderate to heavy relative to your jerk; every dip stays vertical and short.', progression: 'Add weight in small steps while the dip stays short and vertical.', rest: '2-3 minutes between sets' },
  safety: { cautions: ['Take the bar from a rack set at shoulder height; keep the safeties just below the rack height.', 'Keep the dip short: a deep dip with a heavy bar strains the knees and pitches the chest forward.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Lighter bar, slower dip.'], regressions: ['Front squat.', 'Quarter squat.'], progressions: ['Push press.', 'Push jerk.'] },
  camera: 'side', checks: { measure: { name: 'kneeFlexion', min: 50, max: 66 } },
});

add('barbell-hang-power-clean', {
  id: 'barbell-clean-from-blocks', name: 'Barbell Clean From Blocks', url: '',
  aliases: ['Block clean', 'Barbell clean off blocks', 'Power clean from blocks (above the knee)'],
  bodyPart: 'Weightlifting (whole body)', equipment: ['Barbell', 'Pulling blocks'],
  phases: [
    ['setup', 'Set up, plates on the blocks', 0, 0.9, 'inhale', 0.4, 'Plates resting on blocks so the bar sits just above the knees. Feet hip width, overhand grip just outside the thighs, arms long, shoulders over the bar, back flat; brace.'],
    ['clean', 'Jump and pull under', 0.9, 1.45, 'hold', 1.0, 'Jump: drive the hips through, rise onto the toes and shrug; pull yourself under with the elbows high and fast round to the front.'],
    ['stand', 'Catch and stand', 1.45, 2.3, 'exhale', 0.6, 'Catch the bar on the front of the shoulders in a quarter squat, elbows up, then stand tall.'],
    ['lower', 'Lower to the thighs', 2.3, 3.7, 'inhale', 0.45, 'Drop the elbows and lower the bar to the thighs under control.'],
    ['down', 'Back to the blocks', 3.7, 4.6, 'hold', 0.5, 'Push the hips back with a flat back and set the plates back on the blocks.'],
    ['reset', 'Reset on the blocks', 4.6, 5.2, 'natural', 0.3, 'Let the plates settle, re-set the back and brace for the next rep.'],
  ],
  mistakes: [['Pulling with the arms early', 'Arms long until the hips have finished the jump.'], ['Starting with the shoulders behind the bar', 'Shoulders over or a little ahead of the bar on the blocks.'], ['Bar swinging away from the body', 'Keep the bar close; brush the thighs.'], ['Dropping the bar onto the blocks', 'Lower it under control so the blocks stay put.']],
  kin: [['Start', 'Bar on blocks just above the knees: shoulders over the bar, back flat (NSCA power clean guide)', ['nsca_clean']], ['Catch', 'Power catch in a quarter squat with the bar on the front of the shoulders (clinical opinion); starting positions change the power profile (Suchomel 2014)', ['suchomel2014']], ['Grip', 'Overhand, just outside the thighs (clinical opinion)'], ['Blocks', 'Plates resting on blocks: each rep starts from a dead stop above the knees (common coaching)'], ['Tempo', 'Dead-stop start, explosive second pull (clinical opinion)']],
  safety: { cautions: ['Learn the lift with an empty bar or a dowel under coaching.', 'Use solid blocks wide enough for the plates, and bumper plates.', 'Wrist or elbow pain in the rack: widen the grip or work on mobility first.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Wrists: let the bar rest on the fingers in the rack.'], regressions: ['Barbell hang power clean.', 'Hang high pull.'], progressions: ['Lower blocks.', 'Clean from the floor.'] },
  checks: { measure: { name: 'kneeFlexion', min: 30, max: 60 } },
});

add('barbell-clean-and-jerk', {
  id: 'barbell-split-clean', name: 'Barbell Split Clean', url: '',
  aliases: ['Split clean', 'Barbell clean with a split catch', 'Split-style clean'],
  bodyPart: 'Weightlifting (whole body)', laterality: 'Bilateral arms; split catch authored with the right foot forward', side: 'right',
  muscles: { target: ['glute_max*', 'quads*', 'hamstrings*', 'upper_traps*'], synergist: ['calves*', 'ant_deltoid*', 'lat_deltoid*', 'spinal_extensors*', 'adductors*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'forearm_flexors*', 'biceps*', 'glute_med*'] },
  notes: { adductors: 'Steady the legs in the split.', glute_med: 'Keeps the pelvis level in the split.', ant_deltoid: 'Holds the elbows up in the rack.', lat_deltoid: 'Lifts the elbows high and out in the pull.' },
  phases: [
    ['setup', 'Set up, plates on the floor', 0, 0.8, 'inhale', 0.3, 'Feet hip width under the bar, overhand grip just outside the knees, arms long, hips above the knees, chest up, back flat; brace.'],
    ['pull', 'First pull', 0.8, 1.6, 'hold', 0.8, 'Push the floor away and bring the bar past the knees with the back angle held.'],
    ['clean', 'Jump, pull under and split', 1.6, 2.2, 'hold', 1.0, 'Jump: hips through onto the toes with a shrug; pull under with the elbows high, whip them round and split the feet: right foot forward, left foot back on its ball.'],
    ['hold', 'Hold the split', 2.2, 2.7, 'hold', 0.7, 'Catch the bar on the front of the shoulders in the split, elbows up, trunk upright; hold steady.'],
    ['recover', 'Recover', 2.7, 3.5, 'exhale', 0.5, 'Step the front foot back halfway, then bring the back foot forward to meet it.'],
    ['stand', 'Stand tall', 3.5, 3.9, 'natural', 0.35, 'Stand tall with the bar racked, feet hip width.'],
    ['lower', 'Lower to the floor', 3.9, 7.0, 'inhale', 0.5, 'Drop the elbows, lower the bar to the thighs, then hinge and set the plates on the floor.'],
    ['reset', 'Reset', 7.0, 7.6, 'natural', 0.2, 'Re-set the back and the grip.'],
  ],
  mistakes: [['Splitting too short', 'Step the front foot well forward so the shin is about vertical in the catch.'], ['Front knee caving in', 'Front knee over the toes.'], ['Pulling with the arms early', 'Arms long until the hips finish the jump.'], ['Recovering back foot first', 'Front foot back first, then the back foot up.']],
  kin: [['Start', 'Floor start like a deadlift; first pull to above the knees with the back angle held (NSCA power clean guide)', ['nsca_clean']], ['Catch', 'Bar caught on the front of the shoulders in the split (clinical opinion); clean variations change the power profile (Suchomel 2014)', ['suchomel2014']], ['Split', 'Front shin about vertical, back knee bent on the ball of the foot, trunk upright (common coaching)'], ['Grip', 'Overhand, just outside the shoulders (clinical opinion)'], ['Tempo', 'Controlled first pull, explosive second pull, quick split (clinical opinion)']],
  sources: ['nsca_clean', 'suchomel2014'],
  breathing: ['Breathe in and brace before the bar leaves the floor, hold through the pull and the catch; breathe out once standing with the bar racked.', 'About 0.8 s first pull, 0.6 s second pull and split'],
  safety: { cautions: ['Learn the lift with an empty bar or a dowel under coaching.', 'Use bumper plates and a clear platform with room to split.', 'Wrist or elbow pain in the rack: widen the grip or work on mobility first.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Split from the hang to learn the footwork.'], regressions: ['Barbell hang power clean.', 'Split jerk footwork drills with a dowel.'], progressions: ['Split clean and jerk.', 'Heavier bar in small steps.'] },
  checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 45, max: 90 } },
});

const BRAD = (seated) => ({
  bodyPart: 'Shoulders', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)'], mechanics: 'Compound (shoulder and elbow)',
  equipment: seated ? ['Barbell', 'Flat bench'] : ['Barbell'],
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'post_deltoid*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'forearm_flexors*', ...(seated ? [] : ['glute_max*'])] },
  notes: { ant_deltoid: 'Lifts the arms in front of the head on the front half of each pass (Saeterbakken 2013 for overhead pressing).', lat_deltoid: 'Holds the arms up and out under the bar the whole time: the bar never rests at lockout.', triceps: 'Extend the elbows partway to carry the bar over the head.', upper_traps: 'Rotate and lift the shoulder blades for the arms overhead.', serratus: 'Rotates the shoulder blades up.', post_deltoid: 'Takes the arms back for the behind-the-neck half.', core: 'Brace so the ribs stay down as the bar passes over the head.', obliques: 'Brace the trunk.', spinal_extensors: 'Keep the trunk tall.', forearm_flexors: 'Grip the bar.', glute_max: 'Squeeze to keep the pelvis level and the low back from arching.' },
  phases: [
    ['setup', 'Bar at the front of the shoulders', 0, 0.8, 'inhale', 0.35, seated ? 'Sit tall on the end of a flat bench, feet flat. Bar at the front of the shoulders, overhand grip wider than the shoulders, elbows under the bar.' : 'Stand tall, feet about hip width, knees soft, glutes and abs braced. Bar at the front of the shoulders, overhand grip wider than the shoulders, elbows under the bar.'],
    ['back', 'Over the head to the back', 0.8, 2.0, 'exhale', 0.9, 'Press the bar up just high enough to clear the head (elbows stay a little bent) and lower it behind the head toward the upper traps.'],
    ['pauseB', 'Behind the neck', 2.0, 2.3, 'inhale', 0.6, 'Stop just above the traps without resting the bar; chin level, ribs down.'],
    ['front', 'Over the head to the front', 2.3, 3.5, 'exhale', 0.9, 'Press it back over the head and lower it to the front of the shoulders.'],
    ['pauseF', 'Front', 3.5, 3.9, 'inhale', 0.4, 'Brief stop at the front, then go again.'],
  ],
  mistakes: [['Locking the elbows at the top', 'Keep tension: press only high enough to clear the head.'], ['Pushing the head forward', 'Keep the chin level; let the bar travel around the head.'], ['Arching the low back', 'Brace the abs and keep the ribs down.'], ['Going too heavy behind the neck', 'Use a light bar; stop if the shoulders pinch.']],
  kin: [['Grip', 'Overhand, wider than the shoulders (common coaching)'], ['Elbow flexion', 'Elbows stay a little bent over the head; the bar does not lock out (common coaching)'], ['Bar path', 'From the front of the shoulders over the head to behind the neck and back; seated and standing bases change deltoid and core activity (Saeterbakken 2013)', ['saeterbakken2013']], ['Tempo', 'Controlled, about 1-1.5 s per pass (clinical opinion)']],
  sources: ['saeterbakken2013'],
  breathing: ['Breathe out as the bar passes over the head, in at each pause.', 'About 1.2 s per pass'],
  rx: { sets: '2-4', reps: '6-10 passes each way', tempo: 'Smooth passes over the head, short pauses front and back', load: 'Light: well below your overhead press, so the bar can go behind the neck without strain.', progression: 'Add passes, then small amounts of weight.', rest: '60-120 seconds between sets' },
  safety: { cautions: ['Behind-the-neck positions need good shoulder mobility; skip that half (press front only) if it pinches or hurts.', 'Use a light bar and keep the movement slow.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Front half only (press to just over the head and back).'], regressions: ['Dumbbell shoulder press.', 'Barbell seated front press.'], progressions: ['Standing version.', 'Pause over the head.'] },
  camera: 'threeQuarter',
  checks: seated ? { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] } : { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});
add('barbell-half-kneeling-shoulders-press', Object.assign(BRAD(true), {
  id: 'barbell-seated-bradford-rocky-press', name: 'Barbell Seated Bradford Rocky Press', url: '',
  aliases: ['Seated Bradford press', 'Seated Rocky press', 'Seated front-to-back barbell press'],
}));
add('barbell-half-kneeling-shoulders-press', Object.assign(BRAD(false), {
  id: 'barbell-standing-bradford-press', name: 'Barbell Standing Bradford Press', url: '',
  aliases: ['Bradford press', 'Standing front-to-back barbell press', 'Standing Rocky press'],
}));

add('barbell-sumo-deadlift-from-blocks', {
  id: 'barbell-jefferson-deadlift', name: 'Barbell Jefferson Deadlift', url: '',
  aliases: ['Jefferson lift', 'Straddle deadlift', 'Barbell straddle lift'],
  equipment: ['Barbell'],
  muscles: { target: ['quads*', 'glute_max*', 'adductors*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'upper_traps*', 'rhomboids_midtrap*', 'forearm_flexors*', 'glute_med*', 'calves*'] },
  notes: { quads: 'The squat-like straddle stance gives the knees a large share of the lift.', glute_max: 'Extends the hips to stand up.', adductors: 'The wide stance puts the adductors to work extending the hips.', hamstrings: 'Help extend the hips.', spinal_extensors: 'Hold the back flat.', core: 'Bracing keeps the spine neutral.', obliques: 'Resist the twist from the hands holding the bar one in front of the other.', upper_traps: 'Hold the shoulders under the load.', rhomboids_midtrap: 'Keep the shoulder blades set.', forearm_flexors: 'Grip the bar (each hand like a suitcase handle).', glute_med: 'Push the knees out over the toes.', calves: 'Steady the ankles.' },
  cues: { setup: 'Straddle the bar so it runs from front to back between your feet; feet wide, toes turned out. Squat down and take the bar with one hand in front of the body and the other behind it, both hands between the legs, palms facing in. Chest up, back flat.',
    pull: 'Push the floor away and the knees out; stand up with the bar rising straight up between the legs.',
    lockout: 'Stand tall with the bar hanging at arm\'s length between the thighs; do not let it ride into the groin.',
    lower: 'Sit the hips back and down, knees out, and lower the plates to the floor under control.', reset: 'Set the plates down and re-brace.' },
  mistakes: [['Twisting the trunk toward the front hand', 'Keep the shoulders square; brace against the twist.'], ['Back rounding off the floor', 'Chest up and back flat before the bar moves.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Bar riding up into the groin', 'Stop at arm\'s length; keep the arms straight.']],
  kin: [['Knee flexion', 'Knees deeply bent at the start, straight or nearly so at the top (common coaching)'], ['Hip flexion', 'Squat-like start with the trunk fairly upright; the wide stance resembles the sumo style, which keeps the trunk more upright than the conventional style (Escamilla 2002)', ['escamilla2002']], ['Trunk inclination', 'Back flat; trunk fairly upright at the start (Escamilla 2002)', ['escamilla2002']], ['Bar path', 'The bar runs front to back between the legs and travels straight up (from the exercise name)'], ['Stance', 'Wide straddle stance with the toes out, the bar between the feet (from the exercise name)'], ['Tempo', 'Controlled lift and lowering; reset on the floor between reps (clinical opinion)']],
  safety: { cautions: ['Start light: the straddle grip loads the trunk unevenly.', 'Lower the bar under control; do not drop it from the top.', 'Keep the bar off the groin at the top.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Swap the front hand every set.'], regressions: ['Dumbbell sumo deadlift.', 'Barbell sumo deadlift from blocks.'], progressions: ['Heavier bar in small steps.', 'Pause just off the floor.'] },
});

const BY = Object.fromEntries(S.map(([b, s]) => [s.id, [b, s]]));
module.exports = { S, BY };
if (require.main === module) { const ids = process.argv.slice(2); for (const id of ids.length ? ids : Object.keys(BY)) { const [b, s] = BY[id]; M.write(b, s); console.log(`meta ${id}`); } }
