// Meta specs for package b7-28 (body-weight hip work: wall sits, kneeling transitions, deep squats, quadruped kicks,
// floor drills, a weighted-bag good morning). write(id) builds build/meta/<id>.json with the g3-meta generator (reference
// block, activation curves, camera, checks) and returns it; the authors fill in the measured kinematics rows. Sources are
// reused by id from metas already in the repo. The outside reference is a movement reference only: no page could be read from this
// environment, so every movement follows the exercise name and standard coaching.
const fs = require('fs');
const path = require('path');
const GM = require('./g3-meta');

const NOTES = {
  core: 'Braces the trunk and keeps the pelvis still.', obliques: 'Keep the pelvis and trunk from twisting.', spinal_extensors: 'Hold the spine long and neutral.',
  glute_max: 'Extends the hip.', glute_med: 'Abducts the hip and holds the pelvis level.', adductors: 'Draw the thigh in toward the midline.',
  hip_flexors: 'Bend the hip and lift the thigh.', quads: 'Straighten and control the knee.', hamstrings: 'Extend the hip and steady the knee.',
  calves: 'Steady the ankle and foot.', serratus: 'Holds the shoulder blades on the ribs.', triceps: 'Keep the elbows straight.',
  ant_deltoid: 'Holds the arm forward.', lat_deltoid: 'Holds the arm out to the side.', upper_traps: 'Steadies the shoulder girdle.',
  rhomboids_midtrap: 'Draw the shoulder blades back.', post_deltoid: 'Holds the upper arm back.', pec: 'Steadies the shoulder in front.',
  forearm_flexors: 'Grip.', biceps: 'Steadies the bent elbow.',
};
const GV = (num, slug, title) => [String(num), '', title];
const STOP = 'Stop if sharp pain, numbness or tingling occurs.';
const BW = (o) => Object.assign({ type: 'Strength', difficulty: 'Beginner', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'threeQuarter' }, o);
const S = {};
const add = (o) => { S[o.id] = BW(o); };

/* ---------------- wall sits with a moving leg (alternating) ---------------- */
const WALL_PH = (a, b, cues) => [['hold', 'Wall sit', 0, 0.8, 'natural', 0.7, cues[0]], ['right', a, 0.8, 2.4, 'exhale', 0.9, cues[1]], ['mid', 'Both feet down', 2.4, 3.0, 'inhale', 0.75, cues[2]], ['left', b, 3.0, 4.6, 'exhale', 0.9, cues[3]], ['reset', 'Both feet down', 4.6, 5.2, 'inhale', 0.75, cues[4]]];
const wallSit = (o) => add(Object.assign({
  bodyPart: 'Hips and thighs', secondary: ['Quadriceps', 'Glutes', 'Core'], equipment: ['Body weight', 'Wall'], difficulty: 'Intermediate',
  laterality: 'Unilateral, alternating', measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'],
  breathing: ['Breathe out as the foot lifts, breathe in as it returns; keep breathing through the hold.', 'About 1.6 s per side'],
  rx: ['3', '6-10 per side', 'Wall sit held; 0.8 s lift, 0.8 s return', '2-3 times a week', 'Longer sets, then lower the hips toward thighs level'],
  sources: ['straub2024', 'escamilla1998', 'boren2011'],
  safety: { cautions: ['Knee pain: sit higher (less knee bend) or shorten the set (clinical opinion).', 'Use a wall and a floor that are not slippery.', STOP], modify: ['Sit higher on the wall.'], regressions: ['Bodyweight wall squat hold with both feet down.'], progressions: ['Thighs level with the floor.', 'Hold the lifted foot longer.'] },
}, o));
wallSit({
  id: 'alternate-ankle-tap-under-sit-against-wall', name: 'Alternate Ankle Tap Under Sit against Wall', aliases: ['Wall sit ankle tap', 'Wall sit alternating foot tap under', 'Wall squat with alternate ankle taps'],
  ref: GV(20145, 'alternate-ankle-tap-under-sit-against-wall', 'Alternate Ankle Tap Under Sit against Wall'), mechanics: 'Isometric squat hold with alternating single-leg unloading',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hip_flexors*', 'glute_med*'], stabilizer: ['core', 'calves*', 'spinal_extensors*'] },
  phases: WALL_PH('Right ankle tap', 'Left ankle tap', ['Back flat on the wall, feet hip width about a thigh length out, slide down until the knees are bent about 90 degrees; arms hang by the sides.', 'Lift the right foot a few centimetres and tuck it in under the body to tap the right ankle against the inside of the left ankle; the back stays on the wall.', 'Put the right foot back on its spot, weight even.', 'Lift the left foot and tap the left ankle against the inside of the right ankle.', 'Left foot back on its spot; keep holding the wall sit.']),
  mistakes: [['Hips sliding up the wall when a foot lifts', 'Keep the hips level and press the back into the wall.'], ['Leaning toward the standing leg', 'Stay square; shift only a little weight.'], ['Stamping the foot down', 'Place the foot back quietly.'], ['Knees caving in', 'Keep the standing knee over the toes.']],
  kin: [['Knee flexion', 'About 90 degrees held (wall squat; clinical opinion)'], ['Lifted foot', 'A few centimetres off the floor, tucked under toward the other ankle (clinical opinion)'], ['Trunk', 'Back flat on the wall (clinical opinion)'], ['Tempo', 'About 1.6 s per tap (clinical opinion)']],
});
wallSit({
  id: 'alternate-knee-cross-over-sit-against-wall', name: 'Alternate Knee Cross Over Sit against Wall', aliases: ['Wall sit knee cross-over', 'Wall sit alternating cross-body knee lift', 'Wall squat knee drive across'],
  ref: GV(20150, 'alternate-knee-cross-over-sit-against-wall', 'Alternate Knee Cross Over Sit against Wall'), mechanics: 'Isometric squat hold with alternating hip flexion and adduction',
  muscles: { target: ['quads*', 'glute_max*', 'hip_flexors*'], synergist: ['adductors*', 'obliques*', 'glute_med*'], stabilizer: ['core', 'calves*', 'spinal_extensors*'] },
  phases: WALL_PH('Right knee across', 'Left knee across', ['Back flat on the wall, feet hip width about a thigh length out, slide down until the knees are bent about 90 degrees; arms hang by the sides.', 'Lift the right knee and draw it up and across toward the left side of the body, then lower it back; the back stays on the wall.', 'Right foot back on its spot, weight even.', 'Lift the left knee up and across toward the right side, then lower it.', 'Left foot back on its spot; keep holding the wall sit.']),
  mistakes: [['Hips sliding up the wall', 'Keep the hips level and the back on the wall.'], ['Twisting the shoulders off the wall', 'Only the leg crosses; the trunk stays square.'], ['Dropping the knee quickly', 'Lower the foot under control.'], ['Standing knee caving in', 'Keep it over the toes.']],
  kin: [['Knee flexion', 'About 90 degrees held on the standing leg (clinical opinion)'], ['Hip flexion and adduction', 'Lifted thigh rises above level and crosses toward the midline (clinical opinion)'], ['Trunk', 'Back flat on the wall (clinical opinion)'], ['Tempo', 'About 1.6 s per knee (clinical opinion)']],
});

