// Batch 8, package b8-40: meta specs (read by b8-40-meta.js). One entry per exercise: [base meta id, overrides].
// cueList: one cue per phase of the base timeline (in order); mistakeList: [mistake, fix] pairs.
const S = {};
const GV = '';

/* ---------------- lying barbell presses ---------------- */
const boardSpec = (n, num, cm) => ['barbell-pin-bench-press-conventional-grip', {
  url: `${GV}animated-gifs/${num}-barbell-bench-press-with-${n}-board.html`, name: `Barbell Bench Press with ${n} board`,
  aliases: [`${n}-board press`, `${n === 2 ? 'Two' : 'Three'}-board bench press`, 'Board press'],
  equipment: ['Barbell', 'Flat bench', 'Bench-press stands', `${n} stacked 2x6 boards (held on the chest by a partner or strapped on)`],
  labels: { bottom: 'Pause on the boards' }, dropKin: ['Pin height'],
  addKin: { measure: 'Board height', setup: '', peak: '', norm: 'Board presses use 1 to 5 stacked 2x4 or 2x6 boards to shorten the range toward the lockout (common powerlifting practice)', sources: [] },
  cueList: [
    `Lie on the bench, feet planted, shoulder blades set. A stack of ${n} boards (about ${cm} cm) rests along the lower breastbone; overhand grip about 1.5 times shoulder width, bar over the shoulders.`,
    'Breathe in and lower the bar under control toward the top of the boards, elbows about 50 degrees from the trunk.',
    'Touch the boards and pause for a moment without relaxing; the boards cut the range short.',
    'Breathe out and press the bar off the boards back over the shoulders to straight arms.',
    'Hold the lockout briefly, re-brace and start the next rep.',
  ],
  mistakeList: [['Bouncing the bar off the boards', 'Touch, pause, then press.'], ['Letting the boards slide off the chest', 'Hold them along the breastbone (partner or strap) before unracking.'], ['Flaring the elbows straight out', 'Keep them about 45 to 60 degrees from the trunk.'], ['Hips lifting off the bench', 'Keep the glutes down and drive through the feet.']],
  muscleNotes: { triceps: 'The shortened range shifts the work toward the lockout, where the triceps lead.' },
}];
S['barbell-bench-press-with-2-board'] = boardSpec(2, 10136, 7.5);
S['barbell-bench-press-with-3-board'] = boardSpec(3, 10135, 11);

S['barbell-pin-close-grip-bench-press'] = ['barbell-pin-bench-press-conventional-grip', {
  url: `${GV}animated-gifs/12372-barbell-pin-close-grip-bench-press.html`, name: 'Barbell Pin Close Grip Bench Press',
  aliases: ['Close-grip pin press', 'Dead-stop close-grip bench press', 'Close-grip bench press from pins'],
  kinNorm: { 'Grip width': 'About shoulder width for a close grip (common coaching; Saeterbakken 2021 compared narrow, medium and wide grips)' },
  bodyPart: 'Upper Arms', secondaryBodyParts: ['Chest', 'Front of the shoulders'],
  muscles: { target: ['triceps*'], synergist: ['pec*', 'ant_deltoid*'], stabilizer: ['serratus*', 'rhomboids_midtrap*', 'biceps*', 'forearm_flexors*', 'core'] },
  cueList: [
    'Set the safety pins a few centimetres above the chest. Lie under the bar, feet planted, shoulder blades set; overhand grip about shoulder width with the bar on the pins.',
    'Lower the bar under control back onto the pins, elbows tucked close to the ribs.',
    'Let the bar settle on the pins for a moment (dead stop), stay tight.',
    'Brace and press the bar off the pins to straight arms, elbows staying in.',
    'Hold the lockout briefly, then start the next rep.',
  ],
  mistakeList: [['Bouncing the bar off the pins', 'Let it settle fully, then press.'], ['Hands too close together', 'Keep the hands about shoulder width; closer strains the wrists.'], ['Elbows flaring out', 'Keep them about 20 to 30 degrees from the trunk.'], ['Hips lifting', 'Keep the glutes on the bench.']],
  muscleNotes: { triceps: 'Main mover: the narrow grip and the dead stop make the elbows do most of the work.', pec: 'Assists the press, less than with a wider grip.' },
}];

