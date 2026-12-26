// Meta specs for package b8-22 (dumbbell raises, presses and combos; rings and suspension straps). write(id) builds
// build/meta/<id>.json with the g3-meta generator (reference block, activation curves, camera, checks) and returns it;
// the authors fill in the measured kinematics rows and the measure range. Sources are reused by id from metas already in
// the repo. The outside reference is a movement reference only: no page could be read from this environment, so every movement
// follows the exercise name and standard coaching.
const fs = require('fs');
const path = require('path');
const GM = require('./g3-meta');

const NOTES = {
  core: 'Braces the trunk.', obliques: 'Brace and steady the trunk against rotation and side bend.', spinal_extensors: 'Hold the spine long.',
  rhomboids_midtrap: 'Draws the shoulder blade back.', post_deltoid: 'Pulls the upper arm back.', infraspinatus: 'Turns the upper arm out and steadies the ball of the shoulder.',
  serratus: 'Holds the shoulder blade to the ribs and pushes it forward and up.', triceps: 'Straightens the elbow.', glute_med: 'Holds the pelvis level.',
  pec: 'Brings the upper arm forward and in.', ant_deltoid: 'Raises the upper arm forward.', quads: 'Straighten the knee.',
  hamstrings: 'Bend the knee and help extend the hip.', glute_max: 'Extends the hip.', adductors: 'Steady the thigh and help extend the hip.', hip_flexors: 'Bend the hip.',
  calves: 'Steady the ankle and push through the foot.', lats: 'Pull the upper arm down and back toward the trunk.', biceps: 'Bends the elbow.',
  forearm_flexors: 'Grip.', forearm_extensors: 'Steady the wrist.', lat_deltoid: 'Raises the upper arm out to the side.', upper_traps: 'Lifts and rotates the shoulder blade upward.',
};
const GV = (num, slug, kind = 'videos') => [String(num), ''];
const DB2 = ['Dumbbells (a pair)'];
const RINGS = ['Gymnastic rings (one strap per ring)', 'Pull-up bar or ring frame (anchor)'];
const STRAPS = ['Suspension trainer straps', 'Pull-up bar (anchor)'];
const CRADLES = ['Suspension trainer or rings with foot cradles', 'Pull-up bar (anchor)'];
const STD_CAUTION = 'Stop if sharp pain, numbness or tingling occurs.';
const RING_CAUTIONS = ['Check the anchor, straps and buckles before each set.', 'Wrist or elbow pain: shorten the range or use a regression (clinical opinion).', STD_CAUTION];

const S = {};
const add = (spec) => { S[spec.id] = spec; };

/* ---------------- standing dumbbell raises ---------------- */
add({
  id: 'dumbbell-poliquin-lateral-raise', name: 'Dumbbell Poliquin Lateral Raise', aliases: ['Poliquin raise', 'Bent-arm to straight-arm lateral raise', 'Lateral raise with straight-arm lowering'],
  ref: [...GV(22574, 'dumbbell-poliquin-lateral-raise'), 'Dumbbell Poliquin Lateral Raise'],
  bodyPart: 'Shoulders', secondary: ['Upper back'], equipment: DB2, difficulty: 'Intermediate', mechanics: 'Isolation (shoulder abduction; bent-arm up, straight-arm down)', plane: 'Frontal',
  muscles: { target: ['lat_deltoid*'], synergist: ['ant_deltoid*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'forearm_flexors*', 'glute_med*'] },
  breathing: ['Breathe out as the bent arms rise, breathe in through the slow straight-arm lowering.', 'About 1.5 s up, 3 s down'],
  rx: ['3', '8-12', '2-1-3-0 (slow straight-arm lowering)', '2 times a week', 'Heavier dumbbells for the bent-arm lift, slower lowering'],
  phases: [['setup', 'Dumbbells in front', 0, 0.6, 'natural', 0.25, 'Stand tall, elbows bent about 80 degrees, dumbbells in front of the hips, palms in.'],
    ['raise', 'Bent-arm raise', 0.6, 2, 'exhale', 0.85, 'Lift the elbows out to the sides to shoulder height, elbows bent.'],
    ['extend', 'Straighten', 2, 2.7, 'hold', 0.95, 'At shoulder height, straighten the arms out to the sides.'],
    ['lower', 'Straight-arm lower', 2.7, 5.4, 'inhale', 0.8, 'Lower the straight arms slowly to the sides, resisting all the way.'],
    ['reset', 'Bend the elbows', 5.4, 6.2, 'natural', 0.25, 'At the bottom bend the elbows again and repeat.']],
  mistakes: [['Shrugging at the top', 'Keep the shoulders down; lift with the elbows.'], ['Dropping the straight arms', 'Lower for about 3 s.'], ['Swinging the trunk', 'Stand tall; pick a load you can lower slowly.'], ['Raising above shoulder height', 'Stop with the elbows level with the shoulders.']],
  kin: [['Shoulder abduction', 'From the sides to about shoulder height (Coratella 2020)', ['coratella2020']], ['Elbow flexion', 'About 80 degrees on the way up, nearly straight on the way down (clinical opinion)'], ['Plane of elevation', 'About 30 degrees in front of the frontal plane (scapular plane, clinical opinion)'], ['Tempo', 'About 1.5 s up, 3 s down (clinical opinion)']],
  sources: ['coratella2020', 'campos2020', 'reinold2007'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], camera: 'front',
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 5.4, label: 'Up bent, down straight' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', label: 'Elbow bend' }],
  safety: { cautions: ['Shoulder pinching at the top: stop a little lower (clinical opinion).', STD_CAUTION], modify: ['Lighter dumbbells for the straight-arm lowering.'], regressions: ['Bent-arm lateral raise.'], progressions: ['Slower lowering.', 'Pause at the top.'] },
});
add({
  id: 'dumbbell-super-rom-lateral-raise', name: 'Dumbbell Super Rom Lateral Raise', aliases: ['Super range of motion lateral raise', 'Lateral raise to overhead', 'Full-range lateral raise'],
  ref: [...GV(23229, 'dumbbell-super-rom-lateral-raise-male'), 'Dumbbell Super Rom Lateral Raise'],
  bodyPart: 'Shoulders', secondary: ['Upper back', 'Trapezius'], equipment: DB2, difficulty: 'Intermediate', mechanics: 'Isolation (shoulder abduction through the full overhead range)', plane: 'Frontal',
  muscles: { target: ['lat_deltoid*'], synergist: ['ant_deltoid*', 'upper_traps*', 'serratus*', 'rhomboids_midtrap*'], stabilizer: ['core', 'infraspinatus*', 'forearm_flexors*'] },
  breathing: ['Breathe out as the arms sweep up overhead, breathe in on the way down.', 'About 2 s up, 2.5 s down'],
  rx: ['3', '10-15', '2-0-2-1', '2 times a week', 'Light dumbbells first; add load slowly'],
  phases: [['setup', 'Dumbbells at the sides', 0, 0.6, 'natural', 0.2, 'Stand tall, light dumbbells at the sides, palms in, elbows soft.'],
    ['raise', 'Sweep up', 0.6, 2.8, 'exhale', 0.9, 'Raise the arms out to the sides; past shoulder height turn the palms up and keep going until the dumbbells are overhead.'],
    ['top', 'Overhead', 2.8, 3.2, 'hold', 0.9, 'Dumbbells over the head, arms nearly straight, ribs down.'],
    ['lower', 'Lower', 3.2, 5.6, 'inhale', 0.7, 'Sweep the arms back down the same arc to the sides.'],
    ['reset', 'Pause', 5.6, 6.2, 'natural', 0.2, 'Pause at the sides and repeat.']],
  mistakes: [['Arching the lower back overhead', 'Keep the ribs down and the abs braced.'], ['Bending the elbows into a press', 'Keep the arms long through the arc.'], ['Not turning the palms up', 'Rotate the palms up as the arms pass shoulder height.'], ['Too heavy', 'Use light dumbbells; the long lever is hard.']],
  kin: [['Shoulder abduction', 'From the sides to about 150-160 degrees overhead (clinical opinion)'], ['Humeral rotation', 'Palms turn up as the arm passes shoulder height (external rotation for overhead clearance, clinical opinion)'], ['Elbow flexion', 'Soft, about 15 degrees (clinical opinion)'], ['Tempo', 'About 2 s up, 2.5 s down (clinical opinion)']],
  sources: ['coratella2020', 'campos2020', 'ludewig2004'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], camera: 'front',
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.8, label: 'Out to the side and overhead' }],
  safety: { cautions: ['Shoulder pain overhead: stop at shoulder height (clinical opinion).', STD_CAUTION], modify: ['Stop at shoulder height.'], regressions: ['Dumbbell lateral raise.'], progressions: ['Slower lowering.'] },
});

