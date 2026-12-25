// Batch 8, package b8-55: metadata derived from the closest existing module (same author engine, so the kinematics rows,
// timeline and activation curves line up) through the b7-36 derive() helper; each spec rewrites the names, reference,
// equipment, cues, mistakes and anything else that differs. Run `node build/families/b8-55-meta.js [id ...]`; the authors
// fill the measured kinematics rows. The outside reference is a movement reference only: the pages could not be read here.
const { derive } = require('./b7-36-meta');
const SPECS = [
  {
    id: 'safety-bar-lunge', base: 'barbell-front-rack-lunge', name: 'Safety Bar Lunge', url: '',
    aliases: ['Safety squat bar lunge', 'SSB forward lunge', 'Safety bar step lunge'],
    equipment: ['Safety squat bar', 'Squat rack'],
    cues: ['Unrack the safety bar: yoke on the upper traps, handles in front of the chest held with the elbows down, chest tall.', 'Brace and take a long step forward with the right foot, heel first.', 'Drop straight down until the front knee is about 90 degrees and the back knee is just above the floor; trunk stays upright.', 'Drive through the front heel and step back to standing.', 'Stand tall and reset; alternate legs or finish the set on one side.'],
    phaseLabels: ['Stand tall, safety bar on the upper back'],
    mistakes: [['Rounding forward as the bar pushes the upper back', 'Press the handles down and keep the chest up.'], ['Trunk folding forward', 'Keep the ribs over the hips as you lower.'], ['Step too short, front heel lifting', 'Step far enough that the front shin stays near vertical.'], ['Back knee slamming into the floor', 'Lower under control to just above the floor.']],
    safety: { cautions: ['Unrack from a squat rack at about shoulder height and step back far enough to clear the uprights; re-rack after the set.', 'If you lose balance, step the front foot back to a stable stance before continuing.', 'Keep the yoke on the muscle of the upper back, never on the neck.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Bodyweight forward lunge.', 'Dumbbell lunge with the weights at the sides.'], progressions: ['Heavier bar in small steps.', 'Safety bar walking lunge.'] },
    muscles: { stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
    act: { upper_traps_r: [0.12, 0.25], upper_traps_l: [0.12, 0.25], forearm_flexors_r: [0.15, 0.3], forearm_flexors_l: [0.15, 0.3] },
    replace: [[/Barbell load is user-chosen/g, 'Bar load is user-chosen'], [/Stiff wrists: a fingertip rack or a slightly wider grip; straps around the bar are another option\./g, 'Stiff shoulders: the safety bar handles let you hold it with the hands in front, no wide grip needed.']],
    dropKin: ['Front rack'], kin: { 'Bar position': { norm: 'Yoke on the upper traps, handles in front of the chest, elbows down; the cambered bar rides with the trunk (clinical opinion)' }, 'Trunk inclination': { norm: 'Upright; more lean shifts work to the hip extensors (Farrokhi 2008)', sources: ['farrokhi2008'] } },
  },
  {
    id: 'safety-bar-split-squat', base: 'barbell-low-split-squat', name: 'Safety Bar Split Squat', url: '',
    aliases: ['Safety squat bar split squat', 'SSB split squat', 'Safety bar static lunge'],
    equipment: ['Safety squat bar', 'Squat rack'],
    cues: ['Safety bar yoke on the upper traps, handles in front of the chest held with the elbows down. Take a long split stance, right foot forward and flat, left heel up on the ball of the foot, feet hip width apart sideways.', 'Brace and drop the hips straight down, trunk upright.', 'Front knee about 90 degrees, back knee just off the floor, front heel down.', 'Drive through the front foot to stand back up; breathe out as you rise.', 'Stand tall in the split stance, re-brace, repeat, then switch legs.'],
    phaseLabels: ['Split stance, safety bar on the upper back', null, 'Bottom: front knee about 90 degrees'],
    mistakes: [['Back knee banging the floor', 'Lower under control to just above the floor.'], ['Stance too short for the depth', 'Lengthen the split until the front shin stays near vertical at the bottom.'], ['Front knee caving in', 'Keep the knee over the middle of the foot.'], ['Rounding forward as the bar pushes the upper back', 'Press the handles down and keep the chest up.']],
    safety: { cautions: ['Unrack the bar from a squat rack and re-rack it after the set; set the safeties or use a spotter.', 'Keep the yoke on the muscle of the upper back, never on the neck.', 'Knee pain at depth: shorten the range.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Bodyweight split squat.', 'Dumbbell split squat.'], progressions: ['Heavier bar.', 'Safety bar rear-foot-elevated split squat.'] },
    muscles: { stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
    kin: { 'Front knee flexion': { norm: 'About 90 degrees at the bottom (clinical opinion)' } },
  },
  {
    id: 'safety-bar-elevated-heel-squat', base: 'barbell-elevated-heel-squat', name: 'Safety Bar Elevated Heel Squat', url: '',
    aliases: ['Heels-elevated safety squat bar squat', 'SSB heel-raised squat', 'Safety bar squat on a heel wedge'],
    equipment: ['Safety squat bar', 'Heel block (plates or wedge)'],
    cues: ['Safety bar yoke on the upper traps, handles in front of the chest held with the elbows down. Heels on a low block, balls of the feet on the floor, feet about hip width, toes nearly straight.', 'Brace and sit straight down: knees travel well forward over the toes, trunk stays upright.', 'Hips below the knees, heels pressed into the block, back flat.', 'Drive up through the whole foot, chest leading; breathe out as you pass the hardest part.', 'Stand tall, re-brace.'],
    phaseLabels: ['Stand tall, safety bar on the upper back'],
    mistakes: [['Heels sliding off the block', 'Set the block under the heels with the balls of the feet on the floor, and press the heels down all rep.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Rounding the upper back as the bar pushes forward', 'Press the handles down and keep the chest up.'], ['Bouncing out of the bottom', 'Pause briefly and rise under control.']],
    safety: { cautions: ['Squat inside a rack with the safety arms set just below your bottom position, or with a spotter.', 'Use a stable block that cannot tip or slide (stacked plates or a squat wedge).', 'The forward knee travel loads the front of the knee: build depth and load gradually.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Heels-elevated goblet squat.', 'Safety bar squat with the heels flat.'], progressions: ['Heavier bar.', 'Pause at the bottom.'] },
    muscles: { stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_med_r', 'glute_med_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
    kin: { 'Trunk inclination': { norm: 'Upright: the heel lift and the cambered safety bar both keep the trunk upright (clinical opinion; heel lift, Straub 2024)', sources: ['straub2024'] } },
    replace: [[/barbell/gi, 'safety bar']],
  },
  {
    id: 'hanging-toes-to-bar', base: 'hanging-knees-to-elbows', name: 'Hanging Toes to Bar', url: '',
    aliases: ['Toes to bar', 'T2B', 'Hanging toes-to-bar raise'],
    cues: ['Hang from the bar with a wide overhand grip, arms straight.', 'Pull the shoulder blades down and press the bar toward the thighs (lats on).', 'Lift the nearly straight legs and curl the pelvis so the feet travel up toward the bar.', 'Touch the toes to the bar between the hands and pause.', 'Lower slowly to the hang without swinging.'],
    phaseLabels: [null, null, 'Legs up', 'Toes to the bar'],
    mistakes: [['Swinging to get the feet up', 'Start from a still hang and lift with the abs; strict reps first.'], ['Bending the knees a lot', 'Keep the legs nearly straight; bend only as much as you need to reach.'], ['Turning it into a pull-up', 'Keep the arms nearly straight; press the bar toward the hips.'], ['Dropping into the bottom', 'Lower slowly under control.']],
    safety: { modify: ['Bent knees (knees to elbows).', 'Slower lowering.'], regressions: ['Hanging knees to elbows.', 'Hanging straight leg raise.'], progressions: ['Pause with the toes on the bar.', 'Slow 4 s lowering.'] },
    kin: { 'Knee flexion': { norm: 'Nearly straight; a small bend is common at the top (clinical opinion)' }, 'Hip flexion': { norm: 'Full hip flexion with the legs folded up toward the bar (clinical opinion)' }, 'Toes to bar distance': { norm: 'Toes reach the bar between the hands at the top (clinical opinion)' } },
    dropKin: ['Knee to elbow distance'],
    replace: [[/knees travel up to the elbows/g, 'feet travel up to the bar']],
  },
  {
    id: 'kneeling-pike-push-up-on-bench', base: 'pike-push-up', name: 'Kneeling Pike Push-up (on Bench)', url: '',
    aliases: ['Knees-on-bench pike push-up', 'Elevated kneeling pike press', 'Bench kneeling pike push-up'],
    equipment: ['Body weight', 'Flat bench'], difficulty: 'Intermediate',
    cues: ['Kneel with the shins on a flat bench, hands on the floor shoulder width in front of it, hips high over the hands so the trunk points down; head between the arms.', 'Breathe in and bend the elbows back toward the bench, lowering the top of the head toward the floor a little in front of the hands.', 'Head just above the floor, hips still high: hands and head form a triangle.', 'Breathe out and press the floor away until the arms are straight.', 'Keep the hips high over the hands, then go again.'],
    phaseLabels: ['Knees on the bench, arms straight'],
    mistakes: [['Hips drifting back over the bench', 'Keep the hips high and stacked over the hands.'], ['Head going straight down between the hands', 'Aim the head a little in front of the hands (a triangle).'], ['Elbows flaring straight out to the sides', 'Keep the elbows angled back about 45 degrees.'], ['Dropping fast onto the head', 'Lower under control and stop a few centimetres above the floor.']],
    safety: { modify: ['Too hard: bend the knees on a lower step or do the pike push-up from the feet on the floor.'], regressions: ['Pike push-up on the floor.', 'Hands-elevated pike push-up.'], progressions: ['Feet-elevated pike push-up (straight legs on the bench).', 'Wall handstand push-up.'] },
    replace: [[/Bending the knees to reach the position/g, 'Bending the knees to reach the position']],
    props: [],
  },
  {
    id: 'bench-dip-with-legs-on-bench', base: 'bench-dip', bilateral: true, name: 'Bench Dip with Legs on Bench', url: '',
    aliases: ['Feet-elevated bench dip', 'Bench dip, feet on a bench', 'Two-bench dip'],
    equipment: ['Body weight', 'Flat bench (x2)'], difficulty: 'Intermediate',
    cues: ['Hands on the edge of one bench beside the hips, fingers forward; heels up on a second bench in front, legs nearly straight; arms straight.', 'Breathe in and bend the elbows straight back, lowering the hips close to the bench.', 'Stop when the upper arms are about parallel to the floor; shoulders down, chest open.', 'Breathe out and push through the palms to straighten the arms.', 'Arms straight but not locked; shoulders away from the ears; repeat.'],
    phaseLabels: ['Arms straight, heels on the second bench'],
    mistakes: [['Going too deep', 'Stop at upper arms about parallel to the floor; the bench dip already takes the shoulder to the end of its extension range (McKenzie 2022).'], ['Shoulders shrugging up and rolling forward', 'Keep the shoulders down and back, chest open.'], ['Hips drifting away from the bench', 'Keep the back close to the bench edge as you lower.'], ['Elbows flaring out', 'Bend the elbows straight back.'], ['Bending the knees to help', 'Keep the legs long; the heels only rest on the bench.']],
    safety: { regressions: ['Bench dip with the feet on the floor.', 'Shorter range.'], progressions: ['Plate on the lap.', 'Bar or parallel dips (less shoulder extension, more triceps; McKenzie 2022).'] },
    replace: [[/Feet closer to the bench \(more weight on the legs\)\./, 'Feet on the floor.']],
  },
];
if (require.main === module) {
  const want = process.argv.slice(2);
  for (const s of SPECS) if (!want.length || want.includes(s.id)) { derive(s); console.log(`meta ${s.id} <- ${s.base}`); }
}
module.exports = { SPECS };