S['barbell-reverse-close-grip-bench-press'] = ['barbell-close-grip-bench-press', {
  url: `${GV}animated-gifs/4222-barbell-reverse-close-grip-bench-press.html`, name: 'Barbell Reverse Close-grip Bench Press',
  aliases: ['Reverse-grip close bench press', 'Underhand close-grip bench press', 'Supinated close-grip bench press', 'Barbell Reverse Close grip Bench Pres'],
  bodyPart: 'Upper Arms', secondaryBodyParts: ['Chest', 'Front of the shoulders'],
  cueList: [
    'Lie on the bench, feet planted, shoulder blades set. Underhand grip about shoulder width, palms toward your face, wrists stacked; unrack to straight arms over the shoulders.',
    'Breathe in and lower the bar to the lower chest, elbows tucked close to the ribs.',
    'Touch the chest lightly, stay tight.',
    'Breathe out and press back up over the shoulders.',
    'Lock out softly and re-set the grip if needed.',
  ],
  mistakeList: [['Wrists bent far back', 'Keep the bar over the forearms; use a lighter load while you learn the grip.'], ['Elbows flaring', 'Keep them close to the trunk.'], ['Unracking alone', 'The underhand grip is harder to control: use a spotter.'], ['Bouncing off the chest', 'Touch lightly and press.']],
  muscleNotes: { triceps: 'Main mover with the narrow grip.', pec: 'The upper chest works more with an underhand grip.' },
}];

S['barbell-pause-decline-bench-press'] = ['barbell-pin-bench-press-conventional-grip', {
  url: `${GV}videos/11756-barbell-pause-decline-bench-press.html`, name: 'Barbell Pause Decline Bench Press',
  aliases: ['Paused decline bench press', 'Decline barbell bench press with a pause', 'Decline pause press'],
  equipment: ['Barbell', 'Decline bench (with ankle roller)', 'Bench-press stands or spotter'],
  labels: { bottom: 'Pause on the chest' }, dropKin: ['Pin height'],
  addKin: { measure: 'Bench angle', setup: '', peak: '', norm: 'Decline benches are usually set 15 to 30 degrees head-down (common practice)', sources: [] },
  cueList: [
    'Lie on the decline bench with the head at the low end and the feet hooked under the ankle roller; shoulder blades set, overhand grip about 1.5 times shoulder width, bar over the shoulders.',
    'Breathe in and lower the bar to the lower chest under control.',
    'Pause with the bar resting lightly on the chest for about a second; stay tight.',
    'Breathe out and press back up over the shoulders.',
    'Lock out softly and re-brace for the next rep.',
  ],
  mistakeList: [['Bouncing out of the pause', 'Hold the bar still on the chest, then press.'], ['Losing the ankle hook', 'Keep the feet pressed under the roller.'], ['Lowering to the neck', 'Touch the lower chest; the bar travels a little toward the feet.'], ['Training heavy without a spotter', 'Decline benching needs a spotter or safeties.']],
  safety: { cautions: ['Use a spotter on a decline bench: the bar is hard to rack from the head-down position.', 'Sit up slowly after the set: blood pools in the head when lying head-down.'], modify: ['Shoulder discomfort: tuck the elbows a little more.'], regressions: ['Flat bench press with a pause.'], progressions: ['Longer pauses.'] },
  muscleNotes: { pec: 'Main mover; the decline angle favours the lower (sternal) fibres.' },
}];

S['barbell-reverse-grip-bench-press-on-floor'] = ['dumbbell-floor-press', {
  url: `${GV}videos/16705-barbell-reverse-grip-bench-press-on-floor.html`, name: 'Barbell Reverse Grip Bench Press on Floor',
  aliases: ['Reverse-grip barbell floor press', 'Underhand floor press', 'Supinated barbell floor press'],
  equipment: ['Barbell', 'Mat', 'Rack or spotter to hand the bar out'],
  muscles: { target: ['pec*', 'triceps*'], synergist: ['ant_deltoid*'], stabilizer: ['serratus*', 'biceps*', 'forearm_flexors*', 'core'] },
  cueList: [
    'Lie on the floor, knees bent and feet flat. Underhand grip about shoulder width plus a hand, palms toward your face; press the bar to straight arms over the chest.',
    'Breathe in and lower the bar with the elbows tucked until the backs of the upper arms touch the floor.',
    'Pause with the arms resting on the floor; stay tight.',
    'Breathe out and press back up over the chest.',
    'Lock out softly and re-brace.',
  ],
  mistakeList: [['Slamming the elbows into the floor', 'Lower under control and just touch.'], ['Wrists bent far back', 'Keep the bar over the forearms.'], ['Elbows flaring', 'Keep them about 30 degrees from the trunk.'], ['Lifting the hips', 'Keep the glutes on the floor.']],
  muscleNotes: { pec: 'Main mover; the underhand grip brings in more of the upper chest.', triceps: 'Straighten the elbows from the floor-limited range.' },
}];