/* ---------------- presses ---------------- */
add({
  id: 'dumbbell-scott-press', name: 'Dumbbell Scott Press', aliases: ['Scott press', 'Larry Scott press', 'Seated arcing dumbbell press'],
  ref: [...GV(5329, 'dumbbell-scott-press'), 'Dumbbell Scott Press'],
  bodyPart: 'Shoulders', secondary: ['Triceps', 'Upper chest'], equipment: [...DB2, 'Adjustable bench (back upright)'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder abduction and elbow extension)', plane: 'Frontal',
  muscles: { target: ['lat_deltoid*', 'ant_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'forearm_flexors*', 'infraspinatus*'] },
  breathing: ['Breathe out as you press up and in, breathe in as the dumbbells come back out and down.', 'About 1.5 s up, 2 s down'],
  rx: ['3', '8-12', '2-0-2-1', '2 times a week', 'Add load in small steps'],
  phases: [['setup', 'Dumbbells wide', 0, 0.8, 'natural', 0.35, 'Sit tall against the upright back pad. Dumbbells beside the shoulders, elbows out to the sides and slightly back, palms forward.'],
    ['press', 'Press up and in', 0.8, 2.3, 'exhale', 0.9, 'Press the dumbbells up in an arc so they meet over the head.'],
    ['top', 'Top', 2.3, 2.7, 'hold', 0.9, 'Dumbbells close together overhead, elbows soft.'],
    ['lower', 'Lower out and down', 2.7, 4.7, 'inhale', 0.7, 'Lower the dumbbells back out and down to the wide start.'],
    ['reset', 'Pause', 4.7, 5.5, 'natural', 0.35, 'Pause with the elbows wide and repeat.']],
  mistakes: [['Elbows drifting forward', 'Keep the elbows out to the sides; that is what makes it a Scott press.'], ['Arching off the pad', 'Keep the back on the pad and the ribs down.'], ['Clanging the dumbbells', 'Bring them close, not together hard.'], ['Shrugging', 'Shoulders down as you press.']],
  kin: [['Shoulder elevation', 'From about 80 to about 160 degrees (clinical opinion)'], ['Elbow flexion', 'From about 95 degrees to nearly straight (clinical opinion)'], ['Plane of elevation', 'Elbows in the frontal plane or slightly behind it at the start (clinical opinion)'], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)']],
  sources: ['saeterbakken2013', 'campos2020', 'andersen2010'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], camera: 'front',
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.3, label: 'Up and in' }],
  safety: { cautions: ['Elbows behind the body load the front of the shoulder: keep the range comfortable (clinical opinion).', STD_CAUTION], modify: ['Elbows a little forward.'], regressions: ['Seated dumbbell shoulder press.'], progressions: ['Standing Scott press.'] },
});
add({
  id: 'dumbbell-single-leg-standing-shoulder-press', name: 'Dumbbell Single Leg Standing Shoulder Press', aliases: ['Single-leg dumbbell overhead press', 'One-leg standing shoulder press', 'Single-leg balance press'],
  ref: [...GV(19481, 'dumbbell-single-leg-standing-shoulder-press-male'), 'Dumbbell Single Leg Standing Shoulder Press'],
  bodyPart: 'Shoulders', secondary: ['Triceps', 'Core', 'Hips'], equipment: DB2, difficulty: 'Intermediate', mechanics: 'Compound (overhead press on one leg)', plane: 'Sagittal', laterality: 'Bilateral arms, single-leg stance', side: 'right',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'obliques*', 'glute_med_l', 'glute_max_l', 'quads_l', 'calves_l', 'hip_flexors_r'] },
  breathing: ['Breathe out as you press, breathe in as you lower.', 'About 1.5 s up, 2 s down'],
  rx: ['3', '6-10 per stance leg', '2-0-2-1', '2 times a week', 'Longer sets on each leg, then heavier dumbbells'],
  phases: [['setup', 'Balance', 0, 0.8, 'natural', 0.35, 'Dumbbells at the shoulders, palms forward. Lift the right knee to hip height and balance on the left leg.'],
    ['press', 'Press', 0.8, 2.3, 'exhale', 0.9, 'Press both dumbbells overhead while the standing leg and trunk stay still.'],
    ['top', 'Lockout', 2.3, 2.7, 'hold', 0.9, 'Arms nearly straight over the shoulders, knee still up.'],
    ['lower', 'Lower', 2.7, 4.7, 'inhale', 0.65, 'Lower the dumbbells to the shoulders under control.'],
    ['reset', 'Balance', 4.7, 5.5, 'natural', 0.35, 'Keep the knee up and repeat; switch legs each set.']],
  mistakes: [['Hip of the lifted leg dropping', 'Keep the pelvis level; squeeze the standing glute.'], ['Leaning back to press', 'Brace the abs and press straight up.'], ['Lifted knee sinking', 'Hold the thigh level.'], ['Locking the standing knee hard', 'Keep it soft.']],
  kin: [['Shoulder elevation', 'From about 80 to about 165 degrees (clinical opinion)'], ['Elbow flexion', 'From about 95 degrees to nearly straight (clinical opinion)'], ['Lifted leg', 'Right hip about 90 degrees with the knee bent (clinical opinion)'], ['Stance', 'Single-leg stance raises trunk and hip stabiliser demand (Saeterbakken 2013)', ['saeterbakken2013']], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)']],
  sources: ['saeterbakken2013', 'campos2020', 'boren2011'], measure: 'hipFlexion', planted: ['leg_l'], camera: 'threeQuarter',
  safety: { cautions: ['Stand near a wall or rack in case you lose balance.', STD_CAUTION], modify: ['Toes of the lifted leg resting on the floor.'], regressions: ['Standing dumbbell overhead press.'], progressions: ['Single-arm press on one leg.'] },
});
add({
  id: 'dumbbell-march-on-spot-overhead-press', name: 'Dumbbell March on Spot Overhead Press', aliases: ['Marching dumbbell overhead press', 'March and press', 'High-knee march with press'],
  ref: [...GV(19136, 'dumbbell-march-on-spot-overhead-press-male'), 'Dumbbell March on Spot Overhead Press'],
  bodyPart: 'Shoulders', secondary: ['Hips', 'Core', 'Triceps'], equipment: DB2, difficulty: 'Beginner', mechanics: 'Compound (overhead press with alternating knee lifts)', plane: 'Sagittal', laterality: 'Alternating legs, bilateral arms',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'hip_flexors*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'quads*'], stabilizer: ['core', 'obliques*', 'glute_med*', 'calves*'] },
  breathing: ['Breathe out on each press, breathe in as the dumbbells come down; keep a steady rhythm.', 'One press per knee lift'],
  rx: ['3', '10-16 (alternating)', 'Steady', '2-3 times a week', 'Faster march, then heavier dumbbells'],
  phases: [['setup', 'Dumbbells at the shoulders', 0, 0.5, 'natural', 0.3, 'Stand tall, dumbbells at the shoulders, palms forward.'],
    ['right', 'Right knee up, press', 0.5, 1.6, 'exhale', 0.85, 'Lift the right knee to hip height as you press both dumbbells overhead.'],
    ['down1', 'Step down, lower', 1.6, 2.6, 'inhale', 0.55, 'Put the right foot down as the dumbbells come back to the shoulders.'],
    ['left', 'Left knee up, press', 2.6, 3.7, 'exhale', 0.85, 'Lift the left knee as you press overhead again.'],
    ['down2', 'Step down, lower', 3.7, 4.7, 'inhale', 0.55, 'Left foot down, dumbbells back to the shoulders; keep marching.']],
  mistakes: [['Leaning back as you press', 'Brace the abs; press straight up.'], ['Knees barely lifting', 'Bring each thigh up to about level.'], ['Rushing the press', 'Match one smooth press to each knee lift.'], ['Pelvis dropping on the stance side', 'Squeeze the standing glute.']],
  kin: [['Shoulder elevation', 'From about 80 to about 165 degrees (clinical opinion)'], ['Hip flexion', 'Lifted thigh about level, about 80-90 degrees (clinical opinion)'], ['Elbow flexion', 'From about 95 degrees to nearly straight (clinical opinion)'], ['Tempo', 'One press per knee lift (clinical opinion)']],
  sources: ['saeterbakken2013', 'campos2020', 'andersson1997'], measure: 'hipFlexion', planted: [], camera: 'threeQuarter',
  safety: { cautions: ['Clear space around you.', STD_CAUTION], modify: ['Smaller knee lifts.'], regressions: ['Standing dumbbell overhead press.', 'Marching in place.'], progressions: ['Single-leg standing shoulder press.'] },
});

