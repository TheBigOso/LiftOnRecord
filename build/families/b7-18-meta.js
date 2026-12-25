// Meta specs for package b7-18 (rings and suspension straps, hamstring curls). write(id) builds build/meta/<id>.json with
// the g3-meta generator (reference block, activation curves, camera, checks) and returns it; the authors fill in the
// measured kinematics rows. Sources are reused by id from metas already in the repo. movement reference is a movement reference
// only: no page could be read from this environment, so every movement follows the exercise name and standard coaching.
const GM = require('./g3-meta');

const NOTES = {
  core: 'Braces the trunk so the body stays in one line.', obliques: 'Turn and brace the trunk.', spinal_extensors: 'Hold the spine long.',
  rhomboids_midtrap: 'Draws the shoulder blade back.', post_deltoid: 'Pulls the upper arm back.', infraspinatus: 'Steadies the ball of the shoulder.',
  serratus: 'Holds the shoulder blade to the ribs and pushes it forward.', triceps: 'Straightens the elbow.', glute_med: 'Holds the pelvis level.',
  pec: 'Brings the upper arm forward and in (pressing, holding the rings in).', ant_deltoid: 'Raises the upper arm forward.', quads: 'Keep the knees straight.',
  hamstrings: 'Bend the knee and help extend the hip.', glute_max: 'Extends the hip.', adductors: 'Hold the legs together.', hip_flexors: 'Bend the hip.',
  calves: 'Steady the ankles.', lats: 'Pull the upper arm down and back toward the trunk.', biceps: 'Bends the elbow; steadies the straight arm on the rings.',
  forearm_flexors: 'Grip.', forearm_extensors: 'Steady the wrist.', lat_deltoid: 'Raises the upper arm out to the side.', upper_traps: 'Lifts and steadies the shoulder girdle.',
};
const GV = (num, slug) => [String(num), ''];
const RINGS = ['Gymnastic rings (one strap per ring)', 'Pull-up bar or ring frame (anchor)'];
const STRAPS = ['Suspension trainer straps (handles)', 'Pull-up bar (anchor)'];
const CRADLES = ['Suspension trainer or rings with foot cradles', 'Pull-up bar (anchor)'];
const HOLD = (label = 'Hold', e = 0.85) => [['setup', 'Set up', 0, 0.8, 'natural', 0.5, null], ['brace', 'Brace', 0.8, 1.6, 'exhale', 0.8, null], ['hold', label, 1.6, 5.6, 'natural', e, null], ['release', 'Ease off', 5.6, 6.4, 'inhale', 0.6, null], ['reset', 'Reset', 6.4, 7, 'natural', 0.5, null]];
const withCues = (phases, cues) => phases.map((p, i) => { const q = p.slice(); q[6] = cues[i]; return q; });
const RING_CAUTIONS = ['Check the anchor, straps and buckles before each set.', 'Wrist or elbow pain: shorten the hold or use a regression (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'];

const S = {};
const add = (spec) => { S[spec.id] = spec; };