/* ---------------- barbell squat from the pins ---------------- */
S['barbell-anderson-squat'] = ['barbell-full-squat', {
  url: `${GV}animated-gifs/14133-barbell-anderson-squat.html`, name: 'Barbell Anderson Squat',
  aliases: ['Pin squat (bottom start)', 'Dead-stop squat from pins', 'Bottom-up squat'],
  equipment: ['Barbell', 'Power rack with safety pins'], difficulty: 'Advanced',
  phases: [['setup', 'Under the bar on the pins', 0.8, 'hold'], ['rise', 'Stand up', 1.3, 'exhale'], ['top', 'Stand tall', 0.6, 'inhale'], ['lower', 'Lower to the pins', 1.9, 'hold'], ['bottom', 'Dead stop on the pins', 1.4, 'hold']],
  curve: [[0, 0.5], [0.8, 0.75], [1.5, 0.95], [2.1, 0.55], [2.7, 0.3], [4.0, 0.55], [4.6, 0.55], [5.2, 0.35], [6.0, 0.5]],
  cueList: [
    'Set the safety pins so the bar rests at your bottom position (about parallel). Squat under it, bar on the upper traps, hands just outside the shoulders, feet a little wider than the hips; brace hard.',
    'Breathe out and drive up from a dead stop: push the floor away, hips and chest rise together, knees track over the toes.',
    'Stand tall for a moment, breathe in and brace again.',
    'Lower under control, sitting down between the heels, until the bar settles back on the pins.',
    'Let the bar rest on the pins for a moment without relaxing the back, then drive up again.',
  ],
  mistakeList: [['Bouncing the bar off the pins', 'Let it settle fully; every rep starts from a dead stop.'], ['Hips shooting up first', 'Push the chest up into the bar as the hips rise.'], ['Losing the brace on the pins', 'Stay tight while the bar rests; breathe at the top.'], ['Pins set too low', 'Set them at the depth you can reach with a flat back.']],
  muscleNotes: { quads: 'Main movers; with no stretch reflex they have to start the lift from a standstill.', glute_max: 'Extends the hips out of the bottom.' },
}];

/* ---------------- lying barbell extension + pullover ---------------- */
S['barbell-triceps-extension-bent-arms-pullover'] = ['barbell-lying-triceps-extension-skull-crusher', {
  url: `${GV}videos/25716-barbell-triceps-extension-bent-arms-pullover.html`, name: 'Barbell Triceps Extension Bent Arms Pullover',
  aliases: ['Skull crusher to pullover', 'Barbell extension-pullover combo', 'Lying extension and bent-arm pullover'],
  bodyPart: 'Back', secondaryBodyParts: ['Upper Arms', 'Chest'], mechanics: 'Compound (elbow, then shoulder)',
  muscles: { target: ['lats*', 'triceps*'], synergist: ['pec*', 'post_deltoid*'], stabilizer: ['serratus*', 'forearm_flexors*', 'core'] },
  phases: [['setup', 'Bar over the shoulders', 0.6, 'natural'], ['lower', 'Bend the elbows', 1.4, 'inhale'], ['pullover', 'Arms back behind the head', 1.4, 'inhale'], ['return', 'Pull the bar back over the face', 1.3, 'exhale'], ['press', 'Straighten the elbows', 1.0, 'exhale'], ['reset', 'Lockout', 0.5, 'natural']],
  curve: [[0, 0.15], [0.6, 0.2], [2.0, 0.55], [3.4, 0.6], [4.0, 0.8], [4.7, 0.6], [5.7, 0.7], [6.2, 0.15]],
  cueList: [
    'Lie on a flat bench, feet planted, head near the end of the bench. Overhand grip a little inside shoulder width, bar over the shoulders on straight arms.',
    'Breathe in and bend the elbows to lower the bar toward the forehead; the upper arms stay still.',
    'Keeping the elbows bent, let the upper arms travel back so the bar passes over the head and down behind it to a comfortable stretch.',
    'Breathe out and pull the bar back over the face with the lats, elbows still bent.',
    'Straighten the elbows to press the bar back up over the shoulders.',
    'Hold the lockout briefly; keep the ribs down.',
  ],
  mistakeList: [['Letting the elbows flare wide', 'Keep them pointing toward the knees and about shoulder width apart.'], ['Arching the lower back in the stretch', 'Brace and keep the ribs down; stop the stretch earlier.'], ['Hitting the head on the way back', 'Bend the elbows fully before the arms travel back.'], ['Going too heavy', 'The combination is a control exercise: choose a load you can lower slowly.']],
  muscleNotes: { lats: 'Pull the upper arms back over the face from the stretch behind the head.', triceps: 'Bend and straighten the elbows; the long head is also stretched in the pullover.', pec: 'Helps the pullover from the stretch.', post_deltoid: 'Helps pull the arms back.' },
}];