add({
  id: 'dumbbell-push-jerk', name: 'Dumbbell Push Jerk', aliases: ['DB push jerk', 'Double dumbbell push jerk', 'Dumbbell power jerk'],
  ref: [...GV(17437, 'dumbbell-push-jerk'), 'Dumbbell Push Jerk'],
  bodyPart: 'Shoulders (weightlifting)', secondary: ['Quadriceps', 'Glutes', 'Triceps', 'Calves'], equipment: DB2, difficulty: 'Intermediate', mechanics: 'Compound (power: dip, drive, re-dip under straight arms)', plane: 'Sagittal',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'quads*'], synergist: ['triceps*', 'glute_max*', 'calves*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'spinal_extensors*', 'obliques*', 'forearm_flexors*'] },
  breathing: ['Breathe in and brace before the dip, hold through the drive and catch, breathe out once the dumbbells are locked out.', 'One breath per rep'],
  rx: ['4-5', '3-5', 'Explosive up, controlled down', '1-2 times a week', 'Heavier dumbbells while keeping a fast, upright dip'],
  phases: [['setup', 'Rack', 0, 0.6, 'inhale', 0.35, 'Dumbbells on the shoulders, palms in, elbows forward, feet hip width; brace.'],
    ['dip', 'Dip', 0.6, 1.03, 'hold', 0.6, 'Dip a few inches by bending the knees, trunk upright, weight on the whole foot.'],
    ['drive', 'Drive', 1.03, 1.22, 'hold', 1, 'Drive hard through the legs onto the balls of the feet to launch the dumbbells.'],
    ['catch', 'Catch', 1.22, 1.6, 'hold', 0.95, 'Punch the arms straight and drop into a quarter squat under the dumbbells, feet flat.'],
    ['stand', 'Stand', 1.6, 2.6, 'exhale', 0.6, 'Stand up with the dumbbells locked out overhead and hold.'],
    ['lower', 'Lower', 2.6, 3.8, 'natural', 0.4, 'Lower the dumbbells back to the shoulders, absorbing with the knees.'],
    ['reset', 'Reset', 3.8, 4.6, 'natural', 0.3, 'Re-brace and repeat.']],
  mistakes: [['Pressing out instead of dropping under', 'Re-bend the knees as the arms punch straight; the legs move the weight.'], ['Dipping forward onto the toes', 'Keep the trunk upright and the weight mid-foot in the dip.'], ['Soft elbows in the catch', 'Lock the arms as the feet land.'], ['Slow dip', 'Dip and drive in one quick motion.']],
  kin: [['Dip', 'Knees bend about 20-25 degrees with an upright trunk (clinical opinion)'], ['Catch', 'Quarter squat under straight arms (clinical opinion)'], ['Lockout', 'Elbows straight, dumbbells over the shoulders (clinical opinion)'], ['Tempo', 'Fast dip and drive, controlled lowering (clinical opinion)']],
  sources: ['nsca_clean', 'suchomel2014', 'saeterbakken2013'], measure: 'kneeFlexion', planted: [], camera: 'threeQuarter',
  safety: { cautions: ['Clear space around you; if a rep fails, let the dumbbells come down to the sides, not onto the head.', STD_CAUTION], modify: ['Push press (no re-dip).'], regressions: ['Dumbbell push press.', 'Standing dumbbell overhead press.'], progressions: ['Dumbbell split jerk.'] },
});

/* ---------------- legs with presses and swings ---------------- */
add({
  id: 'weighted-overhead-press-step-up', name: 'Weighted Overhead Press Step-Up', aliases: ['Dumbbell step-up with overhead press', 'Step-up to press', 'Bench step-up and press'],
  ref: [...GV(10217, 'weighted-overhead-press-step-up', 'animated-gifs'), 'Weighted Overhead Press Step-Up'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Glutes', 'Shoulders', 'Triceps', 'Core'], equipment: [...DB2, 'Flat bench or sturdy box (about 45 cm)'], difficulty: 'Intermediate', mechanics: 'Compound (step-up plus overhead press)', plane: 'Sagittal', laterality: 'Unilateral legs (switch the lead leg), bilateral arms', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'ant_deltoid*'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r', 'lat_deltoid*', 'triceps*', 'upper_traps*'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'spinal_extensors*', 'serratus*'] },
  breathing: ['Breathe out as you drive up, again as you press; breathe in as you lower the dumbbells and step down.', 'About 1.8 s up, press 1.2 s up and 1.2 s down'],
  rx: ['3', '6-10 per leg', 'Controlled', '2 times a week', 'Higher box, then heavier dumbbells'],
  phases: [['setup', 'Stand, dumbbells racked', 0, 0.8, 'natural', 0.25, 'Stand facing the bench, dumbbells at the shoulders, palms forward.'],
    ['up', 'Step up', 0.8, 2.75, 'exhale', 0.85, 'Place the whole right foot on the bench and drive through it to stand tall on top.'],
    ['press', 'Press', 2.75, 3.95, 'exhale', 0.85, 'Standing on the bench, press both dumbbells overhead.'],
    ['top', 'Lockout', 3.95, 4.25, 'hold', 0.8, 'Arms nearly straight overhead, ribs down.'],
    ['lower', 'Lower to the shoulders', 4.25, 5.45, 'inhale', 0.5, 'Lower the dumbbells back to the shoulders.'],
    ['down', 'Step down', 5.45, 8.2, 'inhale', 0.6, 'Step down with the left foot first, then bring the right foot down.'],
    ['reset', 'Reset', 8.2, 9.6, 'natural', 0.2, 'Stand tall and repeat; switch the lead leg each set.']],
  mistakes: [['Pushing off the back foot', 'Let the top leg do the work.'], ['Pressing while still stepping', 'Stand tall on the bench first, then press.'], ['Arching the back on the press', 'Squeeze the glutes and keep the ribs down.'], ['Front knee caving in', 'Push the knee out over the toes.']],
  kin: [['Bench height', 'About knee height (clinical opinion)'], ['Lead knee flexion (foot on bench)', 'About 90-100 degrees with the foot on a knee-height bench (hiplunge2009)', ['hiplunge2009']], ['Lead hip flexion (foot on bench)', 'Hip flexed with the foot on the bench (clinical opinion)'], ['Lead knee while stepping down', 'Controlled lowering on the lead leg (clinical opinion)'], ['Trunk inclination', 'Slight forward lean as you step up (clinical opinion)'], ['Shoulder elevation', 'Pressed to a nearly straight arm overhead (Saeterbakken 2013)', ['saeterbakken2013']], ['Tempo', 'Controlled step, then the press on top (clinical opinion)']],
  sources: ['hiplunge2009', 'saeterbakken2013', 'mausehund2019'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], camera: 'side',
  safety: { cautions: ['Use a bench or box that cannot tip or slide.', 'Press only once you are steady on top.', STD_CAUTION], modify: ['Lower box.'], regressions: ['Dumbbell step-up, then a standing press.'], progressions: ['Single-arm press on top.', 'Higher box.'] },
});
add({
  id: 'dumbbell-side-lunge-with-shoulder-press', name: 'Dumbbell Side Lunge with Shoulder Press', aliases: ['Lateral lunge to press', 'Side lunge and press', 'Dumbbell lateral lunge with overhead press'],
  ref: [...GV(10939, 'dumbbell-side-lunge-with-shoulder-press', 'animated-gifs'), 'Dumbbell Side Lunge with Shoulder Press'],
  bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Glutes', 'Shoulders', 'Triceps'], equipment: DB2, difficulty: 'Intermediate', mechanics: 'Compound (side lunge plus overhead press)', plane: 'Multiplanar', laterality: 'Unilateral legs (switch sides), bilateral arms', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'adductors*', 'ant_deltoid*'], synergist: ['hamstrings_r', 'glute_med_r', 'lat_deltoid*', 'triceps*', 'upper_traps*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'calves*', 'serratus*'], lengthened: ['adductors_l'] },
  breathing: ['Breathe in as you step out and sit back, out as you push back to standing; out again on the press.', 'Lunge about 3.6 s, press 1.2 s up, 1.4 s down'],
  rx: ['3', '8-10 per side', 'Controlled', '2 times a week', 'Deeper lunge, then heavier dumbbells'],
  phases: [['setup', 'Stand, dumbbells racked', 0, 0.8, 'natural', 0.2, 'Stand tall, feet together, dumbbells at the shoulders, palms forward.'],
    ['out', 'Step out and sit back', 0.8, 2.9, 'inhale', 0.8, 'Step wide to the right and sit the hips back over the right foot; left leg straight, dumbbells stay at the shoulders.'],
    ['in', 'Push back', 2.9, 4.4, 'exhale', 0.85, 'Push off the right foot back to the middle and stand tall.'],
    ['press', 'Press', 4.4, 5.6, 'exhale', 0.85, 'Press both dumbbells overhead.'],
    ['lower', 'Lower', 5.6, 7, 'inhale', 0.45, 'Lower the dumbbells back to the shoulders.'],
    ['reset', 'Reset', 7, 7.6, 'natural', 0.2, 'Reset and repeat; switch sides each set.']],
  mistakes: [['Knee caving in', 'Keep the bent knee over the toes.'], ['Heel lifting', 'Keep both feet flat.'], ['Rounding the back in the lunge', 'Hinge at the hips with a long spine.'], ['Arching on the press', 'Ribs down, glutes tight.']],
  kin: [['Step width', 'About one leg length between the feet (clinical opinion)'], ['Stepping knee', 'About 80-90 degrees at the bottom (clinical opinion)'], ['Straight leg', 'Trail leg nearly straight (clinical opinion)'], ['Shoulder elevation', 'Pressed to a nearly straight arm overhead (Saeterbakken 2013)', ['saeterbakken2013']], ['Tempo', 'Controlled lunge, then the press (clinical opinion)']],
  sources: ['saeterbakken2013', 'lunge2015', 'farrokhi2008'], measure: 'kneeFlexion', planted: ['leg_l'], camera: 'front',
  safety: { cautions: ['Groin strain risk: build depth gradually (clinical opinion).', STD_CAUTION], modify: ['Shorter, shallower lunge.'], regressions: ['Side lunge, then a standing press.'], progressions: ['Press at the bottom of the lunge.'] },
});