/* ---------------- ring support holds ---------------- */
const holdSpec = (o) => add(Object.assign({
  type: 'Strength', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side', measure: 'rootTravel', planted: ['arm_r', 'arm_l'],
  breathing: ['Breathe slowly and steadily behind a braced trunk; do not hold the breath for the whole set.', 'About 3-4 s per breath'],
  sources: ['schoenfeld2014', 'mcgill1998', 'escamilla2006', 'calatayud2015'],
}, o));
holdSpec({
  id: 'ring-plank', name: 'Ring Plank', aliases: ['Ring high plank', 'Ring push-up plank hold', 'Gymnastic ring plank'], ref: [...GV(18610, 'ring-plank'), 'Ring Plank'],
  bodyPart: 'Core (abdominals)', secondary: ['Shoulders', 'Chest', 'Triceps'], equipment: RINGS, difficulty: 'Intermediate', mechanics: 'Isometric (trunk; shoulders braced on unstable rings)',
  muscles: { target: ['core', 'obliques*'], synergist: ['serratus*', 'pec*', 'ant_deltoid*', 'triceps*'], stabilizer: ['glute_max*', 'quads*', 'biceps*', 'forearm_flexors*'] },
  rx: ['3', '20-45 s hold', 'Hold', '2-3 times a week', 'Longer holds, then feet together or rings lower'],
  phases: withCues(HOLD('Hold the plank'), ['Rings a hand above the floor under the shoulders, arms straight, balls of the feet down, body straight.', 'Squeeze the glutes, brace the abs and push the rings down and in; shoulders stay over the hands.', 'Hold still; the rings stay quiet and close to each other.', 'Ease off the brace slowly.', 'Reset and repeat.']),
  mistakes: [['Hips sagging', 'Squeeze the glutes and brace the abs.'], ['Rings drifting apart', 'Press the rings down and in toward each other.'], ['Shoulders sinking between the shoulder blades', 'Push the floor away through straight arms.'], ['Hips piked up', 'Keep one line from the head to the heels.']],
  kin: [['Body line', 'Head, hips and heels in one line (clinical opinion)'], ['Shoulder position', 'Shoulders over or a little ahead of the hands; the serratus holds the shoulder blades to the ribs (Ludewig 2004)', ['ludewig2004']], ['Rings', 'Straps hang near vertical just outside the hands (geometry)'], ['Tempo', 'Steady hold (clinical opinion)']],
  safety: { cautions: RING_CAUTIONS.slice(), modify: ['Knees down for a shorter lever.'], regressions: ['Floor plank on the hands.', 'Ring incline plank.'], progressions: ['Ring extended plank.', 'Feet on a box.'] },
  sources: ['schoenfeld2014', 'mcgill1998', 'escamilla2006', 'calatayud2015', 'ludewig2004'],
});
holdSpec({
  id: 'ring-extended-plank', name: 'Ring Extended Plank', aliases: ['Ring long-lever plank', 'Ring RKC-style extended plank', 'Ring plank with arms forward'], ref: [...GV(18611, 'ring-extended-plank'), 'Ring Extended Plank'],
  bodyPart: 'Core (abdominals)', secondary: ['Lats', 'Shoulders', 'Serratus'], equipment: RINGS, difficulty: 'Advanced', mechanics: 'Isometric (trunk; long lever with the arms forward)',
  muscles: { target: ['core', 'obliques*'], synergist: ['lats*', 'serratus*', 'ant_deltoid*', 'triceps*'], stabilizer: ['glute_max*', 'quads*', 'pec*', 'forearm_flexors*'] },
  rx: ['3', '15-30 s hold', 'Hold', '2 times a week', 'Hands further forward, then longer holds'],
  phases: withCues(HOLD('Hold the extended plank'), ['Rings low and well in front of the shoulders, arms straight and reaching forward, balls of the feet down.', 'Tuck the pelvis slightly, brace hard and pull the rings down toward the floor.', 'Hold; the body stays straight, the arms long in front of the head.', 'Ease off slowly.', 'Reset and repeat.']),
  mistakes: [['Lower back arching', 'Tuck the pelvis and brace before reaching forward.'], ['Elbows bending', 'Keep the arms long; lessen the reach instead.'], ['Rings swinging', 'Move into the hold slowly.'], ['Holding the breath for the whole set', 'Breathe shallowly behind the brace.']],
  kin: [['Body line', 'Straight from the head to the heels; the long lever raises abdominal demand (Schoenfeld 2014)', ['schoenfeld2014']], ['Arm reach', 'Hands well ahead of the shoulders (long lever, clinical opinion)'], ['Rings', 'Straps hang near vertical just outside the hands (geometry)'], ['Tempo', 'Steady hold (clinical opinion)']],
  safety: { cautions: RING_CAUTIONS.concat(['Low-back pain: shorten the reach or use the standard ring plank.']), modify: ['Knees down.'], regressions: ['Ring plank.', 'Extended plank on the floor.'], progressions: ['Ring fallout.', 'Ab wheel rollout.'] },
});
holdSpec({
  id: 'ring-incline-plank', name: 'Ring Incline Plank', aliases: ['Ring elevated plank', 'Ring high incline plank', 'Suspended incline plank'], ref: [...GV(18612, 'ring-incline-plank'), 'Ring Incline Plank'],
  bodyPart: 'Core (abdominals)', secondary: ['Shoulders', 'Chest'], equipment: RINGS, difficulty: 'Beginner', mechanics: 'Isometric (trunk; inclined, shoulders braced)',
  muscles: { target: ['core', 'obliques*'], synergist: ['serratus*', 'pec*', 'ant_deltoid*'], stabilizer: ['triceps*', 'glute_max*', 'quads*', 'forearm_flexors*'] },
  rx: ['3', '20-60 s hold', 'Hold', '2-3 times a week', 'Lower the rings toward the floor'],
  phases: withCues(HOLD('Hold the incline plank'), ['Rings at about knee height, hands under the shoulders, arms straight, feet back so the body leans in one line.', 'Brace the abs, squeeze the glutes, press the rings down and together.', 'Hold still with the rings steady.', 'Ease off slowly.', 'Reset and repeat.']),
  mistakes: [['Hips sagging', 'Brace and squeeze the glutes.'], ['Rings flaring out', 'Press them in toward each other.'], ['Shrugging', 'Keep the shoulders away from the ears.'], ['Bent arms', 'Lock the elbows softly.']],
  kin: [['Body line', 'Head, hips and heels in one line (clinical opinion)'], ['Shoulder position', 'Shoulders over the hands; the serratus holds the shoulder blades to the ribs (Ludewig 2004)', ['ludewig2004']], ['Rings', 'Straps hang near vertical just outside the hands (geometry)'], ['Tempo', 'Steady hold (clinical opinion)']],
  safety: { cautions: RING_CAUTIONS.slice(), modify: ['Raise the rings for an easier angle.'], regressions: ['Incline plank on a bench.'], progressions: ['Ring plank (rings low).'] },
  sources: ['schoenfeld2014', 'mcgill1998', 'escamilla2006', 'calatayud2015', 'ludewig2004'],
});
holdSpec({
  id: 'ring-planche', name: 'Ring Planche', aliases: ['Full planche on rings', 'Ring straight-body planche', 'Gymnastic ring planche hold'], ref: [...GV(17997, 'ring-planche'), 'Ring Planche'],
  bodyPart: 'Core and shoulders', secondary: ['Front shoulders', 'Chest', 'Biceps', 'Serratus'], equipment: RINGS, difficulty: 'Advanced', mechanics: 'Isometric (straight-arm shoulder flexion with a horizontal body)',
  muscles: { target: ['ant_deltoid*', 'core'], synergist: ['pec*', 'serratus*', 'biceps*', 'triceps*'], stabilizer: ['obliques*', 'glute_max*', 'spinal_extensors*', 'quads*', 'forearm_flexors*', 'lats*'] },
  rx: ['4-6', '3-10 s hold', 'Hold', '2-3 times a week', 'Tuck, advanced tuck and straddle planche before the full planche'],
  phases: withCues(HOLD('Hold the planche'), ['Rings at about hip height; lean forward on straight arms with the body straight and horizontal, feet off the floor.', 'Protract and depress the shoulders, lock the elbows, squeeze the legs together.', 'Hold the body level with the rings, shoulders well ahead of the hands.', 'Lean back slightly to ease off.', 'Reset and repeat.']),
  mistakes: [['Bent elbows', 'Lock the arms straight; regress to a tuck planche.'], ['Hips sagging or piking', 'Brace and squeeze the glutes for one straight line.'], ['Not leaning far enough', 'Shoulders must sit well ahead of the hands to balance the legs.'], ['Shoulder blades pinched back', 'Push the rings away (protract) the whole time.']],
  kin: [['Body line', 'Straight and close to horizontal (clinical opinion)'], ['Shoulder lean', 'Shoulders well ahead of the hands; straight-arm planche loads the front shoulders and biceps strongly (clinical opinion)'], ['Rings', 'Straps hang near vertical just outside the hands (geometry)'], ['Tempo', 'Short maximal holds (clinical opinion)']],
  safety: { cautions: RING_CAUTIONS.concat(['Straight-arm strength stresses the biceps tendon and elbows: build up over months.']), modify: ['Bent knees (tuck planche).'], regressions: ['Tuck planche on rings.', 'Planche lean on the floor.'], progressions: ['Planche push-up on rings.'] },
  sources: ['mcgill1998', 'mckenzie2022', 'ludewig2004'],
});
holdSpec({
  id: 'ring-handstand', name: 'Ring Handstand', aliases: ['Handstand on rings', 'Ring handstand hold', 'Gymnastic ring handstand'], ref: [...GV(17998, 'ring-handstand'), 'Ring Handstand'],
  bodyPart: 'Shoulders', secondary: ['Triceps', 'Upper traps', 'Core'], equipment: RINGS, difficulty: 'Advanced', mechanics: 'Isometric (overhead shoulder flexion, inverted balance)',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'triceps*'], synergist: ['upper_traps*', 'serratus*', 'core'], stabilizer: ['pec*', 'biceps*', 'obliques*', 'glute_max*', 'quads*', 'forearm_flexors*', 'forearm_extensors*'] },
  rx: ['4-6', '5-30 s hold', 'Hold', '2-3 times a week', 'Longer holds, then rings turned out'],
  phases: withCues(HOLD('Hold the handstand'), ['Rings low on a high frame; press to a handstand with straight arms, body vertical, legs together and toes pointed.', 'Push tall through the shoulders, squeeze the rings to the hips, brace.', 'Hold the balance with small corrections at the shoulders and wrists.', 'Ease off and come down under control.', 'Reset and repeat.']),
  mistakes: [['Arched back (banana)', 'Tuck the ribs and squeeze the glutes.'], ['Bent arms', 'Lock the elbows and push tall.'], ['Rings drifting apart', 'Press the rings in toward the body.'], ['Head craned up', 'Look at the floor between the hands with a neutral neck.']],
  kin: [['Body line', 'Vertical and straight from the wrists to the toes (clinical opinion)'], ['Shoulder position', 'Fully flexed and elevated (pushing tall), shoulders over the hands (clinical opinion)'], ['Rings', 'Straps hang near vertical just outside the hands (geometry)'], ['Tempo', 'Steady hold with small corrections (clinical opinion)']],
  safety: { cautions: RING_CAUTIONS.concat(['Train over a crash mat with a spotter until the bail-out is solid.', 'Avoid with uncontrolled high blood pressure or eye conditions made worse by inversion (clinical opinion).']), modify: ['Straps against the legs for balance (strap handstand).'], regressions: ['Wall handstand.', 'Ring support hold.'], progressions: ['Ring handstand push-up.'] },
  sources: ['mckenzie2022', 'mcgill1998'],
});
add({
  id: 'ring-handstand-to-l-sit', name: 'Ring Handstand to L Sit', aliases: ['Ring handstand lower to L-sit', 'Ring straight-arm press down to L-sit', 'Handstand to L-sit on rings'], ref: [...GV(18002, 'ring-handstand-to-l-sit'), 'Ring Handstand to L Sit'],
  bodyPart: 'Core and shoulders', secondary: ['Hip flexors', 'Triceps', 'Front shoulders'], equipment: RINGS, difficulty: 'Advanced', mechanics: 'Compound (straight-arm shoulder extension with hip flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side',
  muscles: { target: ['core', 'hip_flexors*', 'ant_deltoid*'], synergist: ['triceps*', 'lats*', 'pec*', 'serratus*'], stabilizer: ['biceps*', 'quads*', 'obliques*', 'forearm_flexors*', 'upper_traps*'], lengthened: ['hamstrings*'] },
  breathing: ['Breathe in at the top, breathe out slowly as you lower to the L-sit, breathe in to press back up.', 'About 2.4 s down, 1.2 s L-sit, 2.4 s up'],
  rx: ['3-5', '2-5', '3-1-3-1', '2 times a week', 'Slower lowering, then press up with straight arms'],
  phases: [['setup', 'Handstand', 0, 0.8, 'natural', 0.6, 'Handstand on the rings: arms straight, body vertical, legs together.'], ['lower', 'Lower to the L-sit', 0.8, 3.2, 'exhale', 0.9, 'Pike the hips and lower the legs in front while the shoulders lean forward; arms stay straight.'], ['lsit', 'L-sit', 3.2, 4.4, 'hold', 0.85, 'Arms vertical by the sides, legs straight out in front at hip height; hold.'], ['press', 'Press back up', 4.4, 6.8, 'exhale', 0.95, 'Lean the shoulders forward, lift the hips over the hands and open back to the handstand.'], ['reset', 'Handstand', 6.8, 7.4, 'natural', 0.6, 'Balance; repeat.']],
  mistakes: [['Bending the arms', 'Keep the elbows locked; slow the descent.'], ['Dropping the legs', 'Squeeze the hip flexors and keep the legs straight and together.'], ['Rings swinging', 'Move slowly and press the rings into the body.'], ['Shoulders not leaning forward', 'Lean forward as the hips go back to stay balanced over the hands.']],
  kin: [['Shoulder flexion', 'From about 180 degrees (overhead) to the arms by the sides (clinical opinion)'], ['Hip flexion', 'Pike of about 100 degrees on the way, about 90 in the L-sit (clinical opinion)'], ['Body path', 'Shoulders stay over or just ahead of the hands; the body turns about them (geometry)'], ['Rings', 'Straps hang near vertical just outside the hands (geometry)'], ['Tempo', 'Slow and controlled (clinical opinion)']],
  sources: ['mckenzie2022', 'andersson1997', 'mcgill1998'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: RING_CAUTIONS.concat(['Train over a crash mat with a spotter.']), modify: ['Bent-knee (tuck) path.'], regressions: ['Ring support to L-sit.', 'Wall handstand.'], progressions: ['Straight-arm press to handstand from the L-sit.'] },
});
add({
  id: 'ring-elevated-pike-push-up-from-deficit', name: 'Ring Elevated Pike Push-up from deficit', aliases: ['Feet-in-rings deficit pike push-up', 'Suspended pike push-up on parallettes', 'Ring-elevated deficit pike push-up'], ref: [...GV(20633, 'ring-elevated-pike-push-up-from-deficit'), 'Ring Elevated Pike Push-up from deficit'],
  bodyPart: 'Shoulders', secondary: ['Triceps', 'Upper chest', 'Core'], equipment: ['Gymnastic rings or suspension trainer with foot cradles', 'Pull-up bar (anchor)', 'Two low blocks or parallettes (deficit)'], difficulty: 'Advanced', mechanics: 'Compound (overhead press pattern: shoulder flexion and elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side',
  muscles: { target: ['ant_deltoid*', 'triceps*'], synergist: ['lat_deltoid*', 'pec*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'hip_flexors*', 'quads*', 'forearm_extensors*'] },
  breathing: ['Breathe in as the head lowers between the blocks, breathe out as you press up.', 'About 2 s down, 1.3 s up'],
  rx: ['3-4', '5-10', '2-1-1-0', '2 times a week', 'Deeper deficit, then slower lowering'],
  phases: [['setup', 'Pike', 0, 0.6, 'natural', 0.4, 'Feet in the cradles, hands on the blocks under the shoulders, hips high in a pike, arms straight.'], ['lower', 'Lower', 0.6, 2.6, 'inhale', 0.85, 'Bend the elbows back and lower the head between the blocks, below the hands.'], ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.9, 'Brief pause with the head below hand level.'], ['press', 'Press', 2.9, 4.2, 'exhale', 0.95, 'Press back to straight arms, hips staying high.'], ['top', 'Top', 4.2, 4.8, 'natural', 0.4, 'Reset the pike; repeat.']],
  mistakes: [['Hips dropping', 'Keep the hips high over the shoulders.'], ['Elbows flaring wide', 'Let the elbows bend back at about 45 degrees.'], ['Feet swinging', 'Lower slowly so the straps stay quiet.'], ['Cutting the depth', 'Use the deficit: the head goes below the hands.']],
  kin: [['Hip angle', 'Hips flexed about 90 degrees, high over the shoulders (clinical opinion)'], ['Elbow flexion', 'About 90 degrees or more at the bottom (clinical opinion)'], ['Head position', 'Head below hand level between the blocks (deficit)'], ['Straps', 'Foot straps stay taut; the feet swing on their strap arcs (geometry)'], ['Tempo', 'Controlled, about 2 s down (clinical opinion)']],
  sources: ['mckenzie2022', 'calatayud2015', 'boehler2011'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: ['Check the anchor and the cradles before each set.', 'Use stable blocks that cannot slide.', 'Neck or shoulder pain: reduce the depth (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Feet on a box instead of the rings.'], regressions: ['Pike push-up on the floor.', 'Ring pike.'], progressions: ['Wall handstand push-up.', 'Ring handstand push-up.'] },
});

/* ---------------- lean presses with straps ---------------- */
const pressBase = { type: 'Strength', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion' };
add(Object.assign({}, pressBase, {
  id: 'suspender-close-grip-chest-press', name: 'Suspender Close grip Chest Press', aliases: ['Suspension close-grip push-up', 'TRX close-grip chest press', 'Suspension trainer narrow chest press'], ref: [...GV(14740, 'suspender-close-grip-chest-press'), 'Suspender Close grip Chest Press'],
  bodyPart: 'Triceps and chest', secondary: ['Front shoulders', 'Core'], equipment: STRAPS, difficulty: 'Intermediate', mechanics: 'Compound (elbow extension and shoulder flexion)',
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['core', 'glute_max*', 'quads*', 'spinal_extensors*'], lengthened: ['pec*'] },
  breathing: ['Breathe in as you lower between the handles, breathe out as you press out.', 'About 2 s down, 1.2 s up'],
  rx: ['3', '8-15', '2-0-1-1', '2-3 times a week', 'Walk the feet back toward the anchor so the body leans further'],
  phases: [['setup', 'Arms long', 0, 0.5, 'natural', 0.4, 'Face away from the anchor, handles close together in front of the chest, lean forward on the balls of the feet, body straight.'], ['lower', 'Lower', 0.5, 2.5, 'inhale', 0.8, 'Bend the elbows close to the ribs and lower the chest toward the hands.'], ['bottom', 'Bottom', 2.5, 2.8, 'hold', 0.85, 'Hands beside the lower chest, elbows tucked.'], ['press', 'Press', 2.8, 4, 'exhale', 0.95, 'Press back out to long arms, body in one line.'], ['top', 'Top', 4, 4.6, 'natural', 0.4, 'Brace; repeat.']],
  mistakes: [['Elbows flaring out', 'Keep the elbows close to the body.'], ['Hips sagging', 'Brace the abs and squeeze the glutes.'], ['Handles drifting apart', 'Keep the hands close together throughout.'], ['Shrugging at the bottom', 'Keep the shoulders down and away from the ears.']],
  kin: [['Body angle', 'Lean set by the feet position; more lean, more load (clinical opinion)'], ['Elbow flexion', 'About 90 degrees at the bottom, elbows tucked (Boehler 2011)', ['boehler2011']], ['Straps', 'Straps run from the anchor behind, outside the arms (geometry)'], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)']],
  sources: ['calatayud2015', 'boehler2011', 'mcgill1998'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Elbow or shoulder pain: lean less and shorten the range (clinical opinion).', 'Keep a split stance at first so you can step out if the hands slip.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Staggered stance for balance.'], regressions: ['Stand more upright.', 'Close-grip incline push-up on a bench.'], progressions: ['Feet closer to the anchor.', 'Single-leg stance.'] },
}));
const triPress = (o) => add(Object.assign({}, pressBase, {
  bodyPart: 'Triceps', secondary: ['Core', 'Shoulders'], difficulty: 'Intermediate', mechanics: 'Isolation (elbow extension with the upper arms raised)',
  muscles: { target: ['triceps*'], synergist: ['ant_deltoid*', 'serratus*', 'lats*'], stabilizer: ['core', 'glute_max*', 'quads*', 'pec*'], lengthened: ['triceps*'] },
  breathing: ['Breathe in as the elbows bend and the head moves toward the hands, breathe out as you straighten the arms.', 'About 2 s down, 1.2 s up'],
  rx: ['3', '8-15', '2-0-1-1', '2 times a week', 'Walk the feet back toward the anchor so the body leans further'],
  mistakes: [['Elbows flaring wide', 'Keep the elbows pointing forward, shoulder width.'], ['Upper arms dropping', 'Keep the upper arms raised; only the elbows bend.'], ['Hips sagging', 'Brace the abs and squeeze the glutes.'], ['Banging the head', 'Lower slowly; the hands stop just above the forehead.']],
  kin: [['Body angle', 'Lean set by the feet position; more lean, more load (clinical opinion)'], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (Boehler 2011)', ['boehler2011']], ['Upper arm', 'Raised in front of the head and kept still; the long head of the triceps works lengthened (clinical opinion)'], ['Straps', 'Straps run from the anchor behind and above (geometry)'], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)']],
  sources: ['boehler2011', 'kholinne2018', 'mcgill1998'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Elbow pain: lean less and shorten the range (clinical opinion).', 'Keep a split stance at first so you can step out if the hands slip.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Staggered stance.'], regressions: ['Stand more upright.', 'Bench triceps extension (bodyweight).'], progressions: ['Feet closer to the anchor.', 'Single-leg stance.'] },
}, o));
triPress({
  id: 'suspender-triceps-press', name: 'Suspender Triceps Press', aliases: ['Suspension triceps extension', 'TRX triceps press', 'Suspension trainer skull crusher'], ref: [...GV(19266, 'suspender-triceps-press'), 'Suspender Triceps Press'], equipment: STRAPS,
  phases: [['setup', 'Arms long', 0, 0.5, 'natural', 0.4, 'Face away from the anchor, handles in front at forehead height, arms long, lean forward on the balls of the feet.'], ['lower', 'Bend the elbows', 0.5, 2.5, 'inhale', 0.8, 'Keep the upper arms still and bend the elbows; the head moves toward the hands.'], ['bottom', 'Bottom', 2.5, 2.8, 'hold', 0.85, 'Hands just above the forehead.'], ['press', 'Extend', 2.8, 4, 'exhale', 0.95, 'Straighten the elbows to push the body back up.'], ['top', 'Top', 4, 4.6, 'natural', 0.4, 'Brace; repeat.']],
});
triPress({
  id: 'ring-triceps-extension', name: 'Ring Triceps Extension', aliases: ['Ring skull crusher', 'Gymnastic ring triceps extension', 'Ring bodyweight triceps extension'], ref: [...GV(15617, 'ring-triceps-extension'), 'Ring Triceps Extension'], equipment: RINGS,
  phases: [['setup', 'Arms long', 0, 0.5, 'natural', 0.4, 'Face away from the rings anchor, rings in front at forehead height, arms long, lean forward on the balls of the feet.'], ['lower', 'Bend the elbows', 0.5, 2.5, 'inhale', 0.8, 'Keep the upper arms still and bend the elbows; the forehead moves toward the rings.'], ['bottom', 'Bottom', 2.5, 2.8, 'hold', 0.85, 'Rings just above the forehead, elbows forward.'], ['press', 'Extend', 2.8, 4, 'exhale', 0.95, 'Straighten the elbows to push the body back up.'], ['top', 'Top', 4, 4.6, 'natural', 0.4, 'Brace; repeat.']],
});
add(Object.assign({}, pressBase, {
  id: 'ring-abdominal-fallout', name: 'Ring Abdominal Fallout', aliases: ['Ring fallout', 'Ring rollout', 'Suspension fallout'], ref: [...GV(15614, 'ring-abdominal-fallout'), 'Ring Abdominal Fallout'],
  bodyPart: 'Core (abdominals)', secondary: ['Lats', 'Serratus', 'Shoulders'], equipment: RINGS, difficulty: 'Intermediate', mechanics: 'Compound (anti-extension: straight-arm shoulder flexion with a braced trunk)',
  muscles: { target: ['core', 'obliques*'], synergist: ['lats*', 'serratus*', 'triceps*'], stabilizer: ['glute_max*', 'quads*', 'ant_deltoid*', 'pec*'], lengthened: ['lats*'] },
  breathing: ['Breathe in as you fall forward with the arms overhead, breathe out as you pull back.', 'About 2 s out, 1.2 s back'],
  rx: ['3', '6-12', '2-1-1-0', '2 times a week', 'Walk the feet back so the body falls further'],
  phases: [['setup', 'Arms forward', 0, 0.5, 'natural', 0.4, 'Face away from the anchor, rings in front at chest height, arms straight, lean forward on the balls of the feet, body straight.'], ['lower', 'Fall out', 0.5, 2.5, 'inhale', 0.85, 'Keep the arms straight and let them rise overhead as the body falls forward in one line.'], ['bottom', 'Hold', 2.5, 2.8, 'hold', 0.9, 'Arms beside the ears, ribs down, glutes tight.'], ['press', 'Pull back', 2.8, 4, 'exhale', 0.95, 'Press the rings down with straight arms to bring the body back up.'], ['top', 'Top', 4, 4.6, 'natural', 0.4, 'Brace; repeat.']],
  mistakes: [['Lower back arching', 'Tuck the ribs and squeeze the glutes; shorten the range.'], ['Bending the elbows', 'Keep the arms straight; it is a fallout, not a press.'], ['Hips piking on the way back', 'Return as one plank from the shoulders.'], ['Rings drifting apart', 'Keep the rings shoulder width.']],
  kin: [['Body angle', 'Lean set by the feet position; more lean, more load (clinical opinion)'], ['Shoulder flexion', 'From about 90 degrees to nearly overhead with straight arms (clinical opinion)'], ['Straps', 'Straps run from the anchor behind and above (geometry)'], ['Tempo', 'About 2 s out, 1 s back (clinical opinion)']],
  sources: ['escamilla2006', 'mcgill1998', 'schoenfeld2014'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Low-back pain: shorten the range or lean less (clinical opinion).', 'Keep a split stance at first so you can step out if the hands slip.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['From the knees on a pad.'], regressions: ['Stand more upright.', 'Ring plank.'], progressions: ['Feet closer to the anchor.', 'Ab wheel rollout from the knees.'] },
}));

/* ---------------- feet in cradles, prone ---------------- */
add({
  id: 'suspender-push-up-with-knee-tuck', name: 'Suspender Push-up with Knee Tuck', aliases: ['Suspension push-up to knee tuck', 'TRX push-up with knee tuck', 'Feet-in-straps push-up and tuck'], ref: [...GV(25239, 'suspender-push-up-with-knee-tuck'), 'Suspender Push-up with Knee Tuck'],
  bodyPart: 'Core (abdominals, hip flexors)', secondary: ['Chest', 'Triceps', 'Shoulders'], equipment: CRADLES, difficulty: 'Advanced', mechanics: 'Compound (push-up plus hip and knee flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side',
  muscles: { target: ['core', 'hip_flexors*', 'pec*'], synergist: ['triceps*', 'ant_deltoid*', 'obliques*', 'serratus*'], stabilizer: ['quads*', 'glute_max*', 'lats*', 'forearm_extensors*'] },
  breathing: ['Breathe in as you lower, out as you press; out again as the knees tuck, in as the legs extend.', 'About 1.3 s down, 1 s up, 1 s tuck, 1 s out'],
  rx: ['3', '6-12', '2-0-1-0 push-up, 1-0-1-0 tuck', '2 times a week', 'Slower tucks, then a pike instead of the tuck'],
  phases: [['setup', 'Plank', 0, 0.5, 'natural', 0.4, 'Feet in the cradles under the anchor, hands under the shoulders: high plank, body straight.'], ['lower', 'Lower', 0.5, 1.8, 'inhale', 0.8, 'Bend the elbows and lower the chest toward the floor, body straight.'], ['press', 'Press', 1.8, 2.8, 'exhale', 0.9, 'Press back to straight arms.'], ['tuck', 'Knee tuck', 2.8, 3.9, 'exhale', 0.9, 'Pull both knees in under the chest; the feet slide forward in the straps.'], ['extend', 'Extend', 3.9, 4.9, 'inhale', 0.6, 'Push the legs back to the plank.'], ['reset', 'Plank', 4.9, 5.4, 'natural', 0.4, 'Brace; repeat.']],
  mistakes: [['Hips sagging in the push-up', 'Brace the abs and squeeze the glutes.'], ['Feet swinging', 'Move slowly so the straps stay quiet.'], ['Shoulders drifting behind the hands in the tuck', 'Keep the shoulders over the wrists.'], ['Half push-ups', 'Lower until the chest is near the floor.']],
  kin: [['Elbow flexion', 'About 90 degrees at the bottom of the push-up (Calatayud 2015)', ['calatayud2015']], ['Knee tuck', 'Hips and knees bend to about 90 degrees with the knees under the chest (clinical opinion)'], ['Straps', 'Foot straps stay taut; the feet swing on their strap arcs (geometry)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['calatayud2015', 'escamilla2006', 'ludewig2004'], measure: 'hipFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: ['Set the cradles at mid-shin height and check the anchor before each set.', 'Wrist pain: use push-up handles or fists (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Push-up from the knees on the floor, then the tuck.'], regressions: ['Ring mountain climber.', 'Floor push-up.'], progressions: ['Push-up with pike.', 'Single-leg tuck.'] },
});

/* ---------------- supine, heels in cradles ---------------- */
const curlBase = (o) => add(Object.assign({
  type: 'Strength', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side', measure: 'kneeFlexion', planted: ['arm_r', 'arm_l'], equipment: CRADLES,
  bodyPart: 'Hamstrings', secondary: ['Glutes', 'Calves', 'Core'], difficulty: 'Intermediate',
  breathing: ['Breathe out as the heels curl in, breathe in as the legs extend.', 'About 1.4 s in, 2 s out'],
  rx: ['3', '8-12', '2-1-1-1', '2 times a week', 'Single-leg curl, then slower extension'],
  sources: ['bourne2017', 'mcallister2014', 'macadam2019'],
  safety: { cautions: ['Set the cradles about 30 cm off the floor and check the anchor before each set.', 'Hamstring cramp: lower the hips, rest and stretch lightly.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Hips down between reps.'], regressions: ['Glute bridge.', 'Stability ball leg curl.'], progressions: ['Single-leg curl.', 'Nordic hamstring curl.'] },
}, o));
curlBase({
  id: 'suspender-leg-curl', name: 'Suspender Leg Curl', aliases: ['Suspension hamstring curl', 'TRX hamstring curl', 'Suspension trainer leg curl'], ref: [...GV(24724, 'suspender-leg-curl'), 'Suspender Leg Curl'],
  mechanics: 'Compound (knee flexion with hip extension)',
  muscles: { target: ['hamstrings*'], synergist: ['glute_max*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'adductors*', 'triceps*'] },
  phases: [['setup', 'Bridge', 0, 0.6, 'natural', 0.4, 'Lie on the back, heels in the cradles under the anchor, arms on the floor; lift the hips so the body is straight.'], ['curl', 'Curl', 0.6, 2, 'exhale', 0.9, 'Pull the heels toward the buttocks; the hips stay lifted and rise a little.'], ['squeeze', 'Squeeze', 2, 2.4, 'hold', 0.95, 'Knees bent, hips up, squeeze the hamstrings.'], ['extend', 'Extend', 2.4, 4.4, 'inhale', 0.7, 'Push the feet back out under control to the straight bridge.'], ['reset', 'Bridge', 4.4, 5, 'natural', 0.4, 'Hold the hips up; repeat.']],
  mistakes: [['Hips dropping as the heels come in', 'Drive the hips up as you curl.'], ['Feet swinging', 'Move slowly so the straps stay quiet.'], ['Arching the lower back', 'Brace the abs; the movement is at the knees and hips.'], ['Pushing through the arms', 'Arms rest lightly on the floor for balance.']],
  kin: [['Knee flexion', 'From nearly straight to about 100-110 degrees (clinical opinion)'], ['Hip', 'Hips lifted throughout; slight hip bend at the top of the curl (clinical opinion)'], ['Straps', 'Heels swing on the strap arcs under the anchor (geometry)'], ['Tempo', 'About 1.4 s in, 2 s out (clinical opinion)']],
});
curlBase({
  id: 'ring-straight-hip-leg-curl', name: 'Ring Straight Hip Leg Curl', aliases: ['Ring hamstring curl with hips extended', 'Ring leg curl, straight hips', 'Suspended straight-hip hamstring curl'], ref: [...GV(15636, 'ring-straight-hip-leg-curl'), 'Ring Straight Hip Leg Curl'], difficulty: 'Advanced',
  mechanics: 'Isolation (knee flexion with the hips held extended)',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['calves*'], stabilizer: ['core', 'spinal_extensors*', 'adductors*', 'triceps*'] },
  phases: [['setup', 'Bridge', 0, 0.6, 'natural', 0.4, 'Lie on the back, heels in the cradles under the anchor; lift the hips so the shoulders, hips and knees form one line.'], ['curl', 'Curl', 0.6, 2, 'exhale', 0.9, 'Curl the heels in while keeping the hips fully extended: the hips rise with the knees.'], ['squeeze', 'Squeeze', 2, 2.4, 'hold', 0.95, 'Shoulders, hips and knees still in one line; squeeze.'], ['extend', 'Extend', 2.4, 4.4, 'inhale', 0.7, 'Extend the legs slowly, hips staying straight.'], ['reset', 'Bridge', 4.4, 5, 'natural', 0.4, 'Hold the line; repeat.']],
  mistakes: [['Hips bending as the heels come in', 'Keep the shoulder-hip-knee line straight; drive the hips up.'], ['Feet swinging', 'Move slowly.'], ['Arching the lower back', 'Brace and tuck the pelvis slightly.'], ['Pushing through the arms', 'Arms rest lightly on the floor.']],
  kin: [['Knee flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)'], ['Hip', 'Held extended: shoulders, hips and knees in one line (clinical opinion)'], ['Straps', 'Heels swing on the strap arcs under the anchor (geometry)'], ['Tempo', 'About 1.4 s in, 2 s out (clinical opinion)']],
});
add({
  id: 'ring-supine-crunch', name: 'Ring Supine Crunch', aliases: ['Crunch with the feet in rings', 'Suspended-feet crunch', 'Ring feet-up crunch'], ref: [...GV(15625, 'ring-supine-crunch'), 'Ring Supine Crunch'],
  bodyPart: 'Core (abdominals)', secondary: ['Obliques', 'Hip flexors'], equipment: CRADLES, difficulty: 'Beginner', mechanics: 'Isolation (trunk flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side',
  muscles: { target: ['core'], synergist: ['obliques*'], stabilizer: ['hip_flexors*', 'quads*', 'adductors*'] },
  breathing: ['Breathe out as you curl up, breathe in as you lower.', 'About 1.2 s up, 1.6 s down'],
  rx: ['3', '12-20', '1-1-2-0', '2-3 times a week', 'Slower lowering, then a pause at the top'],
  phases: [['setup', 'Lie back', 0, 0.6, 'natural', 0.2, 'Lie on the back, feet in the cradles with the legs straight and raised, arms long beside the body.'], ['crunch', 'Crunch', 0.6, 1.8, 'exhale', 0.85, 'Curl the head and shoulders up, reaching the hands toward the knees.'], ['top', 'Top', 1.8, 2.2, 'hold', 0.9, 'Hold the curl; the lower back stays on the mat.'], ['lower', 'Lower', 2.2, 3.8, 'inhale', 0.5, 'Uncurl slowly back to the mat.'], ['reset', 'Rest', 3.8, 4.4, 'natural', 0.2, 'Relax the neck; repeat.']],
  mistakes: [['Pulling on the neck', 'Reach with the arms; keep the chin a fist from the chest.'], ['Swinging the legs', 'Keep the legs still in the cradles.'], ['Using momentum', 'Curl up smoothly and pause.'], ['Lower back lifting', 'Curl only the upper back off the mat.']],
  kin: [['Trunk flexion', 'Upper back curls about 30-40 degrees off the mat (Escamilla 2006)', ['escamilla2006']], ['Legs', 'Straight and still, held up by the cradles (geometry)'], ['Straps', 'Foot straps hang near vertical from the anchor (geometry)'], ['Tempo', 'About 1.2 s up, 1.6 s down (clinical opinion)']],
  sources: ['escamilla2006', 'sarti1996', 'axler1997'], measure: 'trunkFlexion', planted: [],
  safety: { cautions: ['Check the anchor and the cradles before each set.', 'Neck strain: support the head with one hand (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Feet on a bench instead of the cradles.'], regressions: ['Floor crunch.'], progressions: ['Ring reverse crunch.', 'Ring pike.'] },
});

/* ---------------- standing suspension pulls and chops ---------------- */
add({
  id: 'suspender-power-pull', name: 'Suspender Power Pull', aliases: ['Suspension single-arm power pull', 'TRX power pull', 'Suspension rotational row'], ref: [...GV(19894, 'suspender-power-pull'), 'Suspender Power Pull'],
  bodyPart: 'Core (obliques) and back', secondary: ['Lats', 'Rear shoulders', 'Biceps'], equipment: STRAPS, difficulty: 'Intermediate', mechanics: 'Compound (one-arm row with trunk rotation)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right', camera: 'threeQuarter',
  muscles: { target: ['obliques*', 'lats_r', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'biceps_r', 'core', 'post_deltoid_l'], stabilizer: ['glute_max*', 'quads*', 'forearm_flexors_r', 'spinal_extensors*'] },
  breathing: ['Breathe out as you pull and turn, breathe in as you lower and open.', 'About 1.2 s up, 2 s down'],
  rx: ['3', '8-12 per side', '1-1-2-0', '2 times a week', 'Walk the feet toward the anchor for more lean'],
  phases: [['setup', 'Open', 0, 0.6, 'natural', 0.4, 'Face the anchor holding one handle in the right hand, lean back with the body straight, trunk turned open, left arm reaching back and down.'], ['pull', 'Pull and turn', 0.6, 1.8, 'exhale', 0.9, 'Row the right hand to the ribs while turning the chest toward the anchor; the left arm reaches up toward the anchor.'], ['top', 'Top', 1.8, 2.2, 'hold', 0.9, 'Chest square to the anchor, right elbow back, left hand reaching up.'], ['lower', 'Lower and open', 2.2, 4.2, 'inhale', 0.6, 'Lower under control and turn open again, the left arm reaching back.'], ['reset', 'Open', 4.2, 4.8, 'natural', 0.4, 'Brace; repeat, then switch sides.']],
  mistakes: [['Hips sagging', 'Keep the body straight from the heels to the head.'], ['Pulling with the arm only', 'Start the pull by turning the trunk.'], ['Strap slack', 'Keep the strap taut through the whole rep.'], ['Rushing the lowering', 'Lower for about 2 s.']],
  kin: [['Body angle', 'Lean set by the feet position (clinical opinion)'], ['Trunk rotation', 'Trunk turns open at the bottom and square at the top (clinical opinion)'], ['Elbow flexion', 'Arm long at the bottom, about 90 degrees or more at the top (clinical opinion)'], ['Strap', 'One strap from the anchor in front to the right hand (geometry)'], ['Tempo', 'About 1.2 s up, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'lehman2004', 'saeterbakken2012'], measure: 'trunkFlexion', planted: ['leg_r', 'leg_l'],
  safety: { cautions: ['Check the anchor and the strap before each set.', 'Low-back pain: reduce the rotation (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Stand more upright.'], regressions: ['Suspended row with both hands.'], progressions: ['Feet closer to the anchor.', 'Suspender squat power pull.'] },
});
add({
  id: 'suspender-squat-power-pull', name: 'Suspender Squat Power Pull', aliases: ['Suspension squat to single-arm row', 'TRX squat power pull', 'Suspension squat and rotational row'], ref: [...GV(21163, 'suspender-squat-power-pull'), 'Suspender Squat Power Pull'],
  bodyPart: 'Thighs and back', secondary: ['Glutes', 'Obliques', 'Lats', 'Biceps'], equipment: STRAPS, difficulty: 'Intermediate', mechanics: 'Compound (squat plus one-arm row with trunk rotation)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right', camera: 'threeQuarter',
  muscles: { target: ['quads*', 'glute_max*', 'lats_r'], synergist: ['obliques*', 'rhomboids_midtrap_r', 'biceps_r', 'post_deltoid_r', 'hamstrings*'], stabilizer: ['core', 'spinal_extensors*', 'calves*', 'forearm_flexors_r'] },
  breathing: ['Breathe in as you sit into the squat, breathe out as you stand and pull.', 'About 2 s down, 1.2 s up'],
  rx: ['3', '8-12 per side', '2-0-1-1', '2 times a week', 'Deeper squat, then more lean'],
  phases: [['setup', 'Squat', 0, 0.6, 'natural', 0.4, 'Face the anchor holding one handle in the right hand; sit into a deep squat with the right arm long and the trunk turned open.'], ['pull', 'Stand and pull', 0.6, 1.9, 'exhale', 0.9, 'Drive up out of the squat while rowing the right hand to the ribs and turning the chest to the anchor.'], ['top', 'Top', 1.9, 2.3, 'hold', 0.9, 'Standing tall leaning back slightly, elbow back, left hand reaching toward the anchor.'], ['lower', 'Sit back', 2.3, 4.3, 'inhale', 0.6, 'Sit back down into the squat as the arm lengthens and the trunk turns open.'], ['reset', 'Squat', 4.3, 4.9, 'natural', 0.4, 'Repeat, then switch sides.']],
  mistakes: [['Knees caving in', 'Push the knees out over the toes.'], ['Heels lifting', 'Sit back with the weight over the mid-foot.'], ['Pulling with the arm only', 'Let the legs and trunk start the pull.'], ['Strap slack', 'Keep the strap taut.']],
  kin: [['Knee flexion', 'Deep squat, about 100-120 degrees at the bottom (Straub 2024)', ['straub2024']], ['Trunk rotation', 'Trunk turns open at the bottom and square at the top (clinical opinion)'], ['Elbow flexion', 'Arm long in the squat, bent at the top (clinical opinion)'], ['Strap', 'One strap from the anchor in front to the right hand (geometry)'], ['Tempo', 'About 2 s down, 1.2 s up (clinical opinion)']],
  sources: ['straub2024', 'fenwick2009', 'saeterbakken2012'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'],
  safety: { cautions: ['Check the anchor and the strap before each set.', 'Knee pain: squat less deep (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Both hands on the handles.'], regressions: ['Suspension-assisted squat.', 'Suspender power pull.'], progressions: ['Single-leg squat power pull.'] },
});
add({
  id: 'suspender-woodchopper', name: 'Suspender Woodchopper', aliases: ['Suspension woodchop', 'TRX woodchopper', 'Suspension high-to-low chop'], ref: [...GV(23806, 'suspender-woodchopper'), 'Suspender Woodchopper'],
  bodyPart: 'Core (obliques)', secondary: ['Shoulders', 'Lats', 'Glutes'], equipment: STRAPS, difficulty: 'Intermediate', mechanics: 'Compound (trunk rotation with straight arms)', plane: 'Multiplanar', laterality: 'Bilateral, rotational (authored high right to low left)', side: 'right', camera: 'threeQuarter',
  muscles: { target: ['obliques*', 'core'], synergist: ['lats*', 'serratus*', 'ant_deltoid*'], stabilizer: ['glute_max*', 'glute_med*', 'quads*', 'forearm_flexors*', 'triceps*'] },
  breathing: ['Breathe out as you chop down and across, breathe in as you return.', 'About 1.3 s down, 1.8 s back'],
  rx: ['3', '8-12 per side', '1-1-2-0', '2 times a week', 'Lean further back, then slower returns'],
  phases: [['setup', 'High right', 0, 0.6, 'natural', 0.4, 'Face the anchor holding both handles together, lean back a little on straight arms, hands up to the right.'], ['chop', 'Chop', 0.6, 1.9, 'exhale', 0.9, 'Turn the trunk and sweep the long arms down and across to the left hip, knees softening.'], ['bottom', 'Low left', 1.9, 2.3, 'hold', 0.85, 'Hands low by the left hip, straps taut.'], ['return', 'Return', 2.3, 4.1, 'inhale', 0.6, 'Turn back and raise the arms to high right under control.'], ['reset', 'High right', 4.1, 4.7, 'natural', 0.4, 'Brace; repeat, then switch sides.']],
  mistakes: [['Bending the arms', 'Keep the arms long; the trunk does the work.'], ['Rounding the back', 'Turn through the hips and trunk with a long spine.'], ['Strap slack', 'Keep the straps taut.'], ['Rushing', 'Control the return.']],
  kin: [['Trunk rotation', 'Trunk turns from right to left through about 50-60 degrees (clinical opinion)'], ['Arms', 'Long arms (the far arm straight) sweep diagonally from high right to low left (clinical opinion)'], ['Straps', 'Both straps from the anchor in front, hands together (geometry)'], ['Tempo', 'About 1.3 s down, 1.8 s back (clinical opinion)']],
  sources: ['saeterbakken2012', 'oliva2020', 'mcgill1998'], measure: 'trunkFlexion', planted: ['leg_r', 'leg_l'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Low-back pain: turn less (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Stand more upright.'], regressions: ['Standing band chop.'], progressions: ['Lean further back.'] },
});

/* ---------------- hamstring curls without straps ---------------- */
add({
  id: 'nordic-hamstring-curl', name: 'Nordic Hamstring Curl', aliases: ['Nordic curl', 'Nordic hamstring lower', 'Russian hamstring curl'], ref: [...GV(18430, 'nordic-hamstring-curl'), 'Nordic Hamstring Curl'],
  bodyPart: 'Hamstrings', secondary: ['Glutes', 'Calves'], equipment: ['Kneeling pad with an ankle roller (or a partner holding the ankles)'], difficulty: 'Advanced', mechanics: 'Isolation (eccentric knee flexion with the hips extended)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side',
  muscles: { target: ['hamstrings*'], synergist: ['glute_max*', 'calves*'], stabilizer: ['core', 'spinal_extensors*'], lengthened: ['hamstrings*'] },
  breathing: ['Breathe in as you lower slowly, breathe out as you curl back up.', 'About 2.8 s down, 1.7 s up'],
  rx: ['2-3', '3-6', '4-0-2-1 (slow lowering)', '1-2 times a week', 'Lower further before breaking; add a slower lowering'],
  phases: [['setup', 'Kneel tall', 0, 0.8, 'natural', 0.3, 'Kneel on the pad, ankles under the roller, body upright from the knees to the head, arms crossed.'], ['lower', 'Lower', 0.8, 3.6, 'inhale', 0.95, 'Lean forward slowly from the knees in one line, resisting with the hamstrings.'], ['bottom', 'Bottom', 3.6, 3.9, 'hold', 0.9, 'Hold the lowest point you can control.'], ['curl', 'Curl up', 3.9, 5.6, 'exhale', 0.95, 'Pull back up to upright with the hamstrings, hips straight.'], ['reset', 'Kneel tall', 5.6, 6.4, 'natural', 0.3, 'Reset; repeat.']],
  mistakes: [['Bending at the hips', 'Keep the knees, hips and shoulders in one line.'], ['Dropping fast', 'Lower as slowly as you can.'], ['Ankles lifting', 'Anchor the ankles firmly.'], ['Arching the lower back', 'Brace the abs and squeeze the glutes.']],
  kin: [['Knee flexion', 'From about 90 degrees kneeling to about 30 degrees at the bottom of the controlled range (clinical opinion)'], ['Body line', 'Knee-to-shoulder line turns forward from upright (geometry)'], ['Hip', 'Extended; a slight hip bend near the bottom (Bourne 2017)', ['bourne2017']], ['Anchor', 'Ankles fixed under the roller (geometry)']],
  sources: ['bourne2017', 'mcallister2014'], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'headPath', kind: 'path', joint: 'head_c1', from: 0.8, to: 3.6, label: 'Body turns about the knees' }, { id: 'knee', kind: 'jointAngle', joint: 'knee_r', label: 'Knee flexion' }],
  safety: { cautions: ['Very high hamstring load: start with few reps and build up over weeks (clinical opinion).', 'Pad the knees.', 'Catch yourself with the hands if you lose control.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Band-assisted Nordic.'], regressions: ['Assisted inverse leg curl.', 'Self-assisted inverse leg curl.'], progressions: ['Slower lowering.', 'Full range to the floor.'] },
});
add({
  id: 'kneeling-single-hamstring-curl', name: 'Kneeling Single Hamstring Curl', aliases: ['Quadruped hamstring curl', 'All-fours single-leg curl', 'Kneeling one-leg hamstring curl'], ref: [...GV(20121, 'kneeling-single-hamstring-curl'), 'Kneeling Single Hamstring Curl'],
  bodyPart: 'Hamstrings', secondary: ['Glutes', 'Core'], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Isolation (knee flexion with the hip extended)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right', camera: 'side',
  muscles: { target: ['hamstrings_r'], synergist: ['glute_max_r', 'calves_r'], stabilizer: ['core', 'obliques*', 'glute_med_l', 'serratus*', 'triceps*'] },
  breathing: ['Breathe out as the heel curls in, breathe in as the leg extends.', 'About 1.2 s in, 1.6 s out'],
  rx: ['2-3', '12-20 per side', '1-1-2-0', '2-3 times a week', 'Add an ankle weight, then a pause at the top'],
  phases: [['setup', 'Extend the leg', 0, 1, 'natural', 0.3, 'On hands and knees, lift the right leg back until the thigh is level with the trunk, knee nearly straight.'], ['curl', 'Curl', 1, 2.2, 'exhale', 0.9, 'Keep the thigh level and curl the heel toward the buttock.'], ['squeeze', 'Squeeze', 2.2, 2.6, 'hold', 0.95, 'Squeeze the hamstring briefly.'], ['extend', 'Extend', 2.6, 4.2, 'inhale', 0.6, 'Straighten the knee slowly, thigh still level.'], ['reset', 'Lower', 4.2, 5.2, 'natural', 0.3, 'Lower the knee back to the mat; repeat, then switch sides.']],
  mistakes: [['Thigh dropping as the heel curls', 'Keep the thigh level with the trunk.'], ['Arching the lower back', 'Brace the abs; the pelvis stays level.'], ['Rotating the hips open', 'Keep both hips facing the floor.'], ['Swinging the leg', 'Curl and extend slowly.']],
  kin: [['Knee flexion', 'From nearly straight to about 120 degrees (clinical opinion)'], ['Hip (thigh)', 'Thigh about level with the trunk throughout (clinical opinion)'], ['Hands and knees', 'Hands under the shoulders, the left knee under the hip (clinical opinion)'], ['Tempo', 'About 1.2 s in, 1.6 s out (clinical opinion)']],
  sources: ['bourne2017', 'mcallister2014', 'macadam2019'], measure: 'kneeFlexion', planted: ['arm_r', 'arm_l', 'leg_l'],
  safety: { cautions: ['Wrist pain: rest on fists or forearms (clinical opinion).', 'Pad the knees.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['On the forearms.'], regressions: ['Standing hamstring curl.'], progressions: ['Ankle weight.', 'Band from a low anchor.'] },
});
add({
  id: 'standing-single-leg-hamstring-curl-chair-supported', name: 'Standing Single Leg Hamstring Curl Chair Supported', aliases: ['Chair-supported standing leg curl', 'Standing hamstring curl holding a chair', 'Standing knee curl with chair support'], ref: [...GV(25755, 'standing-single-leg-hamstring-curl-chair-supported'), 'Standing Single Leg Hamstring Curl Chair Supported'],
  bodyPart: 'Hamstrings', secondary: ['Glutes', 'Calves'], equipment: ['Body weight', 'Chair (hand support)'], difficulty: 'Beginner', mechanics: 'Isolation (knee flexion)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right', camera: 'side',
  muscles: { target: ['hamstrings_r'], synergist: ['calves_r'], stabilizer: ['glute_med_l', 'glute_max_l', 'quads_l', 'core'] },
  breathing: ['Breathe out as the heel curls up, breathe in as it lowers.', 'About 1.2 s up, 1.7 s down'],
  rx: ['2-3', '12-20 per side', '1-1-2-0', '3 times a week', 'Add an ankle weight, then slower lowering'],
  phases: [['setup', 'Stand', 0, 0.8, 'natural', 0.2, 'Stand behind a chair with both hands resting on the backrest, weight on the left leg.'], ['curl', 'Curl', 0.8, 2, 'exhale', 0.85, 'Bend the right knee and bring the heel up toward the buttock; the thigh stays vertical.'], ['hold', 'Squeeze', 2, 2.5, 'hold', 0.9, 'Squeeze briefly.'], ['lower', 'Lower', 2.5, 4.2, 'inhale', 0.5, 'Lower the foot slowly until the toes are just off the floor.'], ['reset', 'Stand', 4.2, 5, 'natural', 0.2, 'Repeat, then switch legs.']],
  mistakes: [['Thigh swinging forward', 'Keep the knee pointing at the floor.'], ['Leaning on the chair', 'Hands rest lightly for balance.'], ['Arching the back', 'Stand tall with the abs braced.'], ['Rushing the lowering', 'Lower for about 2 s.']],
  kin: [['Knee flexion', 'From slight bend to about 110-120 degrees (clinical opinion)'], ['Hip (thigh)', 'Thigh close to vertical throughout (clinical opinion)'], ['Trunk', 'Tall, hands light on the chair (clinical opinion)'], ['Stance knee', 'Soft, not locked (clinical opinion)'], ['Tempo', 'About 1.2 s up, 1.7 s down (clinical opinion)']],
  sources: ['bourne2017', 'mcallister2014'], measure: 'kneeFlexion', planted: ['leg_l', 'arm_r', 'arm_l'], still: ['ankle_l', 'toe_l', 'wrist_r', 'wrist_l'],
  safety: { cautions: ['Use a sturdy chair that cannot slide or tip.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Hold a wall or counter instead.'], regressions: ['Seated band leg curl.'], progressions: ['Ankle weight.', 'Without hand support.'] },
});


function build(id) {
  const s = S[id]; if (!s) throw new Error(`b7-18-meta: no spec ${id}`);
  const base = {}; for (const [k, v] of Object.entries(NOTES)) base[k === 'core' ? k : `${k}*`] = v;
  const spec = Object.assign({}, s, { notes: Object.assign(base, s.notes || {}) });
  const m = GM.build(spec);
  // keep only the notes of the listed muscles
  const listed = new Set([...m.exercise.muscles.target, ...m.exercise.muscles.synergist, ...m.exercise.muscles.stabilizer]);
  for (const k of Object.keys(m.exercise.muscleNotes)) if (!listed.has(k)) delete m.exercise.muscleNotes[k];
  if (s.load) m.exercise.prescription.load = s.load;
  else m.exercise.prescription.load = /Body weight|Gymnastic|Suspension|Kneeling/.test(s.equipment.join(' ')) ? 'Bodyweight (RIR 1-3, clinical opinion)' : 'Light to moderate (RIR 1-3, clinical opinion)';
  return m;
}
function write(id) {
  const fs = require('fs'), path = require('path');
  const m = build(id); fs.writeFileSync(path.join(__dirname, '../meta', `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
module.exports = { build, write, S };