/* ---------------- single-leg barbell glute bridge ---------------- */
S['barbell-single-leg-glute-bridge-hands-on-bar'] = ['barbell-glute-bridge-hands-on-bar', {
  url: `${GV}videos/25645-barbell-single-leg-glute-bridge-hands-on-bar.html`, name: 'Barbell Single Leg Glute Bridge (hands on bar)',
  aliases: ['Single-leg barbell glute bridge', 'One-leg barbell hip bridge', 'Barbell single-leg bridge'],
  laterality: 'Unilateral', authoredSide: 'right', difficulty: 'Intermediate',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'adductors_r'], stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'obliques_r', 'obliques_l', 'quads_l', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
  cueList: [
    'Lie on your back, right knee bent with the foot flat; left leg straight and lifted so the thighs are level. A light barbell rests across the hip crease, both hands holding it just outside the hips.',
    'Breathe out and drive through the right heel to lift the hips until shoulder, hip and knee line up; the left leg stays straight in line with the right thigh.',
    'Squeeze the right glute at the top; keep the pelvis level.',
    'Breathe in and lower slowly until the bar settles back down.',
    'Reset briefly, keep the free leg up, finish the set, then switch legs.',
  ],
  mistakeList: [['Hips dropping to the free-leg side', 'Brace and keep the pelvis level, hip points facing the ceiling.'], ['Arching the lower back at the top', 'Finish with the glute, ribs down.'], ['Pushing through the toes', 'Drive through the heel.'], ['Bar rolling toward the stomach', 'Hold it on the hip crease with both hands.']],
  extraTop: (m) => ({ checks: Object.assign({}, m.checks, { plantedContacts: ['leg_r'], stillJoints: ['ankle_r', 'toe_r'] }) }),
  muscleNotes: { glute_max: 'Main hip extensor of the working leg; one leg carries the bar.', glute_med: 'Keeps the pelvis level on the single support.' },
}];

/* ---------------- one-arm barbell side (suitcase) deadlift ---------------- */
S['barbell-one-arm-side-deadlift'] = ['kettlebell-suitcase-deadlift', {
  url: `${GV}videos/11392-barbell-one-arm-side-deadlift.html`, name: 'Barbell One Arm Side Deadlift',
  aliases: ['Barbell suitcase deadlift', 'One-arm barbell deadlift', 'Single-arm side barbell deadlift'],
  equipment: ['Barbell (held at its middle)', 'Weight plates'], difficulty: 'Intermediate',
  secondaryBodyParts: ['Waist (obliques)', 'Back', 'Forearms (grip)'],
  cueList: [
    'Stand tall beside a barbell lying along your right side, feet hip width; hold it at its exact middle in the right hand, palm in, arm long. The left arm hangs free.',
    'Push the hips back and bend the knees with a flat back, shoulders level, until the plates touch the floor.',
    'Touch lightly; keep the brace and keep the bar level front to back.',
    'Push the floor away and stand tall, hips and shoulders rising together, trunk square.',
    'Finish tall without leaning away from the bar; repeat, then switch sides.',
  ],
  mistakeList: [['Leaning toward the bar', 'Keep the shoulders level; the opposite obliques hold you upright.'], ['Gripping off-centre', 'Find the balance point so the bar stays level.'], ['Rounding the back at the bottom', 'Bend the knees more and keep the chest up.'], ['Bar tipping forward or back', 'Squeeze the handle hard and move slowly.']],
  muscleNotes: { forearm_flexors: 'Grip the bar at its balance point and stop it tipping.', obliques: 'The left obliques resist the side bend toward the load.' },
}];

/* ---------------- landmine split-stance press ---------------- */
S['landmine-split-stance-single-arm-press'] = ['landmine-press', {
  url: `${GV}videos/25792-landmine-split-stance-single-arm-press.html`, name: 'Landmine Split Stance Single Arm Press',
  aliases: ['Split-stance landmine press', 'Half split squat landmine press', 'Single-arm landmine press in a split stance'],
  laterality: 'Unilateral', authoredSide: 'right',
  cueList: [
    'Face the landmine in a long split stance, left foot forward, right foot back, knees bent and hips dropped a little; hold the end of the bar in the right hand in front of the right shoulder, left hand on the hip.',
    'Brace and breathe out as you press the bar up and forward along its arc until the arm is long.',
    'Reach a little at the top, ribs down; the legs stay still in the split.',
    'Breathe in and lower the bar back to the front of the shoulder under control.',
    'Re-brace and repeat; finish the set, then switch arms and stance.',
  ],
  mistakeList: [['Rising out of the split as you press', 'Hold the knee bend; only the arm moves.'], ['Arching the lower back', 'Squeeze the back glute and keep the ribs down.'], ['Pressing straight up', 'Follow the bar arc up and forward.'], ['Hips twisting open', 'Keep the hips square to the landmine.']],
}];