add({
  id: 'weighted-lunge-with-swing', name: 'Weighted Lunge with Swing', aliases: ['Dumbbell lunge with front swing', 'Forward lunge with arm swing', 'Lunge and dumbbell swing-up'],
  ref: [...GV(12863, 'weighted-lunge-with-swing'), 'Weighted Lunge with Swing'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Glutes', 'Shoulders (front)', 'Core'], equipment: DB2, difficulty: 'Intermediate', mechanics: 'Compound (forward lunge with a straight-arm swing to shoulder height)', plane: 'Sagittal', laterality: 'Unilateral legs (alternate), bilateral arms', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'ant_deltoid*', 'lat_deltoid*'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors*', 'upper_traps*', 'serratus*'], lengthened: ['hip_flexors_l'] },
  breathing: ['Breathe in as you step and lower while the weights swing up; breathe out as you push back and they swing down.', 'About 1.8 s forward and down, 1.6 s back'],
  rx: ['3', '8-10 per leg', 'Controlled', '2 times a week', 'Heavier dumbbells, keeping the swing controlled'],
  phases: [['setup', 'Stand', 0, 0.8, 'natural', 0.15, 'Stand tall, a dumbbell in each hand at the sides, palms in.'],
    ['step', 'Step and swing', 0.8, 1.6, 'inhale', 0.5, 'Step the right foot forward and land heel first as the straight arms start to swing up.'],
    ['lower', 'Lower', 1.6, 2.9, 'inhale', 0.85, 'Lower the back knee toward the floor while the dumbbells reach shoulder height.'],
    ['back', 'Push back', 2.9, 4.5, 'exhale', 0.9, 'Push off the front foot back to standing as the arms swing down.'],
    ['reset', 'Stand', 4.5, 6, 'natural', 0.15, 'Stand tall; alternate legs.']],
  mistakes: [['Swinging above shoulder height', 'Stop the dumbbells at shoulder height.'], ['Leaning back as the arms rise', 'Brace the abs; trunk stays tall.'], ['Front knee caving in', 'Keep it over the toes.'], ['Short step', 'Step long enough for the front shin to stay near vertical.']],
  kin: [['Step length', 'About one leg length forward (Song 2023)', ['song2023']], ['Front knee', 'About 90 degrees at the bottom (clinical opinion)'], ['Back knee', 'Just above the floor (clinical opinion)'], ['Arm swing', 'Straight arms to about shoulder height (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['song2023', 'lunge2015', 'farrokhi2008'], measure: 'kneeFlexion', planted: ['leg_l'], camera: 'side',
  safety: { cautions: ['Balance: start with light dumbbells.', STD_CAUTION], modify: ['Shorter step.'], regressions: ['Forward lunge, then a front raise.'], progressions: ['Walking lunge with swing.'] },
});

add({
  id: 'dumbbell-standing-side-leg-kick', name: 'Dumbbell Standing Side Leg Kick', aliases: ['Loaded standing side kick', 'Dumbbell standing hip abduction kick', 'Standing side leg raise with dumbbell'],
  ref: [...GV(24298, 'dumbbell-standing-side-leg-kick-male'), 'Dumbbell Standing Side Leg Kick'],
  bodyPart: 'Hips (gluteus medius)', secondary: ['Glutes', 'Core'], equipment: ['Dumbbell (one, held on the outer thigh)'], difficulty: 'Beginner', mechanics: 'Isolation (hip abduction)', plane: 'Frontal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_med_r'], synergist: ['glute_max_r', 'hip_flexors_r'], stabilizer: ['glute_med_l', 'core', 'obliques_l', 'calves_l', 'forearm_flexors_r'], lengthened: ['adductors_r'] },
  notes: { glute_med_r: 'Prime mover of hip abduction against the dumbbell on the thigh.', glute_med_l: 'Holds the pelvis level over the stance leg.', obliques_l: 'Resist leaning over the stance leg.' },
  breathing: ['Breathe out as the leg kicks out, breathe in as it comes back.', 'About 0.6 s out, 1.5 s back'],
  rx: ['2-3', '12-15 per side', 'Quick out, slow back', '2-3 times a week', 'Heavier dumbbell, then a longer pause at the top'],
  phases: [['setup', 'Stand', 0, 0.8, 'natural', 0.15, 'Stand tall on the left leg, the left hand on the hip, the right hand pressing a dumbbell against the outside of the right thigh.'],
    ['kick', 'Kick out', 0.8, 1.4, 'exhale', 0.95, 'Kick the straight right leg out to the side, toes forward, the dumbbell riding on the thigh.'],
    ['hold', 'Pause', 1.4, 1.7, 'hold', 0.95, 'Pause at the top with the pelvis level.'],
    ['back', 'Return', 1.7, 3.2, 'inhale', 0.4, 'Lower the leg slowly back beside the stance leg.'],
    ['reset', 'Reset', 3.2, 4, 'natural', 0.15, 'Keep the foot just off the floor and repeat; switch sides.']],
  mistakes: [['Leaning the trunk over the stance leg', 'Stay tall; the hip does the work.'], ['Turning the toes up', 'Keep the toes forward.'], ['Swinging the leg back in', 'Control the return.'], ['Dumbbell slipping forward', 'Press it firmly on the outer thigh.']],
  kin: [['Hip abduction', 'About 30-40 degrees; standing abduction works the gluteus medius well (Distefano 2009; Boren 2011)', ['distefano2009', 'boren2011']], ['Pelvis and trunk', 'Pelvis level, trunk upright (clinical opinion)'], ['Dumbbell', 'Held on the outer thigh; resistance grows as the leg rises (clinical opinion)'], ['Tempo', 'Quick out, slow back (clinical opinion)']],
  sources: ['distefano2009', 'boren2011', 'selkowitz2013'], measure: 'trunkFlexion', planted: ['leg_l'], still: ['ankle_l', 'toe_l'], camera: 'front',
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.4, label: 'Leg kicks out to the side' }],
  safety: { cautions: ['Hold a wall or rack with the free hand if balance is poor.', STD_CAUTION], modify: ['Smaller arc.'], regressions: ['Standing hip abduction without load.'], progressions: ['Ankle weight or cable hip abduction.'] },
});

