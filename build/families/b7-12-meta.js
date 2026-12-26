// b7-12 meta generator: `node build/families/b7-12-meta.js [id ...]` writes build/meta/<id>.json for the package from the
// closest existing meta (b7-12.js derive). Only the fields that differ from the model are written out here.
const { derive } = require('./b7-12');
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';
const ILLU = 'Muscle glow colours and activation curves are illustrative, not measured EMG.';

const SPECS = {
  'dumbbell-single-arm-shrug': ['dumbbell-shrug', {
    url: '', name: 'Dumbbell Single Arm Shrug',
    aliases: ['One-arm dumbbell shrug', 'Unilateral dumbbell shrug', 'Single-arm DB shrug'],
    laterality: 'Unilateral', authoredSide: 'right',
    muscles: { target: ['upper_traps_r'], synergist: ['rhomboids_midtrap_r'], stabilizer: ['forearm_flexors_r', 'core', 'upper_traps_l'] },
    cues: [
      { id: 'c1', phase: 'setup', text: 'Stand tall, feet hip width, one dumbbell in the right hand at your side, palm in, arm long; the free arm hangs relaxed.' },
      { id: 'c2', phase: 'raise', text: 'Breathe out and lift the right shoulder straight up toward the ear; the left shoulder stays down.' },
      { id: 'c3', phase: 'hold', text: 'Pause at the top for a second; the arm stays straight and the trunk stays level.' },
      { id: 'c4', phase: 'lower', text: 'Breathe in and lower slowly to a full stretch.' },
      { id: 'c5', phase: 'reset', text: 'Stay tall, finish the set, then switch sides.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Leaning away from the dumbbell', fix: 'Brace and keep the shoulders and hips level; only the working shoulder moves.' },
      { id: 'm2', mistake: 'Rolling the shoulder in circles', fix: 'Move straight up and straight down.' },
      { id: 'm3', mistake: 'Bending the elbow to help', fix: 'Keep the arm long; let the shoulder do the lifting.' },
    ],
  }],
  'dumbbell-kroc-row': ['one-arm-dumbbell-row', {
    url: '', name: 'Dumbbell Kroc Row',
    aliases: ['Kroc row', 'Heavy one-arm dumbbell row', 'Staggered-stance dumbbell row'],
    equipment: ['Dumbbell', 'Box or low bench (hand support)'], difficulty: 'Advanced',
    muscles: { target: ['lats_r', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'biceps_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'triceps_l'] },
    cues: [
      { id: 'c1', phase: 'setup', text: 'Staggered stance, left foot forward, soft knees; hinge until the back is flat and about 30 degrees above level, left hand braced on a box or low bench. Heavy dumbbell in the right hand at full stretch.' },
      { id: 'c2', phase: 'pull', text: 'Breathe out and row hard: drive the elbow up and back past the ribs, dumbbell to the hip.' },
      { id: 'c3', phase: 'squeeze', text: 'Squeeze the shoulder blade back for a moment; chest stays square to the floor.' },
      { id: 'c4', phase: 'lower', text: 'Breathe in and lower under control to a full stretch, letting the shoulder blade reach forward.' },
      { id: 'c5', phase: 'reset', text: 'Re-brace and go straight into the next rep; finish the set, then switch sides.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Twisting the trunk open to heave the weight', fix: 'Allow only a little body English; keep the chest facing the floor.' },
      { id: 'm2', mistake: 'Rounding the lower back under a heavy load', fix: 'Brace, hinge from the hips and keep the spine long.' },
      { id: 'm3', mistake: 'Cutting the range short at the bottom', fix: 'Let the arm hang long and the shoulder blade reach forward every rep.' },
    ],
    prescription: { sets: '1-3', reps: '15-30 (classic Kroc rows are high-rep sets)', tempo: '1-0.5-2 (up, squeeze, down)', load: 'User-chosen heavy dumbbell; stop 1-2 reps short of failure (RIR 1-2)', frequency: '1-2 times a week', progression: 'Add reps, then load' },
    top: { checks: { stillJoints: ['ankle_r', 'ankle_l', 'pelvis', 'wrist_l'], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'trunkFlexion', min: 50, max: 75 } } },
  }],
  'dumbbell-bent-over-scapula-row': ['dumbbell-bent-over-row', {
    url: '', name: 'Dumbbell Bent Over Scapula Row',
    aliases: ['Bent-over scapular retraction', 'Dumbbell scap row', 'Straight-arm scapula row'],
    mechanics: 'Isolation (scapular retraction)', difficulty: 'Beginner',
    muscles: { target: ['rhomboids_midtrap*'], synergist: ['upper_traps*', 'post_deltoid*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'forearm_flexors*', 'core'] },
    cues: [
      { id: 'c1', phase: 'setup', text: 'Feet hip width, soft knees; hinge until the back is flat and about 40 degrees above the floor. Dumbbells hang from straight arms, palms facing in; let the shoulder blades slide apart.' },
      { id: 'c2', phase: 'pull', text: 'Breathe out and pinch the shoulder blades together; the arms stay straight and the dumbbells rise only a few centimetres.' },
      { id: 'c3', phase: 'squeeze', text: 'Hold the squeeze briefly; keep the shoulders away from the ears.' },
      { id: 'c4', phase: 'lower', text: 'Breathe in and let the shoulder blades glide apart slowly.' },
      { id: 'c5', phase: 'reset', text: 'Keep the hinge and the flat back; repeat.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Bending the elbows into a full row', fix: 'Keep the arms long; only the shoulder blades move.' },
      { id: 'm2', mistake: 'Shrugging toward the ears', fix: 'Squeeze back and slightly down, not up.' },
      { id: 'm3', mistake: 'Losing the hinge as you tire', fix: 'Brace and keep the trunk angle fixed; lighter dumbbells if needed.' },
    ],
    breathing: { pattern: 'Breathe out as the shoulder blades squeeze, breathe in as they release.', cadence: 'About 1 s squeeze, short hold, 2 s release' },
    prescription: { sets: '2-3', reps: '12-15', tempo: '1-0.5-2 (squeeze, hold, release)', load: 'Light to moderate dumbbells; the range is small, so choose a load you can control', frequency: '2-3 times a week', progression: 'Longer holds, then more load' },
  }],
  'dumbbell-unilateral-scapula-raise': ['dumbbell-lying-rear-delt-row', {
    url: '', name: 'Dumbbell Unilateral Scapula Raise',
    aliases: ['Prone one-arm scapular retraction', 'Dumbbell single-arm scap raise', 'Prone scapula raise'],
    mechanics: 'Isolation (scapular retraction)', difficulty: 'Beginner', laterality: 'Unilateral', authoredSide: 'right',
    muscles: { target: ['rhomboids_midtrap_r'], synergist: ['upper_traps_r', 'post_deltoid_r'], stabilizer: ['forearm_flexors_r', 'core'] },
    kinematics: [
      { measure: 'Bench and chest support', setup: '', peak: '', norm: 'Chest supported on the bench so the low back does not hold a hinge; the bench is high enough that the dumbbell hangs clear of the floor (clinical opinion)', sources: [] },
      { measure: 'Scapular retraction', setup: '', peak: '', norm: 'The shoulder blade moves through its own range only (a few cm of dumbbell travel); retraction trains the middle trapezius and rhomboids (clinical opinion)', sources: [] },
      { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Elbow stays straight (soft) the whole rep (clinical opinion)', sources: [] },
      { measure: 'Grip', setup: '', peak: '', norm: 'Neutral grip, palm facing the bench (clinical opinion)', sources: [] },
      { measure: 'Feet', setup: '', peak: '', norm: 'Legs straddle the bench, balls of the feet planted for balance (clinical opinion)', sources: [] },
      { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 1 s up, a short squeeze and 2 s down (clinical opinion)', sources: [] },
    ],
    cues: [
      { id: 'c1', phase: 'setup', text: 'Lie face down on a raised flat bench, chin just past the end, feet on the floor either side. Right arm hangs straight down with the dumbbell; let the shoulder blade slide forward.' },
      { id: 'c2', phase: 'pull', text: 'Breathe out and draw the right shoulder blade back toward the spine; the arm stays straight and the dumbbell rises a few centimetres.' },
      { id: 'c3', phase: 'squeeze', text: 'Hold the squeeze briefly without shrugging.' },
      { id: 'c4', phase: 'lower', text: 'Breathe in and let the shoulder blade glide forward slowly.' },
      { id: 'c5', phase: 'reset', text: 'Chest stays on the pad; repeat, then switch sides.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Bending the elbow into a row', fix: 'Keep the arm long; only the shoulder blade moves.' },
      { id: 'm2', mistake: 'Twisting the chest off the bench', fix: 'Keep both sides of the chest on the pad.' },
      { id: 'm3', mistake: 'Shrugging toward the ear', fix: 'Draw the shoulder blade back and slightly down.' },
    ],
    breathing: { pattern: 'Breathe out as the shoulder blade draws back, breathe in as it releases.', cadence: 'About 1 s up, short hold, 2 s down' },
    prescription: { sets: '2-3', reps: '12-15 each side', tempo: '1-0.5-2 (raise, hold, lower)', load: 'Light to moderate dumbbell; control the small range', frequency: '2-3 times a week', progression: 'Longer holds, then more load' },
  }],
  'dumbbell-bent-over-external-rotation': ['dumbbell-standing-external-rotation', {
    url: '', name: 'Dumbbell Bent Over External Rotation',
    aliases: ['Bent-over dumbbell external rotation', 'Bent-over 90/90 external rotation', 'Hinged dumbbell rotator cuff rotation'],
    laterality: 'Unilateral', authoredSide: 'right', equipment: ['Dumbbell'],
    muscles: { target: ['infraspinatus_r'], synergist: ['post_deltoid_r', 'rhomboids_midtrap_r'], stabilizer: ['lat_deltoid_r', 'upper_traps_r', 'spinal_extensors*', 'hamstrings*', 'core', 'forearm_extensors_r'] },
    dropKin: ['Plane'],
    kinNorm: { 'Shoulder abduction': 'Upper arm about 90 degrees from the trunk, out to the side, held still (clinical opinion)', 'External rotation': 'Forearm turns from hanging to about level with the back, without the elbow moving (clinical opinion)' },
    cues: [
      { id: 'c1', phase: 'setup', text: 'Soft knees, hinge until the back is flat and nearly level, left hand on the left thigh. Right upper arm straight out to the side, elbow bent 90 degrees, forearm hanging with a light dumbbell.' },
      { id: 'c2', phase: 'rotate', text: 'Breathe out and turn the forearm forward and up about the upper arm, until it points toward your head; the elbow stays where it is.' },
      { id: 'c3', phase: 'top', text: 'Pause with the forearm level with your back; shoulder blade gently set back.' },
      { id: 'c4', phase: 'lower', text: 'Breathe in and lower the forearm slowly back to hanging.' },
      { id: 'c5', phase: 'reset', text: 'Keep the hinge; repeat, then switch sides.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Letting the elbow drop toward the ribs', fix: 'Keep the upper arm out at 90 degrees; only the forearm moves.' },
      { id: 'm2', mistake: 'Swinging the dumbbell up', fix: 'Use a light weight and a slow, even tempo.' },
      { id: 'm3', mistake: 'Rounding the back in the hinge', fix: 'Brace on the thigh and keep the spine long.' },
    ],
    top: { checks: { stillJoints: ['ankle_r', 'ankle_l', 'pelvis', 'wrist_l'], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'trunkFlexion', min: 60, max: 80 } } },
  }],
  'dumbbell-incline-pullover': ['dumbbell-pullover', {
    url: '', name: 'Dumbbell Incline Pullover',
    aliases: ['Incline bench dumbbell pullover', 'Incline DB pullover', 'Low-incline pullover'],
    equipment: ['Dumbbell', 'Adjustable bench (low incline)'],
    cues: [
      { id: 'c1', phase: 'setup', text: 'Set the bench to a low incline. Sit back with the glutes in the seat, upper back and head on the pad, feet planted. Cup the top plate of one dumbbell in both palms over the chest, elbows softly bent.' },
      { id: 'c2', phase: 'lower', text: 'Breathe in and lower the dumbbell in an arc back past the head, keeping the elbow bend fixed and the ribs down.' },
      { id: 'c3', phase: 'bottom', text: 'Pause when the arms reach about the line of the back and you feel a stretch through the lats and chest.' },
      { id: 'c4', phase: 'pull', text: 'Breathe out and pull the dumbbell back over the chest along the same arc.' },
      { id: 'c5', phase: 'reset', text: 'Hold briefly over the chest; keep the lower back on the pad and repeat.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Bending and straightening the elbows (turning it into a triceps extension)', fix: 'Fix the elbow bend; move only at the shoulders.' },
      { id: 'm2', mistake: 'Arching the lower back off the pad at the stretch', fix: 'Brace and stop the arc where the ribs start to flare.' },
      { id: 'm3', mistake: 'Going too heavy into the stretch', fix: 'Use a load you can control at the bottom without shoulder pain.' },
    ],
  }],
  'barbell-incline-shoulders-press-inside-squat-cage': ['barbell-incline-shoulders-press', {
    url: '', name: 'Barbell Incline Shoulders Press (inside squat cage)',
    aliases: ['High-incline barbell press in a power rack', 'Cage incline shoulder press', 'Rack high-incline barbell press'],
    equipment: ['Barbell', 'Adjustable bench', 'Squat cage (power rack) with safeties'],
    cueText: { c1: 'Set the bench at about 60 degrees inside the cage, J-hooks on the rear uprights at about straight-arm height and the safeties just below the bottom position. Buttocks back in the seat, head and upper back on the pad, feet planted; overhand grip a little wider than the shoulders, unrack to straight arms over the shoulders.' },
    addMistake: [{ id: 'm5', mistake: 'Safeties set too low (or not at all)', fix: 'Set them a few cm below the bar at the top of the chest so a failed rep rests on them.' }],
  }],
  'barbell-dimel-deadlift': ['barbell-stiff-legged-deadlift', {
    url: '', name: 'Barbell Dimel Deadlift',
    aliases: ['Dimel deadlift', 'Barbell Dimel', 'Speed partial Romanian deadlift'],
    retime: { setup: [0, 0.5], lower: [0.5, 1.3], bottom: [1.3, 1.4], rise: [1.4, 1.9], reset: [1.9, 2.6] },
    kinNorm: {
      'Hip flexion': 'Partial hip hinge: the bar travels only to just below the knees, keeping constant tension on the glutes and hamstrings (common coaching for the Dimel deadlift)',
      'Knee flexion': 'Soft knees, about 15-25 degrees at the bottom (common coaching)',
      'Trunk inclination': 'Trunk well above horizontal at the bottom, back flat (common coaching)',
      'Tempo': 'Fast and continuous: quick hinge down, explosive hip extension, no pause (common coaching)',
    },
    cues: [
      { id: 'c1', phase: 'setup', text: 'Stand tall, feet hip width, bar against the thighs, overhand grip just outside the legs, arms straight, knees soft.' },
      { id: 'c2', phase: 'lower', text: 'Push the hips back fast and slide the bar down the thighs with a flat back.' },
      { id: 'c3', phase: 'bottom', text: 'Turn around just below the knees; no pause and no bounce.' },
      { id: 'c4', phase: 'rise', text: 'Snap the hips forward explosively to stand tall, the bar brushing the legs.' },
      { id: 'c5', phase: 'reset', text: 'Squeeze the glutes at the top without leaning back and go straight into the next rep.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Squatting the weight down', fix: 'Hips go back, knees stay soft; this is a hinge.' },
      { id: 'm2', mistake: 'Losing the flat back as the pace rises', fix: 'Speed only as fast as you can keep the spine neutral.' },
      { id: 'm3', mistake: 'Going too deep', fix: 'Stop just below the knees and reverse.' },
      { id: 'm4', mistake: 'Leaning back at lockout', fix: 'Finish tall with the glutes, ribs down.' },
    ],
    prescription: { frequency: '1-2 times a week', rest: '1.5-2 minutes between sets', sets: '2-4', reps: '15-20, fast', tempo: 'About 0.8 s down, no pause, 0.5 s up', load: 'Light to moderate barbell (well under your Romanian deadlift load); keep every rep fast and flat-backed.', progression: 'Add reps, then 2.5 kg.' },
  }],
  'barbell-hang-clean-high-pull': ['barbell-hang-power-clean', {
    url: '', name: 'Barbell Hang Clean High Pull',
    aliases: ['Hang clean high pull', 'Barbell hang high pull', 'Clean-grip hang high pull'],
    retime: { setup: [0, 0.6], dip: [0.6, 1.3], clean: [1.3, 1.75], stand: [1.75, 2.35], lower: [2.35, 3.9] },
    kinematics: [
      { measure: 'Start', setup: '', peak: '', norm: 'Hang position just above the knees: shoulders over the bar, back flat (NSCA power clean guide)', sources: [] },
      { measure: 'High pull', setup: '', peak: '', norm: 'Triple extension, then the elbows pull high and out with the bar close to the body to about the lower chest; no catch (common coaching); hang pulling derivatives change the power profile (Suchomel 2014)', sources: ['suchomel2014'] },
      { measure: 'Grip', setup: '', peak: '', norm: 'Overhand clean grip, just outside the thighs (clinical opinion)', sources: [] },
      { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled dip, explosive second pull (clinical opinion)', sources: [] },
    ],
    cues: [
      { id: 'c1', phase: 'setup', text: 'Stand tall, overhand grip just outside the thighs, arms long, feet hip width.' },
      { id: 'c2', phase: 'dip', text: 'Push the hips back and slide the bar to just above the knees; shoulders over the bar, back flat.' },
      { id: 'c3', phase: 'clean', text: 'Jump: drive the hips through, rise onto the toes and shrug, then keep pulling with the elbows high and out, bar close to the body.' },
      { id: 'c4', phase: 'stand', text: 'Bar at the lower chest, elbows above the wrists; heels come down. No catch.' },
      { id: 'c5', phase: 'lower', text: 'Lower the bar to the thighs under control and stand tall for the next rep.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Pulling early with the arms', fix: 'Arms stay long until the hips and legs have finished the jump.' },
      { id: 'm2', mistake: 'Letting the bar swing away from the body', fix: 'Keep it brushing the thighs and close to the shirt.' },
      { id: 'm3', mistake: 'Leaning back hard at the top', fix: 'Finish tall over the feet; the elbows do the last part.' },
      { id: 'm4', mistake: 'Rounding the back in the hang', fix: 'Chest up, shoulders over the bar, flat back.' },
    ],
  }],
  'barbell-shoulder-grip-upright-row': ['dumbbell-upright-row', {
    url: '', name: 'Barbell Shoulder Grip Upright Row',
    aliases: ['Shoulder-width barbell upright row', 'Barbell upright row (shoulder-width grip)', 'Medium-grip upright row'],
    equipment: ['Barbell'],
    cueText: {
      c1: 'Stand tall, feet about hip width, knees soft, ribs down. Overhand grip about shoulder width, bar hanging against the thighs.',
      c2: 'Breathe out and lead with the elbows: pull the bar straight up close to the body.',
      c3: 'Stop with the elbows at about shoulder height, above the wrists, bar at the lower chest. Do not shrug to the ears.',
      c4: 'Lower under control in about 2 s, bar close to the body.',
      c5: 'Arms long, bar on the thighs; reset and repeat.',
    },
  }],
  'landmine-kneeling-180s': ['landmine-180', {
    url: '', name: 'Landmine Kneeling 180s',
    aliases: ['Kneeling landmine 180', 'Tall-kneeling landmine rainbow', 'Kneeling landmine rotation'],
    equipment: ['Landmine (barbell in a floor pivot)', 'Weight plate', 'Mat or pad (knees)'],
    cueText: {
      c1: "Kneel tall on a pad facing the landmine, knees about hip width, toes tucked, glutes squeezed; hold the end of the bar in both hands at arm's length in front of the chest.",
      c2: 'Breathe out and sweep the bar down to the outside of the right hip, turning the chest with it while the hips stay nearly square; bring it back up through the middle.',
      c4: 'Arms stay long; stay tall on the knees and let the trunk do the turning.',
    },
    mistakes: [
      { id: 'm1', mistake: 'Bending the elbows', fix: 'Keep the arms long; the bar travels on a wide arc.' },
      { id: 'm2', mistake: 'Sitting back toward the heels', fix: 'Squeeze the glutes and keep the hips over the knees.' },
      { id: 'm3', mistake: 'Rushing and letting the bar pull you', fix: 'Control the bar down and stop it at the hip.' },
      { id: 'm4', mistake: 'Rounding or side-bending to reach', fix: 'Stay tall with the chest up; shorten the arc if needed.' },
    ],
    kinNorm: { 'Trunk rotation': 'Shoulders turn about 25-45 degrees each way; kneeling limits the hip contribution, so the trunk and obliques do more; control the speed under axial torque (Marshall 2010, clinical opinion)' },
    top: { checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 0, max: 35 }, floorTolerance: 0.5 } },
  }],
  'landmine-shoulder-to-shoulder-press': ['landmine-180', {
    url: '', name: 'Landmine Shoulder To Shoulder Press',
    aliases: ['Landmine rainbow press', 'Landmine shoulder-to-shoulder', 'Two-hand landmine arc press'],
    bodyPart: 'Shoulders', secondaryBodyParts: ['Arms (triceps)', 'Core (obliques)', 'Chest (upper)'],
    mechanics: 'Compound (shoulder and elbow, with trunk rotation)',
    muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'pec*', 'serratus*', 'upper_traps*'], stabilizer: ['obliques*', 'core', 'spinal_extensors*', 'glute_med*', 'forearm_flexors*'] },
    labels: { setup: 'Bar pressed up', right: 'Down to the right shoulder and press', left: 'Down to the left shoulder and press', reset: 'Bar overhead' },
    cues: [
      { id: 'c1', phase: 'setup', text: 'Stand facing the landmine, feet about shoulder width, glutes and abs braced; hold the end of the bar in both hands, pressed up and forward over the middle.' },
      { id: 'c2', phase: 'right', text: 'Breathe in and lower the bar end in an arc to the front of the right shoulder, chest turning slightly with it; breathe out and press it back up over the middle.' },
      { id: 'c3', phase: 'left', text: 'Lower it to the front of the left shoulder the same way and press back up.' },
      { id: 'c4', phase: 'reset', text: 'Hips stay square and the ribs down; the arms and the upper trunk do the work.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Arching the lower back to press', fix: 'Squeeze the glutes and keep the ribs down.' },
      { id: 'm2', mistake: 'Spinning the hips with the bar', fix: 'Feet planted, hips square; only the chest turns a little.' },
      { id: 'm3', mistake: 'Dropping the bar fast onto the shoulder', fix: 'Control the arc down; stop just in front of the shoulder.' },
      { id: 'm4', mistake: 'Letting the elbows flare high at the shoulder', fix: 'Keep the elbows under the bar end, a little in front of the body.' },
    ],
    kinematics: [
      { measure: 'Trunk rotation', setup: '', peak: '', norm: 'Small chest turn toward each shoulder; hips square (common coaching)', sources: [] },
      { measure: 'Bar arc', setup: '', peak: '', norm: 'The bar end travels on the sphere of the bar about the pivot, from over the midline down to the front of each shoulder (geometry)', sources: [] },
      { measure: 'Arms', setup: '', peak: '', norm: 'Arms nearly straight at the top, elbows bent with the hands at the shoulder (common coaching)', sources: [] },
      { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 1 s down and 1 s up (clinical opinion)', sources: [] },
    ],
    breathing: { pattern: 'Breathe in as the bar comes down to a shoulder, breathe out as you press it back up.', cadence: 'About 1 s down, 1 s up each side' },
    prescription: { sets: '2-4', reps: '6-10 each side (alternating)', tempo: '1-0-1-0', frequency: '1-2 times a week', load: 'User-chosen plate on the sleeve; leave 2-3 reps in reserve.', progression: 'Add reps, then a heavier plate.' },
  }],
  'ez-bar-california-skullcrusher': ['barbell-jm-bench-press', {
    url: '', name: 'EZ Bar California Skullcrusher',
    aliases: ['California skull crusher', 'EZ bar California press', 'EZ bar JM-style skull crusher'],
    equipment: ['EZ curl bar', 'Flat bench'],
    cueText: {
      c1: 'Lie on a flat bench, feet planted. Hold an EZ bar overhand on the inner cambers (close grip) over the shoulders, arms straight, elbows tucked and pointing toward the feet.',
      c2: 'Breathe in and bend the elbows while they travel down toward the feet, so the bar comes back toward the chin and throat (half skull crusher, half close-grip press).',
      c3: 'Bar a few centimetres above the chin / top of the chest, elbows pointing toward the feet; no contact with the face or throat.',
    },
    kinNorm: { 'Grip width': 'Close grip on the inner cambers of an EZ bar; the camber puts the wrists in a semi-pronated position, and narrow grips raised triceps activity (Saeterbakken 2021)' },
  }],
  'barbell-zercher-bulgarian-split-squat': ['dumbbell-bulgarian-split-squat', {
    url: '', name: 'Barbell Zercher Bulgarian Split Squat',
    aliases: ['Zercher Bulgarian split squat', 'Zercher rear-foot-elevated split squat', 'Barbell Zercher RFESS'],
    equipment: ['Barbell', 'Flat bench'], difficulty: 'Advanced',
    muscles: { target: ['quads*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*', 'calves*', 'biceps*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'hip_flexors*', 'upper_traps*', 'rhomboids_midtrap*'] },
    cueText: {
      c1: 'Laces of the back foot on the bench, front foot about a leg length ahead; barbell cradled in the crooks of the elbows, hands clasped in front of the chest, elbows in, trunk tall.',
      c3: 'Front thigh about parallel to the floor, chest tall, bar held tight in the elbows.',
    },
    addMistake: [{ id: 'm5', mistake: 'Letting the bar drag the chest forward', fix: 'Squeeze the bar into the body, keep the elbows in and the upper back tight; go lighter if the trunk folds.' }],
    addKin: { measure: 'Zercher hold', setup: '', peak: '', norm: 'Bar in the elbow crooks, elbows bent, hands clasped in front of the chest (common coaching; clinical opinion)', sources: [] },
  }],
  'trap-bar-overhead-press': ['standing-dumbbell-overhead-press', {
    url: '', name: 'Trap Bar Overhead Press',
    aliases: ['Hex bar overhead press', 'Trap bar shoulder press', 'Neutral-grip trap bar press'],
    equipment: ['Trap (hex) bar'],
    labels: { setup: 'Handles at the shoulders', reset: 'Brace at the shoulders' },
    cueText: {
      c1: 'Stand tall inside the trap bar frame, feet about hip width, knees soft, ribs down. Handles at shoulder height, palms facing in, elbows under the wrists and a little in front.',
      c2: 'Breathe out and press straight up; keep the frame level, the ribs down and the glutes tight.',
      c3: 'Arms nearly straight overhead, handles over the shoulders, head through.',
      c4: 'Lower in about 2 s back to shoulder height, frame level.',
    },
    kinNorm: { 'Plane of elevation': 'The neutral grip keeps the elbows a little in front of the body (scapular plane; clinical opinion)' },
    addMistake: [{ id: 'm5', mistake: 'Letting one end of the frame tip', fix: 'Press evenly with both hands and keep the bar level; go lighter until it is steady.' }],
  }],
  'barbell-lying-biceps-curl': ['dumbbell-lying-biceps-curl', {
    url: '', name: 'Barbell Lying Biceps Curl',
    aliases: ['Floor barbell curl', 'Supine barbell curl', 'Lying floor curl'],
    equipment: ['Barbell', 'Mat'],
    labels: { setup: 'On the back, bar over the hips' },
    kinematics: [
      { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Elbow range of a barbell curl is about 117-123 degrees (Marcolin 2018); lying on the floor the start is limited by the bar clearing the hips', sources: ['marcolin2018'] },
      { measure: 'Forearm rotation', setup: '', peak: '', norm: 'The supinated grip gave the highest biceps activity in the lifting phase (Coratella 2023)', sources: ['coratella2023'] },
      { measure: 'Upper arm', setup: '', peak: '', norm: 'Upper arms rest on the floor beside the trunk, so the shoulders cannot help (clinical opinion)', sources: [] },
      { measure: 'Lying position', setup: '', peak: '', norm: 'Back and head on the mat, knees bent, feet flat (clinical opinion)', sources: [] },
      { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 1 s up and 2-3 s down (clinical opinion); biceps activity was lower while lowering than lifting at the same load (Oliveira 2009)', sources: ['oliveira2009'] },
    ],
    cues: [
      { id: 'c1', phase: 'setup', text: 'Lie on your back on a mat, knees bent, feet flat. Upper arms on the floor beside the body, underhand grip about shoulder width, bar just above the hips.' },
      { id: 'c2', phase: 'lift', text: 'Breathe out and curl the bar up over the chest; the elbows stay on the floor.' },
      { id: 'c3', phase: 'top', text: 'Squeeze at the top with the forearms just past vertical.' },
      { id: 'c4', phase: 'lower', text: 'Breathe in and lower slowly until the bar is just above the hips.' },
      { id: 'c5', phase: 'reset', text: 'Pause without resting the bar on the body, then repeat.' },
    ],
    mistakes: [
      { id: 'm1', mistake: 'Lifting the elbows off the floor', fix: 'Keep the upper arms pressed into the mat; only the forearms move.' },
      { id: 'm2', mistake: 'Resting the bar on the hips between reps', fix: 'Stop just above the hips to keep the biceps working.' },
      { id: 'm3', mistake: 'Curling the wrists', fix: 'Keep the wrists straight in line with the forearms.' },
      { id: 'm4', mistake: 'Arching the lower back', fix: 'Keep the back flat on the mat, feet planted.' },
    ],
    top: { checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 80, max: 100 }, floorTolerance: 0.5 } },
  }],
};

const ids = process.argv.slice(2);
for (const [id, [base, over]] of Object.entries(SPECS)) {
  if (ids.length && !ids.includes(id)) continue;
  derive(base, id, over);
  console.log(`meta ${id} <- ${base}`);
}
module.exports = { SPECS, STOP, ILLU };