/* ---------------- standing EZ-bar work ---------------- */
S['ez-bar-front-twist-raise'] = ['dumbbell-standing-front-raise-twist', {
  url: `${GV}animated-gifs/10074-ez-bar-front-twist-raise.html`, name: 'EZ bar Front Twist Raise',
  aliases: ['EZ-bar front raise with twist', 'EZ bar front raise and rotation', 'Front raise twist with an EZ bar'],
  equipment: ['EZ curl bar'], labels: { setup: 'Bar at the thighs' },
  dropKin: ['Dumbbell'], addKin: { measure: 'Bar', setup: '', peak: '', norm: 'A light bar: the arms stay straight at shoulder height while the trunk turns (common coaching)', sources: [] },
  cueList: [
    'Stand tall, feet hip width, an EZ bar in front of the thighs, overhand grip on the outer cambers, arms long.',
    'Breathe out and raise the bar with straight arms to shoulder height in front of you.',
    'Keeping the arms at shoulder height and the hips facing forward, turn the chest and the bar to the right.',
    'Turn back through the middle and on to the left, arms still straight.',
    'Return to the middle and lower the bar to the thighs under control.',
  ],
  mistakeList: [['Twisting the hips and knees', 'Keep the hips square; turn from the trunk.'], ['Letting the bar drop as you turn', 'Keep it at shoulder height throughout.'], ['Bending the elbows', 'Keep the arms long with a soft elbow.'], ['Leaning back to lift the bar', 'Brace and stay tall; use a lighter bar.']],
}];
S['ez-bar-up-down-twist'] = ['barbell-standing-twist', {
  url: `${GV}animated-gifs/10222-ez-bar-up-down-twist.html`, name: 'EZ Bar-Up Down Twist',
  aliases: ['EZ bar high-low twist', 'EZ bar diagonal twist', 'EZ bar up and down rotation'],
  equipment: ['EZ curl bar'], secondaryBodyParts: ['Shoulders'],
  muscles: { target: ['obliques*'], synergist: ['core', 'ant_deltoid*', 'spinal_extensors*'], stabilizer: ['serratus*', 'upper_traps*', 'glute_med*', 'glute_max*', 'forearm_flexors*'] },
  labels: { setup: 'Bar in front of the chest', right: 'Turn right, bar up', back1: 'Back to the middle', left: 'Turn left, bar down', back2: 'Back to the middle' },
  dropKin: ['Bar position'], addKin: { measure: 'Bar path', setup: '', peak: '', norm: 'The bar moves on a diagonal: high on one side, low on the other (common coaching)', sources: [] },
  cueList: [
    'Stand tall, feet a little wider than the hips, knees soft; hold an EZ bar overhand on the outer cambers with straight arms in front of the chest.',
    'Turn the chest to the right while the straight arms lift the bar up on a diagonal to above head height.',
    'Turn back to the middle, bar at chest height.',
    'Turn to the left while the bar sweeps down on the other diagonal to about hip height.',
    'Return to the middle; keep the hips facing forward the whole time.',
  ],
  mistakeList: [['Swinging the bar with momentum', 'Move slowly and stop at each end.'], ['Turning the hips with the chest', 'Keep the pelvis square; the trunk does the turning.'], ['Rounding forward on the low side', 'Stay tall and brace.'], ['Bending the elbows', 'Keep the arms long.']],
  muscleNotes: { ant_deltoid: 'Hold the straight arms up and lift the bar on the high diagonal.' },
}];
S['ez-bar-standing-upright-row'] = ['barbell-shoulder-grip-upright-row', {
  url: `${GV}videos/17386-ez-bar-standing-upright-row-female.html`, name: 'EZ Bar Standing Upright Row',
  aliases: ['EZ-bar upright row', 'EZ curl bar upright row', 'Cambered-bar upright row'],
  equipment: ['EZ curl bar'], labels: { setup: 'Bar in front of the thighs' },
  cueList: [
    'Stand tall, feet hip width, knees soft; overhand grip on the outer cambers of an EZ bar (hands about shoulder width), the bar hanging at arm\'s length against the thighs.',
    'Breathe out and pull the bar straight up close to the body, elbows leading out to the sides.',
    'Pause with the elbows at about shoulder height, above the wrists, bar at the lower chest.',
    'Breathe in and lower the bar along the same path under control.',
    'Arms long, shoulders down; repeat.',
  ],
  mistakeList: [['Pulling the bar to the chin', 'Stop at the lower chest with the elbows about shoulder height.'], ['Leaning back to swing the bar', 'Stay tall and use a lighter load.'], ['Wrists higher than the elbows', 'Lead with the elbows.'], ['Shrugging hard at the top', 'Keep the neck long; lift with the shoulders.']],
}];