add({
  id: 'dumbbell-sumo-pull-through', name: 'Dumbbell Sumo Pull Through', aliases: ['Sumo dumbbell pull-through', 'Wide-stance dumbbell pull-through', 'Dumbbell sumo hinge between the legs'],
  ref: [...GV(17231, 'dumbbell-sumo-pull-through'), 'Dumbbell Sumo Pull Through'],
  bodyPart: 'Hips (glutes)', secondary: ['Hamstrings', 'Adductors', 'Lower back'], equipment: ['Dumbbell (one, both hands on the handle)'], difficulty: 'Beginner', mechanics: 'Compound (hip hinge)', plane: 'Sagittal',
  muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['adductors*', 'spinal_extensors*'], stabilizer: ['core', 'lats*', 'forearm_flexors*', 'quads*'], lengthened: ['hamstrings*'] },
  breathing: ['Breathe in as you hinge back, breathe out as you drive the hips through.', 'About 1.4 s down, 1 s up'],
  rx: ['3', '10-15', '2-1-1-1', '2 times a week', 'Heavier dumbbell, then a pause at the bottom'],
  phases: [['setup', 'Stand wide', 0, 0.6, 'natural', 0.2, 'Feet wide, toes out, both hands on the dumbbell handle in front of the hips, arms long.'],
    ['hinge', 'Hinge back', 0.6, 2, 'inhale', 0.7, 'Push the hips back with a flat back and soft knees; the dumbbell travels back between the thighs.'],
    ['bottom', 'Stretch', 2, 2.3, 'hold', 0.8, 'Feel the hamstrings stretch; back flat, arms long.'],
    ['drive', 'Drive through', 2.3, 3.3, 'exhale', 0.95, 'Drive the hips forward to stand tall; the dumbbell swings back in front of the hips.'],
    ['squeeze', 'Squeeze', 3.3, 3.8, 'hold', 0.6, 'Squeeze the glutes standing tall, without leaning back.']],
  mistakes: [['Squatting down instead of hinging', 'Send the hips back; knees bend only a little.'], ['Rounding the back', 'Keep the chest long and the back flat.'], ['Lifting with the arms', 'The arms just hang; the hips move the weight.'], ['Leaning back at the top', 'Finish tall with the glutes, ribs down.']],
  kin: [['Hip flexion', 'About 70-90 degrees at the bottom of the hinge (clinical opinion)'], ['Knee flexion', 'Soft, about 20 degrees (clinical opinion)'], ['Dumbbell', 'Travels back between the thighs on long arms (clinical opinion)'], ['Stance', 'Feet wider than the hips, toes out (Escamilla 2002 sumo stance)', ['escamilla2002']], ['Tempo', 'About 1.4 s down, 1 s up (clinical opinion)']],
  sources: ['escamilla2002', 'mcgill2012', 'lee2018'], measure: 'hipFlexion', planted: ['leg_r', 'leg_l'], camera: 'side',
  safety: { cautions: ['Low-back pain: shorten the range and keep the back flat (clinical opinion).', STD_CAUTION], modify: ['Smaller range.'], regressions: ['Band pull-through.', 'Hip hinge with a dowel.'], progressions: ['Kettlebell swing.'] },
});