/* ---------------- kneeling transitions ---------------- */
add({
  id: 'alternating-kneeling-to-half-kneeling', name: 'Alternating Kneeling to Half Kneeling', aliases: ['Tall kneel to half kneel', 'Alternating half-kneel step-ups', 'Kneeling lunge step, alternating'],
  ref: GV(22019, 'alternating-kneeling-to-half-kneeling', 'Alternating Kneeling to Half Kneeling'), bodyPart: 'Hips', secondary: ['Glutes', 'Quadriceps', 'Core'], equipment: ['Body weight', 'Mat'],
  mechanics: 'Compound (hip flexion stepping from tall kneeling, hip stability)', laterality: 'Unilateral, alternating',
  muscles: { target: ['glute_max*', 'hip_flexors*'], synergist: ['quads*', 'glute_med*', 'adductors*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*'] },
  breathing: ['Breathe out as the foot steps forward, breathe in as it returns.', 'About 1 s per step'],
  rx: ['2-3', '6-10 per side', '1-0-1-0', '2-3 times a week', 'Slower steps, then hold a light weight at the chest'],
  phases: [['setup', 'Tall kneeling', 0, 0.8, 'natural', 0.3, 'Kneel tall on a mat, knees hip width, toes tucked, hips over the knees, hands on the hips.'], ['stepR', 'Right foot forward', 0.8, 1.85, 'exhale', 0.8, 'Step the right foot forward flat on the floor into half-kneeling; the hips stay tall over the left knee.'],
    ['holdR', 'Half-kneeling', 1.85, 2.3, 'natural', 0.6, 'Pause tall, the front shin about vertical.'], ['backR', 'Back to tall kneeling', 2.3, 3.3, 'inhale', 0.6, 'Lift the right foot and put the knee back down beside the left.'],
    ['stepL', 'Left foot forward', 3.3, 4.35, 'exhale', 0.8, 'Step the left foot forward into half-kneeling.'], ['holdL', 'Half-kneeling', 4.35, 4.8, 'natural', 0.6, 'Pause tall.'], ['backL', 'Back to tall kneeling', 4.8, 5.8, 'inhale', 0.6, 'Left knee back down.'], ['reset', 'Tall kneeling', 5.8, 6.2, 'natural', 0.3, 'Tall again; repeat.']],
  mistakes: [['Sitting back onto the heels', 'Keep the hips forward over the knees.'], ['Leaning or swaying sideways', 'Brace and keep the shoulders level.'], ['Arching the low back', 'Squeeze the glutes of the kneeling leg.'], ['Knees too close together', 'Keep them hip width for a stable base.']],
  kin: [['Kneeling positions', 'Tall kneeling: thighs about vertical; half-kneeling: front knee about 90 degrees (clinical opinion)'], ['Front knee', 'About 90 degrees in half-kneeling (clinical opinion)'], ['Trunk', 'Upright throughout (clinical opinion)'], ['Tempo', 'About 1 s per step (clinical opinion)']],
  sources: ['song2023', 'macadam2019', 'mcgill1998'], measure: 'kneeFlexion', planted: ['tuck_r', 'tuck_l', 'leg_r', 'leg_l'],
  safety: { cautions: ['Kneel on a mat or pad; knee pain: add padding (clinical opinion).', STOP], modify: ['Hold a wall or chair for balance.'], regressions: ['Hold half-kneeling without stepping.'], progressions: ['Kneeling to standing.', 'Hold a light weight at the chest.'] },
});
add({
  id: 'kneeling-to-standing-squat', name: 'Kneeling to Standing Squat', aliases: ['Kneel to stand', 'Kneeling get-up to squat stand', 'Turkish get-up style kneel to stand (body weight)'],
  ref: GV(19487, 'kneeling-to-standing-squat', 'Kneeling to Standing Squat'), bodyPart: 'Hips and thighs', secondary: ['Glutes', 'Quadriceps', 'Core'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (step-up from half-kneeling to standing: hip and knee extension)', laterality: 'Unilateral (leading leg), authored leading right',
  side: 'right', muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*', 'ant_deltoid*'] },
  breathing: ['Breathe in as you step to half-kneeling, breathe out as you drive up to stand; breathe in on the way back down.', 'About 1.7 s up, 3.2 s down'],
  rx: ['3', '5-8 per leading leg', 'Controlled', '2 times a week', 'Hold a weight at the chest (goblet), then slower lowering'],
  phases: [['setup', 'Tall kneeling', 0, 0.8, 'inhale', 0.3, 'Kneel tall on a mat, knees hip width, toes tucked, arms reaching forward at shoulder height.'], ['step', 'Step to half-kneeling', 0.8, 2.05, 'inhale', 0.6, 'Step the right foot forward flat into half-kneeling.'],
    ['rise', 'Drive up and step in', 2.05, 3.8, 'exhale', 0.95, 'Drive through the front foot to stand from the split squat, then bring the left foot up beside the right.'], ['stand', 'Stand tall', 3.8, 4.8, 'natural', 0.3, 'Stand tall with the arms forward.'],
    ['lower', 'Back down to kneeling', 4.8, 8, 'inhale', 0.7, 'Step the left foot back, lower the left knee under control, then return the right foot to tall kneeling.'], ['reset', 'Tall kneeling', 8, 8.8, 'natural', 0.3, 'Reset tall; repeat.']],
  mistakes: [['Pushing off the back knee or hands', 'Drive up through the front heel.'], ['Front knee caving in', 'Keep it over the second and third toes.'], ['Dropping onto the knee', 'Lower the back knee softly.'], ['Trunk folding forward', 'Keep the chest up and the arms level.']],
  kin: [['Kneeling positions', 'Tall kneeling, then half-kneeling with the front knee about 90 degrees (clinical opinion)'], ['Front knee', 'From about 90 degrees to nearly straight (clinical opinion)'], ['Trunk', 'Upright, a little forward lean on the drive (Farrokhi 2008)', ['farrokhi2008']], ['Arms', 'Reach forward at shoulder height (counterbalance)'], ['Tempo', 'About 1.7 s up, 3.2 s down (clinical opinion)']],
  sources: ['farrokhi2008', 'song2023', 'straub2024'], measure: 'kneeFlexion', planted: ['leg_r', 'tuck_l'],
  safety: { cautions: ['Kneel on a mat or pad (clinical opinion).', 'Knee pain: use a higher pad under the knees.', STOP], modify: ['Hold a wall or chair for balance.'], regressions: ['Alternating kneeling to half kneeling.'], progressions: ['Goblet hold.', 'Without stepping the back foot in (split squat finish).'] },
});

/* ---------------- squats ---------------- */
const SQ_PH = (cues) => [['setup', 'Stand tall', 0, 0.8, 'inhale', 0.25, cues[0]], ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.75, cues[1]], ['bottom', 'Bottom', 2.8, 3.3, 'hold', 0.85, cues[2]], ['rise', 'Stand up', 3.3, 4.8, 'exhale', 0.95, cues[3]], ['reset', 'Stand tall', 4.8, 5.4, 'natural', 0.25, cues[4]]];
const squat = (o) => add(Object.assign({ bodyPart: 'Hips and thighs', secondary: ['Glutes', 'Quadriceps', 'Adductors'], equipment: ['Body weight'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'],
  breathing: ['Breathe in on the way down, breathe out as you stand.', 'About 2 s down, 1.5 s up'], sources: ['straub2024', 'lorenzetti2018', 'escamilla1998'] }, o));
squat({
  id: 'deep-prisoner-squat', name: 'Deep Prisoner Squat', aliases: ['Prisoner squat, full depth', 'Hands-behind-head deep squat', 'Deep bodyweight squat, prisoner arms'], ref: GV(19469, 'deep-prisoner-squat', 'Deep Prisoner Squat'),
  difficulty: 'Intermediate', mechanics: 'Compound (deep hip and knee flexion)', muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'rhomboids_midtrap*', 'post_deltoid*'] },
  rx: ['3', '10-15', '2-1-1-0', '2-3 times a week', 'Slower lowering, pauses at the bottom'],
  phases: SQ_PH(['Feet about shoulder width, toes turned out a little, fingertips lightly behind the head, elbows wide.', 'Sit the hips down between the heels as deep as you can with the heels down and the chest up.', 'Hips well below the knees; elbows stay wide.', 'Drive up through the whole foot to stand tall.', 'Stand tall, elbows wide; repeat.']),
  mistakes: [['Pulling on the head', 'Fingertips only rest on the head.'], ['Heels lifting', 'Sit back a little and keep the weight over the mid-foot.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Rounding the back at the bottom', 'Only go as deep as a neutral spine allows.']],
  kin: [['Knee flexion', 'Deep: well past 90 degrees (Straub 2024)', ['straub2024']], ['Hip flexion', 'Deep, hips below the knees (clinical opinion)'], ['Trunk inclination', 'Leans forward to balance over the mid-foot (Straub 2024)', ['straub2024']], ['Stance', 'Shoulder width, toes out about 15 degrees (Lorenzetti 2018)', ['lorenzetti2018']], ['Tempo', 'About 2 s down, 1.5 s up (clinical opinion)']],
  safety: { cautions: ['Knee or hip pain at depth: squat only as deep as comfortable (clinical opinion).', STOP], modify: ['Arms reaching forward for balance.'], regressions: ['Box squat.', 'Bodyweight squat to parallel.'], progressions: ['Pause squats.', 'Goblet squat.'] },
});
squat({
  id: 'deep-frog-squat', name: 'Deep Frog Squat', aliases: ['Frog squat', 'Wide deep squat, elbows inside the knees', 'Prayer-hands deep sumo squat'], ref: GV(20560, 'deep-frog-squat', 'Deep Frog Squat'),
  mechanics: 'Compound (deep wide-stance hip and knee flexion)', muscles: { target: ['quads*', 'glute_max*', 'adductors*'], synergist: ['hamstrings*', 'glute_med*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'pec*'] },
  rx: ['2-3', '8-12', '2-1-2-0', '2-3 times a week', 'Longer pauses at the bottom'],
  phases: SQ_PH(['Feet wider than the shoulders, toes turned well out, palms pressed together in front of the chest.', 'Sit straight down between the heels into a deep squat; the elbows end up inside the knees.', 'Press the knees out with the elbows, chest tall.', 'Stand up through the whole foot, keeping the knees out.', 'Stand tall; repeat.']),
  mistakes: [['Knees collapsing inward', 'Press them out over the toes with the elbows.'], ['Heels lifting', 'Keep the weight over the mid-foot.'], ['Chest dropping', 'Lift the chest and keep the hands at the sternum.'], ['Bouncing at the bottom', 'Pause quietly before standing.']],
  kin: [['Knee flexion', 'Deep: well past 90 degrees (clinical opinion)'], ['Hip flexion', 'Deep with the hips turned out (clinical opinion)'], ['Trunk inclination', 'More upright than a narrow squat (Lorenzetti 2018)', ['lorenzetti2018']], ['Stance', 'Wide, toes turned out about 30 degrees (Lorenzetti 2018)', ['lorenzetti2018']], ['Tempo', 'About 2 s down, 1.5 s up (clinical opinion)']],
  safety: { cautions: ['Groin or hip pain: narrow the stance and squat less deep (clinical opinion).', STOP], modify: ['Hold a post for balance.'], regressions: ['Sumo squat to parallel.'], progressions: ['Goblet sumo squat.'] },
});
const wallSlide = (o) => add(Object.assign({ bodyPart: 'Hips and thighs', secondary: ['Quadriceps', 'Glutes'], equipment: ['Body weight', 'Wall'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'],
  breathing: ['Breathe in as you slide down, breathe out as you slide up.', 'About 2 s down, 1.6 s up'], rx: ['2-3', '8-12', '2-1-2-0', '2-3 times a week', 'Lower slides, then longer holds'], sources: ['straub2024', 'escamilla1998', 'lorenzetti2018'],
  safety: { cautions: ['Knee pain: slide less deep (clinical opinion).', 'Use a wall and floor that are not slippery.', STOP], modify: ['Slide only part way down.'], regressions: ['Bodyweight wall squat hold, higher.'], progressions: ['Hold 3-5 s at the bottom.'] } }, o));
wallSlide({
  id: 'knees-and-toes-point-out-squat-slide-wall', name: 'Knees and Toes Point Out Squat Slide Wall', aliases: ['Wall slide squat, toes out', 'Turned-out wall squat slide', 'External-rotation wall slide'], ref: GV(20142, 'knees-and-toes-point-out-squat-slide-wall', 'Knees and Toes Point Out Squat Slide Wall'),
  mechanics: 'Compound (squat slide with the hips turned out)', muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'glute_med*'], stabilizer: ['core', 'calves*', 'spinal_extensors*'] },
  phases: SQ_PH(['Back flat on the wall, feet out in front, heels a little apart, toes and knees turned well out.', 'Slide down the wall, knees following the toes outward.', 'Thighs close to level, knees over the toes.', 'Slide back up, keeping the knees turned out.', 'Stand tall on the wall; repeat.']),
  mistakes: [['Knees drifting in past the toes', 'Keep the knees pointing the same way as the toes.'], ['Back peeling off the wall', 'Keep the back flat on the wall.'], ['Feet too close to the wall', 'Set the feet out so the shins stay near vertical.'], ['Heels lifting', 'Keep the feet flat.']],
  kin: [['Knee flexion', 'About 90 degrees at the bottom (clinical opinion)'], ['Foot and knee direction', 'Toes and knees turned out about 30 degrees (Lorenzetti 2018)', ['lorenzetti2018']], ['Trunk', 'Back on the wall (clinical opinion)'], ['Tempo', 'About 2 s down, 1.6 s up (clinical opinion)']],
});
wallSlide({
  id: 'knees-and-toes-point-in-squat-slide-wall', name: 'Knees and Toes Point In Squat Slide Wall', aliases: ['Wall slide squat, toes in', 'Pigeon-toed wall squat slide', 'Internal-rotation wall slide'], ref: GV(20141, 'knees-and-toes-point-in-squat-slide-wall', 'Knees and Toes Point In Squat Slide Wall'),
  difficulty: 'Intermediate', mechanics: 'Compound (squat slide with the hips turned in)', muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'glute_med*'], stabilizer: ['core', 'calves*', 'spinal_extensors*'] },
  phases: SQ_PH(['Back flat on the wall, feet out in front hip width, toes turned in, knees pointing in with the toes.', 'Slide down the wall a little higher than a normal wall squat, knees following the toes inward.', 'Pause with the knees pointing over the turned-in toes.', 'Slide back up.', 'Stand tall on the wall; repeat.']),
  mistakes: [['Knees knocking together', 'Knees follow the toes, no further in.'], ['Back peeling off the wall', 'Keep the back flat on the wall.'], ['Going too deep', 'Stop short of thighs level; the turned-in position limits depth.'], ['Heels lifting', 'Keep the feet flat.']],
  kin: [['Knee flexion', 'About 80 degrees at the bottom (clinical opinion)'], ['Foot and knee direction', 'Toes and knees turned in about 10 degrees (clinical opinion)'], ['Trunk', 'Back on the wall (clinical opinion)'], ['Tempo', 'About 2 s down, 1.6 s up (clinical opinion)']],
  safety: { cautions: ['This turned-in position loads the knees differently: keep it shallow and pain free (clinical opinion).', 'Use a wall and floor that are not slippery.', STOP], modify: ['Slide only part way down.'], regressions: ['Toes forward wall slide.'], progressions: ['Hold 3-5 s at the bottom.'] },
});
add({
  id: 'leaning-forward-side-lunge', name: 'Leaning Forward Side Lunge', aliases: ['Lateral lunge with forward lean', 'Hip-hinged side lunge', 'Side lunge, chest over the knee'], ref: GV(21233, 'leaning-forward-side-lunge', 'Leaning Forward Side Lunge'),
  bodyPart: 'Hips and thighs', secondary: ['Glutes', 'Adductors', 'Hamstrings'], equipment: ['Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (lateral lunge with a hip hinge)', plane: 'Frontal', laterality: 'Unilateral, authored stepping right', side: 'right',
  muscles: { target: ['glute_max*', 'quads*', 'adductors*'], synergist: ['hamstrings*', 'glute_med*'], stabilizer: ['core', 'spinal_extensors*', 'calves*'], lengthened: ['adductors_l'] },
  breathing: ['Breathe in as you sit into the lunge, breathe out as you push back.', 'About 1.2 s down, 1.7 s back'], rx: ['3', '8-12 per side', '1-0-1-1', '2 times a week', 'Deeper lunge, then hold a weight'],
  phases: [['setup', 'Stand tall', 0, 0.8, 'natural', 0.2, 'Stand tall, feet together, arms reaching forward.'], ['step', 'Wide step out', 0.8, 1.4, 'inhale', 0.5, 'Take a wide step out to the right, toes forward.'], ['lower', 'Sit back and lean', 1.4, 2.6, 'inhale', 0.9, 'Push the hips back over the right foot and lean the chest well forward with a flat back; the left leg stays straight.'],
    ['rise', 'Push back to the middle', 2.6, 4.3, 'exhale', 0.95, 'Drive off the right foot and step back to the middle.'], ['reset', 'Stand, reset', 4.3, 6, 'natural', 0.2, 'Stand tall; repeat.']],
  mistakes: [['Rounding the back', 'Hinge from the hips with a flat back.'], ['Knee caving past the toes', 'Sit the hips back so the knee stays over the foot.'], ['Bending the straight leg', 'Keep the trailing knee straight.'], ['Heels lifting', 'Both heels stay down.']],
  kin: [['Step width (ankle centres)', 'About one leg length (clinical opinion)'], ['Stepping knee flexion', 'About 85 degrees (clinical opinion)'], ['Straight leg knee', 'Nearly straight (clinical opinion)'], ['Trunk inclination', 'Leans well forward, more than a standard side lunge (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'About 1.2 s down, 1.7 s back (clinical opinion)']],
  sources: ['farrokhi2008', 'song2023', 'straub2024'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'], still: ['ankle_l', 'toe_l'],
  safety: { cautions: ['Groin pain: shorten the step (clinical opinion).', STOP], modify: ['Hands on the bent thigh for support.'], regressions: ['Side lunge with an upright trunk, shallower.'], progressions: ['Goblet side lunge.'] },
});

/* ---------------- quadruped and bear ---------------- */
add({
  id: 'bear-plank-kickback', name: 'Bear Plank Kickback', aliases: ['Bear hold leg kickback', 'Hover kneeling kickback', 'Bear plank glute kick'], ref: GV(16120, 'bear-plank-kickback', 'Bear Plank Kickback'),
  bodyPart: 'Hips (glutes)', secondary: ['Core', 'Shoulders', 'Hamstrings'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate', mechanics: 'Isolation (hip extension) in an isometric bear plank', laterality: 'Unilateral', side: 'right', camera: 'side',
  muscles: { target: ['glute_max_r', 'core'], synergist: ['hamstrings_r', 'spinal_extensors*', 'quads_l'], stabilizer: ['serratus*', 'triceps*', 'ant_deltoid*', 'obliques*', 'glute_med_l'] },
  breathing: ['Breathe out as the leg kicks back, breathe in as it returns; keep the brace.', 'About 1.2 s back, 1.4 s in'], rx: ['3', '8-12 per side', '1-1-1-0', '2-3 times a week', 'Longer squeeze, then an ankle weight'],
  phases: [['setup', 'Bear plank', 0, 0.8, 'natural', 0.6, 'On hands and the balls of the feet, hands under the shoulders, knees under the hips hovering a few centimetres off the mat, back flat.'], ['kick', 'Kick back', 0.8, 2.0, 'exhale', 0.9, 'Extend the right leg back and up until it is in line with the trunk; the hips stay square and the left knee keeps hovering.'],
    ['squeeze', 'Squeeze', 2.0, 2.5, 'hold', 0.95, 'Squeeze the glute briefly.'], ['return', 'Return', 2.5, 3.9, 'inhale', 0.7, 'Bring the knee back under the hip and the foot back to the floor.'], ['reset', 'Bear plank', 3.9, 4.6, 'natural', 0.6, 'Hover; repeat, then switch legs.']],
  mistakes: [['Hips rotating open', 'Keep both hip bones facing the floor.'], ['Arching the low back', 'Lift only to trunk height; brace the abs.'], ['Kneeling leg touching down', 'Keep the knee hovering a few centimetres up.'], ['Shoulders sinking', 'Push the floor away.']],
  kin: [['Hands and feet', 'Hands under the shoulders, knees hovering under the hips (clinical opinion)'], ['Hip extension', 'Leg in line with the trunk at the top (clinical opinion)'], ['Knee', 'Nearly straight at the top (clinical opinion)'], ['Pelvis and trunk', 'Flat and square (McGill 1998)', ['mcgill1998']], ['Tempo', 'About 1.2 s back, 1.4 s in (clinical opinion)']],
  sources: ['mcgill1998', 'ekstrom2007', 'distefano2009'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l', 'leg_l'],
  safety: { cautions: ['Wrist pain: hands on fists or on dumbbell handles (clinical opinion).', STOP], modify: ['Knees down (kneeling kickback).'], regressions: ['Donkey kick on the knees.'], progressions: ['Ankle weight.', 'Longer bear hold.'] },
});
add({
  id: 'kneeling-single-kickback-fire-hydrant', name: 'Kneeling Single Kickback Fire Hydrant', aliases: ['Kickback to fire hydrant', 'Quadruped kickback and hydrant combo', 'All-fours kick and hydrant'], ref: GV(18098, 'kneeling-single-kickback-fire-hydrant', 'Kneeling Single Kickback Fire Hydrant'),
  bodyPart: 'Hips (glutes)', secondary: ['Hamstrings', 'Core'], equipment: ['Body weight', 'Mat'], mechanics: 'Isolation (hip extension, then hip abduction)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r', 'glute_med_r'], synergist: ['hamstrings_r', 'hip_flexors_r'], stabilizer: ['core', 'obliques*', 'serratus*', 'triceps*', 'glute_med_l'] },
  breathing: ['Breathe out on each lift, breathe in on each return.', 'About 1.2 s per lift, 1 s per return'], rx: ['2-3', '8-12 per side', 'Controlled', '2-3 times a week', 'Add an ankle weight or a band above the knees'],
  phases: [['setup', 'All fours', 0, 0.8, 'natural', 0.25, 'On hands and knees, hands under the shoulders, knees under the hips, back flat.'], ['kick', 'Kick back', 0.8, 2.0, 'exhale', 0.9, 'Straighten the right leg back and up to hip height.'],
    ['in', 'Knee back in', 2.0, 3.0, 'inhale', 0.5, 'Bend the knee and bring it back under the hip, just off the mat.'], ['hydrant', 'Fire hydrant', 3.0, 4.1, 'exhale', 0.9, 'Keeping the knee bent, lift it out to the side as high as the hips allow without tipping.'],
    ['lower', 'Lower', 4.1, 5.2, 'inhale', 0.5, 'Lower the knee back to the mat.'], ['reset', 'All fours', 5.2, 5.8, 'natural', 0.25, 'Reset; repeat, then switch legs.']],
  mistakes: [['Arching the low back on the kick', 'Lift only to hip height.'], ['Tipping the trunk on the hydrant', 'Keep the shoulders and pelvis level.'], ['Rushing between the moves', 'Pause with the knee under the hip.'], ['Elbows locking or bending', 'Arms straight, shoulders over the hands.']],
  kin: [['Hands and knees', 'Hands under the shoulders, knees under the hips (clinical opinion)'], ['Hip extension', 'Leg about level with the trunk on the kick (clinical opinion)'], ['Hip abduction', 'Bent knee lifts out toward hip height on the hydrant (Distefano 2009)', ['distefano2009']], ['Pelvis and trunk', 'Still and square (clinical opinion)'], ['Tempo', 'About 1.2 s per lift (clinical opinion)']],
  sources: ['distefano2009', 'boren2011', 'selkowitz2013'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l', 'leg_l'], still: ['pelvis'],
  safety: { cautions: ['Kneel on a mat; wrist pain: use fists (clinical opinion).', STOP], modify: ['Smaller range on the hydrant.'], regressions: ['Donkey kick.', 'Fire hydrant.'], progressions: ['Band above the knees.', 'Ankle weight.'] },
});

/* ---------------- floor ---------------- */
add({
  id: 'lying-back-extension', name: 'Lying Back Extension', aliases: ['Prone back extension, hands by the shoulders', 'Floor back raise', 'Prone trunk lift'], ref: GV(13999, 'lying-back-extension', 'Lying Back Extension'),
  bodyPart: 'Back (lower back) and hips', secondary: ['Glutes', 'Upper back'], equipment: ['Body weight', 'Mat'], mechanics: 'Isolation (spinal extension)', camera: 'side',
  muscles: { target: ['spinal_extensors*'], synergist: ['glute_max*', 'rhomboids_midtrap*'], stabilizer: ['hamstrings*', 'core', 'post_deltoid*', 'upper_traps*'] },
  breathing: ['Breathe out as you lift, breathe in as you lower.', 'About 1 s up, 1.5 s down'], rx: ['2-3', '10-15', '1-1-1.5-1', '2-4 times a week', 'Longer holds at the top'],
  phases: [['setup', 'Lying prone', 0, 0.8, 'natural', 0.1, 'Lie face down on a mat, legs straight, hands lifted beside the shoulders with the elbows bent back.'], ['lift', 'Lift', 0.8, 1.8, 'exhale', 0.85, 'Lift the head and chest a few centimetres off the mat; the hands hover beside the shoulders, the legs stay down.'], ['hold', 'Hold', 1.8, 2.6, 'hold', 0.9, 'Hold, looking at the floor just ahead.'], ['lower', 'Lower', 2.6, 4.1, 'inhale', 0.4, 'Lower slowly.'], ['reset', 'Rest', 4.1, 5.1, 'natural', 0.1, 'Rest; repeat.']],
  mistakes: [['Cranking the neck back', 'Keep the eyes on the floor just ahead.'], ['Lifting too high', 'A few centimetres is enough; keep it pain free.'], ['Pushing with the hands', 'The hands hover; the back does the work.'], ['Legs lifting', 'Keep the legs long on the mat.']],
  kin: [['Chest lift', 'A few centimetres (McGill 1998)', ['mcgill1998']], ['Spine extension', 'Small, mostly thoracic and lumbar (clinical opinion)'], ['Legs', 'Stay on the mat (clinical opinion)']],
  sources: ['mcgill1998', 'callaghan1998', 'ekstrom2007'], measure: 'trunkFlexion',
  safety: { cautions: ['Low-back pain with extension: reduce the lift or skip (clinical opinion).', STOP], modify: ['Hands under the forehead (smaller lift).'], regressions: ['Prone lying with a small head lift.'], progressions: ['Superman.', 'Hold longer.'] },
});
add({
  id: 'lying-alternate-knee-tuck', name: 'Lying Alternate Knee Tuck', aliases: ['Supine alternating knee tucks', 'Lying alternating knee-to-chest', 'Lying leg tuck, alternating'], ref: GV(18952, 'lying-alternate-knee-tuck', 'Lying Alternate Knee Tuck'),
  bodyPart: 'Hips (hip flexors) and core', secondary: ['Abdominals'], equipment: ['Body weight', 'Mat'], mechanics: 'Isolation (hip flexion with a braced trunk)', laterality: 'Unilateral, alternating',
  muscles: { target: ['hip_flexors*', 'core'], synergist: ['obliques*', 'quads*'], stabilizer: ['adductors*', 'triceps*', 'post_deltoid*'] },
  breathing: ['Breathe out as the knee tucks in, breathe in as the leg extends.', 'About 1 s in, 1 s out'], rx: ['2-3', '10-16 per side', '1-0-1-0', '2-3 times a week', 'Keep both legs hovering lower'],
  phases: [['setup', 'Legs hovering', 0, 0.6, 'natural', 0.5, 'Lie on the back, arms by the sides palms down, low back pressed down, both legs straight and hovering just off the mat.'], ['tuckR', 'Right knee in', 0.6, 1.6, 'exhale', 0.85, 'Bend the right knee and pull it in toward the chest; the left leg keeps hovering.'],
    ['outR', 'Right leg out', 1.6, 2.6, 'inhale', 0.7, 'Extend the right leg back to hovering.'], ['tuckL', 'Left knee in', 2.6, 3.6, 'exhale', 0.85, 'Pull the left knee in toward the chest.'], ['outL', 'Left leg out', 3.6, 4.6, 'inhale', 0.7, 'Extend the left leg back out.'], ['reset', 'Legs hovering', 4.6, 5.0, 'natural', 0.5, 'Hover; repeat.']],
  mistakes: [['Low back arching off the mat', 'Press the low back down; raise the legs higher if needed.'], ['Legs resting on the floor', 'Keep the straight leg hovering.'], ['Pushing hard on the hands', 'The hands rest lightly for balance.'], ['Rushing', 'Move about 1 s each way.']],
  kin: [['Hip flexion', 'Tucked knee near the chest, about 110-120 degrees (clinical opinion)'], ['Straight leg', 'Hovering a few centimetres off the mat (Andersson 1997)', ['andersson1997']], ['Low back', 'Pressed toward the mat (clinical opinion)'], ['Tempo', 'About 1 s in, 1 s out (clinical opinion)']],
  sources: ['andersson1997', 'mcgill1998', 'escamilla2006'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: ['Low-back pain: raise the hovering leg higher or rest the heel down (clinical opinion).', STOP], modify: ['Rest the straight leg on the mat.'], regressions: ['Supine marching with bent knees.'], progressions: ['Both legs lower.', 'Bicycle crunch.'] },
});
add({
  id: 'elevated-single-leg-bridge', name: 'Elevated Single Leg Bridge', aliases: ['Single-leg glute bridge, foot on a bench', 'Feet-elevated one-leg bridge', 'Bench single-leg hip bridge'], ref: GV(23061, 'elevated-single-leg-bridge', 'Elevated Single Leg Bridge'),
  bodyPart: 'Hips (glutes)', secondary: ['Hamstrings', 'Core'], equipment: ['Body weight', 'Bench or box', 'Mat'], difficulty: 'Intermediate', mechanics: 'Isolation (single-leg hip extension)', laterality: 'Unilateral', side: 'right', camera: 'side',
  muscles: { target: ['glute_max_r', 'hamstrings_r'], synergist: ['spinal_extensors*', 'adductors_r', 'glute_med_r'], stabilizer: ['core', 'obliques*', 'hip_flexors_l', 'quads_l', 'triceps*'] },
  breathing: ['Breathe out as the hips rise, breathe in as they lower.', 'About 1.5 s up, 1.8 s down'], rx: ['3', '8-12 per side', '1.5-0.5-1.8-0', '2-3 times a week', 'Longer pauses at the top, then a weight on the hips'],
  phases: [['setup', 'Lying', 0, 0.8, 'natural', 0.3, 'Lie on the back, right heel on a bench with the knee bent, left leg straight up in line with the right thigh, arms by the sides.'], ['up', 'Bridge up', 0.8, 2.3, 'exhale', 0.9, 'Press through the right heel and lift the hips until the knee, hip and shoulder line up; the left leg stays straight.'],
    ['squeeze', 'Squeeze', 2.3, 2.8, 'hold', 0.95, 'Squeeze the right glute with the hips level.'], ['down', 'Lower', 2.8, 4.6, 'inhale', 0.6, 'Lower the hips slowly to just touch the mat.'], ['reset', 'Lying', 4.6, 5.2, 'natural', 0.3, 'Reset; repeat, then switch legs.']],
  mistakes: [['Hips dropping on the free side', 'Keep the pelvis level.'], ['Arching the low back at the top', 'Stop when the knee, hip and shoulder line up.'], ['Pushing through the toes', 'Drive through the heel.'], ['Free leg dropping', 'Keep it straight and still.']],
  kin: [['Hip flexion', 'From flexed lying to about neutral at the top (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'Working knee about 90 degrees at the top (clinical opinion)'], ['Hip height', 'Hips rise until the knee, hip and shoulder line up (clinical opinion)'], ['Free leg', 'Straight, in line with the working thigh (clinical opinion)'], ['Tempo', 'About 1.5 s up, 1.8 s down (clinical opinion)']],
  sources: ['lehecka2017', 'contreras2015', 'ekstrom2007'], measure: 'rootTravel', planted: ['leg_r', 'arm_r', 'arm_l'], still: ['ankle_r', 'toe_r'],
  safety: { cautions: ['Use a stable bench or box that cannot slide.', 'Hamstring cramps: bring the bench a little closer (clinical opinion).', STOP], modify: ['Left foot resting on the bench too (two-leg bridge).'], regressions: ['Single-leg glute bridge on the floor.'], progressions: ['Single-leg hip thrust (shoulders on the bench).'] },
});
add({
  id: 'half-seated-leg-circle', name: 'Half Seated Leg Circle', aliases: ['Reclined seated leg circles', 'Seated lean-back single-leg circle', 'Half-sit straight leg circle'], ref: GV(16123, 'half-seated-leg-circle', 'Half Seated Leg Circle'),
  bodyPart: 'Hips (hip flexors) and core', secondary: ['Abdominals', 'Quadriceps'], equipment: ['Body weight', 'Mat'], mechanics: 'Isolation (hip flexion with circumduction, trunk braced)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['hip_flexors_r', 'core'], synergist: ['quads_r', 'obliques*', 'adductors_r', 'glute_med_r'], stabilizer: ['triceps*', 'post_deltoid*', 'spinal_extensors*'] },
  breathing: ['Breathe steadily; out as the leg crosses and rises, in as it goes down and out.', 'About 2.4 s per circle'], rx: ['2-3', '5-8 circles per direction and side', 'Slow', '2-3 times a week', 'Bigger circles, then lean back further'],
  phases: [['setup', 'Half seated', 0, 0.6, 'natural', 0.35, 'Sit on the mat leaning back on the hands, left knee bent with the foot flat, right leg straight out in front.'], ['raise', 'Raise the leg', 0.6, 1.2, 'exhale', 0.7, 'Lift the straight right leg to about knee height of the bent leg.'],
    ['circle', 'Circle', 1.2, 3.6, 'natural', 0.85, 'Draw one slow circle with the foot: across, up, out and down, keeping the leg straight and the trunk still.'], ['lower', 'Lower', 3.6, 4.2, 'inhale', 0.5, 'Lower the leg to the mat.'], ['reset', 'Half seated', 4.2, 4.8, 'natural', 0.35, 'Reset; repeat, then reverse and switch legs.']],
  mistakes: [['Rocking the trunk', 'Keep the chest still; only the leg moves.'], ['Bending the knee', 'Keep the circling leg straight.'], ['Slumping onto the hands', 'Sit tall through the chest with the shoulders down.'], ['Circles too big too soon', 'Make them as big as you can keep the trunk still.']],
  kin: [['Hip flexion', 'Circle centred about 30 degrees above the mat (clinical opinion)'], ['Hip abduction', 'Circle crosses a little past the midline and out (clinical opinion)'], ['Trunk', 'Reclined on the hands, still (clinical opinion)'], ['Tempo', 'About 2.4 s per circle (clinical opinion)']],
  sources: ['andersson1997', 'escamilla2006', 'mcgill1998'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l', 'leg_l'], still: ['pelvis'],
  safety: { cautions: ['Wrist pain: lean back on the forearms instead (clinical opinion).', 'Hip pinching in front: make the circles smaller.', STOP], modify: ['Lean back on the forearms.'], regressions: ['Seated straight-leg raise.'], progressions: ['Both directions without rest.', 'Ankle weight.'] },
});
add({
  id: 'lying-hip-adduction', name: 'Lying Hip Adduction', aliases: ['Side-lying hip adduction', 'Side-lying inner thigh lift', 'Bottom-leg raise'], ref: GV(15542, 'lying-hip-adduction', 'Lying Hip Adduction'),
  bodyPart: 'Hips (adductors)', secondary: ['Core'], equipment: ['Body weight', 'Mat'], mechanics: 'Isolation (hip adduction)', plane: 'Frontal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['adductors_r'], synergist: ['hip_flexors_r'], stabilizer: ['core', 'obliques*', 'glute_med_l', 'quads_r'] },
  breathing: ['Breathe out as the bottom leg lifts, breathe in as it lowers.', 'About 1.2 s up, 1.7 s down'], rx: ['2-3', '12-20 per side', '1-1-2-0', '2-3 times a week', 'Add an ankle weight'],
  phases: [['setup', 'Side-lying', 0, 0.8, 'natural', 0.2, 'Lie on the right side, head on the outstretched right arm, left knee bent with the left foot flat on the floor in front of the right knee, right leg straight.'], ['up', 'Lift', 0.8, 2.0, 'exhale', 0.9, 'Lift the straight bottom (right) leg off the mat as high as you can without rolling.'],
    ['hold', 'Hold', 2.0, 2.5, 'hold', 0.95, 'Pause at the top.'], ['down', 'Lower', 2.5, 4.2, 'inhale', 0.5, 'Lower slowly until the leg just touches the mat.'], ['reset', 'Rest', 4.2, 5.0, 'natural', 0.2, 'Repeat, then switch sides.']],
  mistakes: [['Rolling back', 'Keep the hips stacked; the top foot stays planted in front.'], ['Bending the working knee', 'Keep the bottom leg straight.'], ['Swinging the leg up', 'Lift and lower slowly.'], ['Toes turning up', 'Keep the foot pointing forward.']],
  kin: [['Hip adduction', 'Bottom leg lifts about 15-20 degrees off the mat (clinical opinion)'], ['Hip flexion', 'About neutral, in line with the trunk (clinical opinion)'], ['Top leg', 'Bent, foot planted in front of the bottom knee (clinical opinion)'], ['Tempo', 'About 1.2 s up, 1.7 s down (clinical opinion)']],
  sources: ['boren2011', 'selkowitz2013'], measure: 'rootTravel', planted: ['leg_l'],
  safety: { cautions: ['Groin pain: smaller range (clinical opinion).', STOP], modify: ['Head on a pillow.'], regressions: ['Supine ball squeeze between the knees.'], progressions: ['Ankle weight.', 'Copenhagen plank.'] },
});

/* ---------------- weighted bag ---------------- */
add({
  id: 'weighted-bag-good-morning', name: 'Weighted Bag Good Morning', aliases: ['Sandbag good morning', 'Bag on the back good morning', 'Sandbag hip hinge'], ref: GV(20039, 'weighted-bag-good-morning', 'Weighted Bag Good Morning'),
  bodyPart: 'Hips and hamstrings', secondary: ['Lower back', 'Glutes'], equipment: ['Weighted bag (sandbag)'], difficulty: 'Intermediate', mechanics: 'Compound (hip hinge)',
  muscles: { target: ['hamstrings*', 'spinal_extensors*'], synergist: ['glute_max*', 'adductors*'], stabilizer: ['core', 'upper_traps*', 'forearm_flexors*', 'biceps*'], lengthened: ['hamstrings*'] },
  breathing: ['Breathe in and brace before you hinge, hold through the bottom, breathe out as you stand.', 'About 2.2 s down, 1.3 s up'], rx: ['3', '8-12', '2-0-1-1', '2 times a week', 'Heavier bag, then slower lowering'],
  phases: [['setup', 'Stand tall, bag on the back', 0, 0.8, 'inhale', 0.3, 'Feet hip width, knees soft, the bag across the upper back with both hands holding its ends.'], ['lower', 'Hips back, chest forward', 0.8, 3, 'hold', 0.8, 'Push the hips back and tip the chest forward with a flat back until the trunk is close to level.'],
    ['bottom', 'Trunk about level', 3, 3.3, 'hold', 0.9, 'Brief pause with a flat back; feel the hamstrings stretch.'], ['rise', 'Hips forward, stand', 3.3, 4.6, 'exhale', 0.95, 'Drive the hips forward to stand tall.'], ['reset', 'Tall, reset', 4.6, 6, 'natural', 0.3, 'Stand tall; repeat.']],
  mistakes: [['Rounding the back', 'Keep the chest proud and the spine neutral.'], ['Bending the knees into a squat', 'Keep the knees softly bent; the hips go back.'], ['Bag sliding up the neck', 'Hold the bag down on the upper back.'], ['Going too low', 'Stop at about level or where the back stays flat.']],
  kin: [['Hip flexion', 'About 75-90 degrees at the bottom (Vigotsky 2015)', ['vigotsky2015']], ['Knee flexion', 'About 20 degrees (Vigotsky 2015)', ['vigotsky2015']], ['Lumbar motion', 'Neutral (McAllister 2014)', ['mcallister2014']], ['Tempo', 'About 2.2 s down, 1.3 s up (clinical opinion)']],
  sources: ['vigotsky2015', 'mcallister2014'], measure: 'hipFlexion', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'],
  safety: { cautions: ['Low-back pain: lighter bag and a shorter range (clinical opinion).', 'Keep the bag off the neck.', STOP], modify: ['Bag hugged at the chest (front-loaded).'], regressions: ['Bodyweight good morning, hands behind the head.'], progressions: ['Barbell good morning.'] },
});

function build(id) {
  const s = S[id]; if (!s) throw new Error(`b7-28-meta: no spec ${id}`);
  const base = {}; for (const [k, v] of Object.entries(NOTES)) base[k === 'core' ? k : `${k}*`] = v;
  const m = GM.build(Object.assign({}, s, { notes: Object.assign(base, s.notes || {}) }));
  const listed = new Set([...m.exercise.muscles.target, ...m.exercise.muscles.synergist, ...m.exercise.muscles.stabilizer]);
  for (const k of Object.keys(m.exercise.muscleNotes)) if (!listed.has(k)) delete m.exercise.muscleNotes[k];
  m.exercise.prescription.load = /bag/i.test(s.equipment.join(' ')) ? 'Light to moderate bag (RIR 1-3, clinical opinion)' : 'Bodyweight (RIR 1-3, clinical opinion)';
  return m;
}
function write(id) { const m = build(id); fs.writeFileSync(path.join(__dirname, '../meta', `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1)); return m; }
module.exports = { build, write, S };