/* ---------------- wall sit with an adductor squeeze ---------------- */
S['adductor-squeeze-sit-wall'] = ['wall-sit-narrow-stance', {
  url: `${GV}videos/25807-adductor-squeeze-sit-wall.html`, name: 'Adductor Squeeze Sit Wall',
  aliases: ['Wall sit with ball squeeze', 'Wall sit adductor squeeze', 'Isometric wall sit with a knee squeeze'],
  bodyPart: 'Hips', secondaryBodyParts: ['Thighs'], equipment: ['Wall', 'Small soft ball (about 20 cm) between the knees'],
  muscles: { target: ['adductors*', 'quads*'], synergist: ['glute_max*'], stabilizer: ['core', 'calves*', 'spinal_extensors*'] },
  cueList: [
    'Stand with your back flat on a wall, feet hip width and about a thigh length out, a small soft ball between the knees.',
    'Slide down the wall until the knees are bent about 90 degrees, shins vertical.',
    'Hold, squeezing the ball hard between the knees; breathe steadily and keep the back on the wall.',
    'Keep squeezing and slide back up the wall.',
    'Relax the squeeze for a moment, then repeat.',
  ],
  mistakeList: [['Letting the ball slip', 'Squeeze it constantly, not only at the bottom.'], ['Holding the breath', 'Breathe slowly through the hold.'], ['Knees drifting past the toes', 'Walk the feet further from the wall.'], ['Back peeling off the wall', 'Keep the whole back and head on the wall.']],
  muscleNotes: { adductors: 'Squeeze the ball isometrically through the hold.', quads: 'Hold the knee angle against body weight.' },
}];

/* ---------------- seated alternate leg raise with a barbell ---------------- */
S['barbell-sitting-alternate-leg-raise'] = ['siting-floor-leg-raise', {
  url: `${GV}videos/21696-barbell-sitting-alternate-leg-raise.html`, name: 'Barbell Sitting Alternate Leg Raise',
  aliases: ['Seated alternate leg raise with a barbell on the back', 'Barbell long-sit alternating leg lift', 'Sitting barbell leg raise'],
  equipment: ['Barbell', 'Mat'], laterality: 'Bilateral, alternating', difficulty: 'Intermediate',
  muscles: { target: ['hip_flexors*'], synergist: ['quads*', 'core'], stabilizer: ['spinal_extensors*', 'obliques*', 'upper_traps*', 'rhomboids_midtrap*', 'forearm_flexors*'] },
  phases: [['setup', 'Sit tall, bar on the back', 0.8, 'natural'], ['raiseR', 'Raise the right leg', 1.0, 'exhale'], ['lowerR', 'Lower it', 1.2, 'inhale'], ['raiseL', 'Raise the left leg', 1.0, 'exhale'], ['lowerL', 'Lower it', 1.2, 'inhale']],
  curve: [[0, 0.2], [0.8, 0.3], [1.8, 0.85], [3.0, 0.35], [4.0, 0.85], [5.2, 0.3]],
  cueList: [
    'Sit on the floor with both legs straight in front, a light barbell resting across the upper back, hands just outside the shoulders; sit tall, chest up.',
    'Keeping the knee straight and the toes up, lift the right leg a hand or two off the floor without leaning back.',
    'Lower it slowly until the heel touches.',
    'Lift the left leg the same way, trunk still tall.',
    'Lower it under control and keep alternating.',
  ],
  mistakeList: [['Leaning far back to lift the leg', 'Stay tall; a small lift with good posture is the goal.'], ['Bending the knee', 'Keep the leg straight and the thigh tight.'], ['Rounding the upper back under the bar', 'Squeeze the shoulder blades together to hold the bar.'], ['Dropping the leg', 'Lower slowly to a light heel touch.']],
  dropKin: ['Trunk lean', 'Leg raise', 'Knees'],
  addKin: { measure: 'Leg raise', setup: '', peak: '', norm: 'A small straight-leg lift from long sitting, mainly hip flexors working at short length (common coaching)', sources: [] },
  extraTop: (m) => ({ checks: Object.assign({}, m.checks, { plantedContacts: [], stillJoints: ['pelvis'] }) }),
  muscleNotes: { hip_flexors: 'Lift the straight leg against gravity from long sitting, close to their shortest length.', core: 'Holds the pelvis while the leg lifts.', spinal_extensors: 'Keep the trunk tall under the bar.' },
}];