/* ---------------- floor core with dumbbells ---------------- */
add({
  id: 'dumbbell-overhead-sit-up', name: 'Dumbbell Overhead Sit-up', aliases: ['Weighted overhead sit-up', 'Dumbbell arms-overhead sit-up', 'Sit-up holding a dumbbell overhead'],
  ref: [...GV(11728, 'dumbbell-overhead-sit-up'), 'Dumbbell Overhead Sit-up'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Shoulders'], equipment: ['Dumbbell (one, both hands on the handle)', 'Mat'], difficulty: 'Advanced', mechanics: 'Compound (trunk flexion with a long overhead lever)', plane: 'Sagittal',
  muscles: { target: ['core', 'obliques*'], synergist: ['hip_flexors*', 'quads*'], stabilizer: ['ant_deltoid*', 'lat_deltoid*', 'triceps*', 'serratus*', 'upper_traps*'] },
  breathing: ['Breathe out as you sit up, breathe in as you roll back down.', 'About 1.4 s up, 2 s down'],
  rx: ['3', '6-12', '1-1-2-1', '2 times a week', 'Heavier dumbbell, then a slower lowering'],
  phases: [['lie', 'Lie, dumbbell overhead', 0, 0.7, 'inhale', 0.25, 'Lie on the back, knees bent, feet flat; hold one dumbbell by the handle with both hands, arms straight overhead.'],
    ['up', 'Sit up', 0.7, 2.1, 'exhale', 0.95, 'Keep the arms straight in line with the trunk and curl all the way up to sitting.'],
    ['top', 'Sit tall', 2.1, 2.6, 'hold', 0.6, 'Sit tall with the dumbbell over the head.'],
    ['down', 'Roll down', 2.6, 4.6, 'inhale', 0.7, 'Roll back down slowly, low back first, arms staying overhead.'],
    ['rest', 'Rest', 4.6, 5.2, 'natural', 0.25, 'Arms stay overhead just off the mat; repeat.']],
  mistakes: [['Swinging the arms forward to sit up', 'Keep the arms in line with the trunk; the abs do the work.'], ['Feet lifting', 'Anchor the feet or lighten the dumbbell.'], ['Dropping back down', 'Roll down slowly, one vertebra at a time.'], ['Bending the elbows', 'Arms long; pick a lighter dumbbell.']],
  kin: [['Trunk', 'From lying to about 80 degrees from the floor (clinical opinion)'], ['Hip flexion', 'Hips flex as the pelvis rolls toward the thighs (Andersson 1997)', ['andersson1997']], ['Arms', 'Straight overhead in line with the trunk; the long lever raises abdominal demand (clinical opinion)'], ['Tempo', 'About 1.4 s up, 2 s down (clinical opinion)']],
  sources: ['andersson1997', 'escamilla2006', 'axler1997'], measure: 'hipFlexion', planted: ['leg_r', 'leg_l'], camera: 'threeQuarter',
  safety: { cautions: ['Low-back pain: use the hands-free sit-up or a crunch (clinical opinion).', 'Keep a firm grip; set the dumbbell down beside you, not over the face.', STD_CAUTION], modify: ['Lighter dumbbell or a plate.'], regressions: ['Arms overhead full sit-up (no weight).', 'Sit-up.'], progressions: ['Heavier dumbbell.', 'Decline overhead sit-up.'] },
});

add({
  id: 'dumbbell-sit-up-to-press', name: 'Dumbbell Sit-up to Press', aliases: ['Sit-up and press', 'Dumbbell sit-up with overhead press', 'Sit-up to overhead press'],
  ref: [...GV(20654, 'dumbbell-sit-up-to-press-male'), 'Dumbbell Sit-up to Press'],
  bodyPart: 'Waist (abdominals)', secondary: ['Shoulders', 'Hip flexors', 'Triceps'], equipment: [...DB2, 'Mat'], difficulty: 'Intermediate', mechanics: 'Compound (sit-up plus seated overhead press)', plane: 'Sagittal',
  muscles: { target: ['core', 'ant_deltoid*'], synergist: ['obliques*', 'hip_flexors*', 'lat_deltoid*', 'triceps*'], stabilizer: ['quads*', 'serratus*', 'upper_traps*', 'forearm_flexors*'] },
  breathing: ['Breathe out as you sit up, again as you press; breathe in as you lower the dumbbells and roll down.', 'About 1.4 s up, 1.2 s press up, 1.2 s down, 2 s roll down'],
  rx: ['3', '8-12', 'Controlled', '2 times a week', 'Heavier dumbbells, then a slower roll down'],
  phases: [['lie', 'Lie, dumbbells at the shoulders', 0, 0.7, 'inhale', 0.25, 'Lie on the back, knees bent, feet flat; dumbbells at the shoulders, palms in, elbows by the ribs.'],
    ['up', 'Sit up', 0.7, 2.1, 'exhale', 0.9, 'Curl all the way up to sitting, the dumbbells staying at the shoulders.'],
    ['press', 'Press', 2.1, 3.3, 'exhale', 0.85, 'Sitting tall, press both dumbbells overhead.'],
    ['top', 'Lockout', 3.3, 3.6, 'hold', 0.75, 'Arms nearly straight over the shoulders.'],
    ['lower', 'Lower', 3.6, 4.8, 'inhale', 0.5, 'Bring the dumbbells back to the shoulders.'],
    ['down', 'Roll down', 4.8, 6.8, 'inhale', 0.7, 'Roll back down slowly, low back first.'],
    ['rest', 'Rest', 6.8, 7.4, 'natural', 0.25, 'Rest briefly and repeat.']],
  mistakes: [['Using the arms to throw yourself up', 'Keep the dumbbells at the shoulders; the abs lift you.'], ['Feet lifting', 'Anchor the feet or use lighter dumbbells.'], ['Leaning back to press', 'Sit tall and brace before pressing.'], ['Dropping back down', 'Roll down slowly.']],
  kin: [['Trunk', 'From lying to about 80 degrees from the floor (clinical opinion)'], ['Hip flexion', 'Hips flex as the pelvis rolls toward the thighs (Andersson 1997)', ['andersson1997']], ['Shoulder elevation', 'Pressed to nearly straight arms overhead (Saeterbakken 2013 seated press)', ['saeterbakken2013']], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['andersson1997', 'escamilla2006', 'saeterbakken2013'], measure: 'hipFlexion', planted: ['leg_r', 'leg_l'], camera: 'threeQuarter',
  safety: { cautions: ['Low-back pain: use a crunch and a seated press instead (clinical opinion).', STD_CAUTION], modify: ['Feet anchored under a bench.'], regressions: ['Sit-up, then a seated press.'], progressions: ['Heavier dumbbells.'] },
});

/* ---------------- bench work ---------------- */
add({
  id: 'dumbbell-tate-press', name: 'Dumbbell Tate Press', aliases: ['Tate press', 'Elbows-out dumbbell extension', 'Dumbbell lying elbow-out triceps press'],
  ref: [...GV(5220, 'dumbbell-tate-press'), 'Dumbbell Tate Press'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Shoulders'], equipment: [...DB2, 'Flat bench'], difficulty: 'Intermediate', mechanics: 'Isolation (elbow extension with the elbows flared)', plane: 'Frontal',
  muscles: { target: ['triceps*'], synergist: ['ant_deltoid*', 'pec*'], stabilizer: ['post_deltoid*', 'infraspinatus*', 'forearm_flexors*', 'forearm_extensors*', 'core'] },
  breathing: ['Breathe in as the dumbbells lower to the chest, breathe out as you press them back up.', 'About 2 s down, 1.4 s up'],
  rx: ['3', '10-12', '2-1-1-1', '2 times a week', 'Heavier dumbbells, keeping the elbows out'],
  phases: [['setup', 'Arms up', 0, 0.6, 'natural', 0.3, 'Lie on the bench, dumbbells straight up over the chest, palms facing the feet.'],
    ['lower', 'Lower', 0.6, 2.6, 'inhale', 0.8, 'Point the elbows out and bend them, bringing the inner ends of the dumbbells down to the chest.'],
    ['bottom', 'Touch', 2.6, 2.9, 'hold', 0.85, 'Dumbbell ends meet just above the chest.'],
    ['press', 'Press', 2.9, 4.3, 'exhale', 0.95, 'Straighten the elbows to press the dumbbells back up; upper arms stay put.'],
    ['reset', 'Top', 4.3, 4.9, 'natural', 0.3, 'Arms straight, not locked hard; repeat.']],
  mistakes: [['Upper arms moving', 'Keep the upper arms still; only the elbows bend.'], ['Elbows tucking in', 'Point the elbows out to the sides.'], ['Dropping the dumbbells onto the chest', 'Lower slowly and stop just above the chest.'], ['Too heavy', 'Pick a load you can control with the elbows out.']],
  kin: [['Elbow flexion', 'From nearly straight to about 100-120 degrees (clinical opinion)'], ['Upper arm angle', 'Upper arms near vertical, tipped a little out, elbows flared (clinical opinion)'], ['Dumbbell clearance', 'Inner ends meet just above the chest (clinical opinion)'], ['Back on the bench', 'Head, upper back and buttocks on the pad (clinical opinion)'], ['Tempo', 'About 2 s down, 1.4 s up (clinical opinion)']],
  sources: ['boehler2011', 'kholinne2018'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], camera: 'front',
  safety: { cautions: ['Elbow pain: lighter dumbbells or a smaller range (clinical opinion).', 'Keep a firm grip; the dumbbells pass over the chest.', STD_CAUTION], modify: ['Lighter dumbbells.'], regressions: ['Dumbbell skull crusher.'], progressions: ['Incline Tate press.'] },
});

add({
  id: 'dumbbell-incline-shoulder-raise', name: 'Dumbbell Incline Shoulder Raise', aliases: ['Incline serratus raise', 'Incline dumbbell scapular protraction', 'Incline dumbbell serratus punch'],
  ref: [...GV(26039, 'dumbbell-incline-shoulder-raise'), 'Dumbbell Incline Shoulder Raise'],
  bodyPart: 'Chest (serratus anterior)', secondary: ['Shoulders', 'Chest'], equipment: [...DB2, 'Adjustable bench (incline)'], difficulty: 'Beginner', mechanics: 'Isolation (scapular protraction with straight arms)', plane: 'Sagittal',
  muscles: { target: ['serratus*'], synergist: ['pec*', 'ant_deltoid*'], stabilizer: ['triceps*', 'forearm_flexors*', 'core', 'infraspinatus*'] },
  breathing: ['Breathe out as the shoulders rise off the pad, breathe in as they sink back.', 'About 1 s up, 1.4 s down'],
  rx: ['3', '12-15', '1-1-2-0', '2-3 times a week', 'Heavier dumbbells, then a longer squeeze at the top'],
  phases: [['setup', 'Arms up', 0, 0.6, 'natural', 0.25, 'Lie on a 30-degree incline, dumbbells straight up over the shoulders, palms in, elbows locked softly.'],
    ['raise', 'Raise the shoulders', 0.6, 1.6, 'exhale', 0.9, 'Keeping the arms straight, push the dumbbells toward the ceiling by lifting the shoulder blades off the pad.'],
    ['hold', 'Squeeze', 1.6, 2.2, 'hold', 0.9, 'Hold the reach for a moment.'],
    ['lower', 'Lower', 2.2, 3.6, 'inhale', 0.5, 'Let the shoulder blades sink back to the pad slowly, arms still straight.'],
    ['reset', 'Rest', 3.6, 4.2, 'natural', 0.25, 'Repeat.']],
  mistakes: [['Bending the elbows', 'Keep the arms straight; the movement is at the shoulder blades.'], ['Shrugging toward the ears', 'Reach up, not up toward the ears.'], ['Lifting the head off the pad', 'Keep the head and upper back on the bench.'], ['Rushing', 'Pause at the top.']],
  kin: [['Scapular protraction', 'Shoulder blades glide forward around the ribs a few centimetres (Ludewig 2004)', ['ludewig2004']], ['Arm position', 'Arms straight and vertical over the shoulders (clinical opinion)'], ['Bench angle', 'About 30-degree incline (clinical opinion)'], ['Tempo', 'About 1 s up, 1.4 s down (clinical opinion)']],
  sources: ['ludewig2004', 'ekstrom2003'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], camera: 'side',
  safety: { cautions: ['Shoulder pain: lighter dumbbells or a smaller reach (clinical opinion).', STD_CAUTION], modify: ['One arm at a time.'], regressions: ['Floor serratus punch.'], progressions: ['Push-up plus.'] },
});

/* ---------------- rings and suspension straps ---------------- */
add({
  id: 'ring-hip-lift-single-leg-curl', name: 'Ring Hip Lift Single Leg Curl', aliases: ['Single-leg ring hamstring curl', 'Ring single-leg bridge curl', 'One-leg suspended leg curl'],
  ref: [...GV(16518, 'ring-hip-lift-single-leg-curl-male'), 'Ring Hip Lift Single Leg Curl'],
  bodyPart: 'Thighs (hamstrings)', secondary: ['Glutes', 'Calves', 'Core'], equipment: CRADLES, difficulty: 'Advanced', mechanics: 'Compound (single-leg knee flexion with hip extension)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['hamstrings_r'], synergist: ['glute_max_r', 'calves_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'glute_med_r', 'hip_flexors_l', 'triceps*'] },
  breathing: ['Breathe out as the heel curls in, breathe in as the leg extends.', 'About 1.4 s in, 2 s out'],
  rx: ['3', '6-10 per leg', '2-1-1-1', '2 times a week', 'Slower extension, then more reps'],
  phases: [['setup', 'Bridge', 0, 0.6, 'natural', 0.35, 'Lie on the back, right heel in the ring cradle, left leg straight up; lift the hips so the body is straight.'],
    ['curl', 'Curl', 0.6, 2, 'exhale', 0.95, 'Pull the right heel toward the buttock while the hips stay lifted and level.'],
    ['squeeze', 'Squeeze', 2, 2.4, 'hold', 0.95, 'Hold the curl, hips up.'],
    ['extend', 'Extend', 2.4, 4.4, 'inhale', 0.7, 'Push the foot back out under control to the straight bridge.'],
    ['reset', 'Bridge', 4.4, 5, 'natural', 0.35, 'Keep the hips up; repeat, then switch legs.']],
  mistakes: [['Hips dropping or twisting', 'Keep the pelvis level and lifted.'], ['Free leg swinging', 'Hold the left leg still and straight.'], ['Ring swinging sideways', 'Move slowly.'], ['Pushing through the arms', 'Arms rest lightly on the floor.']],
  kin: [['Knee flexion', 'From nearly straight to about 100-110 degrees (clinical opinion)'], ['Hip', 'Hips lifted throughout, slight bend at the top of the curl (clinical opinion)'], ['Strap', 'The heel swings on the strap arc under the anchor (geometry)'], ['Free leg', 'Held straight up (clinical opinion)'], ['Tempo', 'About 1.4 s in, 2 s out (clinical opinion)']],
  sources: ['bourne2017', 'mcallister2014', 'macadam2019'], measure: 'kneeFlexion', planted: ['arm_r', 'arm_l'], camera: 'side',
  safety: { cautions: ['Set the cradle about 30-40 cm off the floor and check the anchor first.', 'Hamstring cramp: lower the hips and rest.', STD_CAUTION], modify: ['Both heels in the cradles.'], regressions: ['Suspender leg curl.', 'Single-leg glute bridge.'], progressions: ['Slower lowering.', 'Nordic hamstring curl.'] },
});
add({
  id: 'suspender-hip-lift-knee-tuck', name: 'Suspender Hip Lift Knee Tuck', aliases: ['Suspension hip lift and knee tuck', 'TRX bridge to hamstring curl', 'Suspended hip raise with knee tuck'],
  ref: [...GV(22551, 'suspender-hip-lift-knee-tuck-male'), 'Suspender Hip Lift Knee Tuck'],
  bodyPart: 'Hips (glutes)', secondary: ['Hamstrings', 'Calves', 'Core'], equipment: CRADLES, difficulty: 'Intermediate', mechanics: 'Compound (hip extension, then knee flexion)', plane: 'Sagittal',
  muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['calves*', 'adductors*'], stabilizer: ['core', 'spinal_extensors*', 'triceps*'] },
  breathing: ['Breathe out as the hips lift and again as the knees tuck; breathe in as the legs extend and the hips lower.', 'About 1 s per movement'],
  rx: ['3', '8-12', 'Controlled', '2 times a week', 'Pause in the tuck, then single-leg'],
  phases: [['setup', 'Hips down', 0, 0.6, 'natural', 0.25, 'Lie on the back, heels in the cradles, legs straight, hips resting on the floor, arms beside the body.'],
    ['lift', 'Hip lift', 0.6, 1.6, 'exhale', 0.8, 'Press the heels down and lift the hips until the body is straight.'],
    ['tuck', 'Knee tuck', 1.6, 2.8, 'exhale', 0.95, 'Keeping the hips up, pull the knees in and the heels toward the buttocks.'],
    ['extend', 'Extend', 2.8, 4, 'inhale', 0.7, 'Push the feet back out to the straight bridge.'],
    ['lower', 'Lower the hips', 4, 5, 'inhale', 0.35, 'Lower the hips back to the floor; repeat.']],
  mistakes: [['Hips sagging in the tuck', 'Drive the hips up as the knees come in.'], ['Feet swinging', 'Move slowly so the straps stay quiet.'], ['Arching the lower back', 'Brace the abs.'], ['Dropping the hips fast', 'Lower under control.']],
  kin: [['Knee flexion', 'From straight to about 100-110 degrees in the tuck (clinical opinion)'], ['Hip', 'From resting on the floor to a straight bridge (Macadam 2019)', ['macadam2019']], ['Straps', 'Heels swing on the strap arcs under the anchor (geometry)'], ['Tempo', 'About 1 s per movement (clinical opinion)']],
  sources: ['macadam2019', 'bourne2017', 'mcallister2014'], measure: 'kneeFlexion', planted: ['arm_r', 'arm_l'], camera: 'side',
  safety: { cautions: ['Set the cradles about 30-40 cm off the floor and check the anchor first.', STD_CAUTION], modify: ['Hip lift only.'], regressions: ['Glute bridge.', 'Ring hip bridge.'], progressions: ['Single-leg hip lift and tuck.'] },
});

