// Batch 8, package b8-45: metadata generator. Each spec derives build/meta/<id>.json from the meta of the closest
// existing module (same author engine, so phases, timeline and kinematics rows line up; build/families/b7-12.js derive),
// then rewrites the names, reference, muscles, cues and mistakes. The outside reference is a movement reference only: the pages could
// not be read here, so every movement follows the exercise name and standard coaching.
// Run `node build/families/b8-45-meta.js [id ...]`; the authors fill the measured kinematics rows.
const { derive } = require('./b7-12');
const GV = (kind, n, slug) => '';
const A = (n, slug) => GV('animated-gifs', n, slug), VD = (n, slug) => GV('videos', n, slug);

// spec: [baseId, { url, name, aliases, cues: [text per base cue, in order], mistakes: [[m, fix]], ...exercise fields }]
function make(id, [baseId, s]) {
  const base = require(`../meta/${baseId}.json`).exercise;
  const over = Object.assign({}, s);
  if (s.cues) over.cues = base.cues.map((c, i) => ({ id: c.id, phase: c.phase, text: s.cues[i] || c.text }));
  if (s.mistakes) over.mistakes = s.mistakes.map(([m, f], i) => ({ id: `m${i + 1}`, mistake: m, fix: f }));
  if (s.safety) over.safety = Object.assign({}, base.safety, s.safety);
  return derive(baseId, id, over);
}