/* ---------------- EZ-bar Russian twist sit-up ---------------- */
S['ez-bar-russian-twist-sit-up'] = ['crossed-body-twist-sit-up', {
  url: `${GV}animated-gifs/12441-ez-bar-russian-twist-sit-up.html`, name: 'EZ-Bar Russian Twist Sit-up',
  aliases: ['EZ bar sit-up with a twist', 'Weighted Russian twist sit-up (EZ bar)', 'EZ-bar twisting sit-up'],
  equipment: ['EZ curl bar', 'Exercise mat', 'Foot anchor or partner'], difficulty: 'Intermediate',
  muscles: { target: ['core', 'obliques*'], synergist: ['hip_flexors*'], stabilizer: ['quads*', 'ant_deltoid*', 'serratus*', 'forearm_flexors*'] },
  cueList: [
    'Lie on your back, knees bent, feet anchored; hold a light EZ bar overhand with straight arms over the chest.',
    'Curl up and sit up tall, the bar staying in front of the chest on straight arms.',
    'Turn the chest and the bar to the right.',
    'Turn back to the middle and roll down one segment at a time.',
    'Head down for a moment, arms still up.',
    'Sit up again with the bar in front of you.',
    'Turn the chest and the bar to the left.',
    'Back to the middle and roll down.',
    'Rest, then repeat.',
  ],
  mistakeList: [['Swinging the bar to turn', 'Turn slowly from the trunk; the bar moves with the chest.'], ['Pulling with the hip flexors and arching', 'Curl up from the head and ribs first.'], ['Dropping back down', 'Roll down under control.'], ['Letting the arms sag onto the thighs', 'Keep the bar over the chest on straight arms.']],
  muscleNotes: { ant_deltoid: 'Hold the straight arms and the bar up in front of the chest.' },
}];

/* ---------------- EZ-bar French press on a stability ball ---------------- */
S['ez-bar-french-press-on-exercise-ball'] = ['ez-bar-california-skullcrusher', {
  url: `${GV}animated-gifs/3759-ez-bar-french-press-on-exercise-ball.html`, name: 'EZ Bar French Press on Exercise Ball',
  aliases: ['EZ-bar skull crusher on a stability ball', 'Swiss ball EZ lying triceps extension', 'EZ French press in a ball bridge'],
  equipment: ['EZ curl bar', 'Stability ball'], difficulty: 'Intermediate',
  muscles: { target: ['triceps*'], synergist: ['forearm_flexors*'], stabilizer: ['glute_max*', 'hamstrings*', 'core', 'spinal_extensors*', 'lats*'] },
  cueList: [
    'Sit on a stability ball, walk the feet out and roll down until the upper back rests on the ball; lift the hips level with the shoulders, knees bent. Hold an EZ bar overhand on the inner cambers on straight arms over the shoulders.',
    'Breathe in and bend the elbows to lower the bar toward the forehead; the upper arms stay still and the hips stay up.',
    'Pause just above the forehead.',
    'Breathe out and straighten the elbows to press the bar back up.',
    'Lock out softly; keep the glutes squeezed so the hips do not sag.',
  ],
  mistakeList: [['Hips sagging off the table-top', 'Squeeze the glutes and keep the hips level with the shoulders.'], ['Elbows flaring out', 'Keep them pointing at the ceiling, shoulder width apart.'], ['Upper arms swinging', 'Only the elbows move.'], ['Ball rolling', 'Keep the feet planted wide enough to stay steady.']],
  muscleNotes: { triceps: 'Straighten the elbows against the bar.', glute_max: 'Hold the hips up in the table-top bridge.', hamstrings: 'Help the glutes hold the bridge.' },
}];