add({
  id: 'ring-straddle-l-sit', name: 'Ring Straddle L Sit', aliases: ['Ring straddle sit hold', 'Straddle L-sit on rings', 'Ring V-leg L-sit'],
  ref: [...GV(17992, 'ring-straddle-l-sit-male'), 'Ring Straddle L Sit'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Shoulders', 'Triceps'], equipment: RINGS, difficulty: 'Advanced', mechanics: 'Isometric (straight-arm support with the legs held up and apart)', plane: 'Sagittal',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['quads*', 'obliques*', 'triceps*', 'lats*'], stabilizer: ['pec*', 'serratus*', 'biceps*', 'forearm_flexors*', 'adductors*'] },
  breathing: ['Breathe shallowly behind a braced trunk; do not hold the breath for the whole hold.', 'About 3-4 s per breath'],
  rx: ['3-5', '10-20 s hold', 'Hold', '2-3 times a week', 'Longer holds, then legs closer together (full L-sit)'],
  phases: [['setup', 'Support', 0, 0.8, 'natural', 0.5, 'Support on the rings with straight arms beside the hips, legs hanging, shoulders pushed down.'],
    ['lift', 'Lift the legs', 0.8, 2, 'exhale', 0.85, 'Lift the straight legs up and apart until they are level with the hips, toes pointed.'],
    ['hold', 'Hold the straddle', 2, 5, 'natural', 0.9, 'Hold with the legs wide and level, arms locked, rings close to the hips.'],
    ['lower', 'Lower', 5, 6.2, 'inhale', 0.6, 'Bring the legs together and down under control.'],
    ['reset', 'Support', 6.2, 7, 'natural', 0.5, 'Rest in support or step down.']],
  mistakes: [['Bent arms', 'Lock the elbows and push the rings down.'], ['Shoulders shrugging up', 'Press the shoulders away from the ears.'], ['Legs drooping', 'Squeeze the quads and lift from the hips.'], ['Rings drifting forward or out', 'Keep the rings by the hips, turned out a little.']],
  kin: [['Hip flexion', 'Legs about level with the hips, about 90 degrees of hip flexion (clinical opinion)'], ['Hip abduction', 'Legs straddled about 30-40 degrees each side (clinical opinion)'], ['Arms', 'Straight, by the sides (clinical opinion)'], ['Rings', 'Straps hang near vertical beside the hips (geometry)'], ['Tempo', 'Controlled lift, steady hold (clinical opinion)']],
  sources: ['escamilla2006', 'mcgill1998', 'andersson1997'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l'], camera: 'threeQuarter',
  safety: { cautions: RING_CAUTIONS.slice(), modify: ['Tuck the knees (tuck L-sit).'], regressions: ['Floor L-sit.', 'Ring support hold.'], progressions: ['Ring L-sit.', 'Ring V-sit.'] },
});

add({
  id: 'ring-russian-dip', name: 'Ring Russian Dip', aliases: ['Russian dip on rings', 'Ring dip to forearm', 'Ring elbow-lever dip'],
  ref: [...GV(17995, 'ring-russian-dip-male'), 'Ring Russian Dip'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Shoulders (front)'], equipment: RINGS, difficulty: 'Advanced', mechanics: 'Compound (dip with a transition to the forearms and back)', plane: 'Sagittal',
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*', 'lats*', 'serratus*'], stabilizer: ['core', 'biceps*', 'forearm_flexors*', 'rhomboids_midtrap*', 'upper_traps*'] },
  breathing: ['Breathe in as you lower and drop back to the forearms, breathe out as you come forward and press up.', 'About 1.2 s down, 0.8 s back, 0.8 s forward, 1.2 s up'],
  rx: ['3', '3-6', 'Controlled', '1-2 times a week', 'Smoother transitions, then more reps'],
  phases: [['setup', 'Support', 0, 0.6, 'natural', 0.5, 'Support on the rings with straight arms, knees bent, feet behind.'],
    ['dip', 'Dip', 0.6, 1.8, 'inhale', 0.85, 'Lower into a dip with the elbows going back, chest leaning forward a little.'],
    ['drop', 'Back to the forearms', 1.8, 2.6, 'inhale', 0.8, 'Shift the shoulders back and lower the elbows until the forearms are level, hands still on the rings.'],
    ['hold', 'Forearms', 2.6, 2.9, 'hold', 0.7, 'Brief pause with the forearms level.'],
    ['forward', 'Forward to the dip', 2.9, 3.7, 'exhale', 0.95, 'Pull the shoulders forward over the hands and lift the elbows back into the bottom of the dip.'],
    ['press', 'Press', 3.7, 4.9, 'exhale', 1, 'Press back up to straight arms.'],
    ['reset', 'Support', 4.9, 5.5, 'natural', 0.5, 'Lock out, shoulders down; repeat.']],
  mistakes: [['Rings flaring out', 'Keep the rings close to the body.'], ['Dropping onto the forearms', 'Lower under control.'], ['Shrugging in the support', 'Push the shoulders down at the top.'], ['Too deep a dip', 'Stop with the elbows about 90 degrees before shifting back.']],
  kin: [['Elbow flexion', 'Straight at the top, about 90 degrees in the dip (McKenzie 2022)', ['mckenzie2022']], ['Forearms', 'About level with the hands at the back position (clinical opinion)'], ['Trunk', 'Slight forward lean in the dip, shoulders behind the hands on the forearms (clinical opinion)'], ['Rings', 'Straps hang near vertical (geometry)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['mckenzie2022', 'boehler2011'], measure: 'rootTravel', planted: ['arm_r', 'arm_l'], camera: 'threeQuarter',
  safety: { cautions: RING_CAUTIONS.concat(['Front-of-shoulder pain: stop at the dip and skip the forearm drop (clinical opinion).']), modify: ['Feet on a box behind for help.'], regressions: ['Bar Russian dip.', 'Ring support hold, ring dip.'], progressions: ['More reps, smoother transitions.'] },
});

add({
  id: 'suspender-mountain-climber-push-up', name: 'Suspender Mountain Climber Push-up', aliases: ['Suspended push-up with mountain climbers', 'TRX push-up to mountain climber', 'Feet-in-straps push-up and knee drives'],
  ref: [...GV(16240, 'suspender-mountain-climber-push-up-female'), 'Suspender Mountain Climber Push-up'],
  bodyPart: 'Waist (abdominals)', secondary: ['Chest', 'Triceps', 'Hip flexors', 'Shoulders'], equipment: CRADLES, difficulty: 'Advanced', mechanics: 'Compound (push-up plus alternating knee drives)', plane: 'Sagittal', laterality: 'Alternating legs',
  muscles: { target: ['core', 'pec*', 'hip_flexors*'], synergist: ['triceps*', 'ant_deltoid*', 'obliques*', 'serratus*'], stabilizer: ['glute_max*', 'quads*', 'lats*', 'forearm_flexors*'] },
  breathing: ['Breathe in as you lower, out as you press; breathe out with each knee drive.', 'About 1.2 s down, 1 s up, 1 s per knee'],
  rx: ['3', '6-10 (push-up plus both knees)', 'Controlled', '2 times a week', 'More reps, then a slower lowering'],
  phases: [['setup', 'Plank', 0, 0.6, 'natural', 0.45, 'Feet in the cradles, hands under the shoulders, body straight.'],
    ['lower', 'Lower', 0.6, 1.8, 'inhale', 0.8, 'Lower the chest toward the floor, elbows about 45 degrees from the body.'],
    ['press', 'Press', 1.8, 2.8, 'exhale', 0.9, 'Press back up to the plank.'],
    ['right', 'Right knee', 2.8, 3.8, 'exhale', 0.85, 'Drive the right knee in toward the chest and back out.'],
    ['left', 'Left knee', 3.8, 4.8, 'exhale', 0.85, 'Drive the left knee in and back out.'],
    ['reset', 'Plank', 4.8, 5.2, 'natural', 0.45, 'Hold the plank; repeat.']],
  mistakes: [['Hips sagging', 'Brace the abs and squeeze the glutes.'], ['Feet swinging', 'Move the knees smoothly; keep the resting leg still.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Hips bouncing with the knee drives', 'Keep the hips level.']],
  kin: [['Elbow flexion', 'From straight to about 90 degrees (Calatayud 2015)', ['calatayud2015']], ['Hip flexion', 'Driving hip to about 100 degrees, knee to about 110 (clinical opinion)'], ['Straps', 'The driving foot rides forward on its strap arc (geometry)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['calatayud2015', 'escamilla2006', 'kim2016'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l'], camera: 'side',
  safety: { cautions: ['Set the cradles about 50 cm off the floor and check the anchor first.', 'Wrist pain: use push-up handles (clinical opinion).', STD_CAUTION], modify: ['Knees down for the push-up.'], regressions: ['Suspender push-up with knee tuck.', 'Floor push-up, then ring mountain climbers.'], progressions: ['Two push-ups per climber set.'] },
});

const rolloutSpec = (o) => add(Object.assign({
  bodyPart: 'Waist (abdominals)', secondary: ['Lats', 'Shoulders', 'Hips'], difficulty: 'Intermediate', mechanics: 'Compound (anti-extension core; straight-arm shoulder flexion)', plane: 'Sagittal',
  muscles: { target: ['core', 'obliques*'], synergist: ['lats*', 'ant_deltoid*', 'serratus*', 'triceps*'], stabilizer: ['glute_max*', 'hip_flexors*', 'pec*', 'forearm_flexors*'] },
  breathing: ['Breathe in as you lean out, breathe out as you pull back up.', 'About 2 s out, 1.5 s back'],
  rx: ['3', '8-12', '2-1-1-1', '2 times a week', 'Lean further out, then from the feet'],
  mistakes: [['Lower back sagging at the far point', 'Shorten the range; ribs down, glutes on.'], ['Bending the elbows', 'Keep the arms straight; the trunk works.'], ['Piking the hips back first', 'Move the hips forward with the shoulders.'], ['Rushing back up', 'Pull back slowly with the abs and lats.']],
  kin: [['Body line', 'Knees, hips and shoulders in one line at the far point (clinical opinion)'], ['Shoulder flexion', 'Arms rise from in front to beside the head (clinical opinion)'], ['Straps', 'Handles swing on the strap arcs about the anchor behind (geometry)'], ['Anti-extension', 'Rollouts give high abdominal activation (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'About 2 s out, 1.5 s back (clinical opinion)']],
  sources: ['escamilla2006', 'escamilla2016', 'mcgill1998'], measure: 'rootTravel', planted: ['leg_r', 'leg_l'], camera: 'side',
}, o));
rolloutSpec({
  id: 'suspender-abdominal-rollout-with-pillow', name: 'Suspender Abdominal Rollout with Pillow', aliases: ['Kneeling suspension rollout', 'TRX kneeling fallout on a pad', 'Suspension ab fallout from the knees'],
  ref: [...GV(21872, 'suspender-abdominal-rollout-with-pillow-female'), 'Suspender Abdominal Rollout with Pillow'], equipment: [...STRAPS, 'Pillow or pad under the knees'],
  phases: [['setup', 'Kneel, arms forward', 0, 0.8, 'natural', 0.3, 'Kneel on a pillow facing away from the anchor, handles in front at chest height, arms straight, hips slightly bent.'],
    ['out', 'Lean out', 0.8, 2.8, 'inhale', 0.95, 'Let the arms rise overhead as the body leans forward in one line from the knees.'],
    ['hold', 'Hold', 2.8, 3.2, 'hold', 0.95, 'Hold with the arms beside the head, no sag in the low back.'],
    ['back', 'Pull back', 3.2, 4.7, 'exhale', 0.8, 'Press the handles down and pull back up to the start.'],
    ['reset', 'Reset', 4.7, 5.3, 'natural', 0.3, 'Stay braced; repeat.']],
  safety: { cautions: ['Check the anchor and straps first; the pillow keeps the knees comfortable.', 'Low-back pain: shorten the range (clinical opinion).', STD_CAUTION], modify: ['Shorter lean.'], regressions: ['Stability ball rollout on knees.', 'Kneeling plank.'], progressions: ['Ring abdominal fallout (from the feet).'] },
});
rolloutSpec({
  id: 'ring-reverse-ab-rollout', name: 'Ring Reverse Ab Rollout', aliases: ['Kneeling ring rollout', 'Ring kneeling fallout', 'Ring ab rollout from the knees'],
  ref: [...GV(15613, 'ring-reverse-ab-rollout'), 'Ring Reverse Ab Rollout'], equipment: [...RINGS, 'Mat'],
  phases: [['setup', 'Kneel, arms forward', 0, 0.8, 'natural', 0.3, 'Kneel on a mat facing away from the anchor, rings in front at chest height, arms straight, hips slightly bent.'],
    ['out', 'Roll out', 0.8, 2.8, 'inhale', 0.95, 'Let the rings travel forward and up as the body leans out in one line from the knees.'],
    ['hold', 'Hold', 2.8, 3.2, 'hold', 0.95, 'Hold the long position with the arms beside the head.'],
    ['back', 'Pull back', 3.2, 4.7, 'exhale', 0.8, 'Pull the rings down and back to return to the start.'],
    ['reset', 'Reset', 4.7, 5.3, 'natural', 0.3, 'Stay braced; repeat.']],
  safety: { cautions: RING_CAUTIONS.concat(['Low-back pain: shorten the range (clinical opinion).']), modify: ['Shorter roll.'], regressions: ['Stability ball rollout on knees.'], progressions: ['Ring abdominal fallout (from the feet).'] },
});

function build(id) {
  const s = S[id]; if (!s) throw new Error(`b8-22-meta: no spec ${id}`);
  const base = {}; for (const [k, v] of Object.entries(NOTES)) base[k === 'core' ? k : `${k}*`] = v;
  const spec = Object.assign({}, s, { notes: Object.assign(base, s.notes || {}) });
  const m = GM.build(spec);
  const listed = new Set([...m.exercise.muscles.target, ...m.exercise.muscles.synergist, ...m.exercise.muscles.stabilizer]);
  for (const k of Object.keys(m.exercise.muscleNotes)) if (!listed.has(k)) delete m.exercise.muscleNotes[k];
  m.exercise.prescription.load = s.load || (/Gymnastic|Suspension/.test(s.equipment.join(' ')) ? 'Bodyweight (RIR 1-3, clinical opinion)' : 'Light to moderate (RIR 1-3, clinical opinion)');
  return m;
}
function write(id) { const m = build(id); fs.writeFileSync(path.join(__dirname, '../meta', `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1)); return m; }
module.exports = { build, write, S, add, GV, DB2, RINGS, STRAPS, CRADLES, STD_CAUTION, RING_CAUTIONS };