const CURL_M = { target: ['biceps*'], synergist: ['forearm_extensors*'], stabilizer: ['forearm_flexors*', 'ant_deltoid*', 'core'] };
const REV_M = { target: ['forearm_extensors*', 'biceps*'], synergist: [], stabilizer: ['forearm_flexors*', 'ant_deltoid*', 'core'] };
const SPECS = {
  'dumbbell-revers-grip-biceps-curl': ['dumbbell-biceps-curl', {
    url: A(1883, 'dumbbell-revers-grip-biceps-curl'), name: 'Dumbbell Reverse grip Biceps Curl',
    aliases: ['Dumbbell reverse curl', 'Overhand dumbbell curl', 'Pronated-grip dumbbell curl'], bodyPart: 'Forearms (brachioradialis) and upper arms', secondaryBodyParts: ['Upper arms (biceps, brachialis)'],
    muscles: REV_M,
    cues: ['Stand tall, feet hip width, a dumbbell in each hand with an overhand grip: palms facing back against the front of the thighs.',
      'Breathe out and curl both dumbbells up with the knuckles leading, elbows by your sides; the palms stay facing down.',
      'Pause near the shoulders with the wrists straight, knuckles up.',
      'Breathe in and lower slowly, 2-3 s, to straight arms, keeping the overhand grip.',
      'Arms straight, shoulders down, repeat.'],
    mistakes: [['Wrists bending down as the weight rises', 'Keep the knuckles in line with the forearms; go lighter than for a normal curl.'], ['Swinging the hips to start the lift', 'Stand tall and brace; only the forearms move.'],
      ['Elbows drifting forward', 'Keep the elbows pinned beside the ribs.'], ['Turning the palms up during the lift', 'Keep the overhand grip all the way up and down.']],
  }],
  'dumbbell-seated-reverse-grip-biceps-curl': ['seated-dumbbell-curl', {
    url: A(9930, 'dumbbell-seated-reverse-grip-biceps-curl'), name: 'Dumbbell Seated Reverse Grip Biceps Curl',
    aliases: ['Seated dumbbell reverse curl', 'Seated overhand dumbbell curl', 'Seated pronated curl'], bodyPart: 'Forearms (brachioradialis) and upper arms', secondaryBodyParts: ['Upper arms (biceps, brachialis)'],
    muscles: { target: ['forearm_extensors*', 'biceps*'], synergist: [], stabilizer: ['forearm_flexors*', 'ant_deltoid*', 'spinal_extensors*', 'core'] },
    cues: ['Sit tall on the end of a flat bench, feet flat, a dumbbell in each hand hanging beside the bench, palms facing back (overhand grip).',
      'Breathe out and curl both dumbbells up, knuckles leading, elbows by your sides.',
      'Pause near the shoulders, wrists straight, knuckles up.',
      'Breathe in and lower slowly to straight arms, keeping the palms down.',
      'Sit tall, shoulders down, repeat.'],
    mistakes: [['Leaning back to lift the weight', 'Sit tall; use a lighter dumbbell than for a normal curl.'], ['Wrists bending down', 'Keep the knuckles in line with the forearms.'],
      ['Elbows drifting forward', 'Keep the elbows beside the ribs.'], ['Dropping the dumbbells', 'Take 2-3 s on the way down.']],
  }],
  'dumbbell-single-spider-curl-with-chest-support': ['dumbbell-spider-curl', {
    url: A(10053, 'dumbbell-single-spider-curl-with-chest-support'), name: 'Dumbbell Single Spider Curl with Chest Support',
    aliases: ['One-arm spider curl', 'Single-arm chest-supported spider curl', 'Unilateral incline spider curl'], laterality: 'Unilateral', authoredSide: 'right',
    muscles: { target: ['biceps_r'], synergist: ['forearm_extensors_r'], stabilizer: ['forearm_flexors_r', 'ant_deltoid_r', 'rhomboids_midtrap_r', 'core'] },
    cues: ['Set the back pad low and lie chest-down high on it, shoulders at the top edge; one dumbbell in the right hand hanging straight down, palm forward; the left arm hangs relaxed.',
      'Breathe out and curl the dumbbell up; the upper arm stays vertical.',
      'Squeeze at the top; the chest stays on the pad.',
      'Breathe in and lower slowly to a straight arm.',
      'Finish the set, then switch arms.'],
    mistakes: [['Lifting the chest off the pad', 'Keep the chest on the pad; lighter dumbbell.'], ['Swinging the upper arm forward', 'Keep the upper arm vertical; only the forearm moves.'],
      ['Cutting the bottom short', 'Straighten the elbow fully each rep.']],
  }],
  'dumbbell-rotational-grip-bench-press': ['dumbbell-incline-twist-press', {
    url: A(12351, 'dumbbell-rotational-grip-bench-press'), name: 'Dumbbell Rotational Grip Bench Press',
    aliases: ['Rotating dumbbell bench press', 'Dumbbell twisting bench press', 'Dumbbell rotational bench press', 'Neutral-to-pronated dumbbell press'], equipment: ['Dumbbell', 'Flat bench'],
    cues: ['Lie on a flat bench, feet planted, dumbbells pressed up over the shoulders with the palms toward your feet.',
      'Breathe in and lower the dumbbells, turning the palms to face each other as they reach the chest; elbows tucked.',
      'Pause beside the chest with a neutral grip.',
      'Breathe out and press up, turning the palms back toward your feet.',
      'Arms straight over the shoulders, shoulder blades set; repeat.'],
    mistakes: [['Turning the grip abruptly at one point', 'Make the turn smooth through the whole range.'], ['Elbows flaring wide at the bottom', 'Keep the elbows about 30 degrees from the ribs.'],
      ['Bouncing off the chest', 'Pause briefly at the bottom.'], ['Feet or hips lifting', 'Feet planted, glutes on the bench.']],
  }],
  'dumbbell-biceps-carry': ['dumbbell-farmers-carry', {
    url: VD(25940, 'dumbbell-biceps-carry'), name: 'Dumbbell Biceps Carry', aliases: ['Curl-hold carry', 'Dumbbell 90-degree curl carry', 'Bottoms-up curl walk'], bodyPart: 'Upper arms (biceps) and trunk',
    muscles: { target: ['biceps*', 'forearm_flexors*', 'core'], synergist: ['forearm_extensors*', 'ant_deltoid*', 'glute_med*', 'quads*'], stabilizer: ['obliques*', 'upper_traps*', 'spinal_extensors*', 'calves*'] },
    cues: ['Curl both dumbbells to a half curl: elbows by your sides at about 90 degrees, palms up, forearms level.',
      'Walk with short, controlled steps; hold the curl still and stay tall.',
      'Stop with the feet together, keep the elbows at 90 degrees, then lower the dumbbells.'],
    mistakes: [['Elbows drifting forward or dropping', 'Keep the elbows beside the ribs at 90 degrees.'], ['Leaning back', 'Stay tall with the ribs over the pelvis.'], ['Wrists bending back', 'Keep the wrists straight.']],
  }],
  'dumbbell-front-rack-carry': ['dumbbell-farmers-carry', {
    url: VD(25654, 'dumbbell-front-rack-carry'), name: 'Dumbbell Front Rack Carry', aliases: ['Dumbbell rack walk', 'Front-racked dumbbell carry', 'Double dumbbell rack carry'], bodyPart: 'Core and upper back',
    muscles: { target: ['core', 'obliques*', 'upper_traps*'], synergist: ['ant_deltoid*', 'biceps*', 'forearm_flexors*', 'glute_med*', 'quads*'], stabilizer: ['spinal_extensors*', 'rhomboids_midtrap*', 'calves*'] },
    cues: ['Clean the dumbbells to the shoulders: ends resting on the front of the shoulders, palms facing each other, elbows forward and down.',
      'Walk with short, controlled steps; ribs down, stay tall, elbows in front.',
      'Stop with the feet together, stay tall, then lower the dumbbells under control.'],
    mistakes: [['Leaning back under the load', 'Brace and keep the ribs stacked over the pelvis.'], ['Elbows flaring out', 'Keep the elbows in front, under the dumbbells.'], ['Holding the breath', 'Brace and take short breaths behind the brace.']],
  }],
  'dumbbell-high-low-carry': ['dumbbell-overhead-carry', {
    url: A(6725, 'dumbbell-high-low-carry'), name: 'Dumbbell High Low Carry', aliases: ['Offset overhead and suitcase carry', 'Dumbbell high-low walk', 'Mixed carry'],
    muscles: { target: ['core', 'obliques*', 'lat_deltoid_r', 'upper_traps*'], synergist: ['triceps_r', 'forearm_flexors*', 'glute_med*'], stabilizer: ['spinal_extensors*', 'rhomboids_midtrap_r', 'quads*', 'calves*'] },
    cues: ['Press one dumbbell overhead in the right hand (biceps by the ear) and hold the other at your left side, arm long.',
      'Walk with controlled steps; stay tall and level, no lean toward the low side.',
      'Stop with the feet together, lower the overhead dumbbell, then switch hands.'],
    mistakes: [['Leaning toward the low dumbbell', 'Keep the shoulders and hips level.'], ['Overhead arm drifting forward', 'Keep the dumbbell stacked over the shoulder, biceps by the ear.'], ['Arching the lower back', 'Ribs down, brace.']],
  }],
  'dumbbell-bench-dip-with-legs-elevated': ['dumbbell-bench-dip', {
    url: A(10910, 'dumbbell-bench-dip-with-legs-elevated'), name: 'Dumbbell Bench Dip with Legs Elevated', aliases: ['Weighted feet-elevated bench dip', 'Loaded bench dip, feet on a bench', 'Two-bench dip with a dumbbell'],
    equipment: ['Two flat benches', 'Dumbbell (on the lap)'], difficulty: 'Advanced',
    cues: ['Hands on the edge of one bench beside the hips, fingers forward; heels on a second bench in front, legs long, knees soft; a dumbbell across the thighs; arms straight.',
      'Breathe in and bend the elbows straight back, lowering the hips close to the bench.',
      'Stop when the upper arms are about parallel to the floor; shoulders down, chest open.',
      'Breathe out and push through the palms to straighten the arms.',
      'Arms straight but not locked; the dumbbell stays still; repeat.'],
    mistakes: [['Going too deep', 'Stop at upper arms about parallel to the floor.'], ['Shoulders rolling forward', 'Keep the shoulders down and back, chest open.'], ['Hips drifting away from the bench', 'Keep the back close to the bench edge.'], ['Elbows flaring out', 'Bend the elbows straight back.']],
  }],

  'dumbbell-kneeling-bicep-curl-exercise-ball': ['dumbbell-biceps-curl', {
    url: A(3597, 'dumbbell-kneeling-bicep-curl-exercise-ball'), name: 'Dumbbell Kneeling Bicep Curl Exercise Ball', aliases: ['Kneeling stability ball curl', 'Swiss ball kneeling dumbbell curl', 'Tall-kneeling curl on a ball'],
    equipment: ['Dumbbell', 'Stability ball (65 cm)'], difficulty: 'Advanced', bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Core (balance)'],
    muscles: { target: ['biceps*'], synergist: ['forearm_extensors*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'spinal_extensors*', 'forearm_flexors*', 'ant_deltoid*'] },
    cues: ['Kneel tall on top of the ball, shins and knees on the ball, hips extended, trunk upright; a dumbbell in each hand, palms forward. Learn the balance first next to a wall or a partner.',
      'Breathe out and curl both dumbbells up slowly, elbows by your sides; keep the hips and trunk still.',
      'Squeeze at the top without leaning back.',
      'Breathe in and lower slowly to straight arms, keeping your balance.',
      'Stay tall with the glutes and abs braced; repeat.'],
    mistakes: [['Sitting back onto the heels', 'Keep the hips pushed forward and the glutes squeezed.'], ['Swinging the dumbbells', 'Move slowly; a fast curl throws you off the ball.'],
      ['Leaning back at the top', 'Keep the ribs over the pelvis.'], ['Trying it heavy', 'Use light dumbbells: balance, not load, limits this curl.']],
    safety: { cautions: ['Advanced balance exercise: practise kneeling on the ball without weights first, on a soft floor, away from hard edges; drop the dumbbells to the sides if you lose balance.', 'Stop if sharp pain, numbness or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'] },
  }],
  'dumbbell-bicep-curl-on-exercise-ball-with-leg-raised': ['dumbbell-biceps-curl', {
    url: A(3589, 'dumbbell-bicep-curl-on-exercise-ball-with-leg-raised'), name: 'Dumbbell Bicep Curl on Exercise Ball with Leg Raised', aliases: ['Seated ball curl, one leg raised', 'Single-leg stability ball curl', 'Swiss ball seated curl with leg extension'],
    equipment: ['Dumbbell', 'Stability ball (55 cm)'], difficulty: 'Intermediate', bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Core (balance)', 'Hip flexors'],
    muscles: { target: ['biceps*'], synergist: ['forearm_extensors*'], stabilizer: ['core', 'obliques*', 'hip_flexors_r', 'quads_r', 'glute_med_l', 'forearm_flexors*', 'ant_deltoid*'] },
    cues: ['Sit tall on the top of the ball, left foot flat, right leg lifted straight out in front at about seat height; a dumbbell in each hand, palms forward.',
      'Breathe out and curl both dumbbells up, elbows by your sides; keep the raised leg still.',
      'Squeeze at the top; stay tall over the ball.',
      'Breathe in and lower slowly to straight arms.',
      'Keep the leg up and the trunk still; finish the set, then switch legs.'],
    mistakes: [['Letting the raised leg drop', 'Keep the thigh level and the knee straight.'], ['Rolling the ball', 'Brace and keep the hips still over the ball.'], ['Swinging the dumbbells', 'Curl slowly with the elbows by the sides.']],
  }],
  'dumbbell-biceps-curl-v-sit-on-bosu-ball': ['dumbbell-biceps-curl', {
    url: A(3593, 'dumbbell-biceps-curl-v-sit-on-bosu-ball'), name: 'Dumbbell Biceps Curl V Sit on Bosu Ball', aliases: ['Bosu V-sit curl', 'V-sit dumbbell curl on a bosu', 'Balance V-sit biceps curl'],
    equipment: ['Dumbbell', 'Bosu ball'], difficulty: 'Advanced', bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Core (abdominals, hip flexors)'],
    muscles: { target: ['biceps*', 'core'], synergist: ['forearm_extensors*', 'hip_flexors*'], stabilizer: ['obliques*', 'quads*', 'forearm_flexors*', 'ant_deltoid*'] },
    cues: ['Sit on the top of the bosu dome, lean back about 40 degrees with a long spine and lift both feet, knees bent (V-sit); a dumbbell in each hand, palms up, arms long.',
      'Breathe out and curl both dumbbells toward the shoulders; keep the V-sit still.',
      'Squeeze at the top; chest up, feet off the floor.',
      'Breathe in and lower slowly to straight arms.',
      'Hold the balance and repeat.'],
    mistakes: [['Rounding the lower back', 'Lift the chest and keep the spine long.'], ['Feet tapping down for balance', 'Bend the knees more or touch the heels lightly until the balance comes.'], ['Swinging the dumbbells', 'Curl slowly; the V-sit stays still.']],
  }],

  'dumbbell-one-leg-fly-on-exercise-ball': ['dumbbell-fly', {
    url: A(3064, 'dumbbell-one-leg-fly-on-exercise-ball'), name: 'Dumbbell One Leg Fly on Exercise Ball', aliases: ['Single-leg stability ball fly', 'Swiss ball one-leg dumbbell fly', 'Ball bridge fly, one leg raised'],
    equipment: ['Dumbbell', 'Stability ball (55 cm)'], difficulty: 'Advanced', laterality: 'Bilateral arms, one leg raised', authoredSide: 'right',
    muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'biceps*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'hamstrings_l', 'glute_med*', 'hip_flexors_r', 'forearm_flexors*'] },
    cues: ['Upper back on the ball, hips lifted level with the shoulders and knees, left foot flat; lift the right leg straight in line with the body. Dumbbells over the chest, palms facing, elbows softly bent.',
      'Breathe in and open the arms in a wide arc, elbows fixed, until the upper arms are about level with the shoulders; hips stay up.',
      'Pause in the stretch without letting the hips drop or the ball roll.',
      'Breathe out and sweep the dumbbells back up along the same arc.',
      'Squeeze over the chest; keep the raised leg still; finish the set, then switch legs.'],
    mistakes: [['Hips sagging', 'Squeeze the glute of the planted leg and keep the hips level.'], ['Straightening or bending the elbows during the arc', 'Keep the same soft bend all the way.'],
      ['Dropping the arms too low', 'Stop with the upper arms about level with the shoulders.'], ['Raised leg drifting', 'Keep it straight and in line with the body.']],
    safety: { cautions: ['Advanced balance: learn the two-foot ball fly first and use light dumbbells.', 'Stop if sharp pain, numbness or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'] },
  }],
  'dumbbell-hammer-press-on-exercise-ball': ['dumbbell-lying-hammer-press', {
    url: VD(21517, 'dumbbell-hammer-press-on-exercise-ball'), name: 'Dumbbell Hammer Press on Exercise Ball', aliases: ['Stability ball neutral-grip press', 'Swiss ball hammer press', 'Ball bridge dumbbell hammer press'],
    equipment: ['Dumbbell', 'Stability ball (55 cm)'], difficulty: 'Intermediate',
    muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'obliques*', 'forearm_flexors*'] },
    cues: ['Upper back on the ball, hips lifted level with the knees, feet flat about hip width; dumbbells pressed up over the shoulders, palms facing each other.',
      'Breathe in and lower the dumbbells beside the chest, elbows tucked close to the ribs; hips stay up.',
      'Pause just outside the chest.',
      'Breathe out and press straight up over the shoulders.',
      'Arms straight but not locked; keep the glutes squeezed; repeat.'],
    mistakes: [['Hips dropping during the press', 'Squeeze the glutes and keep the hips level with the knees.'], ['Elbows flaring wide', 'Keep the elbows tucked; the neutral grip helps.'], ['Rolling on the ball', 'Feet planted, press evenly with both arms.']],
  }],
  'exercise-ball-supine-triceps-extension': ['dumbbell-skull-crusher', {
    url: A(3758, 'exercise-ball-supine-triceps-extension'), name: 'Exercise Ball Supine Triceps Extension', aliases: ['Stability ball lying triceps extension', 'Swiss ball dumbbell skull crusher', 'Ball bridge triceps extension'],
    equipment: ['Dumbbell', 'Stability ball (55 cm)'], difficulty: 'Intermediate',
    muscles: { target: ['triceps*'], synergist: [], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'ant_deltoid*', 'forearm_flexors*'] },
    cues: ['Upper back and head supported on the ball, hips lifted level with the knees, feet flat; dumbbells held straight up over the shoulders, palms facing each other.',
      'Breathe in and bend only the elbows, lowering the dumbbells back beside the head; upper arms stay vertical.',
      'Pause with the dumbbells beside the head.',
      'Breathe out and straighten the elbows back over the shoulders.',
      'Keep the hips up and the upper arms still; repeat.'],
    mistakes: [['Upper arms swinging back and forth', 'Keep the elbows pointing at the ceiling; only the forearms move.'], ['Hips sagging', 'Squeeze the glutes and keep the hips level.'], ['Elbows flaring out', 'Keep the elbows about shoulder width.']],
  }],

  'dumbbell-step-up-single-leg-balance-with-bicep-curl': ['dumbbell-step-up', {
    url: VD(21347, 'dumbbell-step-up-single-leg-balance-with-bicep-curl'), name: 'Dumbbell Step-up Single Leg Balance with Bicep Curl', aliases: ['Step-up to balance curl', 'Dumbbell step-up knee drive curl', 'Step-up, balance and curl'],
    equipment: ['Dumbbell', 'Flat bench or box'], difficulty: 'Intermediate', bodyPart: 'Upper arms (biceps) and thighs', secondaryBodyParts: ['Thighs (quadriceps)', 'Hips (glutes)', 'Core (balance)'], laterality: 'Unilateral (legs), bilateral (arms)', authoredSide: 'right',
    muscles: { target: ['quads_r', 'glute_max_r', 'biceps*'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r', 'hip_flexors_l', 'forearm_extensors*'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'forearm_flexors*', 'ant_deltoid*'] },
    cues: ['Stand tall facing the end of the bench, a dumbbell in each hand at your sides, palms forward.',
      'Place the whole right foot on the bench, knee over the middle of the foot.',
      'Breathe out and drive through the right heel to stand up, bringing the left knee up in front to hip height.',
      'Balance on the right leg with the left knee up and curl both dumbbells to the shoulders, then lower them slowly; stay tall.',
      'Breathe in and step the left foot down behind you slowly; the right leg does the lowering.',
      'Bring the right foot down beside the left.',
      'Reset and repeat on the same leg, then switch legs.'],
    mistakes: [['Pushing off the floor with the back foot', 'Let the bench leg do the work.'], ['Wobbling during the curl', 'Brace, fix your eyes on one point and curl slowly.'], ['Swinging the dumbbells up', 'Curl with the elbows by the sides.'], ['Knee caving in on the bench leg', 'Keep the knee over the middle of the foot.'], ['Dropping down fast', 'Lower over about 1.5 s.']],
    retime: { setup: [0, 0.8], stepUp: [0.8, 1.5], drive: [1.5, 2.4], top: [2.4, 5.0], lower: [5.0, 6.4], stepDown: [6.4, 7.15], reset: [7.15, 8.0] },
    labels: { top: 'Balance and curl' },
    addActivation: { biceps_r: [[0, 0.05], [2.4, 0.1], [3.6, 0.8], [3.9, 0.85], [5.0, 0.15], [8.0, 0.05]], biceps_l: [[0, 0.05], [2.4, 0.1], [3.6, 0.8], [3.9, 0.85], [5.0, 0.15], [8.0, 0.05]] },
  }],
};
module.exports = { SPECS, make, A, VD };
if (require.main === module) {
  const ids = process.argv.slice(2);
  for (const id of ids.length ? ids : Object.keys(SPECS)) { make(id, SPECS[id]); console.log('meta', id); }
}