/* ---------------- seated alternate squeeze press ---------------- */
const kin = (rows) => rows.map(([m, n]) => ({ measure: m, setup: '', peak: '', norm: n, sources: [] }));
S['dumbbell-seated-upright-alternate-squeeze-press'] = ['dumbbell-squeeze-press', {
  url: `${GV}videos/22616-dumbbell-seated-upright-alternate-squeeze-press.html`, name: 'Dumbbell Seated Upright Alternate Squeeze Press',
  aliases: ['Seated alternating dumbbell squeeze press', 'Seated upright alternating chest squeeze press', 'Seated neutral-grip alternating front press'],
  equipment: ['Dumbbell', 'Flat bench or box (seat)'], laterality: 'Bilateral, alternating', mechanics: 'Compound (shoulder and elbow)', difficulty: 'Beginner',
  muscles: { target: ['pec*', 'ant_deltoid*'], synergist: ['triceps*', 'serratus*'], stabilizer: ['forearm_flexors*', 'biceps*', 'core', 'spinal_extensors*'] },
  phases: [['setup', 'Dumbbells squeezed at the chest', 0.8, 'natural'], ['pressR', 'Right arm presses forward', 1.1, 'exhale'], ['returnR', 'Back to the squeeze', 1.2, 'inhale'], ['pressL', 'Left arm presses forward', 1.1, 'exhale'], ['returnL', 'Back to the squeeze', 1.2, 'inhale']],
  curve: [[0, 0.3], [0.8, 0.35], [1.9, 0.8], [3.1, 0.35], [4.2, 0.8], [5.4, 0.3]],
  kinematics: kin([['Hand path', 'Straight forward at chest height from the squeeze to arm\'s length (common coaching)'], ['Elbow flexion', 'Elbows deeply bent at the chest, nearly straight at full reach (common coaching)'], ['Trunk', 'Sitting tall without leaning back (common coaching)'], ['Tempo', 'About 1 s out and 1 s back per arm (clinical opinion)']]),
  cueList: [
    'Sit tall on the end of a bench, feet flat. Hold two dumbbells with palms facing each other, pressed together in front of the chest.',
    'Breathe out and press the right dumbbell straight forward at chest height until the arm is long; the left dumbbell stays squeezed at the chest.',
    'Breathe in and bring it back to the left dumbbell, squeezing them together.',
    'Press the left dumbbell forward the same way while the right one holds at the chest.',
    'Bring it back to the squeeze and keep alternating.',
  ],
  mistakeList: [['Leaning back as you press', 'Sit tall with the ribs down.'], ['Letting the resting dumbbell drift away', 'Keep pressing it toward the middle of the chest.'], ['Shrugging', 'Keep the shoulders down.'], ['Twisting the trunk with each press', 'Keep the chest square.']],
  extraTop: (m) => ({ checks: Object.assign({}, m.checks, { plantedContacts: ['leg_r', 'leg_l'] }) }),
  muscleNotes: { pec: 'Press the arm forward and squeeze the dumbbells toward the midline.', ant_deltoid: 'Raise the arm forward with the press.', triceps: 'Straighten the elbow.' },
}];

/* ---------------- kettlebell slingshot ---------------- */
S['kettlebell-slingshot'] = ['kettlebell-around-head-rotation', {
  url: `${GV}animated-gifs/8877-kettlebell-slingshot.html`, name: 'Kettlebell Slingshot',
  aliases: ['Kettlebell around the body pass', 'Kettlebell around the world (waist)', 'Kettlebell halo pass at the waist'],
  difficulty: 'Beginner', secondaryBodyParts: ['Waist', 'Forearms (grip)'],
  muscles: { target: ['ant_deltoid*', 'post_deltoid*', 'forearm_flexors*'], synergist: ['lat_deltoid*', 'lats*', 'biceps*', 'triceps*'], stabilizer: ['core', 'obliques*', 'glute_med*', 'spinal_extensors*'] },
  phases: [['setup', 'Bell in front, right hand', 0.6, 'natural'], ['back', 'Right hand takes it round to the back', 1.4, 'exhale'], ['front', 'Left hand brings it round to the front', 1.4, 'inhale'], ['reset', 'Hand-off in front', 0.4, 'natural']],
  curve: [[0, 0.3], [0.6, 0.35], [1.3, 0.6], [2.0, 0.55], [2.7, 0.6], [3.4, 0.45], [3.8, 0.3]],
  kinematics: [
    { measure: 'Path', setup: '', peak: '', norm: 'The bell circles the waist close to the body, passing hand to hand in front and behind (common coaching)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'The carrying arm stays nearly straight; the free arm bends to meet the bell (common coaching)', sources: [] },
    { measure: 'Trunk', setup: '', peak: '', norm: 'Tall and still: the hips do not sway with the bell (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Smooth and steady, about 3-4 s per circle (clinical opinion)', sources: [] }],
  cueList: [
    'Stand tall, feet hip width, knees soft; hold a light kettlebell by the handle in the right hand in front of the hips.',
    'Swing the bell round the right side to behind your back; reach the left hand behind and take the handle.',
    'Carry it round the left side to the front with the left hand.',
    'Pass it to the right hand in front and keep it moving; change direction after the set.',
  ],
  mistakeList: [['Swaying the hips to move the bell', 'Brace and keep the hips still; the arms carry it.'], ['Passing too far from the body', 'Keep the bell close to the waist.'], ['Dropping the bell on the hand-off', 'Pass only when both hands are on the handle.'], ['Rushing', 'Move at a steady, controlled pace.']],
  extraTop: (m) => ({ checks: Object.assign({}, m.checks, { plantedContacts: ['leg_r', 'leg_l'] }) }),
  muscleNotes: { forearm_flexors: 'Grip the handle and pass it.', ant_deltoid: 'Carry the bell round the front.', post_deltoid: 'Carry it round the back.', obliques: 'Stop the trunk twisting with the bell.' },
}];

module.exports = S;
